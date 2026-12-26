import { writeFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { noChance, openArchive, ready, rebuild } from "./archive";

/* Photographs the archive and the new site side by side and compares them, one
   section at a time. Delete a section from this list once it has been
   redesigned on purpose.

   Visitors who prefer less movement get the six facts as the original tiles, and
   that is how these pictures are taken. The walk through the forest that everyone
   else gets is in wow.spec.ts. Links to the pages that came later are marked
   data-new and left out here. The panda maker is off the list: it has one more
   button than the original. */

const SECTIONS = {
  hero: "#top",
  incidents: "#incidents",
  "hide and seek": "#hiding",
  "growing up": "#growing",
  "real ones": "#real",
  footer: "footer",
};

const VISITS = [
  { name: "desktop, day", width: 1440, height: 900, colorScheme: "light" },
  { name: "desktop, night", width: 1440, height: 900, colorScheme: "dark" },
  { name: "tablet, day", width: 820, height: 1000, colorScheme: "light" },
  { name: "phone, day", width: 390, height: 760, colorScheme: "light" },
  { name: "phone, night", width: 390, height: 760, colorScheme: "dark" },
] as const;

/** Share of pixels that may differ: edges are smoothed slightly differently from run to run. */
const TOLERANCE = 0.0001;

const boxes = (page: Page) =>
  page.evaluate(
    (sections) =>
      Object.entries(sections).map(([name, selector]) => {
        const r = document.querySelector(selector)?.getBoundingClientRect();
        return { name, top: (r?.top ?? 0) + scrollY, height: Math.round(r?.height ?? 0) };
      }),
    SECTIONS,
  );

/** The whole page, one screen at a time: drawings that are off screen aren't drawn. */
async function photo(page: Page) {
  const size = page.viewportSize() ?? { width: 0, height: 0 };
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  const whole = new PNG({ width: size.width, height: tall });
  for (let y = 0; y < tall; y += size.height) {
    const top = await page.evaluate(async (y) => {
      scrollTo({ top: y, behavior: "instant" });
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      return scrollY;
    }, y);
    const screen = PNG.sync.read(await page.screenshot({ animations: "disabled" }));
    PNG.bitblt(screen, whole, 0, 0, size.width, size.height, 0, Math.round(top));
  }
  return whole;
}

for (const { name, width, height, colorScheme } of VISITS)
  test(`looks like the archive: ${name}`, async ({ browser }, info) => {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme, reducedMotion: "reduce" });
    const [theirs, ours] = [await context.newPage(), await context.newPage()];
    await Promise.all([theirs, ours].map(noChance));
    await openArchive(theirs);
    await ours.goto("/");
    await ready(ours);
    await ours.addStyleTag({ content: "[data-new] { display: none !important }" });
    await Promise.all([theirs, ours].map(rebuild));

    const [places, here] = [await boxes(theirs), await boxes(ours)];
    const heights = (list: typeof places) => list.map(({ name, height }) => [name, height]);
    expect.soft(heights(here), "every section is as tall as it was").toEqual(heights(places));

    const [a, b] = [await photo(theirs), await photo(ours)];
    const w = Math.min(a.width, b.width);
    for (const [i, { name: section, height: tall }] of places.entries()) {
      const [from, to] = [Math.round(places[i].top), Math.round(here[i].top)];
      const h = Math.min(tall, a.height - from, b.height - to);
      const crop = (whole: PNG, top: number) => {
        const part = new PNG({ width: w, height: h });
        PNG.bitblt(whole, part, 0, top, w, h, 0, 0);
        return part;
      };
      const [x, y, diff] = [crop(a, from), crop(b, to), new PNG({ width: w, height: h })];
      const off = pixelmatch(x.data, y.data, diff.data, w, h, { threshold: 0.1 }) / (w * h);
      if (off > TOLERANCE)
        /* left in test-results/ to look at */
        for (const [label, png] of Object.entries({ archive: x, ours: y, diff }))
          writeFileSync(info.outputPath(`${section}-${label}.png`), PNG.sync.write(png));
      expect.soft(off, `${section}: share of pixels that differ`).toBeLessThanOrEqual(TOLERANCE);
    }
    await context.close();
  });
