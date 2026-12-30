import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { CONFIG, PROJECTS } from "./data.js";
import Grid from "./components/Grid.jsx";
import RunStrip from "./components/RunStrip.jsx";
import { Loader } from "./components/Intro.jsx";
import Curtain from "./components/Curtain.jsx";
import Logo from "./components/Logo.jsx";
import { About, Project } from "./components/Overlays.jsx";

const EASE = [0.2, 0.8, 0.2, 1];
const pillMotion = { whileHover: { scale: 1.06 }, whileTap: { scale: 0.96 }, transition: { duration: 0.3, ease: EASE } };

function introSeen() { try { return sessionStorage.getItem("introSeen") === "1"; } catch { return false; } }

function useClock() {
  const fmt = () => new Date().toLocaleTimeString("en-GB", { hour12: false });
  const [t, setT] = useState(fmt);
  useEffect(() => { const id = setInterval(() => setT(fmt()), 1000); return () => clearInterval(id); }, []);
  return t;
}

export default function App() {
  const reduce = useReducedMotion();
  // phase: loading → typing → done
  const [phase, setPhase] = useState(() => (introSeen() || reduce ? "done" : "loading"));
  const [curtain, setCurtain] = useState(null);
  const [about, setAbout] = useState(false);
  const [project, setProject] = useState(null); // { idx, from }
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (!menu) setCopied(false); }, [menu]);
  const [hint, setHint] = useState(true);
  const [centerTick, setCenterTick] = useState(0);
  const busy = useRef(false);
  const scroll = useMotionValue(0); // grid scroll position, drives the run cycle
  const side = useMotionValue(0);   // sideways swipes on a phone: run without moving the grid
  const touch = useRef(false);      // true while the last input was a finger
  const reelIdx = PROJECTS.findIndex(p => p.reel);
  const clock = useClock();
  const overlayOpen = about || !!project;

  useEffect(() => {
    if (phase === "done") { try { sessionStorage.setItem("introSeen", "1"); } catch { /* private mode */ } }
  }, [phase]);

  // countdown → straight to the grid (the welcome screen is parked for a later, more artistic version)
  const finishIntro = useCallback(() => setPhase("done"), []);
  const hideHint = useCallback(() => setHint(false), []);

  // curtain wipe → swap content underneath → curtain leaves
  const withCurtain = (text, swap) => {
    if (busy.current) return;
    if (reduce) { swap(); return; }
    busy.current = true;
    setCurtain(text);
    setTimeout(() => {
      swap();
      setCurtain(null);
      setTimeout(() => { busy.current = false; }, 800);
    }, 750 + text.length * 35 + 650);
  };

  const openAbout = () => withCurtain("about me", () => { setProject(null); setAbout(true); });
  const openProject = useCallback((idx, from) => { if (!busy.current) { setAbout(false); setProject({ idx, from }); } }, []);
  const close = useCallback(() => { setAbout(false); setProject(null); }, []);

  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") { if (menu) setMenu(false); else close(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, close]);

  useEffect(() => {
    if (!menu) return;
    const onDown = e => { if (!e.target.closest(".menu, .pill.contact")) setMenu(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  return (
    <>
      {phase === "done" && <Grid onOpen={openProject} centerTick={centerTick} onMove={hideHint} disabled={overlayOpen} scroll={scroll} side={side} touch={touch} />}
      <div className="edge t" /><div className="edge b" />
      {phase === "done" && <RunStrip scroll={scroll} side={side} touch={touch} hidden={overlayOpen} />}

      <AnimatePresence>
        {hint && phase === "done" && !overlayOpen && (
          <motion.div className="hint" style={{ x: "-50%" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 1.4 } }} exit={{ opacity: 0 }}>
            scroll to explore
          </motion.div>
        )}
      </AnimatePresence>

      {/* overlays */}
      <AnimatePresence>{about && <About key="about" />}</AnimatePresence>
      <AnimatePresence>{project && <Project key="project" open={project} onGo={idx => setProject({ idx, from: null })} />}</AnimatePresence>

      {/* corner pills */}
      <motion.button className="pill name" type="button" aria-label={`${CONFIG.name} — back to start`}
        whileHover="hover" whileTap={{ scale: 0.96 }} variants={{ hover: { scale: 1.06 } }}
        transition={{ duration: 0.3, ease: EASE }}
        onClick={() => { close(); setCenterTick(t => t + 1); }}>
        <Logo size={18} title="" />
        <span>{CONFIG.name}</span>
      </motion.button>
      <motion.button className="pill contact" type="button" {...pillMotion}
        aria-expanded={menu} aria-controls="contact-menu" onClick={() => setMenu(m => !m)}>
        {menu ? "close" : "contact me"}
      </motion.button>
      <div className="pill clock" aria-label="local time">{clock}</div>
      <AnimatePresence>
        {!overlayOpen && reelIdx >= 0 && (
          <motion.button key="reel" className="pill reel" type="button" style={{ x: "-50%" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.96 }} onClick={() => openProject(reelIdx, null)}>
            <i aria-hidden="true">▶</i> showreel
          </motion.button>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {!overlayOpen && (
          <motion.button key="about" className="pill about" type="button" {...pillMotion}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={openAbout}>
            about me
          </motion.button>
        )}
        {overlayOpen && (
          <motion.button key="close" className="pill close" type="button" style={{ x: "-50%" }}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.96 }} onClick={close}>
            close
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menu && (
          <motion.nav id="contact-menu" className="menu" aria-label="Contact links"
            initial={{ opacity: 0, scale: 0.85, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
            {CONFIG.links.map((l, i) => {
              const href = l.email
                ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(l.email)}`
                : l.href;
              return (
                <motion.a key={l.label} href={href} target="_blank" rel="noopener"
                  title={l.email || undefined}
                  onClick={l.email ? () => { setCopied(true); navigator.clipboard?.writeText(l.email).catch(() => {}); } : undefined}
                  initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.05 + i * 0.04 } }}
                  whileHover="hover">
                  {l.email && copied ? "email copied ✓" : l.label}
                  <motion.span variants={{ hover: { x: 2, y: -2, color: "#111" } }}>↗</motion.span>
                </motion.a>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* transitions */}
      <AnimatePresence>{curtain && <Curtain key={curtain} text={curtain} />}</AnimatePresence>
      <AnimatePresence>
        {phase === "loading" && <Loader key="loader" onDone={finishIntro} onSkip={finishIntro} />}
      </AnimatePresence>
    </>
  );
}
