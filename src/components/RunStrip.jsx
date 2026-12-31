import { memo, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Z, drawFigure, pose } from "../theme.js";
import { LAYERS, SAILS, layout } from "../city.js";

/* The zahidstudio run cycle across the bottom of the screen, tied to scrolling.
   Scroll down → runs forward, scroll up → turns and runs back, stop → stands.
   On a phone: swipe up / down does the same, swipe left / right runs that way on the spot.
   The sun peeks over the houses on load, then rises slowly as the character runs.
   Art and rig ported from sites.google.com/view/zahidstudio.

   Everything is painted on one canvas, so each frame appears complete: phones can't show
   a half-updated character while swiping. */

const INK = Z.night, BG = "#ffffff";
const SCALE = 0.62;          // runner size in the scene (same as the original)
const CYCLE = 0.64;          // seconds per run cycle
const SUN_CYCLE = 120;       // seconds of running for the sun to rise fully and set again
const TOUCH_SMOOTH = 0.09;   // seconds; evens out the finger's uneven steps (higher = softer)
const TOUCH_HOLD = 0.25;     // seconds; how gently the run fades when the finger slows down

/* Amsterdam city in three depth layers (far → near), outline only. Edit them in src/city.js. */
const CITY = LAYERS.map(l => ({ ...l, ...layout(l) }));

/* One repeat of a city layer, painted once and then only moved sideways. */
const PAD = 6; // px around it, so lines on the edge aren't cut off
function cityTile(l, px, dpr) {
  const sx = 0.85 * l.k * px, sy = l.k * px, period = l.period * sx;
  const c = document.createElement("canvas");
  c.width = Math.ceil(period) + 2 * PAD; c.height = Math.ceil(301 * px) + PAD;
  const g = c.getContext("2d");
  g.lineCap = g.lineJoin = "round"; g.lineWidth = 1.4 * dpr; g.strokeStyle = INK; g.globalAlpha = l.opacity;
  const sails = [];
  l.items.forEach(({ x, s }) => {
    const ox = x - s.x0, p = new Path2D();
    p.addPath(new Path2D(s.d), new DOMMatrix([sx, 0, 0, sy, PAD + ox * sx, 300 * px - 300 * sy]));
    g.stroke(p);
    if (s.sails) sails.push([(ox + s.sails[0]) * sx, 300 * px + (s.sails[1] - 300) * sy]);
  });
  return { c, period, sx, sy, sails };
}
const easeOut = t => 1 - Math.pow(1 - t, 3);

function measure() {
  const W = window.innerWidth, mobile = W < 640, dpr = Math.min(window.devicePixelRatio || 1, 3);
  const H = mobile ? 140 : 170;       // px height of the strip
  const u = H / 420;                  // px per scene unit
  const vw = W / u;                   // scene width in units
  return { W, H, dpr, u, vw, mobile, m: (mobile ? 18 : 140) / u, rx: vw * (mobile ? 0.3 : 0.275), sx: vw * 0.62 };
}

