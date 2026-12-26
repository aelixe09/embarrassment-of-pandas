import { both } from "./faces";
import { fur, type Point, ring } from "./geometry";
import { black, headRing } from "./parts";
import { BLK, FUR, INK, line, oval, RIM, SHD, shape } from "./svg";

/* The enormous one at the bottom of the page, in a box -360 -372 720 404. Its
   three pairs of eyes (gaze, shut, glee) are drawn separately so that they can
   be swapped and moved. */

const Q = 3.3; /* how much bigger it is than the others */
const big = (points: readonly Point[]) => points.map(([x, y]): Point => [x * Q, y * Q]);
const headD = fur(big(headRing), ([x, y]) => (Math.abs(x) > 215 && y > -40 ? 17 : 9), 4, 24);

const sock = (s: number) => shape(fur(big(ring(s * -40, -26, 21, 27, s * 32)), 6, 21, 18), BLK);
const paw = (s: number) =>
  `${black(ring(s * 236, 30, 74, 48, s * 6), s + 5, 8, 19)}${line(`M${s * 236 - 26} 30v34M${s * 236} 34v34M${s * 236 + 26} 30v34`, RIM, 7)}`;

export const GIANT = {
  defs: `<clipPath id="c-big"><path d="${headD}"/></clipPath><clipPath id="c-sill"><path d="M-400-420H400V32.500H-400Z"/></clipPath>`,
  head: `${[-1, 1].map((s) => black(big(ring(s * 66, -80, 26, 25)), s + 4, 9, 22) + oval(s * 64 * Q, -75 * Q, 14 * Q, 13 * Q, RIM)).join("")}${shape(headD, FUR)}<g clip-path="url(#c-big)"><path d="M-230 200Q190 170 244-231L430-165V230H-230Z" fill="${SHD}"/></g>${sock(1)}${sock(-1)}`,
  gaze: both(
    (x) =>
      `<g transform="translate(${x * Q} ${-27 * Q})"><circle r="45" fill="${INK}"/><path d="M-36 16a38 38 0 0 0 72 0a54 54 0 0 1-72 0z" fill="#9a6a54"/><circle cx="-13" cy="-16" r="18" fill="#fff"/><circle cx="18" cy="15" r="8" fill="#fff"/></g>`,
  ),
  shut: both((x) => line(`M${(x - 11) * Q} ${-27 * Q}q${11 * Q} ${11 * Q} ${22 * Q} 0`, "#fff", 15)),
  glee: both((x) => line(`M${(x - 11) * Q} ${-20 * Q}q${11 * Q} ${-16 * Q} ${22 * Q} 0`, "#fff", 16)),
  cheeksAndNose: `${[-1, 1].map((s) => oval(s * 63 * Q, 9 * Q, 50, 31, "var(--blush)", 0, 'opacity=".6"')).join("")}<path d="M-44-34Q0-64 44-34Q52-4 0 14Q-52-4-44-34Z" fill="${INK}"/>${oval(-15, -33, 16, 8, "#978ca1")}`,
  paws: paw(-1) + paw(1),
};
