import { headOf } from "./faces";
import { fur, limb, ring } from "./geometry";
import { black, leg, torso } from "./parts";
import { FUR, put, shape } from "./svg";

/* Tofu, the one with the scarf: on foot, and on its stomach in the snow. */

const SCARF = "#8f5cf2";
const FRINGE = "#cbb2ff";

/** Sliding to the right. Fits the box -200 -125 380 230. */
export const SLEDDING = `${black(limb([-92, 20, -132, 14, -164, -8], 40, 38), 5)}${black(limb([-96, 36, -140, 44, -176, 34], 40, 38), 6)}${torso(
  "sled",
  "M-130 80Q-20 70 40 20V90H-130Z",
  [
    [0, -70],
    [-8, -30],
    [-10, 10],
    [0, 50],
    [10, 80],
    [90, 80],
    [90, -70],
  ],
)}
      ${black(limb([40, 34, 100, 52, 150, 40], 42, 40), 7)}<path d="M20-24C-16-52-36-34-70-70L-88-50C-58-16-30-26-2 6Z" fill="#8f5cf2"/><path d="M-70-70L-88-50L-80-42L-60-62Z" fill="#cbb2ff"/>${shape(fur(limb([4, -30, 14, 24, 56, 52], 30, 30), 2, 4, 9), "#8f5cf2")}
      ${put(64, -28, -16, 0.92, headOf("delighted"))}${leg([6, 46, 60, 74, 120, 66], 8, 42, 40)}`;

/** Strolling to the left. Fits the box -132 -112 264 220. */
export const STROLLING = [
  leg([74, 30, 96, 56, 84, 84], 5, 34, 32),
  leg([-2, 34, 14, 62, 4, 90], 6, 34, 32),
  shape(fur(ring(106, 2, 15, 14), 3.5, 8, 6), FUR),
  torso("walk", "M10 70Q92 56 92-20L130-10V80H10Z", [
    [-90, -70],
    [0, -70],
    [10, -20],
    [8, 30],
    [-4, 80],
    [-90, 80],
  ]),
  leg([48, 34, 34, 64, 46, 90], 7, 38, 34),
  leg([-34, 34, -62, 58, -52, 88], 8, 36, 34),
  `<path d="M8-22C38-44 54-20 92-40L100-16C64 0 44-18 16 4Z" fill="${SCARF}"/><path d="M92-40L100-16L90-12L82-37Z" fill="${FRINGE}"/>`,
  shape(fur(limb([-104, 0, -50, 48, 16, -8], 30, 30), 2, 4, 9), SCARF),
  put(-48, -28, -8, 0.86, headOf("cheerful")),
].join("");
