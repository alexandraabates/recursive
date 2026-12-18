// A link that only opens with a passcode, on a site with no server and a public repo.
//
// The form's address is never stored in plain text: it is encrypted (AES-GCM) with a key made
// from the passcode (PBKDF2). The page tries to decrypt it with whatever passcode it is given;
// a wrong passcode fails to decrypt, so there is nothing to read in the code and no passcode to find.
// scripts/lock-speaker-links.mjs makes the locked string; this file runs in Node and in the browser alike.

const ITERATIONS = 310000; // slows down anyone guessing passcodes offline; ~0.3 s on a phone

// Turns what someone typed (or what was in their link) into the exact passcode used as the key.
// The page and scripts/lock-speaker-links.mjs both call this, so a passcode typed any way it allows still opens the link.
export function normalizePasscode(raw) {
  // TODO(human)
  return raw;
}

const toB64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function keyFrom(passcode, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normalizePasscode(passcode)), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"],
  );
}

// Locks several links, each under its own passcode, into one string: "<salt>.<link>.<link>…".
// They share one salt, so the page makes one key per attempt and then tries every link with it.
export async function lockLinks(entries) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const parts = [toB64(salt)];
  for (const { passcode, url } of entries) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFrom(passcode, salt), new TextEncoder().encode(url));
    parts.push(toB64(new Uint8Array([...iv, ...new Uint8Array(sealed)])));
  }
  return parts.join(".");
}

// The link this passcode opens, or null if it opens none of them.
export async function unlockLink(passcode, locked) {
  if (!passcode) return null;
  const [salt, ...links] = locked.split(".").map(fromB64);
  const key = await keyFrom(passcode, salt);
  for (const link of links) {
    try {
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: link.slice(0, 12) }, key, link.slice(12));
      return new TextDecoder().decode(plain);
    } catch {
      // not this one's passcode
    }
  }
  return null;
}
