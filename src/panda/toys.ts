import { RUN_UP, slope } from "@/lib/games";
import { headOf } from "./faces";
import { fur, n1, ring } from "./geometry";
import { leg, torso } from "./parts";
import { back, sit, walk } from "./poses";
import { bao, flower, leaves, smile } from "./props";
import { cane, peak } from "./scenery";
import { heap, SCENES } from "./scenes";
import { FUR, line, oval, put, shape, word } from "./svg";
import { SLEDDING } from "./tofu";
import { HATS } from "./wardrobe";

/* The drawings on the incident pages: the scenes from the home page, taken apart
   so that they can be played with. Made while the site is built. */

/** Exchange part of a drawing. If that part is gone, the build stops here and not in front of a visitor. */
function swap(markup: string, was: string, now: string) {
  if (!markup.includes(was)) throw new Error("This drawing changed, and the toy made from it has to follow.");
  return markup.replace(was, () => now);
}
const g = (name: string, markup: string) => `<g class="${name}">${markup}</g>`;

/* ---- Dumpling eats ---- */

const rows = (sizes: readonly number[], at: (row: number, i: number, n: number) => string) =>
  sizes.flatMap((n, row) => Array.from({ length: n }, (_, i) => at(row, i, n))).join("");

export const FEAST = {
  box: "-70 -10 680 356",
  /** One bundle for every hour, bottom row first. */
  bamboo: rows([5, 4, 3, 2], (row, i, n) =>
    g("bundle", heap(48 + (i - (n - 1) / 2) * 50, 318 - row * 40, 2, row * 7 + i + 60, 34)),
  ),
  dumpling: swap(
    SCENES.eat[1],
    headOf("munching"),
    (["munching", "bliss", "sleepy"] as const).map((mood) => g(mood, headOf(mood))).join(""),
  ),
  /** Fifty of them, in a tidy pile. The last one is proud. */
  droppings: rows([11, 10, 9, 8, 6, 4, 2], (row, i, n) => {
    const last = row === 6 && i === 1;
    return g(
      "dropping",
      put(
        n1(498 + (i - (n - 1) / 2) * 16),
        326 - row * 11,
        ((i * 37 + row * 23) % 40) - 20,
        last ? 1.25 : 1,
        oval(0, 0, 9.5, 7, i % 3 ? "#7f9a4d" : "#93ad5c") +
          (last ? smile(-1, 0.42) : oval(-3, -2.5, 3, 1.6, "#c3d58f")),
      ),
    );
  }),
};

/* ---- Noodle aims ---- */

/** How high something is on the tree, from its height in paws. */
export const onTree = (paws: number) => 306 - paws * 22;

const ruler = Array.from({ length: 12 }, (_, i) => {
  const [paws, y] = [i + 1, onTree(i + 1)];
  const long = paws % 4 === 0;
  return (
    line(`M${long ? 366 : 376} ${y}H392`, "#fff", 3.5, 'opacity=".75"') +
    (long ? word(354, y + 6, 17, "#fff", `${paws}`) : "")
  );
}).join("");

/** Walking, but with a hind leg up. */
const legUp = [
  leg([74, 30, 96, 56, 84, 88], 5, 34, 32),
  leg([-2, 34, 14, 62, 4, 86], 6, 34, 32),
  shape(fur(ring(106, 2, 15, 14), 3.5, 8, 6), FUR),
  torso("walk", "M10 70Q92 56 92-20L130-10V80H10Z", [
    [-90, -70],
    [0, -70],
    [10, -20],
    [8, 30],
    [-4, 80],
    [-90, 80],
  ]),
  leg([56, 26, 104, 26, 118, -30], 7, 40, 34),
  leg([-34, 34, -62, 58, -52, 84], 8, 36, 34),
  put(-48, -28, -8, 0.86, headOf("shy")),
].join("");

