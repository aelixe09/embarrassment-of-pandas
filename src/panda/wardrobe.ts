import { headOf } from "./faces";
import { fur, ring } from "./geometry";
import { bao, flower, heart, leaves, smile, star, stick } from "./props";
import { FUR, INK, line, oval, PAD, plump, put, SHD, shape } from "./svg";

type Draw = (color: string) => string;

export const HATS = {
  none: () => "",
  sprout: () =>
    line("M0-94Q-2-108 1-118", "var(--bam)", 5) +
    leaves(1, -117, [
      [-28, 0.75],
      [208, 0.7],
    ]),
  blossoms: (c) =>
    [
      [-46, -84, 0.95],
      [-24, -95, 1.15],
      [0, -99, 1.3],
      [24, -95, 1.15],
      [46, -84, 0.95],
    ]
      .map(([x, y, s], i) => put(x, y, i * 17, s, flower(i % 2 ? c : "#fff")))
      .join(""),
  beanie: (c) =>
    `<path d="M-62-72C-60-122 60-122 62-72Q0-92-62-72Z" fill="${c}"/><path d="M26-105C48-98 59-88 62-72Q50-79 32-83Q34-94 26-105Z" opacity=".14"/><path d="M-67-76Q0-100 67-76L66-60Q0-84-66-60Z" fill="#fff"/><path d="M-67-76Q0-100 67-76L66-60Q0-84-66-60Z" fill="${c}" opacity=".35"/>${shape(fur(ring(0, -116, 13, 12), 3, 8, 6), "#fff")}`,
  bow: (c) =>
    put(
      48,
      -84,
      18,
      1,
      `<path d="M0 0C-12-18-32-20-34-10S-30 16 0 0ZM0 0C12-18 32-20 34-10S30 16 0 0Z" fill="${c}"/><path d="M-6 2C-16 8-26 8-31 1Q-22 12 0 0ZM6 2C16 8 26 8 31 1Q22 12 0 0Z" opacity=".16"/><circle r="8" fill="${c}"/><circle r="8" fill="#fff" opacity=".28"/>`,
    ),
  bun: () => put(0, -105, -4, 1, bao),
  duck: () =>
    put(
      3,
      -114,
      0,
      1,
      `<path d="M-21 8C-22-4-12-8 2-7C12-6 22-7 31-14C36 6 22 23 2 23C-12 23-20 18-21 8Z" fill="#ffd25e"/><circle cx="-9" cy="-14" r="14.5" fill="#ffd25e"/>${line("M-8-28q1-6 6-7M-10-28q-3-4-7-4", "#ffd25e", 3)}<path d="M3 1Q16-3 22 4Q15 17 5 13Q0 8 3 1Z" fill="#f2b632"/><path d="M-21-16q-11 0-12 4q6 6 14 3z" fill="#ff8a3d"/>${oval(-14, -17, 2.8, 3.2, INK)}${oval(-15, -18.3, 1, 1, "#fff")}${oval(-6, -10, 4, 2.6, "#ff8a3d", 0, 'opacity=".5"')}`,
    ),
  frog: () =>
    `<path d="M-66-69C-64-125 64-125 66-69Q0-91-66-69Z" fill="#7cc46b"/><path d="M30-107C52-98 63-86 66-69Q52-77 34-81Q40-94 30-107Z" opacity=".13"/>${[-27, 27].map((x) => `${oval(x, -109, 15, 15, "#7cc46b")}${oval(x, -110, 10, 10, "#fff")}${oval(x, -109, 6, 6.6, INK)}${oval(x - 2, -112, 2.2, 2.2, "#fff")}${oval(x * 1.4, -85, 6.5, 4, "var(--blush)", 0, 'opacity=".7"')}`).join("")}${line("M-11-95q11 8 22 0", "#2f6e45", 3.4)}`,
  berry: () =>
    `<path d="M-62-70C-60-128 60-128 62-70Q0-92-62-70Z" fill="#ee4f3f"/><path d="M26-109C48-100 59-88 62-70Q50-77 32-81Q36-95 26-109Z" opacity=".14"/>${[
      [-44, -82],
      [-22, -88],
      [3, -86],
      [26, -91],
      [47, -80],
    ]
      .map(([x, y]) => oval(x, y, 2.1, 3.4, "#ffe2a6", x / 4))
      .join("")}${leaves(
      0,
      -113,
      [
        [6, 0.5],
        [46, 0.42],
        [90, 0.36],
        [134, 0.42],
        [174, 0.5],
      ],
      "#4fae68",
    )}${line("M0-113q1-7 6-11", "#4fae68", 4.5)}`,
  bunny: (c) =>
    `${[
      [-23, -10],
      [25, 14],
    ]
      .map(([x, a]) =>
        put(
          x,
          -88,
          a,
          1,
          shape(fur(ring(0, -26, 12.5, 33), 1.6, x + 30, 7), FUR) +
            `<path d="M4-56Q14-40 11-6L4-2Z" fill="${SHD}"/>` +
            oval(0, -26, 6, 23, PAD),
        ),
      )
      .join("")}${line("M-61-77Q0-112 61-77", c, 8)}`,
  party: (c) =>
    put(
      13,
      -90,
      10,
      1,
      `<path d="M-26 2L0-50L26 2Q0 13-26 2Z" fill="${c}"/><path d="M-18-14L-10.500-29Q3-27 12-25L17-15Q0-5-18-14Z" fill="#fff" opacity=".6"/><path d="M0-50L26 2Q18 7 9 7.500Q10-22 0-50Z" opacity=".13"/>${shape(fur(ring(0, -51, 9, 9), 3, 6, 5), "#ffd25e")}`,
    ),
  phones: (c) =>
    `${line("M-84-34C-92-132 92-132 84-34", c, 9)}${line("M-58-88Q-30-110 6-107", "#fff", 2.6, 'opacity=".5"')}${[-1, 1].map((s) => `<rect x="${s * 81 - 6}" y="-40" width="12" height="44" rx="6" fill="#2d2733"/><rect x="${s * 91 - 12}" y="-45" width="24" height="54" rx="12" fill="${c}"/><rect x="${s * 91 - 7}" y="-36" width="4.5" height="24" rx="2.200" fill="#fff" opacity=".45"/>`).join("")}`,
} satisfies Record<string, Draw>;

