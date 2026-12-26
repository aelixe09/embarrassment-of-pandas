import { n1 } from "./geometry";
import { star } from "./props";
import { INK, line, oval, part, plump, put, use } from "./svg";

export const both = (f: (x: number) => string) => f(-37) + f(37);
const lids = both((x) => line(`M${x - 10.5}-27q10.5 11 21 0`, "#fff", 4.6));
const ball = (x: number, y = -27) =>
  `<g transform="translate(${x} ${y})"><circle r="12.8" fill="${INK}"/><path d="M-10 4.6a11 11 0 0 0 20 0a15 15 0 0 1-20 0z" fill="#9a6a54"/><circle cx="-3.6" cy="-4.4" r="5.1" fill="#fff"/><circle cx="5" cy="4.2" r="2.2" fill="#fff"/></g>`;
const swirl = (() => {
  let d = "M0 0";
  for (let i = 1; i < 23; i++) d += `L${n1(Math.cos(i * 0.62) * i * 0.55)} ${n1(Math.sin(i * 0.62) * i * 0.55)}`;
  return d;
})();
export const eyes = {
  open: (dx = 0, dy = 0) => `<g class="peepers">${both((x) => ball(x + dx, dy - 27))}</g><g class="lids">${lids}</g>`,
  happy: () => both((x) => line(`M${x - 10.5}-22q10.5-15 21 0`, "#fff", 4.8)),
  shut: () => lids,
  wince: () => line("M-45-35l16 9l-16 9M45-35l-16 9l16 9", "#fff", 4.8),
  love: () =>
    both(
      (x) =>
        `<path transform="translate(${x} -27)" d="M0 12C-17 0-14-13-6-13Q-1-13 0-7Q1-13 6-13C14-13 17 0 0 12Z" fill="#d38cff"/>`,
    ),
  cross: () => eyes.open(0, 2) + line("M-52-46L-26-36M52-46L26-36", "#fff", 4.6),
  wink: () =>
    `<g class="peepers">${ball(-37)}</g><g class="lids">${line("M-47.500-27q10.500 11 21 0", "#fff", 4.6)}</g>${line("M26.500-22q10.500-15 21 0", "#fff", 4.8)}`,
  stars: () => both((x) => put(x, -27, 0, 1, plump(star(11, 5.6), "#ffd25e", 4))),
  teary: () =>
    eyes.open() +
    both((x) => `<path d="M${x + Math.sign(x) * 11}-19q-7 10-7 15a7 7 0 0 0 14 0q0-5-7-15z" fill="#a5dcf2"/>`),
  dizzy: () => both((x) => put(x, -27, 0, 1, line(swirl, "#fff", 3.2))),
  /* shut so tight that a tear comes out */
  yawn: () => lids + [-1, 1].map((s) => oval(s * 57, -17, 3.6, 5, "#a5dcf2", s * -20)).join(""),
};
const lip = line("M0-1v4M-12 2q6 9.5 12 1q6 8.5 12-1", INK, 3.6);
export const mouths = {
  smile: lip,
  open: `<path d="M-14 3q14 5 28 0q-1 20-14 20t-14-20z" fill="${INK}"/><path d="M-8 16q8-8 16 0q-3 7-8 7t-8-7z" fill="#cf8cf5"/>`,
  tongue: `<path d="M1 7q6 3 11-1q3 11-3 14q-7 1-8-13z" fill="#cf8cf5"/>${lip}`,
  o: oval(0, 10, 6.5, 7.5, INK) + oval(0, 13.4, 3.8, 3, "#cf8cf5"),
  wobble: line("M0-1v4M-13 8q4.3-6 8.6 0t8.6 0t8.6 0", INK, 3.6),
  flat: line("M0-1v4M-9 9q9-6 18 0", INK, 3.6),
  munch: `${line("M0-1v4", INK, 3.6)}<g class="chew">${line("M-9 6q4 5 9 0q5 5 9 0", INK, 3.6)}</g>`,
  drool: `${lip}<path d="M10 7q7 8 4 14q-4 5-7 0q-1-6 3-14z" fill="#bfe6ef"/>`,
  yawn: `${oval(0, 17, 13.5, 16, INK)}${oval(0, 25.5, 8.5, 6.5, "#cf8cf5")}`,
  bleat: `<path d="M-17 2q17 6 34 0q1 30-17 30t-17-30z" fill="${INK}"/><path d="M-10 24q10-12 20 0q-3 8-10 8t-10-8z" fill="#cf8cf5"/>`,
};
const cheeks = (k: number) =>
  [-63, 63]
    .map(
      (x) =>
        oval(x, 9, 15, 9.5, "var(--blush)", 0, `opacity="${k > 1 ? 0.9 : 0.6}"`) +
        (k > 1 ? line(`M${x - 8} 12l4-7M${x - 1.5} 12l4-7M${x + 5} 12l4-7`, "#8a35cf", 2.4) : ""),
    )
    .join("");
export const nose = `<path d="M-11-9q11-8 22 0q2 8-11 12q-13-4-11-12z" fill="${INK}"/>${oval(-4, -8.6, 4, 2, "#978ca1")}`;
type Face = readonly [eyes: () => string, mouth: keyof typeof mouths, blush: 1 | 2];
export const MOODS = {
  calm: [() => eyes.open(), "smile", 1],
  shy: [() => eyes.open(4, 4), "wobble", 2],
  cheerful: [() => eyes.open(), "open", 1],
  sleepy: [eyes.shut, "drool", 1],
  smitten: [eyes.love, "smile", 2],
  grumpy: [eyes.cross, "flat", 1],
  startled: [() => eyes.open(), "o", 1],
  delighted: [eyes.happy, "open", 1],
  munching: [eyes.happy, "munch", 1],
  mortified: [eyes.wince, "wobble", 2],
  bleat: [eyes.happy, "bleat", 1],
  cheeky: [eyes.wink, "tongue", 1],
  amazed: [eyes.stars, "open", 1],
  teary: [eyes.teary, "wobble", 2],
  dizzy: [eyes.dizzy, "o", 1],
  bliss: [eyes.happy, "smile", 2],
  nibbling: [eyes.shut, "munch", 1],
  yawning: [eyes.yawn, "yawn", 1],
} satisfies Record<string, Face>;

export type Mood = keyof typeof MOODS;

export const face = (m: Mood) => {
  const [e, mo, b] = MOODS[m];
  return part(
    "face",
    use("patch") + use("patch", 0, 0, 0, -1, 1) + part("eyes", e()) + cheeks(b) + nose + part("mouth", mouths[mo]),
  );
};
export const ears = part("ear ear-l", use("ear", -66, -80)) + part("ear ear-r", use("ear", 66, -80, 0, -1, 1));

export const headOf = (mood: Mood, hat = "") => part("head", ears + use("head") + face(mood) + part("hat", hat));
