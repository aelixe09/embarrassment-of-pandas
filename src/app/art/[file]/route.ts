import { readFileSync } from "node:fs";
import { join } from "node:path";
import { TILES, type TileName } from "@/panda/forest";

/* Pictures of the forest, by day and by night: /art/hills-day.svg and so on.
   They are made once, when the site is built. */

export const dynamic = "force-static";
export const dynamicParams = false;

const TIMES = ["day", "night"] as const;
type Params = { params: Promise<{ file: string }> };

/** The colors in globals.css, which a picture can't see, for one time of day. */
function palette(time: (typeof TIMES)[number]) {
  const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
  const root = css.slice(css.indexOf(":root {"), css.indexOf("\n}"));
  return [...root.matchAll(/(--[\w-]+): (#[^;]+|light-dark\(([^,]+), ([^)]+)\));/g)]
    .map(([, name, value, day, night]) => `${name}:${day ? (time === "day" ? day : night) : value}`)
    .join(";");
}

export const generateStaticParams = () =>
  Object.keys(TILES).flatMap((tile) => TIMES.map((time) => ({ file: `${tile}-${time}.svg` })));

export async function GET(_: Request, { params }: Params) {
  const [tile, time] = (await params).file.replace(".svg", "").split("-") as [TileName, (typeof TIMES)[number]];
  const { width, height, markup } = TILES[tile];
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="${palette(time)}"><defs><path id="leaf" d="M0 0Q18-13 52 0Q18 11 0 0Z"/></defs>${markup()}</svg>`,
    { headers: { "content-type": "image/svg+xml" } },
  );
}
