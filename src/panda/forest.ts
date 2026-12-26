import { n1, rng } from "./geometry";
import { flower } from "./props";
import { cane, peak } from "./scenery";
import { put } from "./svg";

/* The forest that goes by behind the incidents. Every layer is a tile that
   repeats sideways. They are served as pictures (see src/app/art) instead of
   being part of the page: a picture is painted once and then only moved. */

type Tile = { width: number; height: number; markup: () => string };

/** Draw something three times, so that whatever leaves on one side comes back in on the other. */
const around = (width: number, x: number, draw: (x: number) => string) =>
  [x - width, x, x + width]
    .filter((at) => at > -300 && at < width + 300)
    .map(draw)
    .join("");

const hills: Tile = {
  width: 1600,
  height: 420,
  markup: () => {
    const row = (list: number[][], y: number, a: string, b: string) =>
      list.map(([x, h, w]) => around(1600, x, (at) => peak(at, h, w, y, a, b))).join("");
    return (
      row(
        [
          [140, 330, 260],
          [520, 270, 230],
          [900, 380, 270],
          [1290, 300, 250],
        ],
        425,
        "var(--hill1)",
        "var(--hill1b)",
      ) +
      row(
        [
          [330, 200, 230],
          [700, 240, 230],
          [1090, 190, 240],
          [1500, 230, 230],
        ],
        425,
        "var(--hill2)",
        "var(--hill2b)",
      )
    );
  },
};

const grove = (seed: number, count: number, width: number, thin: number, tall: number, a: string, b: string): Tile => ({
  width,
  height: 700,
  markup: () => {
    const random = rng(seed);
    let markup = "";
    for (let i = 0; i < count; i++) {
      const x = n1(((i + random() * 0.8) / count) * width);
      const top = n1(700 - tall * (0.55 + random() * 0.45));
      const w = thin * (0.85 + random() * 0.3);
      markup += around(width, x, (at) => cane(at, top, 720, n1(w), a, b, "", i + seed));
    }
    return markup;
  },
});

/** Blades of grass, white, to cut a strip of color into shape with. */
const turf: Tile = {
  width: 480,
  height: 40,
  markup: () => {
    const random = rng(12);
    let d = "M-10 60V26";
    for (let x = -10; x <= 490; x += 10) d += `L${x} ${n1(27 + Math.sin((x / 480) * Math.PI * 6) * 3)}`;
    d += "V60Z";
    for (let x = 0; x < 480; x += 8 + random() * 14) {
      const tall = 12 + random() * 14;
      const lean = (random() - 0.5) * 14;
      const y = 31;
      for (const at of [x - 480, x, x + 480])
        d += `M${n1(at - 4)} ${y}Q${n1(at + lean * 0.3)} ${n1(y - tall * 0.5)} ${n1(at + lean)} ${n1(y - tall)}Q${n1(at + 4 + lean * 0.3)} ${n1(y - tall * 0.4)} ${n1(at + 5)} ${y}Z`;
    }
    return `<path d="${d}" fill="#fff"/>`;
  },
};

const flowers: Tile = {
  width: 900,
  height: 70,
  markup: () => {
    const random = rng(21);
    let markup = "";
    for (let x = 30; x < 870; x += 60 + random() * 120)
      markup += put(
        n1(x),
        n1(16 + random() * 40),
        n1(random() * 70),
        n1(0.7 + random() * 0.5),
        flower(random() < 0.6 ? "#fff" : "#cbb2ff"),
      );
    return markup;
  },
};

/** Leaves hanging in from above, the underside of the ground the pile sits on. */
const canopy: Tile = {
  width: 640,
  height: 120,
  markup: () => {
    const random = rng(31);
    let markup = '<path d="M0 0H640V24H0Z" fill="var(--green)"/>';
    for (let x = 0; x < 640; x += 17 + random() * 12) {
      const long = 0.8 + random() * 0.9;
      const turn = 90 + (random() - 0.5) * 70;
      const color = random() < 0.35 ? "var(--bam)" : "var(--green)";
      markup += around(
        640,
        x,
        (at) =>
          `<use href="#leaf" fill="${color}" transform="translate(${n1(at)} 14) rotate(${n1(turn)}) scale(${n1(long)})"/>`,
      );
    }
    return markup;
  },
};

const stars: Tile = {
  width: 900,
  height: 600,
  markup: () => {
    const random = rng(77);
    let markup = "";
    for (let i = 0; i < 70; i++)
      markup += `<circle cx="${n1(random() * 890 + 5)}" cy="${n1(random() * 590 + 5)}" r="${n1(0.9 + random() ** 3 * 2.6)}" fill="#fff" opacity="${n1(0.4 + random() * 0.6)}"/>`;
    /* a few that twinkle to a point, like the ones in amazed eyes */
    for (let i = 0; i < 6; i++)
      markup += put(
        n1(60 + random() * 780),
        n1(40 + random() * 480),
        0,
        n1(0.7 + random() * 0.6),
        '<path d="M0-13Q1.500-1.500 13 0Q1.500 1.500 0 13Q-1.500 1.500-13 0Q-1.500-1.500 0-13Z" fill="#ffe08f"/>',
      );
    return markup;
  },
};

export const TILES = {
  hills,
  far: grove(5, 17, 1300, 8, 640, "var(--cane1)", "var(--hill3)"),
  near: grove(42, 7, 1500, 15, 700, "var(--cane2)", "var(--cane1)"),
  turf,
  flowers,
  canopy,
  stars,
} satisfies Record<string, Tile>;

export type TileName = keyof typeof TILES;
