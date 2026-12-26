/* Helpers that return SVG markup. The art is built from strings because the
   pile redraws pandas dozens of times a second outside React. */

export const BLK = "var(--blk)";
export const FUR = "var(--fur)";
export const SHD = "var(--shade)";
export const RIM = "var(--rim)";
export const INK = "var(--deep)";
export const PAD = "var(--pad)";

export const shape = (d: string, fill: string, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;

export const line = (d: string, color: string, width: number, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

export const oval = (x: number, y: number, rx: number, ry: number, fill: string, rot = 0, extra = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""} ${extra}/>`;

/** Move, turn and scale some markup. */
export const put = (x: number, y: number, rot: number, scale: number, markup: string) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${markup}</g>`;

/** Name a part, so that it can move on its own. The movements are in src/life. */
export const part = (name: string, markup: string) => (markup ? `<g class="${name}">${markup}</g>` : "");

/** Reuse one of the shared shapes in parts.ts. */
export const use = (id: string, x = 0, y = 0, rot = 0, sx = 1, sy = sx) =>
  `<use href="#${id}" transform="translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy})"/>`;

/** A shape with its corners rounded off by a stroke of the same colour. */
export const plump = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="${color}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`;

export const word = (x: number, y: number, size: number, color: string, text: string) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" style="font-family:var(--fat)">${text}</text>`;
