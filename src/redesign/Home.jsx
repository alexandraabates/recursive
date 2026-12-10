import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Glyph, Spiral } from "./shapes.jsx";
import { u } from "./units.js";
import LandingStage from "./LandingStage.jsx";
import { scrollToSection } from "./scroll.js";
import {
  EVENT, NOTIFY_URL, CONTACT_EMAIL, MISSION, BODY, AGENDA_LEAD, TOPICS, FACTS, FEATURED_SPEAKERS, FAQS,
} from "./content.js";

// ── Landing ───────────────────────────────────────────────────────────────────
// The spiral (LandingStage) zooms in through 80 nested squares: a fast rush, then a slow endless
// drift in which squares come in at the edge, shrink into the centre and fade away there. The
// text rises in after the rush.

function Landing() {
  const delay = (s) => ({ animationDelay: `calc(${s}s * var(--k))` });
  return (
    <div className="pg">
      <LandingStage />
      <div className="hero-id">
        <h1 className="ti" style={delay(1.9)}>Recursive</h1>
        <p className="hero-meta rs" style={delay(2.15)}>{EVENT.dates}<br />{EVENT.city}</p>
        <p className="hero-by rs" style={delay(2.35)}>{EVENT.byline}</p>
      </div>
      <div className="hero-cta rs" style={delay(2.5)}>
        <a className="btn" href={NOTIFY_URL} target="_blank" rel="noopener noreferrer">GET NOTIFIED</a>
      </div>
    </div>
  );
}

// ── About ─────────────────────────────────────────────────────────────────────

function About() {
  return (
    <section id="about" className="about">
      <div className="deco spin" aria-hidden="true" style={{ width: u(680), height: u(680), right: u(-240), top: u(150) }}>
        <Spiral a0={0.42} />
      </div>
      <div className="wrap">
        <h2 className="mission">{MISSION}</h2>
        {BODY.map((t) => <p key={t} className="body">{t}</p>)}
        <p className="lead">{AGENDA_LEAD}</p>
        <ul className="topics">
          {TOPICS.map((t, i) => (
            <li key={t}><Glyph depth={i + 1} /><span>{t}</span></li>
          ))}
        </ul>
        <dl className="facts">
          {FACTS.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// ── Speakers ──────────────────────────────────────────────────────────────────

// Size and place a photo inside its square so the face sits as near the centre as the photo
// allows. Sizes are in "squares": the photo first covers the square, then grows by `zoom`; it
// is shifted to centre (fx, fy) but never so far that an edge of the square is left empty.
function frame({ w, h, fx, fy, zoom = 1 }) {
  const cover = Math.max(1 / w, 1 / h);
  const W = w * cover * zoom, H = h * cover * zoom;
  const clamp = (v, min) => Math.min(0, Math.max(min, v));
  const left = clamp(0.5 - fx * W, 1 - W), top = clamp(0.5 - fy * H, 1 - H);
  return { width: `${W * 100}%`, height: `${H * 100}%`, left: `${left * 100}%`, top: `${top * 100}%` };
}

function Speakers() {
  return (
    <section id="speakers" className="speakers">
      <div className="wrap">
        <h2>Featured speakers from Recursive 2026</h2>
        <div className="spk-grid">
          {FEATURED_SPEAKERS.map((s) => (
            <figure key={s.name} className="spk">
              <div className="spk-img">
                <img src={`/speakers/${s.image}`} alt={s.name} loading="lazy" style={frame(s)} />
              </div>
              <figcaption>
                <span className="spk-name">{s.name}</span>
                <span className="spk-org">{s.org}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── FAQ ───────────────────────────────────────────────────────────────────────

function Answer({ a }) {
  if (typeof a === "string") return a;
  return (
    <>
      {a.before}
      <a href={a.link.href} target="_blank" rel="noopener noreferrer">{a.link.text}</a>
      {a.after}
    </>
  );
}

function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="faq">
      <div className="deco spin-r" aria-hidden="true" style={{ width: u(640), height: u(640), left: u(-230), top: u(140) }}>
        <Spiral a0={0.34} />
      </div>
      <div className="wrap faq-cols">
        <div className="faq-title"><h2>Questions</h2></div>
        <div className="faq-list">
          {FAQS.map((f, i) => (
            <div key={f.q} className="faq-item">
              <button type="button" className="faq-q" aria-expanded={open === i}
                onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{f.q}</span>
                <span className="faq-icon" aria-hidden="true" style={{ transform: `rotate(${open === i ? 45 : 0}deg)` }}>
                  <Glyph size={22} depth={3} />
                </span>
              </button>
              {open === i && <p className="faq-a"><Answer a={f.a} /></p>}
            </div>
          ))}
          <p className="faq-contact">
            Can’t find what you’re looking for? Email us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  // The page always opens on the landing (see main.jsx). The one exception is a header link
  // clicked on another page, which passes { section }: scroll there once, then clear it so a
  // reload starts on the landing again.
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const target = location.state?.section;
    if (!target) return;
    scrollToSection(target);
    navigate("/", { replace: true, state: null });
  }, [location.state, navigate]);

  return (
    <>
      <Landing />
      <About />
      <Speakers />
      <FAQ />
    </>
  );
}
