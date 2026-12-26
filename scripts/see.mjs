/* Photographs the site, so that Claude can look at what it made.
     pnpm see                          every section, on a desktop, by day
     pnpm see hero maker               only these
     pnpm see dumpling kitchen wild    other pages: any incident by name, kitchen, workshop and wild
     pnpm see --all                    desktop and phone, day and night, and with reduced motion
     pnpm see hero --phone --night     one combination
     pnpm see incidents                12 moments of the walk through the forest, while scrolling
     pnpm see incidents --along 6 --from 0.5 --to 0.7   a closer look at part of it (works for any section)
     pnpm see hero --frames 6          a strip of 6 moments, to judge movement
     pnpm see hero --press "Feed them" --frames 6      press a button first
     pnpm see mochi --press "Put something on Mochi" --times 8      press it more than once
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
/* the other pages: the first screen of each, or all of it with --full */
const PAGES = {
  ...Object.fromEntries(
    ["dumpling", "noodle", "mochi", "biscuit", "bean", "tofu"].map((name) => [name, `/incidents/${name}`]),
  ),
  kitchen: "/hide-and-seek",
  workshop: "/make",
  wild: "/real",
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
    along: { type: "string" },
    from: { type: "string", default: "0" },
    to: { type: "string", default: "1" },
    press: { type: "string" },
    times: { type: "string", default: "1" },
    full: { type: "boolean" },
    poke: { type: "boolean" },
    hold: { type: "boolean" },
    zoom: { type: "string", default: "1" },
    panda: { type: "string", default: "" },
    url: { type: "string", default: "http://localhost:3000" },
  },
});

const unknown = positionals.filter((name) => !SECTIONS[name] && !PAGES[name]);
if (unknown.length) {
  console.error(
    `No section called ${unknown.join(", ")}. There is: ${Object.keys({ ...SECTIONS, ...PAGES }).join(", ")}`,
  );
  process.exit(1);
}
const names = positionals.length ? positionals : Object.keys(flags.all ? { ...SECTIONS, ...PAGES } : SECTIONS);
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
function strip(pictures, columns = pictures.length) {
  const all = pictures.map((p) => PNG.sync.read(p));
  const gap = 8;
  const [w, h] = ["width", "height"].map((side) => Math.max(...all.map((p) => p[side])) + gap);
  const out = new PNG({ width: columns * w - gap, height: Math.ceil(all.length / columns) * h - gap });
  for (const [i, p] of all.entries())
    PNG.bitblt(p, out, 0, 0, p.width, p.height, (i % columns) * w, Math.floor(i / columns) * h);
  return PNG.sync.write(out);
}

/** What a visitor sees at several points while scrolling through a tall section. */
async function along(page, section, moments) {
  const shots = [];
  for (let i = 0; i < moments; i++) {
    const part = Number(flags.from) + ((flags.to - flags.from) * i) / Math.max(1, moments - 1);
    await section.evaluate((el, part) => {
      const r = el.getBoundingClientRect();
      scrollTo({ top: r.top + scrollY + part * (r.height - innerHeight), behavior: "instant" });
    }, part);
    await page.waitForTimeout(200);
    shots.push(await page.screenshot());
  }
  return strip(shots, Math.min(moments, 4));
}

const installed = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(existsSync(installed) ? { executablePath: installed } : {});
mkdirSync("shots", { recursive: true });

/** Do something to the page, so that the next pictures show what comes of it. */
async function react(page) {
  for (let i = 0; flags.press && i < Number(flags.times); i++) {
    if (i) await page.waitForTimeout(500);
    await page.getByRole("button", { name: flags.press }).first().click({ noWaitAfter: true });
  }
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
  let at = "";
  for (const name of names) {
    const path = PAGES[name] ?? "";
    if (!at || at !== url + path) {
      at = url + path;
      await page.goto(at).catch(() => {
        throw new Error(`Nothing answers at ${at}. Start the site first: pnpm dev`);
      });
      await page.waitForTimeout(still || path ? 800 : 4500); /* the latecomers and the butterfly */
    }
    const file = `shots/${[flags.archive && "archive", name, size, night && "night", still && "still"].filter(Boolean).join("-")}.png`;
    if (path) {
      await react(page);
      const shots = [];
      for (let i = 0; i < frames; i++) {
        if (i) await page.waitForTimeout(Number(flags.every));
        shots.push(await page.screenshot({ fullPage: flags.full }));
      }
      writeFileSync(file, frames > 1 ? strip(shots, Math.min(frames, 4)) : shots[0]);
      console.log(file);
      continue;
    }
    const section = page.locator(SECTIONS[name]).first();
    /* the facts are a walk, unless somebody prefers less movement */
    const moments = Number(flags.along ?? (name === "incidents" && !still && !flags.archive ? 12 : 0));
    if (moments) {
      writeFileSync(file, await along(page, section, moments));
      console.log(file);
      continue;
    }
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await react(page);
    const shots = [];
    for (let i = 0; i < frames; i++) {
      if (i) await page.waitForTimeout(Number(flags.every));
      shots.push(await section.screenshot());
    }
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