export const AIM = {
  box: "40 -44 450 384",
  tree: `<path d="M322 14Q334 130 326 226T294 324H436Q404 276 402 206T408 14Z" fill="var(--bark)"/><path d="M380 14Q388 130 380 216T398 324H436Q404 276 402 206T408 14Z" fill="var(--bark2)"/>${oval(365, 14, 43, 14, "#d99a72")}${oval(365, 14, 28, 8.5, "#c07f58")}${oval(365, 14, 12, 4, "#d99a72")}${ruler}`,
  stances: {
    squat: put(236, 228, 0, 0.82, sit({ mood: "shy", arm: "lap" })),
    back: put(226, 226, 0, 0.9, walk("shy")),
    leg: put(226, 226, -5, 0.9, legUp),
    handstand: SCENES.stand[2],
  },
  splash:
    shape(fur(ring(0, 0, 15, 10), 3.4, 4, 7), "#ffe08f") +
    oval(-4, -3, 4, 2.4, "#fff") +
    line("M-13-16q-5-5 0-10t0-10M0-19q-5-5 0-10t0-10M13-16q-5-5 0-10t0-10", "#ffe08f", 3.4),
  /** Whoever comes by next to have a sniff. */
  passer: ["calm", "startled"].map((mood) =>
    put(452, 238, 0, 0.72, sit({ mood: mood as "calm", arm: mood === "calm" ? "lap" : "cheek" })),
  ),
};

/* ---- Mochi sleeps through it ---- */

const book = `<rect x="-34" y="-19" width="68" height="19" rx="5" fill="#3f8fd2"/><rect x="-28" y="-15" width="62" height="11" rx="2" fill="#fff6ea"/><rect x="-34" y="-19" width="12" height="19" rx="5" fill="#2f6fa8"/>`;
const snail =
  shape("M-30 0Q-34-12-22-14Q-22-26-28-30Q-14-34-12-14L26-4Q32 0 24 0Z", "#ffd9b0") +
  oval(8, -18, 20, 19, "#ff8a3d") +
  line("M8-18q8-2 6 6t-14 2t-2-18t20 2", "#c95f1b", 3.6) +
  line("M-28-28l-4-9M-22-30l1-10", "#ffd9b0", 3.4) +
  put(-22, -18, 0, 0.5, smile(0, 1));
const ladybird =
  oval(0, -13, 22, 15, "#e8574a") +
  oval(-19, -10, 9, 9, "#2d2733") +
  line("M2-28V0", "#2d2733", 2.6) +
  [
    [-8, -18],
    [-6, -7],
    [10, -20],
    [12, -8],
  ]
    .map(([x, y]) => oval(x, y, 3.4, 3.4, "#2d2733"))
    .join("");
const sock =
  shape("M-14-44H8V-20Q26-18 28-8Q28 0 18 0H-4Q-14 0-14-12Z", "#b794f6") +
  shape("M-14-44H8V-35H-14Z", "#fff") +
  shape("M12-19Q26-18 28-8Q28 0 18 0Q10-8 12-19Z", "#7a3bdc");

/** Each stands on 0,0. */
export const THINGS = [
  { name: "A leaf", markup: leaves(0, -7, [[-8, 0.8]]) + leaves(0, -7, [[188, 0.8]], "var(--bam)") },
  { name: "A duck", markup: put(0, 96, 0, 1, HATS.duck()) },
  { name: "A bun", markup: put(0, -18, 0, 0.95, bao) },
  { name: "A ladybug", markup: ladybird },
  { name: "A book, half read", markup: book },
  { name: "A flower", markup: put(0, -12, 0, 1.7, flower("#ff9ecb")) },
  { name: "A very small panda", markup: put(0, -16, 0, 0.36, headOf("cheerful")) },
  { name: "A snail", markup: snail },
  { name: "One sock", markup: sock },
  { name: "A strawberry", markup: put(0, 0, 0, 1, strawberry()) },
  { name: "A slice of melon", markup: put(0, -8, 0, 0.8, melon()) },
  { name: "A party hat", markup: put(0, 0, 0, 0.8, party()) },
] as const;

