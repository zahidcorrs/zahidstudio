import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { PROJECTS } from "../data.js";
import Media, { Badge } from "./Media.jsx";

const EASE = [0.2, 0.8, 0.2, 1];
const SMOOTH = [0.16, 1, 0.3, 1];
/* Finger flick: carries on at exactly the speed the finger had, then slows down evenly. */
const FLING = 0.4; // seconds; higher = glides further
const flingEase = t => (1 - Math.exp(-5.5 * t)) / (1 - Math.exp(-5.5));
const fling = (mv, velocity) => {
  const to = mv.get() + velocity * FLING;
  animate(mv, to, { duration: 5.5 * FLING, ease: flingEase });
  return to;
};
const mod = (n, m) => ((n % m) + m) % m;

/* Fixed columns that fill the screen width; the grid only scrolls up and down.
   flat / radius shape the "drum": the middle band stays flat and tiles curl
   toward the viewer as they roll over the top and bottom edges.             */
function measure() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const cols = vw < 560 ? 2 : 4;
  const gap = vw < 560 ? 10 : vw < 1000 ? 14 : 18;
  const tileW = (vw - gap * (cols + 1)) / cols;
  const tileH = Math.round(tileW * 0.76);
  return {
    vw, vh, cols, gap, tileW, tileH, cw: tileW + gap, ch: tileH + gap,
    flat: vh * 0.275, radius: vh * 0.41, perspective: Math.max(vh * 1.15, 700),
  };
}
const startY = d => (d.vh - (3 * d.ch - d.gap)) / 2;

/* Where a tile sits on the drum, given its flat-layout centre (relative to screen centre). */
function drum(yc, d) {
  const s = Math.abs(yc) - d.flat;
  if (s <= 0) return { y: yc, z: 0, rot: 0 };
  const sign = Math.sign(yc);
  const t = Math.min(s / d.radius, Math.PI * 0.62);
  return { y: sign * (d.flat + d.radius * Math.sin(t)), z: d.radius * (1 - Math.cos(t)), rot: sign * t };
}

const Tile = memo(function Tile({ c, r, d, y, intro, onOpen, panned }) {
  const idx = mod(c + r * d.cols, PROJECTS.length);
  const p = PROJECTS[idx];
  const reduce = useReducedMotion();
  const transform = useTransform(y, Y => {
    const yc = r * d.ch + Y + d.tileH / 2 - d.vh / 2;
    const k = drum(yc, d);
    const top = d.vh / 2 + k.y - d.tileH / 2;
    return `translate3d(0px, ${top.toFixed(2)}px, ${k.z.toFixed(2)}px) rotateX(${k.rot.toFixed(4)}rad)`;
  });
  const open = e => { if (!panned.current) onOpen(idx, e.currentTarget.getBoundingClientRect()); };
  return (
    <motion.div className="tile-pos" style={{ left: d.gap + c * d.cw, width: d.tileW, height: d.tileH, transform }}>
      <motion.div
        className="tile" role="button" tabIndex={0} aria-label={`Open project: ${p.title}`}
        initial={intro && !reduce ? { opacity: 0, scale: 0.55 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: EASE, delay: intro ? intro.delay : 0 }}
        whileHover="hover" whileFocus="hover"
        onClick={open}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(e); } }}
      >
        <div className="tile-media">
          <motion.div className="tile-inner" variants={{ hover: { scale: 1.045 } }} transition={{ duration: 0.6, ease: EASE }}>
            <Media p={p} tile />
          </motion.div>
        </div>
        {p.thumb && p.thumb.badge && <Badge badge={p.thumb.badge} />}
        <motion.span className="label" initial={{ opacity: 0, y: 8 }}
          variants={{ hover: { opacity: 1, y: 0 } }} transition={{ duration: 0.35, ease: EASE }}>
          {p.title}
        </motion.span>
      </motion.div>
    </motion.div>
  );
});

