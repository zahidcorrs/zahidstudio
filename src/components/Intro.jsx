import { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";
import { HOUSES, Z } from "../theme.js";

const EASE_IO = [0.77, 0, 0.18, 1];
const EASE = [0.2, 0.8, 0.2, 1];

/* ✕✕✕ that blink in turn, like on zahidstudio */
function Crosses({ size = 22 }) {
  return (
    <svg className="zxs" viewBox="88 58 94 24" style={{ height: size }} fill="none" stroke={Z.pink} strokeWidth="6" strokeLinecap="round">
      <path className="zx" d="M90 60l20 20m0-20l-20 20" />
      <path className="zx" d="M125 60l20 20m0-20l-20 20" style={{ animationDelay: ".4s" }} />
      <path className="zx" d="M160 60l20 20m0-20l-20 20" style={{ animationDelay: ".8s" }} />
    </svg>
  );
}

/* ── 1. film-leader countdown 3 · 2 · 1 ── */
const COUNT = 3, STEP = 0.85, TOTAL = COUNT * STEP;
function wedge(a) {
  if (a <= 0) return "";
  const r = 190, ang = a * Math.PI * 2;
  const x = r * Math.sin(ang), y = -r * Math.cos(ang);
  return `M0 0L0 ${-r}A${r} ${r} 0 ${a > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}Z`;
}

export function Loader({ onDone, onSkip }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    let tm;
    const ctl = animate(0, TOTAL, {
      duration: TOTAL, ease: "linear", onUpdate: setT,
      onComplete: () => { tm = setTimeout(onDone, 120); },
    });
    return () => { ctl.stop(); clearTimeout(tm); };
  }, [onDone]);
  const idx = Math.min(COUNT - 1, Math.floor(t / STEP));
  const local = Math.min(1, (t - idx * STEP) / STEP);
  const num = COUNT - idx;
  const a = local * Math.PI * 2;
  return (
    <motion.div className="loader" aria-hidden="true" onClick={onSkip}
      exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
      <div className="ld-top"><Crosses /><span>zahid studio</span></div>

      <svg className="leader" viewBox="-200 -200 400 400">
        <path d={wedge(local)} fill={Z.pink} fillOpacity=".22" />
        <line x1="0" y1="0" x2={190 * Math.sin(a)} y2={-190 * Math.cos(a)} stroke={Z.pink} strokeWidth="3" strokeLinecap="round" />
        <circle r="180" fill="none" stroke={Z.cream} strokeOpacity=".28" strokeWidth="3" />
        <circle r="150" fill="none" stroke={Z.cream} strokeOpacity=".14" strokeWidth="2" />
        <line x1="-200" y1="0" x2="200" y2="0" stroke={Z.cream} strokeOpacity=".14" strokeWidth="2" />
        <line x1="0" y1="-200" x2="0" y2="200" stroke={Z.cream} strokeOpacity=".14" strokeWidth="2" />
        <motion.text key={num} x="0" y="0" textAnchor="middle" dominantBaseline="central" className="ld-num"
          initial={{ opacity: 0, scale: 1.35 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: EASE }} style={{ transformOrigin: "0px 0px" }}>
          {num}
        </motion.text>
      </svg>

      <div className="ld-bottom">
        <span className="ld-frame">FRAME {String(Math.floor(t * 25)).padStart(3, "0")} · 25 fps</span>
        <div className="ld-tl">
          {[0, 1 / 3, 2 / 3, 1].map(f => (
            <i key={f} className={`kf${t / TOTAL >= f ? " on" : ""}`} style={{ left: `${f * 100}%` }} />
          ))}
          <b className="ph" style={{ left: `${(t / TOTAL) * 100}%` }} />
        </div>
      </div>
    </motion.div>
  );
}

/* ── 2. "welcome to the portfolio" over a sunrise ── */
const LINES = [["welcome", "to"], ["the", "portfolio"]];

export function Intro({ typing, onDone, onSkip }) {
  useEffect(() => {
    if (!typing) return;
    const tm = setTimeout(onDone, 3300);
    return () => clearTimeout(tm);
  }, [typing, onDone]);

  let n = 0;
  return (
    <motion.div className="intro" aria-hidden="true" onClick={onSkip}
      exit={{ y: "-100%" }} transition={{ duration: 1.05, ease: EASE_IO }}>
      <div className="ld-top"><Crosses /><span>zahid studio</span></div>

      <svg className="intro-scene" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice">
        <defs>
          <clipPath id="in-hz"><rect x="-600" y="0" width="2400" height="299" /></clipPath>
          <clipPath id="in-sc"><circle cx="600" cy="200" r="150" /></clipPath>
          <path id="in-hs" d={HOUSES} fill={Z.night} stroke={Z.cream} strokeOpacity=".2" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </defs>
        <g clipPath="url(#in-hz)">
          <motion.g initial={{ y: 290 }} animate={{ y: typing ? 0 : 290 }} transition={{ duration: 2.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}>
            <circle cx="600" cy="200" r="150" fill={Z.sun} />
            <g clipPath="url(#in-sc)">
              <g className="stripes" fill={Z.night}>
                {Array.from({ length: 7 }, (_, i) => <rect key={i} x="430" y={196 + i * 28} width="340" height="10" />)}
              </g>
            </g>
          </motion.g>
        </g>
        <g transform="translate(0 300) scale(.85 1) translate(0 -300)">
          {[-1, 0, 1, 2, 3].map(i => <use key={i} href="#in-hs" x={-40 + i * 600} />)}
        </g>
        <line x1="-600" y1="300" x2="1800" y2="300" stroke={Z.cream} strokeOpacity=".35" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>

      <h1 className="welcome">
        {LINES.map((words, li) => (
          <span className="line" key={li}>
            {words.map(w => (
              <span className={`word${w === "portfolio" ? " hot" : ""}`} key={w}>
                {[...w].map((ch, ci) => {
                  const i = n++;
                  return (
                    <motion.span key={ci} className="ch"
                      initial={{ y: "115%", rotate: 10 }} animate={typing ? { y: "0%", rotate: 0 } : { y: "115%", rotate: 10 }}
                      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.25 + i * 0.04 }}>
                      {ch}
                    </motion.span>
                  );
                })}
              </span>
            ))}
          </span>
        ))}
      </h1>
      <motion.div className="welcome-tl" initial={{ scaleX: 0 }} animate={{ scaleX: typing ? 1 : 0 }}
        transition={{ duration: 1.1, ease: EASE_IO, delay: 1.1 }}>
        {[0, 0.5, 1].map((f, i) => (
          <motion.i key={f} style={{ left: `${f * 100}%` }} initial={{ scale: 0 }} animate={{ scale: typing ? 1 : 0 }}
            transition={{ duration: 0.4, ease: EASE, delay: 1.3 + i * 0.35 }} />
        ))}
      </motion.div>
    </motion.div>
  );
}
