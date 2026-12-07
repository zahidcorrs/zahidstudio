import { useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { CONFIG } from "../data.js";
import Logo from "./Logo.jsx";

const EASE_IO = [0.77, 0, 0.18, 1];
const EASE = [0.2, 0.8, 0.2, 1];

/* Black screen counting 0 → 100, then slides up. */
export function Loader({ onDone, onSkip }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let t;
    const ctl = animate(0, 100, {
      duration: 1.7, ease: [0.33, 1, 0.68, 1],
      onUpdate: v => setN(Math.round(v)),
      onComplete: () => { t = setTimeout(onDone, 250); },
    });
    return () => { ctl.stop(); clearTimeout(t); };
  }, [onDone]);
  return (
    <motion.div className="loader" aria-hidden="true" onClick={onSkip}
      exit={{ y: "-100%" }} transition={{ duration: 1.05, ease: EASE_IO }}>
      <div className="who">
        <Logo size={56} color="#f3f3f3" draw delay={0.15} />
        <span>{CONFIG.name} — {CONFIG.title}</span>
      </div>
      <div className="count">{n}</div>
    </motion.div>
  );
}

/* Colourful lines rushing out from the centre. */
function Warp() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const COLORS = ["#ff5a5f", "#3ecf8e", "#4f7cff", "#ffb000", "#b06cff", "#1fb6ff", "#111111", "#ff7ab6", "#2ed3b7"];
    let W, H, raf;
    const size = () => { W = cv.width = window.innerWidth * dpr; H = cv.height = window.innerHeight * dpr; };
    size(); window.addEventListener("resize", size);
    const spawn = init => ({
      a: Math.random() * Math.PI * 2, d: init ? Math.random() * Math.max(W, H) * 0.6 : Math.random() * 40 * dpr,
      s: (0.6 + Math.random() * 2.2) * dpr, l: (20 + Math.random() * 90) * dpr,
      c: COLORS[(Math.random() * COLORS.length) | 0], w: (0.8 + Math.random() * 1.4) * dpr,
    });
    const P = Array.from({ length: 170 }, () => spawn(true));
    const frame = () => {
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, R = Math.hypot(cx, cy);
      ctx.lineCap = "round";
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        p.d += p.s * (1 + p.d / (220 * dpr));
        if (p.d > R + p.l) { P[i] = spawn(false); continue; }
        const cos = Math.cos(p.a), sin = Math.sin(p.a), len = p.l * (0.4 + p.d / R);
        ctx.globalAlpha = Math.min(1, p.d / (R * 0.35));
        ctx.strokeStyle = p.c; ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(cx + cos * p.d, cy + sin * p.d); ctx.lineTo(cx + cos * (p.d + len), cy + sin * (p.d + len)); ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };
    frame();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} />;
}

/* "welcome to my portfolio" typed over the warp. */
export function Intro({ typing, onDone, onSkip }) {
  const full = "welcome to\nmy portfolio";
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!typing) return;
    let t;
    if (i < full.length) t = setTimeout(() => setI(i + 1), i === 0 ? 700 : 55 + Math.random() * 60);
    else t = setTimeout(onDone, 1100);
    return () => clearTimeout(t);
  }, [typing, i, onDone]);
  const [l1, l2] = full.slice(0, i).split("\n");
  return (
    <motion.div className="intro" aria-hidden="true" onClick={onSkip}
      exit={{ opacity: 0, scale: 1.18 }} transition={{ duration: 1, ease: EASE }}>
      <Warp />
      <h1>
        {l1}{l2 !== undefined && <><br />{l2}</>}
        <motion.span className="caret" animate={{ opacity: [1, 1, 0, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.5, 0.5, 1] }} />
      </h1>
    </motion.div>
  );
}
