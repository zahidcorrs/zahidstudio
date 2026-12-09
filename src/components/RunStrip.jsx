import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/* A run cycle tied to scrolling, over a parallax Amsterdam skyline.
   Scroll down → runs forward, scroll up → turns and runs back,
   stop → eases into a standing pose. The ground is a timeline ruler
   whose keyframe diamonds light up as the runner passes them.

   The runner is drawn in code for now; it can later be swapped for your
   own run-cycle drawings (a PNG sprite sheet), keeping the same logic.  */

const ACCENT = "#ff5b2e";
const INK = "17,17,17";
const STRIDE = 130;   // px of scroll per full cycle (two steps)
const FRAMES = 16;    // drawings per cycle, for the frame counter
const POSES = ["contact", "down", "passing", "up"];
const lerp = (a, b, k) => a + (b - a) * k;

/* ── pose: joint angles (radians, 0 = straight down, + = forward) ── */
function legAngles(q) {
  const s = 2 * Math.PI * q;
  return { thigh: 0.58 * Math.sin(s), knee: 0.2 + 1.35 * Math.pow(Math.max(0, Math.cos(s)), 1.3) };
}
function pose(phase, run) {
  const a = legAngles(phase), b = legAngles(phase + 0.5);
  const s = 2 * Math.PI * phase;
  const k = run;
  return {
    lean: lerp(0.02, 0.2, k),
    legA: { thigh: lerp(0.04, a.thigh, k), knee: lerp(0.06, a.knee, k) },
    legB: { thigh: lerp(-0.04, b.thigh, k), knee: lerp(0.06, b.knee, k) },
    armA: { upper: lerp(0.06, -0.8 * Math.sin(s), k), fore: lerp(0.25, 1.5, k) },
    armB: { upper: lerp(-0.06, 0.8 * Math.sin(s), k), fore: lerp(0.25, 1.5, k) },
  };
}

/* ── skyline: canal houses with different gables, repeating every PERIOD px ── */
const PERIOD = 1040;
function makeHouses() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const list = [];
  for (let x = 0; x < PERIOD;) {
    const w = 26 + Math.round(rnd() * 20), h = 24 + Math.round(rnd() * 22);
    list.push({ x, w, h, type: Math.floor(rnd() * 4), win: rnd() > 0.35 });
    x += w + 4 + Math.round(rnd() * 6);
  }
  return list;
}
function housePath(ctx, x, g, hs) {
  const { w, h, type } = hs, top = g - h;
  ctx.moveTo(x, g); ctx.lineTo(x, top);
  if (type === 0) { ctx.lineTo(x + w / 2, top - w * 0.45); ctx.lineTo(x + w, top); }          // pointed
  else if (type === 1) {                                                                       // stepped
    const st = w / 6;
    ctx.lineTo(x + st, top); ctx.lineTo(x + st, top - 5); ctx.lineTo(x + 2 * st, top - 5); ctx.lineTo(x + 2 * st, top - 10);
    ctx.lineTo(x + 4 * st, top - 10); ctx.lineTo(x + 4 * st, top - 5); ctx.lineTo(x + 5 * st, top - 5); ctx.lineTo(x + 5 * st, top); ctx.lineTo(x + w, top);
  } else if (type === 2) {                                                                     // bell
    ctx.quadraticCurveTo(x + w * 0.1, top - 10, x + w * 0.3, top - 12);
    ctx.lineTo(x + w * 0.3, top - 16); ctx.lineTo(x + w * 0.7, top - 16); ctx.lineTo(x + w * 0.7, top - 12);
    ctx.quadraticCurveTo(x + w * 0.9, top - 10, x + w, top);
  } else { ctx.lineTo(x + w, top); }                                                           // flat
  ctx.lineTo(x + w, g);
}

/* ── runner drawing ── */
function limb(ctx, x, y, a1, l1, a2, l2) {
  const x1 = x + Math.sin(a1) * l1, y1 = y + Math.cos(a1) * l1;
  const x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  return y2;
}
function footY(l) { return Math.cos(l.thigh) * 17 + Math.cos(l.thigh - l.knee) * 17; }
function drawRunner(ctx, x, ground, P, dir, color, farAlpha) {
  ctx.save();
  ctx.translate(x, 0); ctx.scale(dir, 1);
  const hipY = ground - Math.max(footY(P.legA), footY(P.legB)) - 1.5;
  const neckX = Math.sin(P.lean) * 19, neckY = hipY - Math.cos(P.lean) * 19;
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = color; ctx.fillStyle = color;
  // far limbs
  ctx.globalAlpha = farAlpha; ctx.lineWidth = 4.2;
  limb(ctx, 0, hipY, P.legB.thigh, 17, P.legB.thigh - P.legB.knee, 17);
  limb(ctx, neckX, neckY + 2, P.armB.upper, 11, P.armB.upper + P.armB.fore, 10);
  // body
  ctx.globalAlpha = 1; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(neckX, neckY); ctx.stroke();
  ctx.beginPath(); ctx.arc(neckX + Math.sin(P.lean) * 8, neckY - 8, 5.6, 0, Math.PI * 2); ctx.fill();
  // near limbs
  ctx.lineWidth = 4.6;
  limb(ctx, 0, hipY, P.legA.thigh, 17, P.legA.thigh - P.legA.knee, 17);
  limb(ctx, neckX, neckY + 2, P.armA.upper, 11, P.armA.upper + P.armA.fore, 10);
  ctx.restore();
}

