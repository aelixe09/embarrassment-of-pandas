import { n1, rng } from "./geometry";
import { leaves } from "./props";

export const peak = (x: number, h: number, w: number, y: number, a: string, b: string) =>
  `<path d="M${x - w} ${y}C${x - w * 0.5} ${y} ${x - w * 0.45} ${y - h} ${x} ${y - h}S${x + w * 0.5} ${y} ${x + w} ${y}Z" fill="${a}"/><path d="M${x} ${y - h}C${x + w * 0.45} ${y - h} ${x + w * 0.5} ${y} ${x + w} ${y}H${x + w * 0.15}Q${x + w * 0.34} ${y - h * 0.36} ${x + w * 0.12} ${y - h * 0.56}Q${x + w * 0.2} ${y - h * 0.84} ${x} ${y - h}Z" fill="${b}"/>`;

/**
 * One tall cane of bamboo from y0 down to y1: jointed, lit from the left, with
 * sprays of leaves at some of the joints.
 * @param highlight leave empty for the flat canes in the distance
 */
export function cane(
  x: number,
  y0: number,
  y1: number,
  w: number,
  color: string,
  dark: string,
  highlight: string,
  seed: number,
) {
  const random = rng(seed);
  let markup = "";
  let y = y1;
  let i = 0;
  while (y > y0) {
    const h = w * (3.4 + random() * 1.4);
    markup += `<rect x="${x - w / 2}" y="${n1(y - h)}" width="${w}" height="${n1(h - w * 0.09)}" rx="${w * 0.12}" fill="${color}"/>`;
    if (highlight)
      markup += `<rect x="${n1(x - w * 0.34)}" y="${n1(y - h + w * 0.12)}" width="${n1(w * 0.16)}" height="${n1(h - w * 0.34)}" rx="${w * 0.08}" fill="${highlight}"/><rect x="${n1(x + w * 0.22)}" y="${n1(y - h)}" width="${n1(w * 0.28)}" height="${n1(h - w * 0.09)}" rx="${w * 0.1}" fill="${dark}"/>`;
    markup += `<rect x="${n1(x - w * 0.56)}" y="${n1(y - h - w * 0.09)}" width="${n1(w * 1.12)}" height="${n1(w * 0.2)}" rx="${w * 0.1}" fill="${dark}"/>`;
    if (i % 2 === seed % 2 && y - h < y1 * 0.7) {
      const s = w / 22 + 0.35;
      const d = random() < 0.5 ? -1 : 1;
      markup += leaves(
        x + (d * w) / 2,
        n1(y - h),
        [
          [90 - d * 70, s],
          [90 - d * 36, s * 1.15],
          [90 - d * 8, s * 0.9],
        ],
        highlight || color,
      );
    }
    y -= h;
    i++;
  }
  return markup;
}

/** Hills and distant bamboo behind the pile, in a 1440 x 900 box. */
export function hills() {
  const random = rng(5);
  let far = "";
  let near = "";
  for (let i = 0; i < 30; i++) {
    const t = (i + random() * 0.7) / 30;
    const e = Math.abs(t - 0.5) * 2;
    far += cane(n1(t * 1440), n1(560 - e * 300 - random() * 90), 900, 7, "var(--cane1)", "var(--hill3)", "", i + 2);
  }
  for (let i = 0; i < 18; i++) {
    const side = i % 2 ? 1 : -1;
    const x = 720 + side * (330 + random() * 400);
    near += cane(
      n1(x),
      n1(330 - Math.abs(x - 720) * 0.42 + random() * 150),
      900,
      12,
      "var(--cane2)",
      "var(--cane1)",
      "",
      i + 40,
    );
  }
  const back = [
    [130, 380, 250],
    [430, 300, 230],
    [760, 250, 260],
    [1080, 340, 250],
    [1370, 420, 260],
  ].map(([x, h, w]) => peak(x, h, w, 800, "var(--hill1)", "var(--hill1b)"));
  const front = [
    [-20, 330, 250],
    [290, 240, 220],
    [600, 170, 240],
    [900, 200, 230],
    [1220, 300, 240],
    [1480, 340, 220],
  ].map(([x, h, w]) => peak(x, h, w, 840, "var(--hill2)", "var(--hill2b)"));
  return back.join("") + front.join("") + far + near;
}
