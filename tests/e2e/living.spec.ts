import { expect, type Page, test } from "@playwright/test";
import { noChance, ready } from "./archive";

/* Pandas that are left alone: they breathe, look around, yawn, and know when to stop. */

/** Chance, but the same every time. */
const seeded = (page: Page) =>
  page.addInitScript(() => {
    let s = 7;
    Math.random = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
  });

/** Which way the faces in the pile are turned, on average: below zero is left. */
const facing = (page: Page) =>
  page.locator(".p .face[transform]").evaluateAll((faces) => {
    const x = faces.map((f) => (f as SVGGElement).transform.baseVal.getItem(0).matrix.e);
    return x.reduce((a, b) => a + b, 0) / (x.length || 1);
  });

const yawning = (page: Page) => page.locator('[data-state="yawn"]').count();

test("the pile watches the cursor", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.mouse.move(5, 600);
  await expect.poll(() => facing(page)).toBeLessThan(-1);
  await page.mouse.move(1270, 600);
  await expect.poll(() => facing(page)).toBeGreaterThan(1);
});

test("the pandas in the kitchen watch it too", async ({ page }) => {
  await page.goto("/");
  const pot = page.locator("#hiding button svg").first();
  await pot.scrollIntoViewIfNeeded();
  const eyes = pot.locator(".a .peepers");
  const x = () => eyes.evaluate((el) => (el as SVGGElement).transform.baseVal.consolidate()?.matrix.e ?? 0);
  await page.mouse.move(1270, 400);
  await expect.poll(x).toBeGreaterThan(1);
  await page.mouse.move(5, 400);
  await expect.poll(x).toBeLessThan(-0.5);
});

test("a yawn goes around", async ({ page }) => {
  await seeded(page);
  await page.goto("/");
  await expect.poll(() => yawning(page), { timeout: 15_000, intervals: [100] }).toBeGreaterThan(0);
  /* catching one is a matter of chance, and sometimes nobody does. Today everybody close by is lucky. */
  await page.evaluate(() => {
    Math.random = () => 0.3;
  });
  await expect.poll(() => yawning(page), { timeout: 5000, intervals: [100] }).toBeGreaterThan(1);
  await expect.poll(() => yawning(page), { timeout: 15_000 }).toBe(0);
});

test("a poked panda hides its eyes, then checks whether it is over", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    Math.random = () => 0.01;
  });
  await page.getByRole("button", { name: "Poke one" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-state="poked"]')).toHaveCount(1);
  await expect(page.locator('[data-state="peek"]')).toHaveCount(1);
  await expect(page.locator('[data-state="peek"]')).toHaveCount(0);
});

test("the panda in the maker puts its hat on, and lets go of its snack", async ({ page }) => {
  await page.goto("/");
  const maker = page.locator("#make");
  const me = page.getByRole("img", { name: "Your panda" });
  await page.waitForTimeout(800); /* what was saved last time comes back without a show */
  await maker.getByLabel("Beanie").check();
  /* only a hat that has landed has a transform, and it ends straight */
  await expect(me.locator(".hat")).toHaveAttribute("transform", /rotate\(0\) scale\(1 1\)/);
  await expect(me.locator(".item")).toHaveCount(1);
  await maker.locator('input[name="hold"][value="none"]').check();
  await expect(me.locator(".item")).toHaveCount(0);
  /* the paws end up behind the head again */
  await expect
    .poll(() => me.evaluate((svg) => [...svg.children].map((el) => el.getAttribute("class")?.split(" ").at(-1))))
    .toEqual([null, null, null, "arm-l", "arm-r", "head"].map((c) => c ?? undefined));
});

const countFrames = (page: Page) =>
  page.addInitScript(() => {
    const count = { frames: 0 };
    Object.assign(window, { count });
    const ask = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (fn) => {
      count.frames++;
      return ask(fn);
    };
  });

/** Scroll to the very bottom, and see whether anything is still being moved after a while. */
async function leave(page: Page, wait: number) {
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(page.locator('[data-stage="pile"]')).toHaveClass(/resting/);
  await page.waitForTimeout(wait);
  const frames = () => page.evaluate(() => (window as unknown as { count: { frames: number } }).count.frames);
  const before = await frames();
  await page.waitForTimeout(3000);
  expect((await frames()) - before).toBeLessThan(5);
}

test("nothing moves while the pile is out of sight", async ({ page }) => {
  await countFrames(page);
  await page.goto("/");
  await ready(page);
  await page.waitForTimeout(4500); /* everyone has arrived */
  await leave(page, 1500);
});

test("a yawn stops going around when nobody is looking", async ({ page }) => {
  await noChance(page); /* every neighbour of the first one catches it */
  await countFrames(page);
  await page.goto("/");
  await ready(page);
  await expect.poll(() => yawning(page), { timeout: 15_000, intervals: [100] }).toBeGreaterThan(1);
  await leave(page, 3000); /* whoever has started may finish */
});

test("with reduced motion they keep still, but still react", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await ready(page);
  for (const x of [100, 900, 400]) {
    await page.mouse.move(x, 500);
    await page.waitForTimeout(3000);
    expect(await yawning(page)).toBe(0);
  }
  await expect(page.locator(".p .face[transform], .p .ear[transform]")).toHaveCount(0);
  expect(
    await page
      .locator(".p svg")
      .first()
      .evaluate((el) => el.getAnimations().length),
  ).toBe(0);
  await page.getByRole("button", { name: "Poke one" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-state="poked"]')).toHaveCount(1);
  await expect(page.locator('[data-state="poked"]')).toHaveCount(0);
});
