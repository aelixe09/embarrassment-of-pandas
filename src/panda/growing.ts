import type { Mood } from "./faces";
import { fur, limb, ring } from "./geometry";
import { loaf, sit, walk } from "./poses";
import { cane } from "./scenery";
import { line, oval, part, put, shape } from "./svg";

const newborn = `${shape(fur(limb([62, 12, 90, 12, 104, -6], 18, 8), 2, 5, 7), "#ff9bad")}${shape(fur(ring(16, -1, 69, 38), 5, 6, 9), "#fff1f3")}${shape(fur(ring(16, 2, 65, 35), 2, 7, 9), "#ffabb9")}<path d="M-30 30Q30 40 80 6Q74 38 20 38T-30 30Z" fill="#fb93a7"/>${oval(56, 33, 17, 9, "#ff9bad", -6)}${oval(-2, 35, 15, 8, "#ff9bad", 6)}
  ${oval(-76, -30, 10, 10, "#ff8ea2")}${oval(-20, -32, 10, 10, "#ff8ea2")}${shape(fur(ring(-48, -3, 45, 39), 5, 8, 9), "#fff1f3")}${shape(fur(ring(-48, 0, 42, 36), 2, 9, 9), "#ffbcc8")}${oval(-65, -4, 10, 12, "#ff9fb1", 30)}${oval(-31, -4, 10, 12, "#ff9fb1", -30)}${line("M-72-5q7 7 14 0M-38-5q7 7 14 0", "#a8405a", 3.4)}<path d="M-53 6q5-4 10 0q1 4-5 6q-6-2-5-6z" fill="#c94a69"/>${line("M-48 12v2M-54 15q3 4 6 0q3 4 6 0", "#a8405a", 2.6)}${oval(-79, 13, 8, 5, "#ff7f9b")}${oval(-17, 13, 8, 5, "#ff7f9b")}`;
const butter = `<path d="M-78 0l16-16H90L74 0Z" fill="#fff3b8"/><path d="M-78 0H74V34H-78Z" fill="#ffd95a"/><path d="M74 0L90-16V18L74 34Z" fill="#e9b93a"/><path d="M-78 0H-20V34H-78Z" fill="#fffdfb"/><path d="M-78 0l16-16H-4L-20 0Z" fill="#fff"/>${line("M-66 0v34M-54 0v34M-42 0v34M-30 0v34", "#b592ff", 3)}`;
const lens = (g: string) =>
  `<g transform="translate(212 142)">${line("M84 92L132 146", "#7f4638", 24)}${line("M84 92L132 146", "#a0604a", 14)}<circle r="126" fill="#fffdfb"/><circle r="114" fill="light-dark(#ffe9d6,#513689)"/><clipPath id="c-lens"><circle r="114"/></clipPath><g clip-path="url(#c-lens)">${g}</g><circle r="120" fill="none" stroke="#2d2733" stroke-width="12"/>${line("M-84-52A100 100 0 0 1-46-88", "#fff", 9, 'opacity=".9"')}</g>`;
export type Age = {
  label: string;
  kg: string;
  lb: string;
  what: string;
  /** How its mother feels about it. */
  mother: Mood;
  cub: () => string;
};

