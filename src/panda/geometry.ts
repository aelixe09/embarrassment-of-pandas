/* Points, seeded randomness and fur. Everything here is pure: the same input
   always gives the same outline, so drawings can be made at build time. */

export type Point = readonly [x: number, y: number];
export type Random = () => number;

/** Round to one decimal, which keeps path data short. */
export const n1 = (n: number) => Math.round(n * 10) / 10;

export const clamp = (min: number, x: number, max: number) => Math.max(min, Math.min(max, x));

export const pick = <T>(list: readonly T[], random: Random = Math.random): T =>
  list[Math.floor(random() * list.length)] as T;

/** Mulberry32: a small seeded random number generator. */
export const rng = (seed: number): Random => {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** A closed ellipse of 48 points, optionally turned by `rot` degrees. */
export const ring = (cx: number, cy: number, rx: number, ry = rx, rot = 0): Point[] => {
  const points: Point[] = [];
  const a = (rot * Math.PI) / 180;
  for (let i = 0; i < 48; i++) {
    const t = (i / 24) * Math.PI;
    const x = Math.cos(t) * rx;
    const y = Math.sin(t) * ry;
    points.push([cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  }
  return points;
};

/**
 * Turn a closed ring of points into a fluffy outline.
 * @param length tuft length, or a function of the point it grows from
 * @param step average tuft width
 */
export function fur(points: readonly Point[], length: number | ((p: Point) => number) = 2.8, seed = 1, step = 8) {
  const random = rng(seed * 977);
  const n = points.length;
  const sum = [0];
  for (let i = 0; i < n; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    sum.push(sum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = sum[n];
  const at = (distance: number): Point => {
    const s = distance % total;
    let i = 0;
    while (sum[i + 1] < s) i++;
    const a = points[i];
    const b = points[(i + 1) % n];
    const k = (s - sum[i]) / (sum[i + 1] - sum[i] || 1);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  const stops: number[] = [];
  for (let s = 0; s < total - step / 2; s += step * (0.6 + 0.8 * random())) stops.push(s);
  let d = "";
  stops.forEach((s, i) => {
    const a = at(s);
    const b = at(stops[i + 1] ?? 0);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / l;
    const uy = (b[1] - a[1]) / l;
    const nx = uy;
    const ny = -ux;
    const k = (typeof length === "function" ? length(a) : length) * (0.75 + 1.1 * random() ** 2);
    const dir = uy >= 0 ? 1 : -1; /* tufts always lean downwards */
    const tx = (a[0] + b[0]) / 2 + dir * ux * l * 0.4 + nx * k;
    const ty = (a[1] + b[1]) / 2 + dir * uy * l * 0.4 + ny * k;
    const q = dir * l * 0.4;
    if (!i) d = `M${n1(a[0])} ${n1(a[1])}`;
    d +=
      dir > 0
        ? `Q${n1(a[0] + ux * q + nx * k * 0.8)} ${n1(a[1] + uy * q + ny * k * 0.8)} ${n1(tx)} ${n1(ty)}L${n1(b[0])} ${n1(b[1])}`
        : `L${n1(tx)} ${n1(ty)}Q${n1(b[0] + ux * q + nx * k * 0.8)} ${n1(b[1] + uy * q + ny * k * 0.8)} ${n1(b[0])} ${n1(b[1])}`;
  });
  return `${d}Z`;
}

/** The middle line of a limb: from (x0,y0), bending towards (cx,cy), to (x1,y1). */
export type Curve = readonly [x0: number, y0: number, cx: number, cy: number, x1: number, y1: number];

/** Outline of a thick curve with round ends, `w0` wide at the start and `w1` at the end. */
export function limb([x0, y0, cx, cy, x1, y1]: Curve, w0 = 35, w1 = w0): Point[] {
  const left: Point[] = [];
  const right: Point[] = [];
  const cap = (x: number, y: number, a: number, w: number) =>
    [1, 2, 3, 4, 5].map(
      (k): Point => [x + Math.cos(a + (k * Math.PI) / 6) * w, y + Math.sin(a + (k * Math.PI) / 6) * w],
    );
  let start: Point[] = [];
  let end: Point[] = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    let dx = u * (cx - x0) + t * (x1 - cx);
    let dy = u * (cy - y0) + t * (y1 - cy);
    const l = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * t) / 2;
    dx /= l;
    dy /= l;
    left.push([x + dy * w, y - dx * w]);
    right.push([x - dy * w, y + dx * w]);
    if (!i) start = cap(x, y, Math.atan2(dx, -dy), w);
    if (i === 8) end = cap(x, y, Math.atan2(-dx, dy), w);
  }
  return [...left, ...end, ...right.reverse(), ...start];
}
