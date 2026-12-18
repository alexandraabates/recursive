import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { SPEAKER_FORM_LOCKED } from "./content.js";
import { unlockLink } from "./lockedLink.js";

// /speaker-registration — sends speakers to the registration form once they have the passcode.
// A personal link, /speaker-registration-<passcode>, goes straight through (so does ?code=<passcode>);
// plain /speaker-registration asks for the passcode.

// The passcode in a personal link's path, or null if the path isn't one.
function codeInPath(pathname) {
  return pathname.match(/^\/speaker-registration-([^/]+)\/?$/)?.[1] ?? null;
}

const FONT = "'Montserrat', sans-serif";
const DIM = "rgba(255,238,200,0.6)";
const BRIGHT = "rgba(255,238,200,0.92)";

async function open(passcode) {
  const url = await unlockLink(passcode, SPEAKER_FORM_LOCKED);
  if (!url || !url.startsWith("https://airtable.com/")) return false;
  window.location.replace(url); // replace, so Back doesn't land on this page again
  return true;
}

export default function SpeakerRegistration() {
  const linkCode = codeInPath(window.location.pathname) ?? new URLSearchParams(window.location.search).get("code");
  const [checking, setChecking] = useState(Boolean(linkCode));
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!linkCode) return;
    open(linkCode).then((ok) => {
      if (ok) return;
      setChecking(false);
      setError(true);
    });
  }, [linkCode]);

  const attempt = async (e) => {
    e.preventDefault();
    setChecking(true);
    if (await open(input)) return;
    setChecking(false);
    setError(true);
    setInput("");
  };

  return (
    <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(180deg, #120a04 0%, #000000 100%)", fontFamily: FONT }}>
      <form onSubmit={attempt} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem", padding: "0 1.5rem" }}>
        <p style={{ fontSize: "0.65rem", color: DIM, fontWeight: 600, margin: 0 }}>SPEAKER REGISTRATION</p>
        <p style={{ fontSize: "0.85rem", color: BRIGHT, margin: 0, textAlign: "center" }}>Enter the passcode from your invitation.</p>
        <input
          type="password"
          aria-label="Passcode"
          value={input}
          onChange={(e) => { setInput(e.target.value); setError(false); }}
          disabled={checking}
          autoFocus
          style={{ background: "transparent", border: `1px solid rgba(255,238,200,${error ? "0.6" : "0.2"})`, color: BRIGHT, fontFamily: FONT, fontSize: "0.85rem", padding: "0.75rem 1.5rem", outline: "none", textAlign: "center", width: "220px", transition: "border-color 0.2s" }}
        />
        {checking && <p style={{ fontSize: "0.65rem", color: DIM, margin: 0 }}>CHECKING…</p>}
        {error && <p style={{ fontSize: "0.65rem", color: "rgba(255,238,200,0.4)", margin: 0 }}>INCORRECT PASSCODE</p>}
      </form>
    </section>
  );
}

// For the catch-all route: React Router can't match part of a path segment, so
// /speaker-registration-<code> is recognized here and anything else renders nothing, as before.
export function SpeakerLinkRoute() {
  return codeInPath(useLocation().pathname) ? <SpeakerRegistration /> : null;
}