function RunStrip({ scroll, side, touch, hidden }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const hiddenRef = useRef(hidden);
  hiddenRef.current = hidden;
  const kept = useRef({ s: 0, cityX: 0, dir: 1 }); // survives turning the phone, so the sun doesn't start over
  const [d, setD] = useState(measure);
  useEffect(() => {
    // the phone's address bar only changes the height: nothing to redo then
    const onResize = () => setD(prev => { const n = measure(); return prev.W === n.W && prev.dpr === n.dpr ? prev : n; });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const tlLen = d.vw - 2 * d.m;
  const ticks = Math.floor(tlLen / 20);

  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext("2d");
    const px = d.u * d.dpr; // canvas pixels per scene unit
    canvas.width = Math.round(d.W * d.dpr); canvas.height = Math.round(d.H * d.dpr);
    const tiles = CITY.map(l => cityTile(l, px, d.dpr));
    const sails = new Path2D(SAILS);
    const fade = ctx.createLinearGradient(0, 0, canvas.width, 0);
    [[0, 0], [0.28, 1], [0.72, 1], [1, 0]].forEach(([o, a]) => fade.addColorStop(o, `rgba(0,0,0,${a})`));
    // small spare canvas for the see-through ghosts (300 x 330 scene units, feet in the middle)
    const spare = document.createElement("canvas"), sg = spare.getContext("2d");
    spare.width = Math.ceil(300 * px); spare.height = Math.ceil(330 * px);
    const playhead = new Path2D("M70 360h20v8l-6 6v36h-8v-36l-6-6z");
    const scene = (x = 0, y = 0, sx = 1, sy = sx) => ctx.setTransform(px * sx, 0, 0, px * sy, px * x, px * y);
    const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const diamond = (x, y, size, color, alpha) => {
      const h = size / Math.SQRT2; // half the diagonal
      ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath();
      ctx.moveTo(x, y - h); ctx.lineTo(x + h, y); ctx.lineTo(x, y + h); ctx.lineTo(x - h, y); ctx.fill();
    };
    const t0 = performance.now();
    let last = scroll.get(), lastSide = side.get(), prevNow = t0, vel = 0, pace = 0, runK = 0, raf = 0, hiddenAt = 0;
    let { s, cityX, dir } = kept.current;
    const held = []; // arrow keys currently pressed: +1 = right, -1 = left
    const KEYS = { ArrowRight: 1, ArrowLeft: -1 };
    const onDown = e => {
      const k = KEYS[e.key];
      if (!k || hiddenRef.current || e.target.closest?.("input, textarea, [role=slider]")) return;
      e.preventDefault();
      touch.current = false;
      if (!held.includes(k)) held.push(k);
    };
    const onUp = e => { const i = held.indexOf(KEYS[e.key]); if (i >= 0) held.splice(i, 1); };
    const onBlur = () => { held.length = 0; };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);

    const paint = (clock, rt, rise) => {
      const phase = (s / CYCLE) % 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1; ctx.lineCap = ctx.lineJoin = "round";
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // city, far → near, with turning windmill sails; both ends fade out
      CITY.forEach((l, i) => {
        const tile = tiles[i], P = l.period, x = (cityX * l.speed) / l.k;
        for (let at = -(((x % P) + P) % P) * tile.sx; at < canvas.width; at += tile.period) {
          ctx.globalAlpha = 1;
          ctx.drawImage(tile.c, at - PAD, 0);
          ctx.globalAlpha = l.opacity; ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * d.dpr;
          const a = (2 * Math.PI * clock) / (9 + i * 3), cos = Math.cos(a), sin = Math.sin(a);
          tile.sails.forEach(([sx, sy]) => {
            const p = new Path2D();
            p.addPath(sails, new DOMMatrix([cos * tile.sx, sin * tile.sy, -sin * tile.sx, cos * tile.sy, at + sx, sy]));
            ctx.stroke(p);
          });
        }
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = fade; ctx.fillRect(0, 0, canvas.width, canvas.height);

      // sun, painted behind the city and cut off at the horizon
      ctx.globalCompositeOperation = "destination-over";
      scene();
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, d.vw, 299); ctx.clip();
      const sunY = 430 - 262 * rise - 200;
      ctx.save();
      ctx.beginPath(); ctx.arc(d.sx, sunY + 200, 120, 0, 2 * Math.PI); ctx.clip();
      ctx.beginPath(); ctx.rect(d.sx - 130, sunY + 206, 260, 130); ctx.clip();
      ctx.fillStyle = BG;
      for (let i = 0; i < 6; i++) ctx.fillRect(d.sx - 130, sunY + 182 + i * 28 + (reduce ? 0 : (rt * 24) % 28), 260, 10);
      ctx.restore();
      ctx.fillStyle = Z.sun; ctx.beginPath(); ctx.arc(d.sx, sunY + 200, 120, 0, 2 * Math.PI); ctx.fill();
      ctx.restore();
      ctx.globalCompositeOperation = "source-over";

      // ground
      ctx.globalAlpha = 0.3; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 / d.u;
      line(0, 300, d.vw, 300);

      // ripples from the feet (X = scene position, mirrored when running left)
      const X = dx => d.rx + dir * dx;
      const fx = pose(0).legA.ex * SCALE;
      ctx.strokeStyle = Z.pink; ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        const a = s - (Math.floor(s / 0.32) - i) * 0.32, q = Math.min(a / 0.96, 1), sc = 0.15 + easeOut(q) * 0.95;
        ctx.globalAlpha = (1 - q) * 0.85 * runK;
        ctx.beginPath(); ctx.ellipse(X(fx - 100 * a), 301, 72 * sc, 9 * sc, 0, 0, 2 * Math.PI); ctx.stroke();
      }

      // onion skins: 3rd (furthest back) = outline only at 10%, 2nd = white figure with outline at 50%
      const go = Math.min(1, runK * 1.6);
      const me = pose(phase, runK), ghostA = pose(phase - 0.16, runK), ghostB = pose(phase - 0.08, runK);
      const ghost = (p, mode, dx, alpha) => {
        if (alpha < 0.002) return;
        sg.setTransform(1, 0, 0, 1, 0, 0);
        sg.clearRect(0, 0, spare.width, spare.height);
        sg.lineCap = sg.lineJoin = "round";
        sg.setTransform(px * SCALE, 0, 0, px * SCALE, 150 * px, 300 * px - 300 * px * SCALE);
        drawFigure(sg, p, mode, INK, BG);
        ctx.setTransform(dir, 0, 0, 1, X(dx) * px, 0);
        ctx.globalAlpha = alpha;
        ctx.drawImage(spare, -150 * px, 0);
      };
      ghost(ghostA, 4, -40, 0.1 * go);
      ghost(ghostB, 2, -20, 0.5 * go);

      // keyframe diamonds floating a little above each head
      scene();
      [[ghostA, -40, INK, 0.1 * go], [ghostB, -20, INK, 0.5 * go], [me, 0, Z.pink, 1]].forEach(([p, dx, color, alpha]) =>
        diamond(X(dx + p.hx * SCALE), 300 + (p.hy - 300) * SCALE - 38, 12, color, alpha));

      // the runner
      ctx.lineCap = ctx.lineJoin = "round";
      scene(d.rx, 300 - 300 * SCALE, dir * SCALE, SCALE);
      drawFigure(ctx, me, 0, INK, BG);
      scene();

      // blinking ✕✕✕
      ctx.strokeStyle = Z.pink; ctx.lineWidth = 6;
      [0, 1, 2].forEach(i => {
        const b = clock - i * 0.4;
        ctx.globalAlpha = ((b / 1.2) % 1) < 0.3 ? 1 : 0.25;
        const x = d.m + i * 35;
        line(x, 12, x + 20, 32); line(x + 20, 12, x, 32);
      });

      // frame counter + timeline: playhead loops every 4 s of running, diamonds pop as it passes
      ctx.globalAlpha = 0.55; ctx.fillStyle = INK;
      ctx.font = `bold ${11.5 / d.u}px Arial, sans-serif`;
      ctx.fillText(`FRAME ${String(Math.floor(s * 25) % 1000).padStart(3, "0")} · 25 fps`, d.m, 352);
      ctx.globalAlpha = 0.3; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 / d.u;
      line(d.m, 390, d.m + tlLen, 390);
      ctx.lineWidth = 1.2 / d.u;
      for (let i = 0; i <= ticks; i++) line(d.m + i * 20, i % 5 ? 374 : 366, d.m + i * 20, 380);
      const loopT = s % 4;
      [0, 0.25, 0.5, 0.75, 1].forEach(f => {
        const hit = (loopT - f * 4 + 4) % 4 < 0.24;
        diamond(d.m + f * tlLen, 390, hit ? 30 : 20, hit ? Z.pink : INK, hit ? 1 : 0.55);
      });
      scene(d.m - 80 + (loopT / 4) * tlLen);
      ctx.globalAlpha = 1; ctx.fillStyle = Z.pink; ctx.fill(playhead);
    };

    const loop = now => {
      const rt = (now - t0) / 1000;

      // scroll → virtual time for the runner
      const cur = scroll.get();
      let dy = last - cur; last = cur;
      if (Math.abs(dy) > 600) dy = 0; // a jump, not a scroll
      // ← / → run the character on its own, without moving the grid
      // same top speed as ↑ / ↓ scrolling
      if (held.length && !hiddenRef.current) dy = held[held.length - 1] * 14;
      const curSide = side.get(), dx = curSide - lastSide; lastSide = curSide;
      const dt = Math.min(Math.max((now - prevNow) / 1000, 0.001), 0.1); prevNow = now;
      let speed, target, ds, nk;
      if (touch.current) {
        // Finger: positions arrive in uneven steps, so follow the averaged speed, measured in
        // real time (same pace on 60 and 120 Hz screens, and when the phone drops frames).
        const f = dt * 60; // how many 1/60 s steps this frame took
        vel += ((dy + dx) / f - vel) * (1 - Math.exp(-dt / TOUCH_SMOOTH));
        const v = Math.abs(vel);
        // quick to pick up speed, slower to let go, so a short dip doesn't interrupt the run
        pace += (v - pace) * (1 - Math.exp(-dt / (v > pace ? 0.05 : TOUCH_HOLD)));
        speed = pace;
        if (v > 0.6) dir = vel > 0 ? 1 : -1; // small wobbles don't turn the character
        const go = reduce || speed < 0.2 ? 0 : 1;
        target = go * Math.min(1, speed / 2);
        nk = runK + (target - runK) * (1 - Math.pow(target > runK ? 0.8 : 0.92, f));
        // slow swipes still get a lively step instead of slow motion
        ds = go * 0.035 * Math.min(1, Math.pow(speed / 9, 0.6)) * f;
      } else {
        vel = pace = 0;
        speed = Math.min(Math.abs(dy), 14);
        if (speed > 0.25) dir = dy > 0 ? 1 : -1;
        target = reduce ? 0 : Math.min(1, speed / 4);
        nk = runK + (target - runK) * (target > runK ? 0.2 : 0.06);
        ds = reduce ? 0 : Math.min(speed / 260, 0.035);
      }
      runK = nk;
      if (ds) { s += ds; cityX += dir * 100 * ds; kept.current = { s, cityX, dir }; }

      // sun: peeks over the houses when the page opens, then keeps rising slowly
      // while the character runs; at the top it slowly sets again, like a day.
      const dawn = easeOut(Math.min(1, Math.max(0, (rt - 0.4) / 3)));
      const day = (1 - Math.cos((2 * Math.PI * s) / SUN_CYCLE)) / 2;
      const rise = reduce ? 1 : 0.22 * dawn + 0.78 * day;

      // nothing to paint once a project page covers the strip and it has faded out
      hiddenAt = hiddenRef.current ? hiddenAt || now : 0;
      if (!hiddenAt || now - hiddenAt < 600) paint(now / 1000, rt, rise);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [scroll, side, touch, reduce, d, tlLen, ticks]);

  return <canvas ref={ref} className={`runstrip${hidden ? " off" : ""}`} style={{ height: d.H }} aria-hidden="true" />;
}

export default memo(RunStrip);
