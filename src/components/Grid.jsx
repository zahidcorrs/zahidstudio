import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { PROJECTS } from "../data.js";
import Media from "./Media.jsx";

const EASE = [0.2, 0.8, 0.2, 1];
const mod = (n, m) => ((n % m) + m) % m;

function measure() {
  const vw = window.innerWidth, vh = window.innerHeight;
  let tileW = vw < 640 ? vw * 0.64 : vw < 1100 ? vw * 0.31 : Math.min(vw * 0.235, 440);
  const tileH = Math.round(tileW * 0.76);
  tileW = Math.round(tileW);
  const gap = vw < 640 ? 12 : 18;
  return { vw, vh, tileW, tileH, gap, cw: tileW + gap, ch: tileH + gap, cols: vw < 640 ? 1 : vw < 1100 ? 3 : 4 };
}
const centerOf = d => ({ x: (d.vw - (d.cols * d.cw - d.gap)) / 2, y: (d.vh - (3 * d.ch - d.gap)) / 2 });

function Tile({ c, r, d, intro, onOpen, panned }) {
  const idx = mod(c + r * 4, PROJECTS.length);
  const p = PROJECTS[idx];
  const reduce = useReducedMotion();
  const open = e => { if (!panned.current) onOpen(idx, e.currentTarget.getBoundingClientRect()); };
  return (
    <motion.div
      className="tile" role="button" tabIndex={0} aria-label={`Open project: ${p.title}`}
      style={{ left: c * d.cw, top: r * d.ch, width: d.tileW, height: d.tileH }}
      initial={intro && !reduce ? { opacity: 0, scale: 0.55 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, ease: EASE, delay: intro ? intro.delay : 0 }}
      whileHover="hover" whileFocus="hover"
      onClick={open}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(e); } }}
    >
      <div className="tile-media">
        <motion.div className="tile-inner" variants={{ hover: { scale: 1.045 } }} transition={{ duration: 0.6, ease: EASE }}>
          <Media p={p} />
        </motion.div>
      </div>
      <motion.span className="label" initial={{ opacity: 0, y: 8 }}
        variants={{ hover: { opacity: 1, y: 0 } }} transition={{ duration: 0.35, ease: EASE }}>
        {p.title}
      </motion.span>
    </motion.div>
  );
}

export default function Grid({ onOpen, centerTick, onMove, disabled }) {
  const [d, setD] = useState(measure);
  const x = useMotionValue(centerOf(d).x);
  const y = useMotionValue(centerOf(d).y);
  const [range, setRange] = useState(null);
  const [dragging, setDragging] = useState(false);
  const panned = useRef(false);
  const introUntil = useRef(performance.now() + 1500);
  const introDelays = useRef(new Map());
  const stageRef = useRef(null);

  const update = useCallback(() => {
    const X = x.get(), Y = y.get();
    const next = {
      c0: Math.floor(-X / d.cw) - 1, c1: Math.ceil((d.vw - X) / d.cw),
      r0: Math.floor(-Y / d.ch) - 1, r1: Math.ceil((d.vh - Y) / d.ch),
    };
    setRange(prev => (prev && prev.c0 === next.c0 && prev.c1 === next.c1 && prev.r0 === next.r0 && prev.r1 === next.r1 ? prev : next));
  }, [d, x, y]);
  useMotionValueEvent(x, "change", update);
  useMotionValueEvent(y, "change", update);
  useLayoutEffect(update, [update]);

  // keep the same spot in the grid when the window resizes
  useEffect(() => {
    const onResize = () => setD(prev => {
      const n = measure();
      x.set((x.get() / prev.cw) * n.cw); y.set((y.get() / prev.ch) * n.ch);
      return n;
    });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [x, y]);

  // name pill → glide back to the centre
  useEffect(() => {
    if (!centerTick) return;
    const t = centerOf(d);
    animate(x, t.x, { duration: 1, ease: EASE }); animate(y, t.y, { duration: 1, ease: EASE });
  }, [centerTick]); // eslint-disable-line react-hooks/exhaustive-deps

  const nudge = (mv, by) => { mv.stop(); animate(mv, mv.get() + by, { duration: 0.55, ease: EASE }); };

  // wheel / trackpad
  useEffect(() => {
    const el = stageRef.current;
    const onWheel = e => {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 32 : 1;
      x.stop(); y.stop();
      x.set(x.get() - (e.shiftKey ? e.deltaY : e.deltaX) * k);
      if (!e.shiftKey) y.set(y.get() - e.deltaY * k);
      onMove();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [x, y, onMove]);

  // arrow keys
  useEffect(() => {
    const onKey = e => {
      if (disabled) return;
      const m = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!m) return;
      e.preventDefault();
      if (m[0]) nudge(x, m[0] * d.cw); else nudge(y, m[1] * d.ch);
      onMove();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [d, disabled, x, y, onMove]); // eslint-disable-line react-hooks/exhaustive-deps

  const tiles = [];
  if (range) {
    const now = performance.now();
    const inIntro = now < introUntil.current;
    for (let r = range.r0; r <= range.r1; r++) {
      for (let c = range.c0; c <= range.c1; c++) {
        const key = `${c},${r}`;
        let intro = null;
        if (inIntro) {
          if (!introDelays.current.has(key)) {
            const dx = c * d.cw + x.get() + d.tileW / 2 - d.vw / 2, dy = r * d.ch + y.get() + d.tileH / 2 - d.vh / 2;
            introDelays.current.set(key, Math.hypot(dx, dy) / 1400);
          }
          intro = { delay: introDelays.current.get(key) };
        }
        tiles.push(<Tile key={key} c={c} r={r} d={d} intro={intro} onOpen={onOpen} panned={panned} />);
      }
    }
  }

  return (
    <motion.main
      ref={stageRef}
      className={`stage${dragging ? " dragging" : ""}`}
      aria-label="Projects — drag, scroll or use arrow keys to explore"
      aria-hidden={disabled || undefined}
      onPointerDownCapture={() => { panned.current = false; x.stop(); y.stop(); }}
      onPanStart={() => { panned.current = true; setDragging(true); onMove(); }}
      onPan={(_, info) => { x.set(x.get() + info.delta.x); y.set(y.get() + info.delta.y); }}
      onPanEnd={(_, info) => {
        setDragging(false);
        // momentum fling: glide in the direction of the release velocity
        animate(x, x.get() + info.velocity.x * 0.3, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
        animate(y, y.get() + info.velocity.y * 0.3, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
      }}
    >
      <motion.div className="plane" style={{ x, y }}>{tiles}</motion.div>
    </motion.main>
  );
}
