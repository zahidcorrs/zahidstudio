import { memo, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Z, figure, pose } from "../theme.js";
import { LAYERS, SAILS, layout } from "../city.js";

/* The zahidstudio run cycle across the bottom of the screen, tied to scrolling.
   Scroll down → runs forward, scroll up → turns and runs back, stop → stands.
   On a phone: swipe up / down does the same, swipe left / right runs that way on the spot.
   The sun peeks over the houses on load, then rises slowly as the character runs.
   Art and rig ported from sites.google.com/view/zahidstudio.            */

const INK = Z.night, BG = "#ffffff";
const SCALE = 0.62;          // runner size in the scene (same as the original)
const CYCLE = 0.64;          // seconds per run cycle
const SUN_CYCLE = 120;       // seconds of running for the sun to rise fully and set again
const TOUCH_SMOOTH = 0.09;   // seconds; evens out the finger's uneven steps (higher = softer)
const TOUCH_HOLD = 0.25;     // seconds; how gently the run fades when the finger slows down

/* Amsterdam city in three depth layers (far → near), outline only. Edit them in src/city.js. */
const CITY = LAYERS.map(l => ({ ...l, ...layout(l) }));

function CityLayer({ layer, index, vw }) {
  const { k, opacity, items, period } = layer;
  const copies = Math.ceil(vw / (period * 0.85 * k)) + 2;
  return (
    <g transform={`translate(0 300) scale(${0.85 * k} ${k}) translate(0 -300)`} strokeOpacity={opacity}>
      <g data-k={`city${index}`}>
        {Array.from({ length: copies }, (_, c) => (
          <g key={c} transform={`translate(${c * period} 0)`}>
            {items.map((it, i) => (
              <g key={i} transform={`translate(${it.x - it.s.x0} 0)`}>
                <path d={it.s.d} vectorEffect="non-scaling-stroke" />
                {it.s.sails && (
                  <g transform={`translate(${it.s.sails[0]} ${it.s.sails[1]})`}>
                    <g>
                      <path d={SAILS} vectorEffect="non-scaling-stroke" />
                      <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur={`${9 + index * 3}s`} repeatCount="indefinite" />
                    </g>
                  </g>
                )}
              </g>
            ))}
          </g>
        ))}
      </g>
    </g>
  );
}
const easeOut = t => 1 - Math.pow(1 - t, 3);

function measure() {
  const W = window.innerWidth, mobile = W < 640;
  const H = mobile ? 140 : 170;       // px height of the strip
  const u = H / 420;                  // px per scene unit
  const vw = W / u;                   // scene width in units
  return { W, H, u, vw, mobile, m: (mobile ? 18 : 140) / u, rx: vw * (mobile ? 0.3 : 0.275), sx: vw * 0.62 };
}

