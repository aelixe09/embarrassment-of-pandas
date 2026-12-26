import { ears, headOf, type Mood } from "./faces";
import { type Curve, fur, limb, ring } from "./geometry";
import { black, leg, torso } from "./parts";
import { FUR, part, put, SHD, shape, use } from "./svg";
import { HATS, type Hat, HOLDS, type Hold } from "./wardrobe";

export const ARMS = {
  rest: [-62, 44, -90, 62, -38, 57],
  lap: [-62, 44, -76, 64, -24, 56],
  up: [-60, 48, -104, 36, -99, -8],
  cheek: [-62, 58, -92, 38, -60, 17],
  hide: [-62, 56, -96, 22, -42, -20],
  hug: [-64, 50, -88, 70, -43, 57],
  /* looking over its paws */
  peek: [-62, 56, -98, 34, -46, 3],
  /* a good stretch, for yawning */
  stretch: [-62, 50, -112, 46, -116, 4],
} satisfies Record<string, Curve>;

export type Arm = keyof typeof ARMS;

export type Look = {
  mood?: Mood;
  hat?: Hat;
  hold?: Hold;
  /** Leave empty to let the panda decide: it hugs whatever it is holding. */
  arm?: Arm | "";
  /** Colours the hat and whatever it holds. */
  color?: string;
};

const GRAPE = "#7a3bdc";

/** The same curve on the panda's other side. */
export const mirror = (curve: Curve): Curve => {
  const [x0, y0, cx, cy, x1, y1] = curve;
  return [-x0, y0, -cx, cy, -x1, y1];
};

/** Both arms, given the curve of the left one. */
export const armPair = (curve: Curve) => [leg(curve, 31), leg(mirror(curve), 32)] as const;

const arms = (k: Arm) => {
  const [left, right] = armPair(ARMS[k]);
  return part("arm arm-l", left) + part("arm arm-r", right);
};
const IN_FRONT: readonly Arm[] = ["up", "cheek", "hide", "hug", "peek", "stretch"];

/** Which way a sitting panda's arms go. */
export const armOf = ({ hold = "none", arm }: Look): Arm => arm || (HOLDS[hold] ? "hug" : "rest");
export const armsInFront = (look: Look) => IN_FRONT.includes(armOf(look));

/* Whole pandas. They all fit the box -115 -128 230 247. */

export function sit(look: Look = {}) {
  const { mood = "calm", hat = "none", hold = "none", color = GRAPE } = look;
  const item = HOLDS[hold];
  const k = armOf(look);
  const front = armsInFront(look);
  return [
    use("belly"),
    use("foot", -52, 95, -16),
    use("foot", 52, 95, 16),
    front ? "" : arms(k),
    headOf(mood, HATS[hat](color)),
    item && k === "hug" ? part("item", item(color)) : "",
    front ? arms(k) : "",
  ].join("");
}

/** Seen from behind, tail and all. */
export const back = ({ hat = "none", color = GRAPE }: Look = {}) =>
  [
    part("head", ears + use("head") + part("hat", HATS[hat](color))),
    black(ring(-60, 94, 27, 20, 20), 6),
    black(ring(60, 94, 27, 20, -20), 7),
    use("belly", 0, -2, 0, 1.12),
    part("tail", shape(fur(ring(3, 104, 20, 16), 4, 8, 6), SHD) + shape(fur(ring(0, 100, 19, 16), 4, 8, 6), FUR)),
  ].join("");

/** Curled up asleep. */
export const curl = () =>
  [
    black(ring(62, 74, 36, 28, -24), 6),
    torso("ball", "M10 120Q104 74 78-40L130-60V130H10Z", [
      [-120, -30],
      [-70, -62],
      [-20, -60],
      [14, -30],
      [24, 20],
      [14, 70],
      [-20, 110],
      [-120, 110],
    ]),
    black(limb([72, 78, 40, 104, 4, 92], 38, 34), 13),
    put(-28, 26, -14, 0.8, headOf("sleepy")),
    leg([-84, 70, -60, 104, -14, 90], 14, 32, 32),
  ].join("");

/** Flat on its front, like a loaf of bread. */
export const loaf = ({ mood = "calm", hat = "none", color = GRAPE }: Look = {}) =>
  [
    black(ring(-82, 48, 24, 30, 20), 6),
    black(ring(82, 48, 24, 30, -20), 7),
    torso("hump", "M20 80Q90 40 66-70L120-60V90Z", [
      [-100, 6],
      [-60, -16],
      [0, -24],
      [60, -16],
      [100, 6],
      [100, 90],
      [-100, 90],
    ]),
    put(0, 38, 0, 0.92, headOf(mood, HATS[hat](color))),
    black(ring(-56, 94, 29, 19, 8), 8),
    black(ring(56, 94, 29, 19, -8), 9),
  ].join("");

export const walk = (mood: Mood, hat = "") =>
  [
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
    put(-48, -28, -8, 0.86, headOf(mood, hat)),
  ].join("");

/** Hugging a cane of bamboo, which is drawn separately. */
export const climb = (mood: Mood) =>
  [
    black(limb([-30, 96, 10, 118, 34, 92], 40, 36), 4),
    torso("climb", "M-60 130Q10 90-8-20L20-20V130H-60Z", [
      [-130, -40],
      [20, -40],
      [20, 16],
      [-20, 28],
      [-70, 26],
      [-130, 10],
    ]),
    shape(fur(ring(-100, 92, 15, 14), 3.5, 8, 6), FUR),
    put(-50, -56, 8, 0.86, headOf(mood)),
    leg([-40, 20, 10, 34, 36, 4], 7, 36, 34),
    leg([-34, 84, 14, 96, 38, 66], 8, 42, 36),
  ].join("");

/** The ways a panda can be in the pile. */
export const POSES = { sit, back, curl, loaf };
export type Pose = keyof typeof POSES;
