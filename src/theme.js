/* zahidstudio art: colours, canal houses and the run-cycle rig,
   ported from the animation on sites.google.com/view/zahidstudio. */

export const Z = {
  night: "#16161F",
  cream: "#F4F1EA",
  pink: "#FF6F91",
  pinkDark: "#B94D69",
  sun: "#F6BE78",
};

/* 600-unit wide row of canal houses, ground at y = 300 */
export const HOUSES =
  "M10 300V150q30-40 60 0v150M90 300V130h20v-20h30v20h20v170M180 300V140l30-30 30 30v160M260 300V120h60l10 20v160M350 300V150q25-35 50 0v150M420 300V130h20v-20h30v20h20v170M510 300V140l30-30 30 30v160";

/* ── run cycle: 8 keys per cycle, [thigh angle, knee bend] in degrees ── */
const LEG = [[-35, 10], [-15, 42], [8, 25], [38, 12], [30, 78], [5, 118], [-40, 108], [-55, 58]];
const BOB = [0, 7, 1, -8, 0, 7, 1, -8];
const K = 8;
const lerp = (a, b, k) => a + (b - a) * k;
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function S(arr, ph, j) {
  const f = ph * K, i = Math.floor(f), t = f - i;
  const g = k => { const v = arr[((k % K) + K) % K]; return j == null ? v : v[j]; };
  return cr(g(i - 1), g(i), g(i + 1), g(i + 2), t);
}
const v = (a, l) => { a *= Math.PI / 180; return [-Math.sin(a) * l, Math.cos(a) * l]; };
/* a limb as one smooth quadratic curve through the knee/elbow */
function limb(x, y, a1, l1, a2, l2) {
  const k = v(a1, l1), e = v(a1 + a2, l2);
  const kx = x + k[0], ky = y + k[1], ex = kx + e[0], ey = ky + e[1];
  return { d: `M${x} ${y}Q${1.5 * kx - (x + ex) / 4} ${1.5 * ky - (y + ey) / 4} ${ex} ${ey}`, ex, ey };
}

/* run = 0 → standing, 1 → full run */
export function pose(ph, run = 1) {
  ph = ((ph % 1) + 1) % 1;
  const pb = (ph + 0.5) % 1;
  const A0 = lerp(4, S(LEG, ph, 0), run), A1 = lerp(6, S(LEG, ph, 1), run);
  const B0 = lerp(-4, S(LEG, pb, 0), run), B1 = lerp(6, S(LEG, pb, 1), run);
  const y = lerp(209, 212 + S(BOB, ph), run);
  const lean = lerp(-4, -14, run), elbow = lerp(-20, -82, run);
  const n = v(lean, 62); n[1] = -n[1];
  const nx = n[0], ny = y + n[1], sx = nx * 0.85, sy = y + n[1] * 0.85;
  const c = v(lean, 94); c[1] = -c[1];
  return {
    legA: limb(0, y, A0, 46, A1, 46), legB: limb(0, y, B0, 46, B1, 46),
    armA: limb(sx, sy, -A0 * 1.1, 32, elbow, 30), armB: limb(sx, sy, -B0 * 1.1, 32, elbow, 30),
    torso: `M0 ${y}Q${nx * 0.4 - 6} ${y + n[1] * 0.5} ${nx} ${ny}`,
    hx: c[0], hy: y + c[1],
  };
}

/* SVG markup for one figure.
   mode 0 = runner (with an even white outline), 3 = onion skin: the same figure without outline,
   drawn inside a group whose opacity sets how see-through it is.
   (1 / 2 = the old grey onion skins from the dark-background version.)
   ink = colour of the grey onion skins, bg = page colour (used for outlines). */