function RunStrip({ scroll, side, touch, hidden }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const hiddenRef = useRef(hidden);
  hiddenRef.current = hidden;
  const [d, setD] = useState(measure);
  useEffect(() => {
    // the phone's address bar only changes the height: nothing to redo then
    const onResize = () => setD(prev => (prev.W === window.innerWidth ? prev : measure()));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const tlLen = d.vw - 2 * d.m;
  const ticks = Math.floor(tlLen / 20);

  useEffect(() => {
    const svg = ref.current;
    const $ = k => svg.querySelector(`[data-k="${k}"]`);
    const cities = CITY.map((_, i) => $(`city${i}`));
    const sun = $("sun"), st = $("st"), actor = $("actor"), rip = $("rip").children;
    const g1 = $("g1"), g2 = $("g2"), arc = $("arc"), run = $("run"), fr = $("fr"), ph = $("ph");
    const keys = [...svg.querySelectorAll("[data-key]")];
    const t0 = performance.now();
    let last = scroll.get(), lastSide = side.get(), prevNow = t0, vel = 0, pace = 0, s = 0, runK = 0, dir = 1, cityX = 0, raf = 0, dirty = true;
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
      if (Math.abs(nk - runK) > 0.0004) dirty = true;
      runK = nk;
      if (ds) { s += ds; cityX += dir * 100 * ds; dirty = true; }

      // sun: peeks over the houses when the page opens, then keeps rising slowly
      // while the character runs; at the top it slowly sets again, like a day.
      const dawn = easeOut(Math.min(1, Math.max(0, (rt - 0.4) / 3)));
      const day = (1 - Math.cos((2 * Math.PI * s) / SUN_CYCLE)) / 2;
      const rise = reduce ? 1 : 0.22 * dawn + 0.78 * day;
      sun.setAttribute("transform", `translate(${d.sx} ${430 - 262 * rise - 200})`);
      st.setAttribute("transform", `translate(0 ${reduce ? 0 : (rt * 24) % 28})`);

      if (dirty) {
        dirty = false;
        const phase = (s / CYCLE) % 1;
        CITY.forEach((l, i) => {
          const x = (cityX * l.speed) / l.k, P = l.period;
          cities[i].setAttribute("transform", `translate(${-(((x % P) + P) % P)} 0)`);
        });
        actor.setAttribute("transform", `translate(${d.rx} 0) scale(${dir} 1) translate(${-d.rx} 0)`);

        const place = (g, p, dx) => {
          g.setAttribute("transform", `translate(${d.rx + dx} 300) scale(${SCALE}) translate(0 -300)`);
        };
        const me = pose(phase, runK);
        run.innerHTML = figure(me, 0, INK, BG); place(run, me, 0);
        const ghostA = pose(phase - 0.16, runK), ghostB = pose(phase - 0.08, runK);
        // onion skins: 2nd = white figure with outline at 50%, 3rd (furthest back) = outline only at 10%
        g2.innerHTML = figure(ghostA, 4, INK, BG); place(g2, ghostA, -40);
        g1.innerHTML = figure(ghostB, 2, INK, BG); place(g1, ghostB, -20);
        const go = Math.min(1, runK * 1.6);
        g1.setAttribute("opacity", 0.5 * go); g2.setAttribute("opacity", 0.1 * go);

        // keyframe diamonds floating a little above each head
        const head = (p, dx) => [d.rx + dx + p.hx * SCALE, 300 + (p.hy - 300) * SCALE - 38];
        const H = [head(ghostA, -40), head(ghostB, -20), head(me, 0)];
        arc.innerHTML = H.map(([x, y], i) =>
          `<rect x="-6" y="-6" width="12" height="12" transform="translate(${x} ${y}) rotate(45)" fill="${i === 2 ? Z.pink : INK}" fill-opacity="${[0.1 * go, 0.5 * go, 1][i]}"/>`).join("");

        // ripples from the feet
        const fx = d.rx + pose(0).legA.ex * SCALE;
        for (let i = 0; i < 3; i++) {
          const tc = (Math.floor(s / 0.32) - i) * 0.32, a = s - tc, q = Math.min(a / 0.96, 1), es = 1 - Math.pow(1 - q, 3);
          const sc = 0.15 + es * 0.95;
          rip[i].setAttribute("transform", `translate(${fx - 100 * a} 301) scale(${sc})`);
          rip[i].setAttribute("stroke-opacity", (1 - q) * 0.85 * runK);
          rip[i].setAttribute("stroke-width", 4 / sc);
        }

        // timeline: playhead loops every 4 s of running, diamonds pop as it passes
        const loopT = ((s % 4) + 4) % 4;
        ph.setAttribute("transform", `translate(${d.m - 80 + (loopT / 4) * tlLen} 0)`);
        keys.forEach(k => {
          const f = +k.dataset.key, since = (loopT - f * 4 + 4) % 4;
          const hit = since < 0.24;
          k.setAttribute("fill", hit ? Z.pink : INK);
          k.setAttribute("fill-opacity", hit ? 1 : 0.55);
          k.setAttribute("transform", `scale(${hit ? 1.5 : 1}) rotate(45)`);
        });
        fr.textContent = `FRAME ${String(Math.floor(s * 25) % 1000).padStart(3, "0")} · 25 fps`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [scroll, side, touch, reduce, d, tlLen]);

  return (
    <svg ref={ref} className={`runstrip${hidden ? " off" : ""}`} style={{ height: d.H }}
      viewBox={`0 0 ${d.vw} 420`} preserveAspectRatio="xMidYMid meet"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <defs>
        <clipPath id="rs-sc"><circle cx="0" cy="200" r="120" /></clipPath>
        <clipPath id="rs-hz"><rect x="0" y="0" width={d.vw} height="299" /></clipPath>
        <clipPath id="rs-sr"><rect x="-130" y="206" width="260" height="130" /></clipPath>
        <linearGradient id="rs-fg" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".28" stopColor="#fff" stopOpacity="1" />
          <stop offset=".72" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="rs-fade" maskUnits="userSpaceOnUse" x="0" y="0" width={d.vw} height="420">
          <rect x="0" y="0" width={d.vw} height="420" fill="url(#rs-fg)" />
        </mask>
      </defs>
      <g clipPath="url(#rs-hz)">
        <g data-k="sun">
          <circle cx="0" cy="200" r="120" fill={Z.sun} />
          <g clipPath="url(#rs-sc)"><g clipPath="url(#rs-sr)">
            <g data-k="st" fill={BG}>
              {Array.from({ length: 6 }, (_, i) => <rect key={i} x="-130" y={182 + i * 28} width="260" height="10" />)}
            </g>
          </g></g>
        </g>
      </g>
      <g mask="url(#rs-fade)" fill="none" stroke={INK} strokeWidth="1.4">
        {CITY.map((l, i) => <CityLayer key={i} layer={l} index={i} vw={d.vw} />)}
      </g>
      <line x1="0" y1="300" x2={d.vw} y2="300" stroke={INK} strokeOpacity=".3" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />

      <g data-k="actor">
        <g data-k="rip" fill="none" stroke={Z.pink}><ellipse rx="72" ry="9" /><ellipse rx="72" ry="9" /><ellipse rx="72" ry="9" /></g>
        <g data-k="g2" /><g data-k="g1" /><g data-k="arc" /><g data-k="run" />
      </g>

      <g fill="none" stroke={Z.pink} strokeWidth="6" transform={`translate(${d.m - 90} -48)`}>
        <path className="zx" d="M90 60l20 20m0-20l-20 20" />
        <path className="zx" d="M125 60l20 20m0-20l-20 20" style={{ animationDelay: ".4s" }} />
        <path className="zx" d="M160 60l20 20m0-20l-20 20" style={{ animationDelay: ".8s" }} />
      </g>
      <text data-k="fr" x={d.m} y="352" fill={INK} fillOpacity=".55" fontFamily="Arial, sans-serif" fontWeight="bold"
        fontSize={11.5 / d.u}>FRAME 000 · 25 fps</text>
      <g>
        <line x1={d.m} y1="390" x2={d.m + tlLen} y2="390" stroke={INK} strokeOpacity=".3" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        {Array.from({ length: ticks + 1 }, (_, i) => (
          <line key={i} x1={d.m + i * 20} x2={d.m + i * 20} y1={i % 5 ? 374 : 366} y2="380"
            stroke={INK} strokeOpacity=".3" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map(f => (
          <g key={f} transform={`translate(${d.m + f * tlLen} 390)`}>
            <rect data-key={f} x="-10" y="-10" width="20" height="20" fill={INK} fillOpacity=".55" transform="rotate(45)" />
          </g>
        ))}
      </g>
      <path data-k="ph" d="M70 360h20v8l-6 6v36h-8v-36l-6-6z" fill={Z.pink} />
    </svg>
  );
}

export default memo(RunStrip);
