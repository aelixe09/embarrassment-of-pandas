import { headOf } from "./faces";
import { fur, limb, n1, ring, rng } from "./geometry";
import { black, leg, torso } from "./parts";
import { sit } from "./poses";
import { leaves, stick } from "./props";
import { FUR, line, oval, PAD, put, shape, use, word } from "./svg";
import { SLEDDING } from "./tofu";

/* The six incidents. Each is drawn in a 480 x 340 box with the ground at the bottom,
   in layers from back to front. As tiles, the layers lie still on top of each other.
   On the walk through the forest, scrolling moves them. */

export const heap = (cx: number, cy: number, n: number, seed: number, w: number) => {
  const r = rng(seed);
  let o = "";
  for (let i = 0; i < n; i++)
    o += stick(n1(cx + (r() - 0.5) * w), n1(cy + (r() - 0.5) * 34), n1(110 + r() * 60), n1(60 + r() * 60));
  for (let i = 0; i < n; i++)
    o += leaves(
      n1(cx + (r() - 0.5) * w),
      n1(cy - 18 + (r() - 0.5) * 24),
      [
        [n1(r() * 360), n1(0.6 + r() * 0.4)],
        [n1(r() * 360), n1(0.6 + r() * 0.4)],
      ],
      i % 2 ? "var(--leaf)" : "var(--bam)",
    );
  return o;
};
const mud = (x: number, y: number, rx: number, ry: number, r = 0) =>
  shape(fur(ring(x, y, rx, ry, r), 2, x, 7), "#8a5a3c", 'opacity=".85"');
const horse = `<path d="M500 350V120Q470 60 424 62Q402 64 392 92L366 170Q356 206 384 214Q408 220 424 196Q440 240 436 350Z" fill="#c47a4e"/><path d="M500 350V150Q478 200 480 350Z" fill="#a4603a"/><path d="M392 92L366 170Q356 206 384 214Q402 218 414 204Q392 192 396 160Z" fill="#e9b48f"/><path d="M424 66l-6-34 26 26z" fill="#c47a4e"/><path d="M452 70l6-34 16 38z" fill="#a4603a"/><path d="M430 60Q470 56 500 100V210Q480 140 452 112Q430 98 430 60Z" fill="#4b2f2b"/><path d="M436 52q-24 8-26 38q16-12 32-10z" fill="#4b2f2b"/>${oval(420, 128, 13, 14, "#fff")}${oval(414, 130, 7, 8, "#2a1a1a")}<circle cx="411.5" cy="126.500" r="2.6" fill="#fff"/>${line("M404 106q14-10 28 0", "#4b2f2b", 6)}${oval(377, 186, 4, 6, "#7f4638", 20)}${line("M374 204q12 4 22-4", "#7f4638", 4)}`;
const sheep = `${line("M352 300v34M378 304v30M412 304v30M436 300v34", "#4b3a45", 12)}${shape(fur(ring(396, 262, 66, 50), 6, 4, 14), "#fff4ea")}${shape(fur(ring(410, 282, 40, 24), 4, 6, 12), "#f0d9cf")}${oval(312, 216, 17, 9, "#4b3a45", -28)}${oval(382, 214, 17, 9, "#4b3a45", 28)}${shape(fur(ring(347, 232, 30, 34), 1.5, 7, 8), "#5a4653")}${shape(fur(ring(347, 202, 30, 17), 6, 9, 12), "#fff4ea")}${oval(335, 230, 6, 7, "#fff")}${oval(359, 230, 6, 7, "#fff")}${oval(333, 231, 3.6, 4.6, "#1c1420")}${oval(357, 231, 3.6, 4.6, "#1c1420")}${oval(347, 250, 6, 4, "#2a1c28")}${line("M341 258q6 4 12 0", "#2a1c28", 3)}`;
const at = (markup: string) => put(22, 30, 0, 0.915, markup);

