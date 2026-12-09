import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/* The zahidstudio run cycle, tied to scrolling.
   Dark Amsterdam skyline, low sun with stripes, pink runner with grey
   onion skins, ✕✕✕ and a keyframe timeline whose playhead runs through
   one cycle (contact · down · passing · up · contact).
   Scroll down → runs forward, scroll up → turns back, stop → stands.
   The runner is drawn in code; it can later be swapped for your own
   run-cycle drawings (a PNG sprite sheet), keeping the same logic.      */

const C = {
  bg: "#16171d", pink: "#ff6b8b", pinkDark: "#c4506e", xDim: "#5b2b3d",
  house: "#4b4c52", ground: "#6b6c70", sun: "#f5bf7a", cream: "#f3efe6",
  text: "#9d9ea3", ghost: "rgba(200,200,206,.55)", ghostKey: "#7a7b80",
};
const STRIDE = 130;   // px of scroll per full cycle (two steps)
const FRAMES = 16;    // drawings per cycle, for the frame counter
const lerp = (a, b, k) => a + (b - a) * k;

/* ── pose: joint angles (radians, 0 = straight down, + = forward) ── */
function legAngles(q) {
  const s = 2 * Math.PI * q;
  return { thigh: 0.58 * Math.sin(s), knee: 0.2 + 1.35 * Math.pow(Math.max(0, Math.cos(s)), 1.3) };
}
function pose(phase, run) {
  const a = legAngles(phase), b = legAngles(phase + 0.5);
  const s = 2 * Math.PI * phase;
  return {
    lean: lerp(0.02, 0.2, run),
    legA: { thigh: lerp(0.04, a.thigh, run), knee: lerp(0.06, a.knee, run) },
    legB: { thigh: lerp(-0.04, b.thigh, run), knee: lerp(0.06, b.knee, run) },
    armA: { upper: lerp(0.06, -0.8 * Math.sin(s), run), fore: lerp(0.25, 1.5, run) },
    armB: { upper: lerp(-0.06, 0.8 * Math.sin(s), run), fore: lerp(0.25, 1.5, run) },
  };
}

/* ── skyline in design units (ground = 0, sun top = 302), repeats every period ── */
function makeHouses() {
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const list = [];
  let x = 0;
  while (x < 1900) {
    const w = 60 + Math.round(rnd() * 14), h = 196 + Math.round(rnd() * 34);
    list.push({ x, w, h, type: Math.floor(rnd() * 4) });
    x += w + 22;
  }
  return { list, period: x };
}
function housePath(ctx, x, g, w, h, type, s) {
  const top = g - h;
  ctx.moveTo(x, g);
  if (type === 0) {                                   // flat, cut corner
    const c = w * 0.16;
    ctx.lineTo(x, top); ctx.lineTo(x + w - c, top); ctx.lineTo(x + w, top + c * 1.5);
  } else if (type === 1) {                            // arched
    const t = top + 24 * s;
    ctx.lineTo(x, t + w / 2); ctx.arc(x + w / 2, t + w / 2, w / 2, Math.PI, 0);
  } else if (type === 2) {                            // raised neck
    const sh = top + 26 * s;
    ctx.lineTo(x, sh); ctx.lineTo(x + w * 0.28, sh); ctx.lineTo(x + w * 0.28, top);
    ctx.lineTo(x + w * 0.72, top); ctx.lineTo(x + w * 0.72, sh); ctx.lineTo(x + w, sh);
  } else {                                            // pointed gable
    ctx.lineTo(x, top + w * 0.5); ctx.lineTo(x + w / 2, top); ctx.lineTo(x + w, top + w * 0.5);
  }
  ctx.lineTo(x + w, g);
}

