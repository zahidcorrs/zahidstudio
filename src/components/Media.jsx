import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/* Real media (video / image) or an animated CSS placeholder. */
export function Placeholder({ p, motif = p.motif }) {
  const [a, b, c] = p.colors || ["#eee", "#111", "#888"];
  const word = p.word || "MOTION";
  let inner = null;
  switch (motif) {
    case "orbit":
      inner = (<><i className="ring r1" /><i className="ring r2" /><i className="ring r3" /><i className="core" /></>);
      break;
    case "bars":
      inner = <div className="bars">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</div>;
      break;
    case "type":
      inner = <div className="marq">{[0, 1, 2, 3].map(i => <span key={i}>{word}</span>)}</div>;
      break;
    case "blob":
      inner = (<><i className="bl b1" /><i className="bl b2" /><i className="bl b3" /></>);
      break;
    case "grid":
      inner = <div className="dots">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</div>;
      break;
    case "sun":
      inner = (<><i className="rays" /><b className="word">{word}</b></>);
      break;
    case "frame":
      inner = (<>{[1, 2, 3, 4].map(i => <i key={i} className="fr" style={{ "--i": i }} />)}<i className="play" /></>);
      break;
    case "title":
      inner = (<>
        {p.kicker && <b className="kick">{p.kicker}</b>}
        <b className="big">{word}</b>
        {p.play && <i className="playbtn" />}
        <i className="tl">
          {[0, 25, 50, 75, 100].map(x => <i key={x} className="kf" style={{ left: `${x}%` }} />)}
          <i className="head" />
        </i>
      </>);
      break;
    default:
  }
  return <div className={`ph m-${motif}`} style={{ "--a": a, "--b": b, "--c": c }}>{inner}</div>;
}

/* Thumbnail slideshow: each new slide wipes up behind a band of brand stripes,
   with a slow push-in on whatever is showing. */
const WIPE = [0.77, 0, 0.18, 1];
function Slideshow({ thumb }) {
  const { slides, interval = 3200, stripes = ["#111", "#333"] } = thumb;
  const reduce = useReducedMotion();
  const [n, setN] = useState(0); // total slide changes so far
  const i = n % slides.length;
  useEffect(() => {
    if (reduce || slides.length < 2) return;
    const id = setInterval(() => setN(v => v + 1), interval);
    return () => clearInterval(id);
  }, [reduce, slides.length, interval]);
  const hold = interval / 1000 + 1.2;
  return (
    <div className="slides">
      <AnimatePresence initial={false}>
        <motion.img
          key={n} src={slides[i]} alt="" decoding="async" draggable={false}
          initial={{ clipPath: "inset(100% 0% 0% 0%)", scale: 1.18 }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: reduce ? 1 : 1.04 }}
          exit={{ opacity: 1, transition: { duration: 1 } }}
          transition={{ clipPath: { duration: 0.95, ease: WIPE }, scale: { duration: hold, ease: "linear" } }}
        />
      </AnimatePresence>
      {n > 0 ? (
        <motion.div
          key={`band-${n}`} className="slides-band" aria-hidden="true"
          style={{ background: `repeating-linear-gradient(90deg, ${stripes[0]} 0 14px, ${stripes[1]} 14px 28px)` }}
          initial={{ y: "0%" }} animate={{ y: "-700%" }}
          transition={{ duration: 1.05, ease: WIPE }}
        />
      ) : null}
    </div>
  );
}

/* Spinning starburst sticker, like the stars on the Zavre packs. */
function starPath(points = 12, outer = 50, inner = 38) {
  let d = "";
  for (let k = 0; k < points * 2; k++) {
    const r = k % 2 ? inner : outer, a = (Math.PI * k) / points - Math.PI / 2;
    d += `${k ? "L" : "M"}${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
  }
  return d + "Z";
}
const STAR = starPath();
export function Badge({ badge }) {
  return (
    <div className="badge" aria-label={badge.text}>
      <motion.svg viewBox="0 0 100 100" animate={{ rotate: 360 }} transition={{ duration: 12, ease: "linear", repeat: Infinity }}>
        <path d={STAR} fill={badge.color} />
      </motion.svg>
      <motion.span style={{ color: badge.ink }}
        animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity }}>
        {badge.text}
      </motion.span>
    </div>
  );
}

export default function Media({ p, controls = false, tile = false }) {
  if (tile && p.thumb && p.thumb.slides) return <Slideshow thumb={p.thumb} />;
  if (p.video)
    return <video src={p.video} poster={p.image || undefined} muted autoPlay loop playsInline preload="metadata" controls={controls} />;
  if (p.image) return <img src={p.image} alt="" loading="lazy" decoding="async" />;
  return <Placeholder p={p} />;
}
