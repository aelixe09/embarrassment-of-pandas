/* Photographs the site, so that Claude can look at what it made.
     pnpm see                          every section, on a desktop, by day
     pnpm see hero maker               only these
     pnpm see --all                    desktop and phone, day and night, and with reduced motion
     pnpm see hero --phone --night     one combination
     pnpm see hero --frames 6          a strip of 6 moments, to judge movement
     pnpm see hero --press "Feed them" --frames 6      press a button first
     pnpm see hero --poke --frames 6   poke a panda first (or --hold one)
     pnpm see maker --zoom 3           larger, for small details
     pnpm see maker --panda hat=frog   put this panda in the maker
     pnpm see hero --archive           the original page instead
     pnpm see --url http://localhost:8788
   Needs `pnpm dev` running (or --url). Pictures go to shots/. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";
import { PNG } from "pngjs";

const SECTIONS = {
  hero: "#top",
  incidents: "#incidents",
  hiding: "#hiding",
  growing: "#growing",
  maker: "#make",
  real: "#real",
  footer: "footer",
};
const SIZES = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1000 },
  phone: { width: 390, height: 760 },
};

const { values: flags, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    all: { type: "boolean" },
    phone: { type: "boolean" },
    tablet: { type: "boolean" },
    night: { type: "boolean" },
    still: { type: "boolean" },
    archive: { type: "boolean" },
    frames: { type: "string", default: "1" },
    every: { type: "string", default: "150" },
    press: { type: "string" },
    poke: { type: "boolean" },
    hold: { type: "boolean" },
    zoom: { type: "string", default: "1" },
    panda: { type: "string", default: "" },
    url: { type: "string", default: "http://localhost:3000" },
  },
});

const unknown = positionals.filter((name) => !SECTIONS[name]);
if (unknown.length) {
  console.error(`No section called ${unknown.join(", ")}. There is: ${Object.keys(SECTIONS).join(", ")}`);
  process.exit(1);
}
const names = positionals.length ? positionals : Object.keys(SECTIONS);
const size = flags.phone ? "phone" : flags.tablet ? "tablet" : "desktop";
const visits = flags.all
  ? [
      { size: "desktop" },
      { size: "desktop", night: true },
      { size: "phone" },
      { size: "phone", night: true },
      { size: "phone", still: true },
    ]
  : [{ size, night: flags.night, still: flags.still }];
const url = flags.archive ? new URL("../archive/index.html", import.meta.url).href : flags.url;
const frames = Number(flags.frames);

/** Several moments next to each other in one picture. */
function strip(pictures) {
  const all = pictures.map((p) => PNG.sync.read(p));
  const gap = 8;
  const out = new PNG({
    width: all.reduce((w, p) => w + p.width + gap, -gap),
    height: Math.max(...all.map((p) => p.height)),
  });
  let x = 0;
  for (const p of all) {
    PNG.bitblt(p, out, 0, 0, p.width, p.height, x, 0);
    x += p.width + gap;
  }
  return PNG.sync.write(out);
}

const installed = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(existsSync(installed) ? { executablePath: installed } : {});
mkdirSync("shots", { recursive: true });

/** Do something to the page, so that the next pictures show what comes of it. */
async function react(page) {
  if (flags.press) await page.getByRole("button", { name: flags.press }).click({ noWaitAfter: true });
  if (!flags.poke && !flags.hold) return;
  const at = await page.locator(".p").evaluateAll((all) => {
    const middle = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, size: r.width };
    };
    return all
      .filter((el) => el.querySelector(".arm"))
      .map((el) => ({ el, ...middle(el) }))
      .filter(({ el, x, y }) => document.elementFromPoint(x, y)?.closest(".p") === el)
      .sort((a, b) => b.size - a.size)
      .map(({ x, y }) => ({ x, y }))[0];
  });
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  if (flags.poke) await page.mouse.up();
}

async function visit({ size, night, still }) {
  const page = await browser.newPage({
    viewport: SIZES[size],
    deviceScaleFactor: Number(flags.zoom),
    colorScheme: night ? "dark" : "light",
    reducedMotion: still ? "reduce" : "no-preference",
  });
  page.on("pageerror", (e) => console.error(`  error on the page: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && console.error(`  console: ${m.text().slice(0, 400)}`));
  if (flags.panda) {
    const me = Object.fromEntries(flags.panda.split(",").map((pair) => pair.split("=")));
    await page.addInitScript((me) => {
      localStorage.panda = JSON.stringify({ me, age: 0 });
    }, me);
  }
  await page.goto(url).catch(() => {
    throw new Error(`Nothing answers at ${url}. Start the site first: pnpm dev`);
  });
  await page.waitForTimeout(still ? 500 : 4500); /* the latecomers and the butterfly */
  for (const name of names) {
    const section = page.locator(SECTIONS[name]).first();
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await react(page);
    const shots = [];
    for (let i = 0; i < frames; i++) {
      if (i) await page.waitForTimeout(Number(flags.every));
      shots.push(await section.screenshot());
    }
    const file = `shots/${[flags.archive && "archive", name, size, night && "night", still && "still"].filter(Boolean).join("-")}.png`;
    writeFileSync(file, frames > 1 ? strip(shots) : shots[0]);
    console.log(file);
  }
  await page.close();
}

try {
  await Promise.all(visits.map(visit));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
await browser.close();