export default function RunStrip({ scroll, hidden }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    const houses = makeHouses();
    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      dirty = true;
    };
    let last = scroll.get(), dist = 0, phase = 0.3, cycles = 0, run = 0, dir = 1, dirty = true, raf = 0;
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const g = H - 30;
      const rx = Math.max(W * 0.3, 150);

      // sun (infinitely far, so it doesn't move)
      const sx = W * 0.62, sr = 50;
      ctx.fillStyle = "#ffcf86";
      ctx.beginPath(); ctx.arc(sx, g, sr, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 4; i++) ctx.fillRect(sx - sr, g - 8 - i * 9, sr * 2, 2.4);

      // skyline (slow parallax)
      const off = ((dist * 0.35) % PERIOD + PERIOD) % PERIOD;
      ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(${INK},.22)`; ctx.fillStyle = "#fff";
      for (let rep = -1; rep <= Math.ceil(W / PERIOD); rep++) {
        for (const hs of houses) {
          const x = hs.x + rep * PERIOD - off;
          if (x > W || x + hs.w < 0) continue;
          ctx.beginPath(); housePath(ctx, x, g, hs); ctx.fill(); ctx.stroke();
          if (hs.win) { ctx.strokeRect(x + hs.w * 0.3, g - hs.h * 0.62, hs.w * 0.4, hs.h * 0.28); }
        }
      }

      // ground line + timeline ruler (moves at foot speed)
      ctx.strokeStyle = `rgba(${INK},.3)`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, g + 0.5); ctx.lineTo(W, g + 0.5); ctx.stroke();
      const tick = 13, gOff = ((dist % tick) + tick) % tick;
      const base = Math.floor(dist / tick);
      ctx.strokeStyle = `rgba(${INK},.22)`;
      for (let i = -1, x = -gOff; x < W + tick; i++, x += tick) {
        const n = base + i + 1;
        const key = ((n % 8) + 8) % 8 === 0;
        if (key) {
          const near = Math.abs(x - rx) < 10;
          ctx.fillStyle = near ? ACCENT : `rgba(${INK},.35)`;
          const s = near ? 4.6 : 3.4;
          ctx.beginPath(); ctx.moveTo(x, g + 9 - s); ctx.lineTo(x + s, g + 9); ctx.lineTo(x, g + 9 + s); ctx.lineTo(x - s, g + 9); ctx.fill();
        } else {
          ctx.beginPath(); ctx.moveTo(x, g + 6); ctx.lineTo(x, g + (n % 4 === 0 ? 12 : 9)); ctx.stroke();
        }
      }

      // onion skins, then the runner
      if (run > 0.15) {
        [0.14, 0.07].forEach((back, i) => {
          drawRunner(ctx, rx - dir * (i ? 6 : 12), g, pose(phase - back, run), dir, `rgba(${INK},${i ? 0.16 : 0.08})`, 1);
        });
      }
      drawRunner(ctx, rx, g, pose(phase, run), dir, ACCENT, 0.45);

      // frame counter + pose name
      const frame = Math.floor((cycles + phase) * FRAMES);
      const name = run < 0.25 ? "hold" : POSES[Math.floor((((phase * 2) % 1) * 4)) % 4];
      ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillStyle = `rgba(${INK},.5)`;
      ctx.fillText(`FRAME ${String(frame % 10000).padStart(4, "0")} · 25 fps · ${name}`, rx - 34, g + 25);
    };

    const loop = () => {
      const now = scroll.get();
      let d = last - now; last = now;
      if (Math.abs(d) > 600) d = 0; // a jump, not a scroll
      const speed = Math.min(Math.abs(d), 14);
      if (speed > 0.25) dir = d > 0 ? 1 : -1;
      if (d) { dist += d; dirty = true; }
      const target = reduce ? 0 : Math.min(1, speed / 5);
      const nextRun = run + (target - run) * (target > run ? 0.25 : 0.08);
      if (Math.abs(nextRun - run) > 0.0005) dirty = true;
      run = nextRun;
      if (!reduce && speed) {
        phase += speed / STRIDE;
        if (phase >= 1) { phase -= 1; cycles++; }
      }
      if (dirty) { draw(); dirty = false; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [scroll, reduce]);

  return <canvas ref={ref} className={`runstrip${hidden ? " off" : ""}`} aria-hidden="true" />;
}