function strawberry() {
  return (
    shape("M0 0C-24-10-24-40-8-42Q0-44 8-42C24-40 24-10 0 0Z", "#ef5b7a") +
    [
      [-9, -30],
      [2, -34],
      [10, -25],
      [-4, -20],
      [4, -11],
    ]
      .map(([x, y]) => oval(x, y, 1.8, 2.6, "#ffe08f"))
      .join("") +
    leaves(0, -40, [
      [200, 0.4],
      [-20, 0.4],
      [-90, 0.32],
    ])
  );
}
function melon() {
  return (
    shape("M-42-30A42 42 0 0 0 42-30Z", "#3f9d5d") +
    shape("M-36-30A36 36 0 0 0 36-30Z", "#fff6ea") +
    shape("M-32-30A32 32 0 0 0 32-30Z", "#ff6f7d") +
    [-16, 0, 16].map((x) => oval(x, x ? -20 : -12, 2.2, 3.4, "#2d2733")).join("")
  );
}
function party() {
  return `${shape("M-26 0L0-66L26 0Q0 10-26 0Z", "#ffc93d")}${line("M-18-16L14-28M-10-38L10-46", "#7a3bdc", 6)}${oval(0, -67, 9, 9, "#ff8a3d")}`;
}

/** Where things land on Mochi: along the back, on the head, and then on top of each other. */
export const PERCHES: readonly (readonly [x: number, y: number, lean: number])[] = [
  [258, 121, -4],
  [330, 119, 3],
  [122, 74, -6],
  [398, 142, 18],
  [204, 134, -14],
  [292, 90, 2],
  [360, 92, 8],
  [126, 42, 4],
  [238, 90, -8],
  [322, 58, -3],
  [130, 6, -7],
  [282, 46, 6],
];

export const NAP = {
  box: "-30 -50 540 390",
  mochi: swap(
    SCENES.nap[0],
    headOf("sleepy"),
    g("asleep", headOf("sleepy")) + g("sneeze", headOf("bleat")) + g("awake", headOf("startled")),
  ),
  dream: SCENES.nap[1],
};

/* ---- Biscuit minds the weather ---- */

/** On the home page the edge of the picture hides the rest of the horse. */
function wholeHorse() {
  const shaded = '<path d="M500 350V150Q478 200 480 350Z" fill="#a4603a"/>';
  const hoof = (x: number, color: string) => line(`M${x} 286V322`, color, 21) + line(`M${x} 334v1`, "#4b3a45", 23);
  return `<clipPath id="c-horse"><path d="M300-40H456Q498 50 502 118Q504 178 482 216V286H300Z"/></clipPath>${line("M652 232Q690 262 676 312", "#4b2f2b", 20)}${hoof(480, "#a4603a")}${hoof(622, "#a4603a")}<path d="M436 284Q436 226 500 212H600Q664 214 664 262Q664 300 620 302H470Q440 304 436 284Z" fill="#c47a4e"/><path d="M664 256Q666 300 620 302H470Q450 303 442 294Q560 296 620 262Q648 246 652 226Q664 238 664 256Z" fill="#a4603a"/>${hoof(456, "#c47a4e")}${hoof(646, "#c47a4e")}<g clip-path="url(#c-horse)">${swap(SCENES.roll[2], shaded, "")}</g>`;
}

export const WEATHER = {
  box: "0 10 680 336",
  heap: SCENES.roll[0],
  horse: wholeHorse(),
  biscuit: {
    hot: put(170, 226, 0, 0.95, sit({ mood: "bliss", hold: "ice", color: "#ff8a3d" })),
    tempted: put(176, 222, -3, 0.95, sit({ mood: "shy", arm: "cheek" })),
    rolling: SCENES.roll[1],
    freezing: put(170, 226, 0, 0.95, sit({ mood: "teary", hat: "beanie", color: "#3f8fd2", arm: "hug" })),
  },
  snow: Array.from({ length: 34 }, (_, i) => {
    const [x, y] = [(i * 149) % 500, (i * 83) % 330];
    return [y, y + 332].map((at) => oval(x, at, 3 + (i % 3) * 1.6, 3 + (i % 3) * 1.6, "#fff")).join("");
  }).join(""),
};