const LINE = 3; // white outline thickness on each side, same for head, body, arms and legs
export function figure(p, mode, ink, bg) {
  let h = "";
  const P = (d, c, w, o) => { h += `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"${o ? ` stroke-opacity="${o}"` : ""}/>`; };
  if (mode === 0 || mode === 3) {
    if (mode === 0) {
      [[p.armB.d, 18], [p.legB.d, 21], [p.torso, 34], [p.legA.d, 21], [p.armA.d, 18]].forEach(([d, w]) => P(d, bg, w + 2 * LINE));
      h += `<circle cx="${p.hx}" cy="${p.hy}" r="${22 + LINE}" fill="${bg}"/>`;
    }
    P(p.armB.d, Z.pinkDark, 18); P(p.legB.d, Z.pinkDark, 21); P(p.torso, Z.pink, 34);
    h += `<circle cx="${p.hx}" cy="${p.hy}" r="22" fill="${Z.pink}"/>`;
    if (mode === 0) { P(p.legA.d, bg, 21 + 2 * LINE); P(p.armA.d, bg, 18 + 2 * LINE); }
    P(p.legA.d, Z.pink, 21); P(p.armA.d, Z.pink, 18);
  } else if (mode === 4) {
    // outline only: a hollow silhouette (inside is see-through), cut out with a mask
    const parts = [[p.armB.d, 18], [p.legB.d, 21], [p.torso, 34], [p.legA.d, 21], [p.armA.d, 18]];
    const id = "ghost-outline";
    let m = "";
    parts.forEach(([d, w]) => { m += `<path d="${d}" stroke="#fff" stroke-width="${w + 4}" fill="none"/>`; });
    m += `<circle cx="${p.hx}" cy="${p.hy}" r="24" fill="#fff"/>`;
    parts.forEach(([d, w]) => { m += `<path d="${d}" stroke="#000" stroke-width="${w - 2}" fill="none"/>`; });
    m += `<circle cx="${p.hx}" cy="${p.hy}" r="21" fill="#000"/>`;
    h += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-250" y="0" width="500" height="400">${m}</mask>`;
    h += `<rect x="-250" y="0" width="500" height="400" fill="${ink}" mask="url(#${id})"/>`;
  } else {
    [p.armB.d, p.legB.d, p.torso, p.legA.d, p.armA.d].forEach((d, i) => {
      const w = i === 2 ? 34 : i % 2 ? 21 : 18;
      if (mode === 1) P(d, ink, w, 0.14);
      else { P(d, ink, w + 3, 0.3); P(d, bg, w - 3); }
    });
    h += mode === 1
      ? `<circle cx="${p.hx}" cy="${p.hy}" r="22" fill="${ink}" fill-opacity=".14"/>`
      : `<circle cx="${p.hx}" cy="${p.hy}" r="21" fill="${bg}" stroke="${ink}" stroke-opacity=".3" stroke-width="3"/>`;
  }
  return h;
}

/* The same figures drawn on a canvas (used by the run strip on the website).
   mode 0 = runner, 2 = white ghost, 4 = hollow outline; keep the sizes in step with figure() above.
   Ghosts must be drawn on an empty canvas, because mode 4 rubs out its own inside. */
export function drawFigure(ctx, p, mode, ink, bg) {
  const path = {};
  const line = (d, c, w, o = 1) => { ctx.globalAlpha = o; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(path[d] || (path[d] = new Path2D(d))); };
  const head = (r, c, o = 1) => { ctx.globalAlpha = o; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p.hx, p.hy, r, 0, 2 * Math.PI); ctx.fill(); };
  const parts = [[p.armB.d, 18], [p.legB.d, 21], [p.torso, 34], [p.legA.d, 21], [p.armA.d, 18]];
  if (mode === 0) {
    parts.forEach(([d, w]) => line(d, bg, w + 2 * LINE));
    head(22 + LINE, bg);
    line(p.armB.d, Z.pinkDark, 18); line(p.legB.d, Z.pinkDark, 21); line(p.torso, Z.pink, 34);
    head(22, Z.pink);
    line(p.legA.d, bg, 21 + 2 * LINE); line(p.armA.d, bg, 18 + 2 * LINE);
    line(p.legA.d, Z.pink, 21); line(p.armA.d, Z.pink, 18);
  } else if (mode === 4) {
    parts.forEach(([d, w]) => line(d, ink, w + 4));
    head(24, ink);
    ctx.globalCompositeOperation = "destination-out";
    parts.forEach(([d, w]) => line(d, "#000", w - 2));
    head(21, "#000");
    ctx.globalCompositeOperation = "source-over";
  } else {
    parts.forEach(([d, w]) => { line(d, ink, w + 3, 0.3); line(d, bg, w - 3); });
    head(21, bg);
    ctx.globalAlpha = 0.3; ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
