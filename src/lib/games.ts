import { clamp } from "@/panda/geometry";

/* The sums behind the toys on the incident pages. Pure, so that they can be tested. */

/* ---- Dumpling: a day of eating, by the hour ---- */

export const HOURS = 14;
/** A day is 12 to 15 kg of bamboo and about 50 droppings: see lib/incidents.ts. */
export const DROPPINGS = 50;
export const eaten = (hour: number) => ({ kilos: hour, droppings: Math.round((hour / HOURS) * DROPPINGS) });

/* ---- Noodle: how high the mark lands ---- */

/** The four ways to do it, lowest first. */
export const STANCES = ["squat", "back", "leg", "handstand"] as const;
export type Stance = (typeof STANCES)[number];

/** `power` goes from 0 to 1. The mark is measured in paws above the ground. */
export function mark(power: number): { stance: Stance; paws: number } {
  const p = clamp(0, power, 1);
  return {
    stance: STANCES[Math.min(3, Math.floor(p * 4))],
    paws: Math.round((1 + p * 11) * 2) / 2,
  };
}
/** The needle swings from 0 to 1 and back, and is quick in the middle. */
export const swing = (ms: number, period = 2100) => (1 - Math.cos((ms / period) * Math.PI * 2)) / 2;

/* ---- Mochi: things on a sleeping panda ---- */

/** The chance that Mochi sneezes when the next thing lands. The first few are safe. */
export const sneeze = (things: number) => clamp(0, (things - 3) * 0.055, 0.6);

/* ---- Biscuit: when pandas roll ---- */

export type Mood = "hot" | "tempted" | "rolling" | "freezing";
/** Of the rolls that were filmed, 94.7% happened from -5 to 15 °C and none above 20 °C. */
export const weather = (celsius: number): Mood =>
  celsius > 20 ? "hot" : celsius > 15 ? "tempted" : celsius >= -5 ? "rolling" : "freezing";
export const fahrenheit = (celsius: number) => Math.round((celsius * 9) / 5 + 32);

/* ---- Tofu: a run-up, a jump, and a landing in the snow ----

   In drawing units, with the edge of the jump at 0,0. Seconds everywhere. */

export const PANDA = 150;
export const RUN_UP = 1000;
const GRAVITY = 620;
/** The hill below the jump. */
export const slope = (x: number) => 46 + Math.min(x, 2500) * 0.42;

/** How good a jump is, from how far before the edge it was pressed. Too early is wasted. */
export const timing = (before: number) => (before < 0 ? 0 : clamp(0, 1 - before / 460, 1));

export type Flight = { seconds: number; x: number; pandas: number; flips: number; at: (t: number) => [number, number] };

export function fly(quality: number): Flight {
  const q = clamp(0, quality, 1);
  const vx = 520 + 380 * q;
  const up = 60 + 260 * q;
  /* where the curve meets the hill */
  const b = up + 0.42 * vx;
  const seconds = (b + Math.sqrt(b * b + 2 * GRAVITY * 46)) / GRAVITY;
  return {
    seconds,
    x: vx * seconds,
    pandas: Math.round((vx * seconds * 10) / PANDA) / 10,
    flips: Math.round(q * 4),
    at: (t) => [vx * t, -up * t + (GRAVITY / 2) * t * t],
  };
}

/** The third judge has never given more than a 2. */
export const judge = ({ pandas, flips }: Pick<Flight, "pandas" | "flips">) =>
  [clamp(1, Math.round(pandas * 0.72), 10), clamp(1, 4 + Math.round(flips * 1.5), 10), 2] as const;