/* ---- Tofu goes for the record ---- */

/** The snow on the way to the edge, which is at 0,0. */
export const ramp = (x: number) => -430 * Math.max(0, -x / RUN_UP) ** 1.45;

/** The top of the snow, from far left to the edge. `deep` is for the shadow a bit further down. */
const runUp = (deep = 0) =>
  Array.from({ length: 21 }, (_, i) => {
    const x = -RUN_UP - 500 + (i / 20) * (RUN_UP + 500);
    return `${i ? "L" : "M"}${n1(x)} ${n1(ramp(x) + deep)}`;
  }).join("");
const FAR_END = 4200;
const below = (deep = 0) => `L0 ${46 + deep}L2500 ${slope(2500) + deep}H${FAR_END}V2600H-1500Z`;

export const JUMP = {
  sky: Array.from({ length: 40 }, (_, i) =>
    oval((i * 211) % 1600, (i * 97) % 300, 1.6 + (i % 3), 1.6 + (i % 3), "#ffe6cc", 0, 'opacity=".7"'),
  ).join(""),
  /** Twice as wide as what repeats, so that it can go round. */
  hills: [0, 1600]
    .map(
      (x) =>
        peak(x + 220, 250, 300, 620, "#1f7a62", "#1a6955") +
        peak(x + 760, 330, 340, 620, "#1f7a62", "#1a6955") +
        peak(x + 1330, 270, 320, 620, "#1f7a62", "#1a6955"),
    )
    .join(""),
  hill: `${[-1180, -640, -600, -250, 380, 425, 900, 1360, 1410, 1900, 2360, 2400, 2900]
    .map((x, i) =>
      cane(
        x,
        (x < 0 ? ramp(x) : slope(x)) - 170 - ((i * 7) % 5) * 45,
        (x < 0 ? ramp(x) : slope(x)) + 30,
        17,
        "var(--bam)",
        "var(--green)",
        "var(--leaf)",
        i + 3,
      ),
    )
    .join(
      "",
    )}<path d="${runUp()}${below()}" fill="#fff"/><path d="${runUp(64)}${below(64)}" fill="#ece2ff"/>${line("M-120 -6H-8", "#ff8a3d", 9)}${Array.from(
    { length: 9 },
    (_, i) => {
      const x = (i + 1) * 300;
      return `${line(`M${x} ${n1(slope(x) + 6)}v-74`, "#a0604a", 7)}<rect x="${x}" y="${n1(slope(x) - 80)}" width="54" height="36" rx="8" fill="#ffd25e"/>${word(x + 27, n1(slope(x) - 53), 24, "#2d2733", `${(i + 1) * 2}`)}`;
    },
  ).join("")}`,
  best: `${line("M0 6v-104", "#a0604a", 7)}<path d="M0-104h74l-16 19 16 19H0Z" fill="#8f5cf2"/>${word(32, -78, 19, "#fff", "Best")}`,
  tofu: put(0, -33, 0, 0.5, SLEDDING),
  landed:
    put(0, -48, 0, 0.55, sit({ mood: "delighted", arm: "up" })) +
    put(0, -48, 0, 0.55, `<path d="M-60-88Q-40-122 0-116T62-86Q30-100 0-98T-60-88Z" fill="#fff"/>`),
  puff: [
    [-60, -4, 26],
    [-24, -14, 20],
    [22, -12, 24],
    [58, -2, 28],
    [-86, 8, 16],
    [88, 10, 16],
    [0, 4, 32],
  ]
    .map(([x, y, r], i) => shape(fur(ring(x, y, r, r * 0.86), 2.6, i + 3, 8), i % 2 ? "#ece2ff" : "#fff"))
    .join(""),
  jury: (
    [
      ["delighted", "beanie", "#3f8fd2"],
      ["smitten", "bow", "#ff8a3d"],
      ["grumpy", "none", "#7a3bdc"],
    ] as const
  ).map(([mood, hat, color]) => headOf(mood, HATS[hat](color))),
};

