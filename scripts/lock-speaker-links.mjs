// Locks each speaker's prefilled registration link under their own passcode, for /speaker-registration.
//
//   node scripts/lock-speaker-links.mjs [speaker-links.json]
//
// speaker-links.json (git-ignored: it holds passcodes and emails) looks like:
//   { "speakers": [ { "name": "Ada Lovelace", "url": "<their Reg link from Airtable People>" }, … ] }
// A speaker with no "passcode" gets one made up and saved back to the file. The script then
// writes the locked string into SPEAKER_FORM_LOCKED in src/redesign/content.js and prints
// each speaker's short link, recursive.to/speaker-registration-<passcode>. Run it again after adding speakers or changing normalizePasscode.

import { readFileSync, writeFileSync } from "node:fs";
import { lockLinks, normalizePasscode, unlockLink } from "../src/redesign/lockedLink.js";

const SITE = "https://recursive.to/speaker-registration";
const CONTENT = new URL("../src/redesign/content.js", import.meta.url);
const file = process.argv[2] ?? "speaker-links.json";
const data = JSON.parse(readFileSync(file, "utf8"));

// Random lowercase letters and digits, leaving out look-alikes (0/o, 1/l/i). The locked string is
// public, so someone could guess offline: 8 characters (~40 bits) would take years; 6 about a day.
const LENGTH = 8;
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const makePasscode = () => Array.from(crypto.getRandomValues(new Uint8Array(LENGTH)), (b) => ALPHABET[b % ALPHABET.length]).join("");

const seen = new Map();
for (const s of data.speakers) {
  if (!s.name || !s.url?.startsWith("https://airtable.com/")) throw new Error(`Needs a name and an Airtable url: ${JSON.stringify(s)}`);
  s.passcode ??= makePasscode();
  const key = normalizePasscode(s.passcode);
  if (seen.has(key)) throw new Error(`${s.name} and ${seen.get(key)} have the same passcode`);
  seen.set(key, s.name);
}
writeFileSync(file, JSON.stringify(data, null, 2) + "\n");

const locked = await lockLinks(data.speakers);
for (const s of data.speakers) {
  if ((await unlockLink(s.passcode, locked)) !== s.url) throw new Error(`${s.name}'s link didn't unlock`);
}

const content = readFileSync(CONTENT, "utf8");
const line = /export const SPEAKER_FORM_LOCKED = ".*";/;
if (!line.test(content)) throw new Error("SPEAKER_FORM_LOCKED not found in content.js");
writeFileSync(CONTENT, content.replace(line, `export const SPEAKER_FORM_LOCKED = "${locked}";`));

console.log(`Locked ${data.speakers.length} link(s) into content.js.\n`);
for (const s of data.speakers) console.log(`${s.name}: ${SITE}-${encodeURIComponent(s.passcode)}`);
