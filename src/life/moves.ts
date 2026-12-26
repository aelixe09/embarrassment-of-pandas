import { n1 } from "@/panda/geometry";

/* How each part of a panda moves. A move says where a part is at a moment `p`
   between 0 and 1, turning around its joint. */

export type Place = { x?: number; y?: number; turn?: number; sx?: number; sy?: number };
export type Move = { ms: number; at: (p: number) => Place };

/** The neck, the base of an ear, a shoulder. */
export const JOINTS = {
  head: [0, 36],
  "ear-l": [-50, -62],
  "ear-r": [50, -62],
  eyes: [0, -27],
  mouth: [0, 2],
  hat: [0, -84],
  item: [0, 62],
  "arm-l": [-62, 48],
  "arm-r": [62, 48],
  tail: [0, 88],
} as const;

export type PartName = keyof typeof JOINTS;

/* A part that has moved once never goes back to having no transform at all, only
   to one too small to see. Taking a transform away makes Chrome work out the
   layers of the whole page again, which costs more than all the pandas. */
const NEARLY = 0.004;

export const near = (x: number, y: number) => `translate(${n1(x) || NEARLY} ${n1(y) || NEARLY})`;

export function transform(part: PartName, { x = 0, y = 0, turn = 0, sx = 1, sy = 1 }: Place) {
  const [jx, jy] = JOINTS[part];
  const r = (n: number) => Math.round(n * 1000) / 1000;
  return `translate(${n1(jx + x) + NEARLY} ${n1(jy + y)}) rotate(${n1(turn)}) scale(${r(sx)} ${r(sy)}) translate(${-jx} ${-jy})`;
}

const smooth = (p: number) => p * p * (3 - 2 * p);

/** From one place to the next, slowing down at each. */
function keys(ms: number, ...stops: (readonly [p: number, place: Place])[]): Move {
  return {
    ms,
    at(p) {
      let i = 1;
      while (i < stops.length - 1 && p > stops[i][0]) i++;
      const [p0, a] = stops[i - 1];
      const [p1, b] = stops[i];
      const k = smooth(Math.min(1, Math.max(0, (p - p0) / (p1 - p0))));
      const mix = (from = 0, to = 0) => from + (to - from) * k;
      return {
        x: mix(a.x, b.x),
        y: mix(a.y, b.y),
        turn: mix(a.turn, b.turn),
        sx: mix(a.sx ?? 1, b.sx ?? 1),
        sy: mix(a.sy ?? 1, b.sy ?? 1),
      };
    },
  };
}

/** There and back for ever, starting from the middle. */
const swing = (ms: number, at: (k: number) => Place, late = 0): Move => ({
  ms,
  at: (p) => at(Math.sin((p + late) * Math.PI * 2)),
});

/* ---- once ---- */

/** Eyes open onto a new expression. */
export const OPEN = keys(220, [0, { sy: 0.12 }], [0.55, { sy: 1.12 }], [1, {}]);
export const SPEAK = keys(260, [0, { sx: 0.4, sy: 0.3 }], [0.5, { sx: 1.12, sy: 1.12 }], [1, {}]);
export const NOD = keys(320, [0, { y: 5, sx: 1.02, sy: 0.97 }], [0.5, { y: -2 }], [1, {}]);
export const APPEAR = keys(320, [0, { sx: 0.01, sy: 0.01 }], [0.6, { sx: 1.15, sy: 1.15 }], [1, {}]);
/** A hat drops onto the head. */
export const LAND = keys(
  420,
  [0, { y: -46, turn: -14, sx: 0.6, sy: 0.6 }],
  [0.55, { y: 3, sx: 1.06, sy: 0.9 }],
  [1, {}],
);
export const flick = (side: 1 | -1) =>
  keys(420, [0, {}], [0.25, { turn: 15 * side }], [0.5, { turn: -7 * side }], [0.75, { turn: 10 * side }], [1, {}]);
export const WAG = keys(
  620,
  [0, {}],
  [0.2, { turn: 16 }],
  [0.4, { turn: -16 }],
  [0.6, { turn: 12 }],
  [0.8, { turn: -8 }],
  [1, {}],
);

/* ---- while something is happening to them ---- */

export type State = "rest" | "air" | "poked" | "peek" | "love" | "eat" | "yawn";

type During = Partial<Record<PartName, Move & { times?: number }>>;

export const YAWN = 2200;

/** Movements that need every frame. The others are too gentle for anyone to see the difference. */
export const QUICK = {
  states: new Set<State>(["air", "poked"]),
  parts: new Set<PartName>(["eyes", "mouth", "head", "hat", "item"]),
};

export const DURING: Partial<Record<State, During>> = {
  /* no, no, no */
  poked: { head: { ...swing(480, (k) => ({ turn: k * 3.5 })), times: 2.5 } },
  love: { head: swing(1500, (k) => ({ turn: k * 5, y: -Math.abs(k) * 1.5 })) },
  eat: { head: swing(600, (k) => ({ y: k * 1.6 })) },
  air: {
    "arm-l": swing(320, (k) => ({ turn: k * 11 })),
    "arm-r": swing(320, (k) => ({ turn: k * 11 }), 0.3),
  },
  yawn: {
    head: {
      ...keys(
        YAWN,
        [0, {}],
        [0.14, { y: 3, turn: 2 }],
        [0.38, { y: -5, turn: -5 }],
        [0.66, { y: -5, turn: -5 }],
        [0.84, { y: 3 }],
        [1, {}],
      ),
      times: 1,
    },
    mouth: {
      ...keys(
        YAWN,
        [0, { sx: 0.5, sy: 0.2 }],
        [0.14, { sx: 0.6, sy: 0.35 }],
        [0.38, { sx: 1.12, sy: 1.15 }],
        [0.66, { sx: 1.12, sy: 1.15 }],
        [1, { sx: 0.5, sy: 0.2 }],
      ),
      times: 1,
    },
  },
};
