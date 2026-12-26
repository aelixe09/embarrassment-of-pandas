import { n1 } from "./geometry";
import { INK, line, oval, put } from "./svg";

/** The little face that snacks and toys have. */
export const smile = (y = 0, s = 1) =>
  [-1, 1]
    .map(
      (k) =>
        oval(k * 8 * s, y, 2.7 * s, 3.3 * s, INK) +
        oval(n1(k * 14 * s), y + 5 * s, 3.8 * s, 2.5 * s, "#ff8a3d", 0, 'opacity=".5"'),
    )
    .join("") + line(`M${-4 * s} ${y + 4 * s}q${4 * s} ${4.5 * s} ${8 * s} 0`, INK, 2.3 * s);
export const star = (R: number, r: number) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = (i / 5 - 0.5) * Math.PI,
      q = i % 2 ? r : R;
    d += `${(i ? "L" : "M") + n1(Math.cos(a) * q)} ${n1(Math.sin(a) * q)}`;
  }
  return `${d}Z`;
};
type Leaf = readonly [rot: number, scale: number];
/** A spray of leaves from one point. */
export const leaves = (x: number, y: number, l: readonly Leaf[], c = "var(--leaf)") =>
  l
    .map(([r, s]) => `<use href="#leaf" fill="${c}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`)
    .join("");
export const stick = (x: number, y: number, len: number, rot: number, w = 13) =>
  put(
    x,
    y,
    rot,
    1,
    `<rect x="${-w / 2}" y="${-len / 2}" width="${w}" height="${len}" rx="4" fill="var(--bam)"/><rect x="${2 - w / 2}" y="${-len / 2}" width="3" height="${len}" rx="1.5" fill="var(--leaf)"/>${[-0.28, 0.02, 0.3].map((k) => `<rect x="${-w / 2 - 1.5}" y="${n1(k * len)}" width="${w + 3}" height="4" rx="2" fill="var(--bam2)"/>`).join("")}`,
  );
export const flower = (c: string) =>
  `${[0, 72, 144, 216, 288]
    .map((a) => `<ellipse cy="-7" rx="5.5" ry="7.5" fill="${c}" transform="rotate(${a})"/>`)
    .join("")}<circle r="4" fill="#ffd25e"/>`;
export const bao =
  '<path d="M-32 13C-36-13-14-23 0-23S36-13 32 13Q0 23-32 13Z" fill="#fff6ea"/><path d="M12 18Q34 7 25-12Q38 1 32 13Q24 17 12 18Z" fill="#ecd3bd"/>' +
  line("M0-21q-9 5-13 14M0-21q1 8-1 15M0-21q9 5 12 14", "#dfbf9f", 2.6);
export const heart = (c: string, s: number) =>
  `<g transform="scale(${s})"><path d="M0 13C-19 0-15-14-7-14Q-1-14 0-8Q1-14 7-14C15-14 19 0 0 13Z" fill="${c}"/>${line("M-10-7q1-4 4-4", "#fff", 2, 'opacity=".8"')}</g>`;