export type Hat = keyof typeof HATS;

export const HOLDS = {
  none: null,
  bamboo: () =>
    stick(13.5, 37, 128, 62) +
    leaves(70, 7, [
      [-75, 0.62],
      [-28, 0.78],
      [14, 0.62],
    ]),
  bun: () => put(0, 56, 0, 1.15, bao),
  heart: (c) => put(0, 58, 0, 1, heart(c, 2.7)),
  cub: () => put(0, 66, -5, 0.42, headOf("delighted")),
  boba: (c) =>
    put(
      0,
      64,
      0,
      1,
      `${line("M1-20L3-50", c, 7)}<path d="M-29-22H29L22 34Q0 41-22 34Z" fill="#dcb286"/><path d="M8-22H29L22 34Q14 37 6 37.500Q14 8 8-22Z" fill="#c6966a"/>${[
        [-13, 30],
        [-4, 33],
        [6, 32],
        [14, 29],
        [-9, 23],
        [1, 25],
        [10, 22],
      ]
        .map(([x, y]) => oval(x, y, 4.2, 4.2, "#3a2430"))
        .join("")}<rect x="-33" y="-29" width="66" height="10" rx="5" fill="${c}"/>${smile(-1, 0.95)}`,
    ),
  ice: (c) =>
    put(
      0,
      67,
      0,
      0.96,
      `<path d="M-18 0L0 46L18 0Z" fill="#e8b36b"/>${line("M-12 12L5 32M-5 2L10 20M12 12L-5 32M5 2L-10 20", "#c98a45", 2)}<path d="M-21-6A21 21 0 1 1 21-6Q19 6 12 2Q7 12 0 3Q-7 11-12 2Q-19 6-21-6Z" fill="${c}"/>${oval(0, -32, 14.5, 13.5, "#fff6ea")}<path d="M4-45A14 14 0 0 1 6-20Q12-32 4-45Z" fill="#ecd3bd"/>${line("M1-46q1-6 6-8", "#4fae68", 2.6)}${oval(0, -45, 5.4, 5.2, "#ee4f3f")}${smile(-10, 0.85)}`,
    ),
  melon: () =>
    put(
      0,
      50,
      0,
      1,
      `<path d="M-41-10A41 41 0 0 0 41-10Z" fill="#3f9d5d"/><path d="M-36-10A36 36 0 0 0 36-10Z" fill="#fff6ea"/><path d="M-32-10A32 32 0 0 0 32-10Z" fill="#f2604c"/>${[
        [-20, -3],
        [20, -3],
        [-13, 9],
        [13, 9],
        [0, 15],
      ]
        .map(([x, y]) => oval(x, y, 1.9, 3.1, INK, x))
        .join("")}${smile(-3, 0.72)}`,
    ),
  star: () =>
    put(
      0,
      60,
      -6,
      1,
      plump(star(28, 15), "#ffd25e", 13) +
        `<path d="M3-33L10-14L31-11L14 4L19 28L6 20Q16-6 3-33Z" fill="#f2b632" opacity=".5"/>` +
        smile(-1, 1),
    ),
  bee: () =>
    put(
      0,
      62,
      -4,
      1,
      `${oval(-9, -27, 12, 17, "#fff", -24)}${oval(15, -27, 12, 17, "#ece2ff", 20)}${oval(0, 2, 37, 26, "#ffd25e")}<path d="M3-24Q13 2 3 28L13 26.500Q23 2 13-22.500Z" fill="#2d2733"/><path d="M22-18.500Q31 2 22 22.500L30 17Q36 2 30-13Z" fill="#2d2733"/>${line("M-22-20q-2-10-9-12M-13-23q1-9-3-14", "#2d2733", 2.8)}<g transform="translate(-14 1)">${smile(-1, 0.95)}</g>`,
    ),
  daisy: (c) =>
    put(
      0,
      61,
      0,
      0.84,
      `${line("M0 14Q3 42 0 66", "var(--bam)", 6)}${leaves(0, 50, [
        [-32, 0.55],
        [212, 0.55],
      ])}<g transform="scale(2.7)">${flower(c)}</g>${oval(0, 0, 13.5, 13.5, "#ffd25e")}${smile(-1, 0.68)}`,
    ),
  letter: (c) =>
    put(
      0,
      62,
      -5,
      1,
      `<rect x="-38" y="-26" width="76" height="52" rx="6" fill="#fff6ea"/><path d="M-36 24L-6-2M36 24L6-2" stroke="#e3cdb0" stroke-width="3"/><path d="M-37-22Q-3 8 0 8T37-22Q36-26 32-26H-32Q-36-26-37-22Z" fill="#ecd9bf"/>${put(0, 6, 0, 1, heart(c, 1))}`,
    ),
} satisfies Record<string, Draw | null>;

export type Hold = keyof typeof HOLDS;