/* Weights from three weeks to one year are those of Xiao Qi Ji (National Zoo, 2020). */
export const AGES: readonly Age[] = [
  {
    label: "Born",
    kg: "100 g",
    lb: "3.5 oz",
    what: "Pink, blind and almost bald, and about 1/900th the weight of its mother.",
    mother: "smitten",
    cub: () =>
      part("lens", lens(put(-4, 34, 0, 1, butter) + put(-2, -8, 0, 1, newborn))) +
      part("cub", put(204, 346, 0, 0.32, butter + put(2, -42, 0, 1, newborn))),
  },
  {
    label: "3 weeks",
    kg: "0.7 kg",
    lb: "1.5 lb",
    what: "The black patches have arrived. The eyes are still shut.",
    mother: "calm",
    cub: () =>
      part("lens", lens(put(0, 16, 0, 0.86, loaf({ mood: "sleepy" })))) +
      part("cub", put(200, 332, 0, 0.24, loaf({ mood: "sleepy" }))),
  },
  {
    label: "6 weeks",
    kg: "2 kg",
    lb: "4.5 lb",
    what: "The eyes are opening. So far the view is mostly mom.",
    mother: "delighted",
    cub: () => part("cub", put(214, 308, 0, 0.44, loaf({ mood: "startled" }))),
  },
  {
    label: "3 months",
    kg: "4.7 kg",
    lb: "10.4 lb",
    what: "First steps, several of them in the right direction.",
    mother: "startled",
    cub: () => part("cub", put(210, 292, 0, 0.68, walk("cheerful"))),
  },
  {
    label: "6 months",
    kg: "12.5 kg",
    lb: "27.5 lb",
    what: "Has tried bamboo. Still prefers milk.",
    mother: "munching",
    cub: () => part("cub", put(214, 262, 0, 0.82, sit({ mood: "munching", hold: "bamboo" }))),
  },
  {
    label: "1 year",
    kg: "27 kg",
    lb: "60 lb",
    what: "Still on milk, and now far too heavy for a lap.",
    mother: "sleepy",
    cub: () => part("cub", put(208, 218, 0, 1.18, sit({ mood: "cheerful", hat: "sprout", arm: "up" }))),
  },
  {
    label: "Grown up",
    kg: "100 kg",
    lb: "220 lb",
    what: "Moves out somewhere between 18 months and three years old, and gets on with eating.",
    mother: "smitten",
    cub: () =>
      part(
        "cub",
        `${line("M34 306L338 52", "#7f4638", 11)}${put(190, 186, 0, 1.5, sit({ mood: "delighted" }))}${put(
          350,
          72,
          0,
          1.1,
          `<path d="M-44 6Q-50 62 0 64T44 6Q0-20-44 6Z" fill="#7a3bdc"/><path d="M10 64Q50 58 44 6Q30-2 22-4Q34 40 10 64Z" fill="#5b21b6"/><path d="M-6-4Q-34-34-40-18T-2 0ZM6-4Q34-34 40-18T2 0Z" fill="#7a3bdc"/>${[
            [-20, 20],
            [2, 34],
            [-6, 8],
            [22, 22],
            [-22, 42],
            [14, 50],
          ]
            .map(([x, y]) => oval(x, y, 5, 5, "#fff"))
            .join("")}`,
        )}`,
      ),
  },
];

/* ---- in between ages ---- */

const LAST = AGES.length - 1;
/** How wide each cub is drawn, and what it weighs in grams. */
const WIDTHS = [52, 56, 101, 165, 189, 271, 345];
const GRAMS = [100, 700, 2000, 4700, 12_500, 27_000, 100_000];

/** Growing is multiplying: halfway from 2 to 8 is 4. */
const between = (list: readonly number[], t: number) => {
  const i = Math.min(LAST - 1, Math.floor(t));
  return list[i] * (list[i + 1] / list[i]) ** (t - i);
};

/** How much larger than its drawing a cub is at age `t`, when it is still drawn as it is at `age`. */
export const growth = (t: number, age: number) => between(WIDTHS, t) / WIDTHS[age];

const few = (n: number) => (n < 10 ? n.toFixed(1) : String(Math.round(n)));

/** Roughly what a cub weighs at age `t`. At the ages themselves, use what is in AGES: those were measured. */
export function weigh(t: number) {
  const g = between(GRAMS, t);
  const oz = g / 28.35;
  return {
    kg: g < 1000 ? `~${Math.round(g / 10) * 10} g` : `~${few(g / 1000)} kg`,
    lb: oz < 16 ? `~${few(oz)} oz` : `~${few(oz / 16)} lb`,
  };
}

const CANES = [
  [52, -60, 9, 3],
  [118, -120, 12, 6],
  [386, -40, 9, 5],
  [438, -140, 12, 8],
  [676, -150, 12, 4],
  [724, -70, 9, 7],
] as const;

/** Bamboo behind the family: tall beside the text, short once the drawing sits underneath it. */
const grove = (short: boolean) =>
  CANES.map(([x, y, w, seed]) =>
    cane(x, short ? y * 0.3 + 96 : y, 356, w, "var(--cane2)", "var(--cane1)", "", seed),
  ).join("");

/** The cub at one age, next to its mother. Drawn in a 760 x 390 box. */
export function family(age: number, short: boolean) {
  const { mother, cub } = AGES[age];
  const arm = age === 6 ? "up" : age === 3 ? "cheek" : "rest";
  return `${grove(short)}<path d="M4 358Q60 330 380 332T756 356Q740 392 380 392T4 358Z" fill="var(--bam)"/><path d="M4 358Q60 330 380 332T756 356Q700 378 380 378T4 358Z" fill="var(--grass)"/>${put(566, 186, 0, 1.5, sit({ mood: mother, arm, hold: mother === "munching" ? "bamboo" : "none" }))}${cub()}`;
}