export default function Grid({ onOpen, centerTick, onMove, disabled, scroll, side, touch }) {
  const [d, setD] = useState(measure);
  const y = useMotionValue(startY(d));
  const target = useRef(y.get()); // where wheel / keys are gliding to
  const [range, setRange] = useState(null);
  const [dragging, setDragging] = useState(false);
  const panned = useRef(false);
  const sideways = useRef(false); // this swipe goes left / right
  const introUntil = useRef(performance.now() + 1500);
  const introDelays = useRef(new Map());
  const stageRef = useRef(null);

  // rows that can be on screen, including the ones curling over the edges
  const update = useCallback(() => {
    const Y = y.get();
    if (scroll) scroll.set(Y);
    const reach = d.flat + d.radius * Math.PI * 0.62;
    const next = {
      r0: Math.floor((d.vh / 2 - reach - Y) / d.ch) - 1,
      r1: Math.ceil((d.vh / 2 + reach - Y) / d.ch),
    };
    setRange(prev => (prev && prev.r0 === next.r0 && prev.r1 === next.r1 ? prev : next));
  }, [d, y, scroll]);
  useMotionValueEvent(y, "change", update);
  useLayoutEffect(update, [update]);

  // keep the same spot in the grid when the window resizes
  useEffect(() => {
    const onResize = () => setD(prev => {
      const n = measure();
      if (n.ch === prev.ch) return n; // only the height changed (phone address bar): keep gliding
      y.stop();
      y.set((y.get() / prev.ch) * n.ch);
      target.current = y.get();
      return n;
    });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [y]);

  const glideTo = useCallback((to, duration = 0.7) => {
    target.current = to;
    animate(y, to, { duration, ease: SMOOTH });
  }, [y]);

  // name pill → glide back to the start
  useEffect(() => {
    if (centerTick) glideTo(startY(d), 1.1);
  }, [centerTick]); // eslint-disable-line react-hooks/exhaustive-deps

  // wheel / trackpad: eased so each notch glides instead of jumping
  useEffect(() => {
    const el = stageRef.current;
    const onWheel = e => {
      e.preventDefault();
      touch.current = false;
      const k = e.deltaMode === 1 ? 32 : 1;
      glideTo(target.current - e.deltaY * k);
      onMove();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [glideTo, onMove, touch]);

  // arrow / page keys
  useEffect(() => {
    const onKey = e => {
      if (disabled) return;
      const rows = { ArrowUp: 1, ArrowDown: -1, PageUp: 3, PageDown: -3 }[e.key];
      if (!rows) return;
      e.preventDefault();
      touch.current = false;
      glideTo(target.current + rows * d.ch, 0.6);
      onMove();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [d, disabled, glideTo, onMove, touch]);

  const tiles = [];
  if (range) {
    const inIntro = performance.now() < introUntil.current;
    for (let r = range.r0; r <= range.r1; r++) {
      for (let c = 0; c < d.cols; c++) {
        const key = `${c},${r}`;
        let intro = null;
        if (inIntro) {
          if (!introDelays.current.has(key)) {
            const dx = d.gap + c * d.cw + d.tileW / 2 - d.vw / 2, dy = r * d.ch + y.get() + d.tileH / 2 - d.vh / 2;
            introDelays.current.set(key, Math.hypot(dx, dy) / 1400);
          }
          intro = { delay: introDelays.current.get(key) };
        }
        tiles.push(<Tile key={key} c={c} r={r} d={d} y={y} intro={intro} onOpen={onOpen} panned={panned} />);
      }
    }
  }

  return (
    <motion.main
      ref={stageRef}
      className={`stage${dragging ? " dragging" : ""}`}
      aria-label="Projects — scroll, drag or use arrow keys to explore"
      aria-hidden={disabled || undefined}
      onPointerDownCapture={e => {
        touch.current = e.pointerType === "touch";
        // a finger that lands on a moving grid stops it; it shouldn't also open a project
        panned.current = touch.current && y.isAnimating() && Math.abs(target.current - y.get()) > 12;
        sideways.current = false;
        y.stop(); side.stop(); target.current = y.get();
      }}
      onPanStart={(_, info) => {
        panned.current = true; setDragging(true); onMove();
        sideways.current = touch.current && Math.abs(info.offset.x) > Math.abs(info.offset.y) * 1.2;
      }}
      onPan={(_, info) => {
        if (sideways.current) { side.set(side.get() + info.delta.x); return; }
        y.set(y.get() + info.delta.y); target.current = y.get();
      }}
      onPanEnd={(_, info) => {
        setDragging(false);
        if (sideways.current) { fling(side, info.velocity.x); return; }
        if (touch.current) { target.current = fling(y, info.velocity.y); return; }
        // momentum fling: glide in the direction of the release velocity
        glideTo(y.get() + info.velocity.y * 0.3, 0.9);
      }}
    >
      <div className="plane" style={{ perspective: d.perspective }}>{tiles}</div>
    </motion.main>
  );
}
