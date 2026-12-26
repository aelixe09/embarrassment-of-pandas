import { type Curve, fur, limb, n1, type Point, ring } from "./geometry";
import { BLK, FUR, line, oval, PAD, RIM, SHD, shape } from "./svg";

export const black = (points: readonly Point[], seed = 3, length = 2.8, step = 8) =>
  shape(fur(points, length, seed, step), BLK);

/** An arm or a leg, with a soft highlight along its upper edge. */
export const leg = (curve: Curve, seed: number, w0 = 35, w1 = 33) => {
  const [x0, y0, cx, cy, x1, y1] = curve;
  const q = (t: number) => {
    const u = 1 - t;
    return `${n1(u * u * x0 + 2 * u * t * cx + t * t * x1 - 8)} ${n1(u * u * y0 + 2 * u * t * cy + t * t * y1 - 8)}`;
  };
  return black(limb(curve, w0, w1), seed) + line(`M${q(0.3)}Q${q(0.55)} ${q(0.8)}`, RIM, 4.5, 'opacity=".7"');
};

/** A rounded square with chubby cheeks. */
export const headRing: Point[] = Array.from({ length: 72 }, (_, i) => {
  const t = (i / 36) * Math.PI;
  const c = Math.cos(t);
  const s = Math.sin(t);
  const y = Math.sign(s) * Math.abs(s) ** 0.93 * (s < 0 ? 70 : 68) - 28;
  return [Math.sign(c) * Math.abs(c) ** 0.84 * 88 * (1 + 0.08 * Math.exp(-(((y - 4) / 20) ** 2))), y];
});

/** Outlines that also clip their own shading. */
export const BODY = {
  head: fur(headRing, ([x, y]) => (Math.abs(x) > 64 && y > -12 ? 6 : 2.8), 4, 8.5),
  belly: fur(ring(0, 46, 76, 53), 2.8, 5),
  ball: fur(ring(0, 6, 96, 90), 3.6, 15, 9),
  hump: fur(ring(0, -2, 88, 78), 3.2, 16, 9),
  eat: fur(ring(240, 238, 112, 96), 4, 12, 10),
  stand: fur(ring(214, 142, 58, 74), 3.4, 12, 9),
  nap: fur(ring(304, 176, 128, 60, 3), 3.6, 12, 10),
  roll: fur(ring(232, 246, 112, 64, 2), 3.8, 12, 10),
  sled: fur(ring(-40, 10, 92, 56), 3.8, 12, 10),
  walk: fur(ring(24, 8, 82, 54), 3.2, 12, 9),
  climb: fur(ring(-52, 42, 58, 74, 6), 3.4, 12, 9),
};

export type BodyId = keyof typeof BODY;

const patch = fur(ring(-40, -26, 21, 27, 32), 1.7, 21, 6.5);

/** White shape, shaded side, and the black band across the shoulders. */
export const torso = (id: BodyId, shade: string, band?: readonly Point[]) =>
  `${shape(BODY[id], FUR)}<g clip-path="url(#c-${id})"><path d="${shade}" fill="${SHD}"/>${band ? shape(fur(band, 3.5, 9, 9), BLK) : ""}</g>`;

const toes: Point[] = [
  [-14.5, -6],
  [-5.2, -11.5],
  [5.2, -11.5],
  [14.5, -6],
];

/** Shapes every panda shares. They are put in the page once, by <PandaParts />, and reused by id. */
export const PARTS = [
  ...Object.entries(BODY).map(([id, d]) => `<clipPath id="c-${id}"><path d="${d}"/></clipPath>`),
  `<g id="ear">${black(ring(0, 0, 26, 25), 2, 2.6)}${oval(3, 5, 14, 13, RIM)}</g><path id="patch" d="${patch}" fill="${BLK}"/>`,
  `<g id="head">${torso("head", "M-70 60Q58 52 74-70L130-50V70H-70Z")}</g>`,
  `<g id="belly">${torso("belly", "M20 112Q66 90 58 48L100 40V112Z", [
    [-95, -10],
    [95, -10],
    [95, 40],
    [70, 50],
    [46, 55],
    [23, 58],
    [0, 59],
    [-23, 58],
    [-46, 55],
    [-70, 50],
    [-95, 40],
  ])}</g>`,
  `<g id="foot">${black(ring(0, 0, 31, 26), 4)}${oval(0, 6, 12.5, 9.5, PAD)}${toes.map(([x, y]) => oval(x, y, 4.9, 4.9, PAD)).join("")}</g>`,
  `<path id="leaf" d="M0 0Q18-13 52 0Q18 11 0 0Z"/>`,
].join("");
