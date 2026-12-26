import { eyes, face, headOf, mouths, nose } from "./faces";
import { fur, limb, n1, ring } from "./geometry";
import { BODY, black, leg } from "./parts";
import { ARMS, mirror, sit } from "./poses";
import { bao, heart, leaves } from "./props";
import { BLK, line, oval, put, shape, use, word } from "./svg";

/* Hide and seek. Each spot is a 240 x 230 box standing on the shelf. */

const redHead = (e: string, m: keyof typeof mouths) =>
  `${shape(fur(ring(0, 78, 58, 52), 3, 11, 9), "#5a2a1c")}${[-1, 1].map((s) => put(s * 64, -76, s * 24, 1, shape(fur(ring(0, 0, 28, 27), 3, s + 4, 8), "#fff3e4") + oval(-s * 2, 6, 15, 15, "#6d3220"))).join("")}${shape(BODY.head, "#d9703a")}<g clip-path="url(#c-head)"><path d="M-70 60Q58 52 74-70L130-50V70H-70Z" fill="#b95528"/></g>${[-1, 1].map((s) => shape(fur(ring(s * 60, 8, 25, 22, s * 20), 3.5, s + 7, 8), "#fff3e4") + shape(fur(ring(s * 36, -55, 15, 9, s * -14), 2, s + 9, 7), "#fff3e4") + line(`M${s * 37}-14Q${s * 40} 14 ${s * 24} 32`, "#8e3f20", 13)).join("")}${shape(fur(ring(0, 10, 31, 24), 2.5, 8, 8), "#fff3e4")}${e}${nose}${mouths[m]}`;
const orange = (x: number, y: number, r: number, k = 0) =>
  oval(x, y, r, r, "#ff9a3d") +
  `<path d="M${x + r * 0.35} ${y - r * 0.93}A${r} ${r} 0 0 1 ${x - r * 0.2} ${y + r * 0.97}Q${x + r * 0.9} ${y + r * 0.3} ${x + r * 0.35} ${y - r * 0.93}Z" fill="#ef7f22"/>` +
  oval(x - r * 0.4, y - r * 0.42, r * 0.2, r * 0.13, "#fff", -30, 'opacity=".6"') +
  (k ? leaves(x, y - r * 0.86, [[k, 0.36]], "#4fae68") : "");
const cookie = (x: number, y: number, r: number) =>
  oval(x, y, r, r * 0.92, "#d99a5b") +
  [
    [-0.4, -0.3],
    [0.3, -0.45],
    [0.45, 0.2],
    [-0.1, 0.15],
    [-0.45, 0.4],
  ]
    .map(([a, b]) => oval(n1(x + a * r), n1(y + b * r), r * 0.13, r * 0.13, "#6b3f2a"))
    .join("");
export type Spot = {
  /** What the label says before anyone is found. */
  tease: string;
  /** What it says afterwards. */
  found: string;
  /** How far the panda pops up when found. */
  up: number;
  /** Drawn behind the panda. */
  rear: string;
  /** The panda before and after it is found, or null if it is part of `front`. */
  who: readonly [before: string, after: string] | null;
  /** Drawn in front of the panda. */
  front: string;
};

const both = <M extends string>(draw: (m: M) => string, before: M, after: M) => [draw(before), draw(after)] as const;

