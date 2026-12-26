import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Page } from "@playwright/test";

const ARCHIVE = new URL("../../archive/index.html", import.meta.url);
const font = (file: string) =>
  `url(data:font/woff2;base64,${readFileSync(fileURLToPath(new URL(`../../src/fonts/${file}`, import.meta.url))).toString("base64")})`;

/* The archive asks Google for its fonts. Hand it our copies, so that the tests work offline. */
const FONTS = `
@font-face{font-family:"Bagel Fat One";font-weight:400;src:${font("bagel-latin.woff2")}}
@font-face{font-family:"Zen Maru Gothic";font-weight:500;src:${font("zen-500-latin.woff2")}}
@font-face{font-family:"Zen Maru Gothic";font-weight:700;src:${font("zen-700-latin.woff2")}}`;

/** Make chance predictable, so that two pages end up with the same pandas in the same places. */
export const noChance = (page: Page) =>
  page.addInitScript(() => {
    Math.random = () => 0.5;
  });

/** Open the original page. */
export async function openArchive(page: Page) {
  await page.route("https://fonts.googleapis.com/**", (route) =>
    route.fulfill({ contentType: "text/css", body: FONTS }),
  );
  await page.goto(ARCHIVE.href);
  await ready(page);
}

/** Fonts are in and the pandas have been drawn. */
export async function ready(page: Page) {
  await page.waitForFunction(() => document.querySelectorAll(".p svg > *").length > 20);
  await page.evaluate(() => document.fonts.ready);
}

/** Have the heap built again now that the fonts are in: whether the first one waited for them is a matter of luck. */
export async function rebuild(page: Page) {
  const size = page.viewportSize();
  if (!size) return;
  for (const width of [size.width - 20, size.width]) {
    await page.setViewportSize({ ...size, width });
    await page.waitForTimeout(400);
  }
}
