/* Amsterdam in outline: canal houses plus landmarks, drawn on a ground line at y = 300.
   Each shape: w = width, d = outline path (starting at x = 0), optional sails = windmill hub.
   LAYERS: far → near. Each layer is a row of shapes [name, gap before it] that repeats,
   with its own size, line strength and speed (the far ones move slower = depth).      */
import { HOUSES } from "./theme.js";

const house = i => {
  const p = HOUSES.split("M").filter(Boolean)[i].trim();
  const x0 = parseFloat(p);
  return { x0, d: "M" + p };
};
const H = [0, 1, 2, 3, 4].map(house);

export const SHAPES = {
  arched: { w: 60, ...H[0] },
  neck: { w: 70, ...H[1] },
  pointed: { w: 60, ...H[2] },
  cut: { w: 70, ...H[3] },
  small: { w: 50, ...H[4] },

  // Westerkerk-style church tower
  church: { w: 44, x0: 0, d: "M0 300V182h44v118M7 182v-34h30v34M12 148v-26h20v26M16 122l6-52 6 52M18 210h8v16h-8z" },
  // windmill body; sails turn
  windmill: { w: 56, x0: 0, d: "M10 300l9-94h18l9 94M19 206q9-15 18 0M23 300v-24h10v24", sails: [28, 198] },
  // arched canal bridge with railing posts
  bridge: { w: 140, x0: 0, d: "M0 300v-16q70-34 140 0v16M32 300q38-42 76 0M0 284q70-34 140 0M0 274v10M23 264v12M47 258v12M70 256v12M93 258v12M117 264v12M140 274v10" },
  // Magere Brug style drawbridge
  drawbridge: { w: 96, x0: 0, d: "M0 300v-26h96v26M33 300q15-22 30 0M14 274v-60h8v60M74 274v-60h8v60M18 214l30-36 30 36M22 232h52" },
  // museum with two towers
  museum: { w: 150, x0: 0, d: "M0 300V196h150v104M0 196h20v-36l10-16 10 16v36M110 196v-36l10-16 10 16v36M60 300v-40q15-18 30 0v40M48 220h54M20 196h90" },
  // street tree
  tree: { w: 46, x0: 0, d: "M23 300v-34M23 266c-20 0-26-28-10-36c0-20 30-20 30 0c16 8 10 36-10 36z" },
  // canal lamppost
  lamp: { w: 22, x0: 0, d: "M8 300V212M8 212q0-8 10-8M18 204v7M14 211h8" },
  // Dutch bike
  bike: { w: 66, x0: 0, d: "M2 288a11 11 0 1 0 22 0a11 11 0 1 0-22 0M42 288a11 11 0 1 0 22 0a11 11 0 1 0-22 0M13 288l12-21h19l9 21M25 267l9 21l10-21M21 262h9M44 267l3-9h7" },
  // Amsterdammertjes (street bollards with the ✕✕✕)
  bollards: { w: 34, x0: 0, d: "M4 300v-26q3-6 6 0v26M16 300v-26q3-6 6 0v26M28 300v-26q3-6 6 0v26" },
};

export const SAILS = "M0 0V-42M0 0H42M0 0V42M0 0H-42M0-42h8v28h-8M42 0v8H14v-8M0 42h-8V14h8M-42 0v-8h28v8";

export const LAYERS = [
  { // far: a dense skyline, small and faint, slow
    k: 0.55, opacity: 0.13, speed: 0.35,
    row: [["neck", 0], ["pointed", 14], ["church", 18], ["arched", 14], ["cut", 16], ["windmill", 26], ["pointed", 14],
      ["neck", 14], ["museum", 24], ["arched", 14], ["cut", 18], ["pointed", 14], ["church", 22], ["small", 14], ["neck", 18], ["arched", 16]],
    tail: 20,
  },
  { // middle: houses and landmarks with room around them
    k: 0.78, opacity: 0.19, speed: 0.65,
    row: [["arched", 0], ["cut", 60], ["windmill", 90], ["neck", 70], ["tree", 50], ["pointed", 40], ["drawbridge", 80],
      ["small", 80], ["cut", 50], ["church", 90], ["arched", 60], ["tree", 50], ["neck", 70]],
    tail: 80,
  },
  { // near: street level, full size
    k: 1, opacity: 0.26, speed: 1,
    row: [["pointed", 0], ["lamp", 70], ["tree", 90], ["arched", 110], ["bollards", 90], ["bike", 70], ["cut", 120],
      ["bridge", 100], ["lamp", 90], ["neck", 110], ["tree", 80], ["small", 100], ["bike", 90], ["bollards", 80]],
    tail: 120,
  },
];

/* positions for one repeat of a layer */
export function layout(layer) {
  let x = 0;
  const items = layer.row.map(([name, gap], i) => {
    const s = SHAPES[name];
    x += i ? gap : 0;
    const it = { name, x, s };
    x += s.w;
    return it;
  });
  return { items, period: x + layer.tail };
}
