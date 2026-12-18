import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Header from "./redesign/Header.jsx";
import Home from "./redesign/Home.jsx";
import SpeakerRegistration, { SpeakerLinkRoute } from "./redesign/SpeakerRegistration.jsx";
import "./redesign/redesign.css";

const FONT = "'Montserrat', sans-serif";
const BODY_FONT = "'DM Sans', sans-serif";
const HEADER_FONT = "'Cy', sans-serif";

const DIM = "rgba(255,238,200,0.6)";
const MID = "rgba(255,238,200,0.6)";
const BRIGHT = "rgba(255,238,200,0.92)";

const SECTION_BG = "linear-gradient(180deg, #120a04 0%, #000000 100%)";

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.innerWidth <= 768);
  useEffect(() => {
    const h = () => setMobile(window.innerWidth <= 768);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return mobile;
}


// ── Shell ─────────────────────────────────────────────────────────────────────
// Sticky header over every page. On the homepage it waits for the landing animation.

function Shell({ children }) {
  const onHome = useLocation().pathname === "/";
  return (
    <div className="r27" id="top">
      <Header intro={onHome} />
      {children}
    </div>
  );
}

// ── Schedule ──────────────────────────────────────────────────────────────────

const SCHEDULE = [
  { day: "Day 01", date: "May 15", items: ["Opening keynote", "Workshop: Threat models for RSI", "Evening reception"] },
  { day: "Day 02", date: "May 16", items: ["Research presentations", "Breakout sessions", "Open problems workshop", "Dinner discussion"] },
  { day: "Day 03", date: "May 17", items: ["Panel: Governance & policy", "Workshop outputs synthesis", "Closing session"] },
];

function Schedule() {
  const isMobile = useIsMobile();
  return (
    <section style={{ padding: isMobile ? "8rem 1.5rem 5rem" : "12rem 3rem 8rem", background: SECTION_BG, minHeight: "100vh", fontFamily: FONT }}>
      <div style={{ maxWidth: "900px", margin: 0 }}>
        <p style={{ fontSize: "2rem", fontFamily: HEADER_FONT, color: BRIGHT, fontWeight: 400, marginBottom: "3rem" }}>SCHEDULE</p>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {SCHEDULE.map((d, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "160px 1fr", borderTop: "1px solid rgba(255,238,200,0.07)", padding: "2rem 0", gap: isMobile ? "1rem" : 0 }}>
              <div>
                <div style={{ fontSize: "0.65rem", letterSpacing: 0, color: DIM, fontWeight: 600 }}>{d.day}</div>
                <div style={{ fontSize: "1.1rem", color: BRIGHT, marginTop: "0.3rem", letterSpacing: 0 }}>{d.date}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                {d.items.map((item, j) => (
                  <div key={j} style={{ fontSize: "0.85rem", color: MID, letterSpacing: 0, display: "flex", alignItems: "center", gap: "0.8rem" }}>
                    <span style={{ width: "4px", height: "4px", background: "rgba(255,238,200,0.3)", borderRadius: "50%", flexShrink: 0 }} />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div style={{ borderTop: "1px solid rgba(255,238,200,0.07)" }} />
        </div>
      </div>
    </section>
  );
}

// ── Location ──────────────────────────────────────────────────────────────────

function Location() {
  const isMobile = useIsMobile();
  return (
    <section style={{ padding: isMobile ? "8rem 1.5rem 5rem" : "12rem 3rem 8rem", background: SECTION_BG, minHeight: "100vh", fontFamily: FONT }}>
      <div style={{ maxWidth: "900px", margin: 0 }}>
        <p style={{ fontSize: "2rem", fontFamily: HEADER_FONT, color: BRIGHT, fontWeight: 400, marginBottom: "3rem" }}>LOCATION</p>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? "3rem" : "4rem" }}>
          <div>
            <div style={{ fontSize: "clamp(1.1rem, 2.5vw, 1.5rem)", color: BRIGHT, lineHeight: 1.7, letterSpacing: 0 }}>
              The Embarcadero, San Francisco
            </div>
            <div style={{ fontSize: "0.9rem", color: MID, lineHeight: 1.9, marginTop: "1.5rem", letterSpacing: 0, fontFamily: BODY_FONT }}>
              Exact venue details will be shared with accepted attendees ahead of the conference.
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {[["Venue", "The Embarcadero, SF"], ["Dates", "May 15–17, 2026"], ["Format", "Invite + Application"], ["Travel Support", "Available for select attendees"]].map(([label, val]) => (
              <div key={label}>
                <div style={{ fontSize: "0.6rem", letterSpacing: 0, color: DIM, marginBottom: "0.4rem", fontWeight: 600 }}>{label.toUpperCase()}</div>
                <div style={{ fontSize: "0.95rem", color: BRIGHT, letterSpacing: 0 }}>{val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Password gate ─────────────────────────────────────────────────────────────

function PasswordGate({ children }) {
  const [input, setInput] = useState("");
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem("gate") === "1");
  const [error, setError] = useState(false);

  if (unlocked) return children;

  const attempt = (e) => {
    e.preventDefault();
    if (input === "bayviews") {
      sessionStorage.setItem("gate", "1");
      setUnlocked(true);
    } else {
      setError(true);
      setInput("");
    }
  };

  return (
    <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: SECTION_BG, fontFamily: FONT }}>
      <form onSubmit={attempt} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem" }}>
        <p style={{ fontSize: "0.65rem", letterSpacing: 0, color: DIM, fontWeight: 600 }}>ENTER PASSWORD</p>
        <input
          type="password"
          value={input}
          onChange={e => { setInput(e.target.value); setError(false); }}
          autoFocus
          style={{ background: "transparent", border: `1px solid rgba(255,238,200,${error ? "0.6" : "0.2"})`, color: BRIGHT, fontFamily: FONT, fontSize: "0.85rem", letterSpacing: 0, padding: "0.75rem 1.5rem", outline: "none", textAlign: "center", width: "220px", transition: "border-color 0.2s" }}
        />
        {error && <p style={{ fontSize: "0.65rem", letterSpacing: 0, color: "rgba(255,238,200,0.4)", margin: 0 }}>INCORRECT</p>}
      </form>
    </section>
  );
}

function AgendaPage() {
  return (
    <iframe
      src="/agenda.html"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: "none", zIndex: 0 }}
      title="Agenda"
    />
  );
}

function SchedulePage() {
  return <PasswordGate><Schedule /></PasswordGate>;
}

function LocationPage() {
  return <PasswordGate><Location /></PasswordGate>;
}

// ── Root ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/agenda" element={<AgendaPage />} />
        <Route path="*" element={
          <Shell>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/location" element={<LocationPage />} />
              <Route path="/speaker-registration" element={<SpeakerRegistration />} />
              <Route path="*" element={<SpeakerLinkRoute />} />
            </Routes>
          </Shell>
        } />
      </Routes>
    </BrowserRouter>
  );
}
