import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Logo } from "./shapes.jsx";
import { EVENT, NOTIFY_URL } from "./content.js";
import { scrollToSection } from "./scroll.js";

const SECTIONS = [["about", "ABOUT"], ["speakers", "SPEAKERS"], ["faq", "FAQ"]];

export default function Header({ intro = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const onHome = useLocation().pathname === "/";
  const ref = useRef(null);

  // --p runs 0 → 1 as the landing scrolls up under the header: 0 is see-through over the
  // landing, 1 (reached when the landing's bottom meets the header's bottom) is fully solid.
  // Off the homepage there is no landing, so the header is solid from the start.
  useEffect(() => {
    const header = ref.current;
    let frame = 0;
    const update = () => {
      frame = 0;
      const landing = document.querySelector(".r27 .pg");
      let p = 1;
      if (landing) {
        const run = landing.offsetHeight - header.querySelector(".hdr-in").offsetHeight;
        p = run > 0 ? Math.min(Math.max(window.scrollY / run, 0), 1) : 1;
      }
      header.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [onHome]);

  const go = (id) => (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (onHome) scrollToSection(id);
    else navigate("/", { state: { section: id } });   // Home scrolls there once it renders
  };

  const links = (
    <>
      {SECTIONS.map(([id, label]) => (
        <a key={id} href={`/#${id}`} onClick={go(id)}>{label}</a>
      ))}
      <a className="btn" href={NOTIFY_URL} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>
        GET NOTIFIED
      </a>
    </>
  );

  return (
    <header ref={ref} className={`hdr${intro ? " hdr--intro" : ""}`}>
      <div className="hdr-in">
        <div className="hdr-bg" aria-hidden="true" />
        <div className="hdr-row">
          <a className="hdr-home" href="/" onClick={go("top")}>
            <Logo className="hdr-logo" />
            <span className="hdr-wm">Recursive</span>
            <span className="hdr-date">{EVENT.dates} · {EVENT.city}</span>
          </a>
          <nav className="hdr-nav" aria-label="Main">{links}</nav>
          <button className="hdr-burger" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            {menuOpen ? <b className="hdr-x">✕</b> : <><span /><span /><span /></>}
          </button>
        </div>
      </div>
      {menuOpen && <nav className="hdr-menu" aria-label="Main">{links}</nav>}
    </header>
  );
}