export const SPOTS: readonly Spot[] = [
  {
    tease: "Just a teapot.",
    found: "Oolong thought you wanted coffee.",
    up: -36,
    rear: `${oval(112, 108, 56, 12, "#4a2591")}`,
    who: both(
      (m) =>
        put(
          112,
          122,
          0,
          0.54,
          headOf(
            m,
            `<path d="M-66-88Q-60-128 0-130T66-88Q0-108-66-88Z" fill="#8f5cf2"/><path d="M22-128Q58-120 66-88Q50-96 34-98Q38-114 22-128Z" opacity=".16"/>${oval(0, -136, 13, 11, "#fff")}`,
          ),
        ),
      "startled",
      "delighted",
    ),
    front: `${line("M44 132C6 120 8 194 50 192", "#6b2fd0", 14)}<path d="M168 152C204 150 198 112 222 98L236 112C224 128 222 184 172 188Z" fill="#6b2fd0"/><path d="M56 108Q112 128 168 108C200 134 192 224 112 224S24 134 56 108Z" fill="#8f5cf2"/><path d="M168 108C200 134 192 224 112 224Q172 190 150 113Z" opacity=".16"/>${[
      [70, 150],
      [104, 164],
      [140, 148],
      [84, 192],
      [126, 196],
      [160, 180],
    ]
      .map(([x, y]) => oval(x, y, 8, 8, "#fff", 0, 'opacity=".9"'))
      .join("")}${line("M58 126Q40 144 42 164", "#fff", 5, 'opacity=".5"')}`,
  },
  {
    tease: "Just some cookies.",
    found: "Crumb was only counting them.",
    up: -20,
    rear: `<rect x="48" y="58" width="144" height="168" rx="30" fill="#fff" opacity=".35"/>`,
    who: both(
      (m) => put(120, 166, 0, 0.5, sit({ mood: m, arm: m === "delighted" ? "up" : "lap" })),
      "calm",
      "delighted",
    ),
    front: `${[
      [66, 206, 17],
      [98, 212, 17],
      [134, 212, 18],
      [168, 206, 18],
      [152, 192, 14],
      [82, 190, 13],
    ]
      .map(([x, y, r]) => cookie(x, y, r))
      .join(
        "",
      )}<rect x="48" y="58" width="144" height="168" rx="30" fill="#bfe3f5" opacity=".18"/>${line("M64 92V178", "#fff", 8, 'opacity=".75"')}${line("M64 200V204", "#fff", 8, 'opacity=".75"')}<rect x="51" y="61" width="138" height="162" rx="27" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/><g class="lid"><rect x="54" y="42" width="132" height="24" rx="10" fill="#a0604a"/><path d="M150 42h26q10 0 10 10v4q0 10-10 10h-26z" opacity=".16"/>${oval(120, 34, 15, 12, "#7f4638")}</g>`,
  },
  {
    tease: "Just three buns.",
    found: "Bao isn’t a bun. Bao is sorry.",
    up: -26,
    rear: `${oval(120, 152, 104, 20, "#f6e2b6")}${put(54, 146, 0, 1.02, bao)}${put(188, 146, 0, 1.02, bao)}`,
    who: both(
      (m) =>
        m
          ? put(120, 140, 0, 0.5, headOf(m))
          : put(
              120,
              146,
              0,
              0.5,
              use("ear", -62, -66) +
                use("ear", 62, -66, 0, -1, 1) +
                use("head") +
                line("M0-96q-26 14-40 40M0-96q4 24-2 46M0-96q28 14 38 38", "#dcd2ee", 7),
            ),
      "",
      "delighted",
    ),
    front: `<path d="M14 154Q120 186 226 154V206Q226 226 120 226T14 206Z" fill="#e0b36f"/><path d="M226 154V206Q226 226 120 226Q186 212 184 164Q210 160 226 154Z" opacity=".14"/>${line("M15 172Q120 204 225 172M15 196Q120 226 225 196", "#b9853f", 5)}${line("M52 168v46M86 174v48M154 174v48M188 168v46", "#b9853f", 4, 'opacity=".55"')}`,
  },
  {
    tease: "Just some cereal.",
    found: "Crunch held that smile all morning.",
    up: -8,
    rear: `${use("ear", 82, 42, 0, 0.62)}${use("ear", 158, 42, 0, -0.62, 0.62)}<path d="M184 36L202 46V202L184 212Z" fill="#c95f1b"/>`,
    who: null,
    front: `<g class="arms">${black(limb([60, 132, 24, 128, 18, 92], 24, 20), 4)}${black(limb([180, 132, 216, 128, 222, 92], 24, 20), 5)}</g><path d="M56 40Q56 36 60 36H180Q184 36 184 40V212H56Z" fill="#ff8a3d"/><path d="M56 40Q56 36 60 36H180Q184 36 184 40V92Q120 108 56 92Z" fill="#7a3bdc"/>${word(120, 62, 23, "#fff", "Bamboo")}${word(120, 85, 23, "#ffd25e", "Crunch")}${oval(120, 146, 52, 52, "#ffd25e")}<clipPath id="c-hole"><circle cx="120" cy="146" r="44"/></clipPath><circle cx="120" cy="146" r="44" fill="#9ccf96"/><g clip-path="url(#c-hole)"><g class="a">${put(120, 164, 0, 0.52, headOf("cheerful"))}</g><g class="z">${put(120, 164, -5, 0.52, headOf("mortified"))}</g></g>${put(88, 214, -12, 0.62, use("foot"))}${put(152, 214, 12, 0.62, use("foot"))}`,
  },
  {
    tease: "Just a plant.",
    found: "Fern has been watered twice.",
    up: -40,
    rear: `${oval(120, 134, 58, 12, "#4b2f2b")}`,
    who: both(
      (m) =>
        put(
          120,
          146,
          0,
          0.58,
          headOf(
            m,
            `${line("M0-94Q-3-122 2-146", "var(--bam)", 7)}${leaves(1, -142, [
              [-34, 1],
              [212, 0.95],
            ])}${leaves(
              0,
              -118,
              [
                [-10, 0.7],
                [188, 0.7],
              ],
              "var(--bam)",
            )}`,
          ),
        ),
      "startled",
      "cheerful",
    ),
    front: `${leaves(68, 136, [
      [-70, 0.8],
      [-105, 0.7],
    ])}${leaves(
      172,
      136,
      [
        [-110, 0.8],
        [-74, 0.7],
      ],
      "var(--bam)",
    )}<path d="M66 150H174L160 226H80Z" fill="#d9774a"/><path d="M174 150L160 226H124Q152 200 150 150Z" opacity=".15"/><rect x="56" y="132" width="128" height="26" rx="7" fill="#e58a5b"/><path d="M152 132H177Q184 132 184 139V151Q184 158 177 158H152Z" opacity=".15"/>`,
  },
  {
    tease: "Just some oranges.",
    found: "Maple is a red panda. They had the name first.",
    up: -36,
    rear: `${line("M46 160C40 20 200 20 194 160", "#a86f38", 11)}${orange(68, 140, 25, -60)}${orange(172, 142, 25, -120)}`,
    who: both(
      (m) =>
        put(
          120,
          146,
          0,
          0.52,
          redHead(
            m === "found" ? eyes.happy().replaceAll("#fff", "#2a1a1a") : eyes.open(),
            m === "found" ? "open" : "o",
          ),
        ),
      "hidden",
      "found",
    ),
    front: `${orange(92, 158, 21)}${orange(148, 160, 22, -40)}<path d="M28 158Q120 184 212 158L194 214Q192 226 178 226H62Q48 226 46 214Z" fill="#cf9550"/><path d="M212 158L194 214Q192 226 178 226H140Q172 204 172 166Z" opacity=".15"/>${line("M34 176Q120 200 206 176M39 194Q120 214 201 194M46 211Q120 226 194 211", "#a86f38", 5)}${line("M70 169l6 54M104 174l3 50M138 174l-3 50M172 169l-6 54", "#a86f38", 4, 'opacity=".6"')}${line("M178 158C214 150 226 178 214 210", "#d9703a", 27)}${line("M178 158C214 150 226 178 214 210", "#8e3f20", 27, 'stroke-dasharray="9 17" style="stroke-linecap:butt"')}`,
  },
  {
    tease: "Just a hot drink.",
    found: "Cocoa says the water’s lovely.",
    up: -34,
    rear: `${oval(112, 112, 62, 14, "#8a5a3c")}`,
    who: both(
      (m) =>
        put(
          112,
          126,
          0,
          0.56,
          headOf(
            m,
            `<path d="M-58-78Q-74-104-40-108Q-38-130-10-126Q6-150 26-126Q52-128 48-104Q74-98 58-76Q0-100-58-78Z" fill="#fff6ea"/><path d="M26-126Q52-128 48-104Q74-98 58-76Q48-81 38-84Q46-108 26-126Z" fill="#ecd3bd"/>`,
          ),
        ),
      "bliss",
      "delighted",
    ),
    front: `${line("M172 134C222 126 222 200 166 196", "#2f7fc2", 15)}<path d="M50 112Q112 136 174 112V196Q174 226 144 226H80Q50 226 50 196Z" fill="#3f8fd2"/><path d="M174 112V196Q174 226 144 226H122Q152 206 150 119Z" opacity=".16"/>${put(100, 176, -6, 1, heart("#fff", 1.7))}${put(76, 122, -8, 1, shape(fur(ring(0, 0, 15, 12), 1.8, 4, 7), BLK))}${put(148, 122, 8, 1, shape(fur(ring(0, 0, 15, 12), 1.8, 6, 7), BLK))}`,
  },
  {
    tease: "Nobody here.",
    found: "Boulder still thinks this is working.",
    up: 0,
    rear: "",
    who: null,
    front: `<g class="a">${put(120, 129, 0, 0.82, sit({ mood: "calm", arm: "hide" }))}</g><g class="z">${put(120, 129, -3, 0.82, use("ear", -66, -80) + use("ear", 66, -80, 0, -1, 1) + use("belly") + use("foot", -52, 95, -16) + use("foot", 52, 95, 16) + use("head") + face("shy") + leg(ARMS.hide, 31) + leg(mirror(ARMS.cheek), 32))}</g><path d="M98 190Q98 180 108 180H122Q132 180 132 190L136 218Q136 226 128 226H102Q94 226 94 218Z" fill="#fff"/><path d="M120 180H122Q132 180 132 190L136 218Q136 226 128 226H118Q126 210 120 180Z" fill="#d6c4ff"/><path d="M99 182Q100 166 115 166T131 182Z" fill="#9a8fb0"/>${[
      [109, 174],
      [116, 172],
      [122, 175],
    ]
      .map(([x, y]) => oval(x, y, 1.8, 1.8, "#2d2733"))
      .join("")}${word(115, 212, 20, "#7a3bdc", "S")}`,
  },
];