export const SCENES = {
  eat: [
    heap(104, 318, 7, 3, 180) + heap(384, 320, 7, 8, 180),
    `${torso("eat", "M250 340Q330 300 330 170L380 160V340Z", [
      [110, 120],
      [370, 120],
      [364, 196],
      [320, 186],
      [280, 180],
      [240, 178],
      [200, 180],
      [160, 186],
      [116, 196],
    ])}
    ${leg([330, 196, 384, 232, 374, 284], 12, 46, 42)}${heap(392, 322, 3, 21, 60)}${put(170, 308, -16, 1.25, use("foot"))}${put(310, 308, 16, 1.25, use("foot"))}${put(240, 120, -4, 1.06, headOf("munching"))}
    ${leaves(104, 214, [
      [118, 0.8],
      [160, 0.95],
      [205, 0.8],
    ])}${stick(168, 174, 152, 57.6)}${[
      [262, 150],
      [276, 142],
      [250, 158],
    ]
      .map(
        ([x, y]) =>
          `<rect x="${x}" y="${y}" width="7" height="4" rx="2" fill="var(--bam)" transform="rotate(${x * 7} ${x} ${y})"/>`,
      )
      .join("")}${leg([140, 200, 92, 222, 148, 186], 13, 44, 40)}`,
  ],
  stand: [
    '<path class="turf" d="M-10 316Q240 300 490 318V350H-10Z" fill="var(--bam)"/>',
    at(`<path d="M328 34Q342 140 334 240T300 322H438Q408 270 408 200T414 34Z" fill="var(--bark)"/><path d="M380 34Q390 140 382 230T396 322H438Q408 270 408 200T414 34Z" fill="var(--bark2)"/>${oval(371, 34, 43, 15, "#d99a72")}${oval(371, 34, 28, 9, "#c07f58")}${oval(371, 34, 12, 4, "#d99a72")}${line("M352 160q-4 26 0 60M348 256q-2 22-8 36M372 196q3 20 0 44", "var(--bark2)", 5)}
    ${line("M362 160h22M364 128h22M358 74h30", "#fff", 5)}${line("M371 32V-22", "#fff", 5)}<path d="M371-24l42 14-42 15z" fill="#7a3bdc"/>`),
    at(`${leg([172, 206, 128, 244, 138, 304], 4, 42, 42)}${leg([256, 206, 300, 244, 290, 304], 5, 42, 42)}
    ${black(limb([190, 98, 192, 36, 316, 58], 48, 40), 6)}${black(ring(328, 60, 15, 27), 7)}${shape(fur(ring(194, 72, 16, 15), 4, 8, 7), FUR)}
    ${torso("stand", "M214 230Q268 180 256 80H300V230Z", [
      [120, 178],
      [160, 172],
      [214, 168],
      [268, 172],
      [300, 178],
      [300, 240],
      [120, 240],
    ])}
    ${black(limb([242, 108, 276, 82, 322, 116], 46, 40), 8)}${black(ring(332, 120, 15, 27), 9)}${put(214, 228, 179, 0.76, headOf("shy"))}`),
  ],
  nap: [
    `<path d="M-20 214Q120 232 260 222T500 206V246Q380 262 250 262T-20 252Z" fill="var(--bark)"/><path d="M-20 240Q120 258 250 252T500 232V246Q380 262 250 262T-20 252Z" fill="var(--bark2)"/>
    ${black(limb([222, 196, 236, 262, 226, 300], 40, 36), 4)}${black(limb([392, 190, 408, 258, 398, 298], 42, 38), 5)}${torso(
      "nap",
      "M210 240Q380 230 440 150V250H210Z",
      [
        [160, 90],
        [226, 100],
        [250, 140],
        [252, 180],
        [240, 240],
        [150, 240],
      ],
    )}${shape(fur(ring(430, 178, 18, 16), 4, 8, 7), FUR)}
    ${black(limb([356, 206, 352, 268, 366, 314], 44, 40), 6)}${oval(366, 318, 10, 7, PAD)}${leg([196, 204, 176, 262, 186, 318], 7, 42, 40)}${put(128, 170, -7, 0.98, headOf("sleepy"))}
    ${line("M60 226Q48 262 62 292", "var(--bark2)", 7)}${leaves(60, 288, [
      [70, 1.1],
      [120, 1],
      [20, 0.9],
    ])}`,
    word(246, 92, 34, "#fff", "z") + word(284, 66, 46, "#fff", "z") + word(334, 40, 60, "#fff", "z"),
  ],
  roll: [
    [
      [60, 306, 30],
      [104, 316, 34],
      [160, 322, 30],
      [214, 318, 36],
      [270, 322, 32],
      [322, 316, 34],
      [366, 322, 26],
      [28, 322, 24],
    ]
      .map(
        ([x, y, r], i) =>
          oval(x, y, r, r * 0.72, i % 2 ? "#7a4a30" : "#94603f") +
          oval(n1(x - r * 0.3), n1(y - r * 0.3), r * 0.3, r * 0.16, "#b98058"),
      )
      .join(""),
    `${black(limb([180, 214, 164, 150, 182, 106], 42, 40), 4)}${black(limb([300, 206, 326, 160, 362, 140], 46, 42), 5)}${torso(
      "roll",
      "M164 320Q314 310 344 220V330H164Z",
      [
        [104, 160],
        [174, 166],
        [190, 210],
        [190, 260],
        [174, 330],
        [94, 330],
      ],
    )}
    ${mud(252, 214, 24, 13, 8)}${mud(290, 254, 17, 12, -20)}${mud(228, 268, 20, 11)}${mud(314, 222, 10, 8)}${leg([132, 226, 110, 176, 126, 126], 7, 42, 40)}${black(limb([276, 236, 270, 176, 300, 120], 46, 44), 8)}${put(304, 112, 14, 1, use("foot"))}${put(370, 136, 46, 0.94, use("foot"))}
    ${put(112, 244, -64, 0.86, headOf("delighted"))}${mud(72, 196, 15, 9, -40)}${mud(136, 304, 15, 9, 20)}`,
    horse,
  ],
  bleat: [
    put(150, 214, -3, 1.18, sit({ mood: "bleat" })),
    sheep,
    `<path d="M276 92l-22 26 46-16z" fill="#fff"/>${oval(276, 56, 92, 43, "#fff")}${word(276, 70, 42, "#2d2733", "Meh-eh")}`,
    `<path d="M392 150l-12 28 36-24z" fill="#fff"/>${oval(408, 128, 58, 32, "#fff")}${word(408, 138, 29, "#2d2733", "Baa?")}`,
  ],
  sled: [
    `<path d="M-10 120Q140 170 260 230T490 330V350H-10Z" fill="#fff"/><path d="M-10 168Q140 212 250 262T440 350H-10Z" fill="#ece2ff"/>${line("M-10 132Q80 160 150 196M-10 156Q60 176 120 204", "#cfbdf2", 7)}
    ${put(262, 176, 24, 1, SLEDDING)}
    ${[
      [396, 262, 26],
      [430, 240, 18],
      [418, 290, 30],
      [452, 276, 20],
      [380, 298, 24],
      [460, 222, 9],
      [404, 226, 11],
      [440, 206, 7],
    ]
      .map(([x, y, r], i) => shape(fur(ring(x, y, r, r * 0.9), 3, i + 3, 8), i % 2 ? "#ece2ff" : "#fff"))
      .join("")}${[
      [40, 40],
      [96, 84],
      [150, 30],
      [214, 60],
      [330, 36],
      [392, 92],
      [446, 44],
      [440, 140],
      [300, 92],
      [24, 96],
    ]
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${4 + (i % 3) * 1.5}" fill="#fff"/>`)
      .join("")}`,
  ],
} satisfies Record<string, string[]>;

export type SceneId = keyof typeof SCENES;