/* ---- Bean says something ---- */

export const SHEEP = SCENES.bleat[1];

/* ---- places in the kitchen where nobody hides ---- */

/** They stand on the shelf like the hiding places do, in a box of 240 x 230. */
export const DECOYS = [
  {
    name: "toaster",
    said: "It really is a toaster. It was watching you too.",
    markup: `<path d="M74 118V84Q74 66 92 66H112Q122 66 122 78V118Z" fill="#e0b36f"/><path d="M82 118V88Q82 76 94 76H108Q114 76 114 84V118Z" fill="#fff0cf"/><path d="M130 118V92Q130 74 148 74H164Q176 74 176 88V118Z" fill="#e0b36f"/><path d="M138 118V94Q138 84 150 84H160Q168 84 168 92V118Z" fill="#fff0cf"/><rect x="34" y="104" width="172" height="112" rx="36" fill="#ef7d6c"/><path d="M170 104Q206 106 206 140V180Q206 216 170 216H140Q176 196 174 104Z" opacity=".14"/><rect x="60" y="102" width="122" height="13" rx="6.500" fill="#8d3b34"/><rect x="204" y="134" width="20" height="13" rx="6.500" fill="#8d3b34"/><rect x="52" y="212" width="26" height="14" rx="6" fill="#8d3b34"/><rect x="162" y="212" width="26" height="14" rx="6" fill="#8d3b34"/>${oval(92, 164, 12, 12, "#8d3b34")}${oval(148, 164, 12, 12, "#8d3b34")}${line("M52 142Q56 124 74 122", "#fff", 6, 'opacity=".5"')}`,
    glow: `${oval(92, 164, 10, 10, "#ff6a4d")}${oval(148, 164, 10, 10, "#ff6a4d")}`,
  },
  {
    name: "clock",
    said: "Just the clock. It says: keep looking.",
    markup: `${line("M78 206l-14 18M162 206l14 18", "#7f4638", 13)}${oval(76, 84, 24, 21, "#f2b33d", -30)}${oval(164, 84, 24, 21, "#f2b33d", 30)}${line("M120 82V62", "#7f4638", 9)}${oval(120, 60, 11, 8, "#7f4638")}<circle cx="120" cy="150" r="72" fill="#f2b33d"/><circle cx="120" cy="150" r="58" fill="#fff6ea"/>${[0, 90, 180, 270].map((a) => `<circle cx="120" cy="102" r="4.500" fill="#7f4638" transform="rotate(${a} 120 150)"/>`).join("")}${line("M120 150V116M120 150L146 162", "#2d2733", 8)}${oval(120, 150, 7, 7, "#7a3bdc")}`,
    glow: line("M120 150V116M120 150L146 162", "#b6f7a8", 6),
  },
  {
    name: "jar",
    said: "A jar of fireflies. The lid is off. They like it there.",
    markup: `<rect x="66" y="74" width="108" height="22" rx="10" fill="#bfe3f5" opacity=".6"/><path d="M58 116Q58 94 80 92H160Q182 94 182 116V196Q182 226 152 226H88Q58 226 58 196Z" fill="#bfe3f5" opacity=".5"/><path d="M58 206V196H182V196Q182 226 152 226H88Q58 226 58 196Z" fill="#7cc46b"/>${leaves(
      96,
      206,
      [
        [-70, 0.8],
        [-120, 0.7],
      ],
    )}${leaves(142, 208, [[-60, 0.7]])}${[
      [92, 128],
      [140, 118],
      [118, 154],
      [156, 164],
      [84, 172],
    ]
      .map(([x, y]) => oval(x, y, 5, 4, "#4b3a45") + oval(x + 4, y + 2, 4, 4, "#ffd25e"))
      .join("")}${line("M72 118V188", "#fff", 7, 'opacity=".75"')}`,
    glow: [
      [96, 130],
      [144, 120],
      [122, 156],
      [160, 166],
      [88, 174],
    ]
      .map(([x, y]) => oval(x, y, 6, 6, "#ffe98a"))
      .join(""),
  },
  {
    name: "milk",
    said: "Milk. Only milk.",
    markup: `<path d="M94 54H146V88Q174 104 174 134V204Q174 226 152 226H88Q66 226 66 204V134Q66 104 94 88Z" fill="#fff"/><path d="M146 54V88Q174 104 174 134V204Q174 226 152 226H128Q150 200 148 140Q146 108 130 92V54Z" fill="#d9e6f5"/><rect x="88" y="38" width="64" height="22" rx="9" fill="#3f8fd2"/><path d="M66 146H174V192H66Z" fill="#3f8fd2"/><path d="M148 146H174V192H146Z" opacity=".15"/>${word(118, 178, 30, "#fff", "Milk")}${line("M80 130Q82 112 98 102", "#cfe0f2", 5)}`,
    glow: "",
  },
] as const;