/* ── runner: polylines + head, drawn solid (pink) or as an onion skin (grey outline) ── */
function runnerShape(x, ground, P, dir, f) {
  const seg = (sx, sy, a1, l1, a2, l2) => {
    const x1 = sx + Math.sin(a1) * l1 * dir, y1 = sy + Math.cos(a1) * l1;
    return [[sx, sy], [x1, y1], [x1 + Math.sin(a2) * l2 * dir, y1 + Math.cos(a2) * l2]];
  };
  const T = 17 * f, S = 17 * f, B = 19 * f, U = 11 * f, F = 10 * f;
  const foot = l => Math.cos(l.thigh) * T + Math.cos(l.thigh - l.knee) * S;
  const hipY = ground - Math.max(foot(P.legA), foot(P.legB)) - 2.4 * f;
  const nx = x + Math.sin(P.lean) * B * dir, ny = hipY - Math.cos(P.lean) * B;
  return {
    far: [seg(x, hipY, P.legB.thigh, T, P.legB.thigh - P.legB.knee, S), seg(nx, ny + 2 * f, P.armB.upper, U, P.armB.upper + P.armB.fore, F)],
    body: [[x, hipY], [nx, ny]],
    near: [seg(x, hipY, P.legA.thigh, T, P.legA.thigh - P.legA.knee, S), seg(nx, ny + 2 * f, P.armA.upper, U, P.armA.upper + P.armA.fore, F)],
    head: [nx + Math.sin(P.lean) * 8 * f * dir, ny - 8.5 * f, 6.2 * f],
  };
}
function line(ctx, pts) { ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke(); }
function diamond(ctx, x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill(); }

