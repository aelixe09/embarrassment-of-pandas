import { n1, type Point } from "./geometry";
import { line, oval, shape } from "./svg";

/* The snowy hill at the end of the forest, and the way down from it. Tofu's
   route is worked out from the same curves the snow is drawn with, so that it
   never floats or sinks. */

const SNOW = "#f6f1ff";
const SNOW_SHADE = "#d9ccf5";
const SNOW_DEEP = "#b5a2e4";

/** A smooth line through some points, from left to right. Returns the height at `x`. */
export function through(knots: readonly Point[]) {
  const last = knots.length - 1;
  const slope = (i: number) => {
    const a = knots[Math.max(0, i - 1)];
    const b = knots[Math.min(last, i + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  return (x: number) => {
    let i = 0;
    while (i < last - 1 && x > knots[i + 1][0]) i++;
    const [x0, y0] = knots[i];
    const [x1, y1] = knots[i + 1];
    const w = x1 - x0;
    const t = (x - x0) / w;
    const [t2, t3] = [t * t, t * t * t];
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * w * slope(i) +
      (3 * t2 - 2 * t3) * y1 +
      (t3 - t2) * w * slope(i + 1)
    );
  };
}

/* ---- the hill in the forest ---- */

/** Both across and up, from 0 to 1. The top is the snow, 0 is the bottom of the screen. */
export const HILL = through([
  [0, -0.02],
  [0.05, 0.12],
  [0.11, 0.36],
  [0.17, 0.62],
  [0.225, 0.79],
  [0.27, 0.84],
  [0.32, 0.81],
  [0.39, 0.67],
  [0.48, 0.42],
  [0.57, 0.17],
  [0.66, -0.09],
  [0.78, -0.46],
]);
export const CREST = 0.27;
/** The hill is 120 hundredths of the page wide, and ends at its right side (--end in Incidents.module.css). */
export const HILL_WIDTH = 120;
/** By here Tofu has slid out of the screen altogether. */
export const GONE = 0.78;

const steps = (from: number, to: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);

/** Where the hill leaves the bottom of the screen, in thousandths of the page. The first ledge goes on from there. */
const EDGE = (() => {
  let [a, b] = [CREST, 0.66];
  for (let i = 0; i < 30; i++) {
    const u = (a + b) / 2;
    if (HILL(u) > 0) a = u;
    else b = u;
  }
  return n1((a * HILL_WIDTH - (HILL_WIDTH - 100)) * 10);
})();

/** Drawn to be stretched, in a box of 1000 x 1000. */
export const hillPicture = () => {
  const top = steps(0, 0.66, 80).map((u) => `${n1(u * 1000)} ${n1(1000 - HILL(u) * 1000)}`);
  return `<path d="M0 1010L${top.join("L")}V1010H0Z" fill="${SNOW}"/>${line("M150 700Q190 560 236 420M210 820Q250 700 290 600", SNOW_SHADE, 9)}`;
};

/* ---- down the page ---- */

type Ledge = {
  /** The snow Tofu slides on, from left to right. */
  top: readonly Point[];
  /** Where it takes off and where it lands. */
  from: number;
  to: number;
  /** The underside of the shelf. The last one has none: it is the ground. */
  under?: readonly Point[];
};

export type Run = {
  id: string;
  /** Everything is measured in thousandths of the page's width. */
  height: number;
  ledges: readonly Ledge[];
  /** How big Tofu is: 1 is as large as it was drawn. */
  size: number;
  /** How high it jumps between them. */
  jumps: readonly number[];
};

export const WIDE: Run = {
  id: "wide",
  height: 1120,
  size: 0.44,
  ledges: [
    {
      top: [
        [-20, -260],
        [420, -96],
        [EDGE, 0],
        [690, 80],
        [800, 118],
        [860, 124],
        [905, 108],
      ],
      from: 664,
      to: 880,
      under: [
        [-20, 330],
        [200, 318],
        [450, 262],
        [700, 190],
        [860, 156],
        [905, 136],
      ],
    },
    {
      top: [
        [150, 604],
        [195, 622],
        [260, 612],
        [420, 552],
        [600, 480],
        [780, 420],
        [1020, 366],
      ],
      from: 800,
      to: 190,
      under: [
        [150, 632],
        [260, 672],
        [450, 690],
        [700, 700],
        [900, 690],
        [1020, 684],
      ],
    },
    {
      top: [
        [-20, 778],
        [160, 838],
        [330, 906],
        [500, 966],
        [640, 990],
        [800, 992],
        [1020, 984],
      ],
      from: 160,
      to: 540,
    },
  ],
  jumps: [70, 70],
};

export const TALL: Run = {
  id: "tall",
  height: 2560,
  size: 0.72,
  ledges: [
    {
      top: [
        [-20, -600],
        [400, -160],
        [EDGE, 0],
        [660, 126],
        [760, 214],
        [840, 236],
        [890, 214],
      ],
      from: 664,
      to: 850,
      under: [
        [-20, 640],
        [250, 600],
        [500, 490],
        [720, 330],
        [850, 286],
        [890, 262],
      ],
    },
    {
      top: [
        [110, 1180],
        [170, 1216],
        [250, 1190],
        [420, 1070],
        [600, 938],
        [780, 830],
        [1020, 740],
      ],
      from: 760,
      to: 170,
      under: [
        [110, 1228],
        [230, 1310],
        [450, 1400],
        [700, 1440],
        [1020, 1420],
      ],
    },
    {
      top: [
        [-20, 1640],
        [180, 1800],
        [340, 1940],
        [480, 2030],
        [620, 2070],
        [800, 2076],
        [1020, 2064],
      ],
      from: 190,
      to: 560,
    },
  ],
  jumps: [130, 130],
};

/** Snow: a smooth top, a shaded front, and lumps hanging from its edge. */
function shelf({ top, under }: Ledge, height: number) {
  const y = through(top);
  const [a, b] = [top[0][0], top[top.length - 1][0]];
  const across = steps(a, b, 72);
  const join = (list: string[]) => list.join("L");
  const surface = `M${join(across.map((x) => `${n1(x)} ${n1(y(x))}`))}`;
  if (!under) {
    /* it lies on the next section like snow on a roof */
    const eaves = [...across]
      .reverse()
      .map((x) => `${n1(x)} ${n1(height + 6 + Math.abs(Math.sin(x / 37)) * 9 + Math.abs(Math.sin(x / 91 + 1)) * 9)}`);
    const streaks = [0.2, 0.42, 0.7, 0.9].map((k, i) => {
      const x = k * 1000;
      const deep = y(x) + (height - y(x)) * (0.45 + (i % 2) * 0.25);
      return `M${n1(x - 40)} ${n1(deep)}q40 ${10 - i * 5} ${70 + i * 8} ${4 + i}`;
    });
    return shape(`${surface}L${join(eaves)}Z`, SNOW) + line(streaks.join(""), SNOW_SHADE, 5);
  }
  const below = through(under);
  /* a round tip: this is snow, not a blade */
  const tip = top[0][0] < 0 ? b : a;
  const r = (below(tip) - y(tip)) / 2;
  const body = (depth: number, lump: number, color: string) =>
    shape(
      `${surface}L${join(
        [...across].reverse().map((x) => {
          const from = Math.max(0, y(x));
          const thick = Math.max(0, below(x) - from);
          const near = Math.max(0, 1 - Math.abs(x - tip) / 90);
          return `${n1(x)} ${n1(from + thick * (depth + (1 - depth) * near) + Math.abs(Math.sin(x / 29)) * lump * Math.min(1, thick / 60) * (1 - near))}`;
        }),
      )}Z`,
      color,
    );
  return (
    body(1, 16, SNOW_DEEP) +
    body(0.66, 13, SNOW_SHADE) +
    body(0.34, 10, SNOW) +
    oval(tip, n1(y(tip) + r), n1(r), n1(r), SNOW)
  );
}

/** Everything Tofu slides on. */
export const slopes = ({ ledges, height }: Run) =>
  [...ledges]
    .reverse()
    .map((ledge) => shelf(ledge, height))
    .join("");

/** The pile of snow that stops it. */
export function drift({ ledges, size }: Run) {
  const { top, to } = ledges[2];
  const [x, y] = [to + 118 * size, through(top)(to + 118 * size)];
  const s = size;
  const lump = (dx: number, dy: number, r: number, color: string) =>
    oval(n1(x + dx * s), n1(y + dy * s), n1(r * s), n1(r * 0.82 * s), color);
  return (
    lump(120, 10, 74, SNOW_SHADE) +
    lump(-10, 24, 66, SNOW_SHADE) +
    lump(56, 0, 84, SNOW) +
    lump(-44, 38, 52, SNOW) +
    lump(150, 34, 58, SNOW) +
    shape(`M${n1(x - 130 * s)} ${n1(y + 30 * s)}h${n1(380 * s)}v${n1(70 * s)}h${n1(-380 * s)}Z`, SNOW) +
    line(
      `M${n1(x + 14 * s)} ${n1(y - 34 * s)}q${n1(26 * s)} ${n1(-20 * s)} ${n1(58 * s)} ${n1(-12 * s)}`,
      "#fff",
      n1(9 * s),
    )
  );
}

export type Moment = {
  /** How far along, from 0 to 1. */
  at: number;
  x: number;
  y: number;
  turn: number;
  facing: 1 | -1;
  /** On the snow, so there is spray. */
  down: boolean;
};

/** From the middle of Tofu to its stomach. */
const BELLY = 54;

/** Extra time for the first bit, as a share of all the rest. */
const START = 0.22;
/** Moments on each ledge. */
const GLIDE = 12;

/** Where Tofu is on its way down. */
export function route({ ledges, size, jumps }: Run): Moment[] {
  const path: Omit<Moment, "at">[] = [];
  let spun = 0;
  ledges.forEach(({ top, from, to }, i) => {
    const y = through(top);
    const facing = to > from ? 1 : -1;
    const place = (x: number): Omit<Moment, "at"> => {
      const angle = Math.atan2(y(x + 4) - y(x - 4), 8);
      return {
        x: x + Math.sin(angle) * BELLY * size,
        y: y(x) - Math.cos(angle) * BELLY * size,
        turn: (angle * 180) / Math.PI + spun,
        facing,
        down: true,
      };
    };
    if (i) {
      const start = path[path.length - 1];
      spun += start.facing * 360;
      const end = place(from);
      const n = 12;
      for (let k = 1; k < n; k++) {
        const t = k / n;
        path.push({
          x: start.x + (end.x - start.x) * t,
          y: start.y + (end.y - start.y) * t ** 1.7 - Math.sin(Math.PI * t) * jumps[i - 1],
          turn: start.turn + (end.turn - start.turn) * t,
          facing: t < 0.5 ? start.facing : end.facing,
          down: false,
        });
      }
    }
    for (const x of steps(from, to, GLIDE)) path.push(place(x));
  });
  /* part of the time goes to getting down, so that it stays on screen, and part to going sideways */
  const spent = [0];
  /* it comes in at the bottom of the screen, and takes its time until it is further up */
  const first = ledges[0].to - ledges[0].from;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    spent.push(spent[i - 1] + Math.max(0, b.y - a.y) + Math.abs(b.x - a.x) * 0.12);
  }
  const total = spent[spent.length - 1];
  return path.map((m, i) => {
    const slow = START * (i > GLIDE ? 1 : Math.min(1, (m.x - path[0].x) / first));
    return { ...m, at: i ? (slow + spent[i] / total) / (1 + START) : 0 };
  });
}