/** Somebody who has given up, for an empty shelf. */
export const NOBODY = back();

/** The eyes of everyone in SPOTS, as they show in the dark. Boulder is hiding behind its own paws. */
export const EYES = (
  [
    [112, 108, 0.54],
    [120, 153, 0.5],
    [120, 126, 0.5],
    [120, 150, 0.52],
    [120, 130, 0.58],
    [120, 132, 0.52],
    [112, 111, 0.56],
    null,
  ] as const
).map((at) =>
  at
    ? [-1, 1]
        .map((side) => {
          const [x, y] = [at[0] + side * 37 * at[2], at[1]];
          return oval(n1(x), y, 10, 11.5, "#ffe98a") + oval(n1(x), y + 1, 4.6, 6.4, "#2d2733");
        })
        .join("")
    : "",
);

/* ---- real pandas: four forests with roads in between ---- */

const hillock = (seed: number) =>
  `${[
    [36, 118, 13],
    [74, 60, 15],
    [246, 78, 15],
    [274, 128, 12],
  ]
    .map(([x, y, w], i) => cane(x, y, 236, w, "var(--bam)", "var(--bam2)", "var(--leaf)", seed * 5 + i))
    .join("")}<path d="M0 260V226Q66 190 150 190T300 226V260Z" fill="var(--grass)"/>`;

export const FORESTS = {
  groups: (
    [
      [
        { mood: "calm", hold: "bamboo" },
        { mood: "delighted", arm: "up" },
      ],
      [
        { mood: "teary", arm: "lap" },
        { mood: "smitten", hold: "heart", color: "#ff8a3d" },
      ],
      [
        { mood: "grumpy", arm: "lap" },
        { mood: "cheerful", hold: "cub" },
      ],
      [
        { mood: "sleepy", arm: "lap" },
        { mood: "amazed", arm: "up" },
      ],
    ] as const
  ).map(([alone, together], i) => ({
    alone: hillock(i + 2) + put(150, 128, 0, 0.78, sit(alone)),
    together: hillock(i + 2) + put(150, 128, 0, 0.78, sit(together)),
  })),
  road: `<path d="M0 0H120V240H0Z" fill="#5a5266"/><path d="M0 0H10V240H0ZM110 0H120V240H110Z" fill="#8a8296"/>${[14, 74, 134, 194].map((y) => `<rect x="55" y="${y}" width="10" height="34" rx="3" fill="#ffe79a"/>`).join("")}`,
  bamboo: `${[
    [18, 40, 12],
    [44, 0, 15],
    [76, 26, 14],
    [104, 58, 11],
  ]
    .map(([x, y, w], i) => cane(x, y, 220, w, "var(--bam)", "var(--bam2)", "var(--leaf)", i + 31))
    .join("")}<path d="M-4 240V204Q60 188 124 204V240Z" fill="var(--grass)"/>`,
};