function drawRunner(ctx, sh, f, ghost, alpha) {
  const limbW = 5.4 * f, bodyW = 6.2 * f;
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.globalAlpha = alpha;
  const parts = [...sh.far.map(p => [p, limbW, C.pinkDark]), [sh.body, bodyW, C.pink], ...sh.near.map(p => [p, limbW, C.pink])];
  const [hx, hy, hr] = sh.head;
  if (ghost) {
    // outline look: light stroke, then a darker core
    ctx.strokeStyle = C.ghost;
    parts.forEach(([p, w]) => { ctx.lineWidth = w + 2; line(ctx, p); });
    ctx.fillStyle = C.ghost; ctx.beginPath(); ctx.arc(hx, hy, hr + 1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(22,23,29,.82)"; ctx.fillStyle = "rgba(22,23,29,.82)";
    parts.forEach(([p, w]) => { ctx.lineWidth = Math.max(0.5, w - 2); line(ctx, p); });
    ctx.beginPath(); ctx.arc(hx, hy, Math.max(0.5, hr - 1), 0, Math.PI * 2); ctx.fill();
  } else {
    parts.forEach(([p, w, col]) => { ctx.strokeStyle = col; ctx.lineWidth = w; line(ctx, p); });
    ctx.fillStyle = C.pink; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export default function RunStrip({ scroll, hidden }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    const { list: houses, period } = makeHouses();
    let W = 0, H = 0, dpr = 1;
    let last = scroll.get(), dist = 0, phase = 0.3, cycles = 0, run = 0, dir = 1, dirty = true, raf = 0;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      dirty = true;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      const G = H - (H > 140 ? 56 : 46);          // ground line
      const s = (G - 8) / 302;                    // design units → px
      const f = 2.7 * s;                          // runner scale
      const L = W * 0.04, R = W * 0.96;           // scene edges
      const rx = W * 0.3;                         // runner x
      const sx = W * 0.465;                       // sun x

      // sun (fixed: it's far away), with dark stripes across its lower half
      ctx.fillStyle = C.sun;
      ctx.beginPath(); ctx.arc(sx, G - 160 * s, 142 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.bg;
      [[135, 8], [100, 9], [65, 10], [35, 12]].forEach(([y, h]) => ctx.fillRect(sx - 150 * s, G - y * s - h * s / 2, 300 * s, h * s));
      ctx.fillRect(sx - 150 * s, G, 300 * s, 30 * s);

      // skyline (parallax), clipped to the scene
      ctx.save();
      ctx.beginPath(); ctx.rect(L, 0, R - L, G); ctx.clip();
      const P = period * s, off = (((dist * 0.35) % P) + P) % P;
      ctx.fillStyle = C.bg; ctx.strokeStyle = C.house; ctx.lineWidth = Math.max(1.2, 2.6 * s); ctx.lineJoin = "miter";
      for (let rep = -1; rep <= Math.ceil(W / P) + 1; rep++) {
        for (const hs of houses) {
          const x = (hs.x * s) + rep * P - off, w = hs.w * s;
          if (x > R || x + w < L) continue;
          ctx.beginPath(); housePath(ctx, x, G, w, hs.h * s, hs.type, s); ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();

      // ground
      ctx.strokeStyle = C.ground; ctx.lineWidth = Math.max(1.2, 2.6 * s);
      ctx.beginPath(); ctx.moveTo(L, G); ctx.lineTo(R, G); ctx.stroke();

      // ✕✕✕
      const xs = Math.max(8, 10 * s * 3), x0 = W * 0.1;
      ctx.lineCap = "round"; ctx.lineWidth = Math.max(2.4, xs * 0.26);
      [C.xDim, C.pink, C.xDim].forEach((col, i) => {
        const cx = x0 + i * xs * 1.45, cy = 12 + xs / 2;
        ctx.strokeStyle = col;
        ctx.beginPath(); ctx.moveTo(cx - xs / 2, cy - xs / 2); ctx.lineTo(cx + xs / 2, cy + xs / 2);
        ctx.moveTo(cx + xs / 2, cy - xs / 2); ctx.lineTo(cx - xs / 2, cy + xs / 2); ctx.stroke();
      });

      // shadows, onion skins, runner, keys above the heads
      const ghosts = run > 0.15 ? [[0.14, 46], [0.07, 22]] : [];
      ctx.lineWidth = Math.max(1.2, 3 * s);
      if (ghosts.length) {
        ctx.strokeStyle = "rgba(255,107,139,.35)";
        ctx.beginPath(); ctx.ellipse(rx - dir * 40 * s, G + 3 * s, 68 * s, 9 * s, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = C.pink;
      ctx.beginPath(); ctx.ellipse(rx, G + 3 * s, 70 * s, 9 * s, 0, 0, Math.PI * 2); ctx.stroke();

      ghosts.forEach(([back, dx], i) => {
        const sh = runnerShape(rx - dir * dx * s, G, pose(phase - back, run), dir, f);
        drawRunner(ctx, sh, f, true, i ? 0.95 : 0.7);
        ctx.fillStyle = C.ghostKey; diamond(ctx, sh.head[0], sh.head[1] - sh.head[2] - 9 * s * 2.2, 6 * s * 1.6);
      });
      const me = runnerShape(rx, G, pose(phase, run), dir, f);
      drawRunner(ctx, me, f, false, 1);
      ctx.fillStyle = C.pink; diamond(ctx, me.head[0], me.head[1] - me.head[2] - 9 * s * 2.2, 6 * s * 1.6);

      // frame counter + one-cycle keyframe timeline
      const tx0 = W * 0.1, tx1 = W * 0.9, ty = G + (H - G) * 0.66;
      const frame = Math.floor((cycles + phase) * FRAMES);
      ctx.font = `700 ${H > 140 ? 12 : 11}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
      ctx.fillStyle = C.text; ctx.textBaseline = "alphabetic";
      ctx.fillText(`FRAME ${String(frame % 1000).padStart(3, "0")} · 25 fps`, tx0, G + (H - G) * 0.4);

      ctx.strokeStyle = C.ground; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(tx0, ty); ctx.lineTo(tx1, ty); ctx.stroke();
      const n = 52;
      ctx.lineWidth = 1;
      for (let i = 0; i <= n; i++) {
        const x = tx0 + ((tx1 - tx0) * i) / n;
        ctx.beginPath(); ctx.moveTo(x, ty - (i % 5 === 0 ? 11 : 7)); ctx.lineTo(x, ty - 3); ctx.stroke();
      }
      ctx.fillStyle = C.cream;
      for (let k = 0; k <= 4; k++) diamond(ctx, tx0 + ((tx1 - tx0) * k) / 4, ty, 6);
      const px = tx0 + (tx1 - tx0) * phase;
      ctx.fillStyle = C.pink;
      ctx.fillRect(px - 2, ty - 13, 4, 23);
      ctx.beginPath(); ctx.moveTo(px - 7, ty - 16); ctx.lineTo(px + 7, ty - 16); ctx.lineTo(px + 4, ty - 11); ctx.lineTo(px - 4, ty - 11); ctx.closePath(); ctx.fill();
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
