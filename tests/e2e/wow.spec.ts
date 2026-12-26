import { expect, type Page, test } from "@playwright/test";
import { ready } from "./archive";

/* The walk through the forest, the way down, the big panda, and pandas from friends. */

const walk = (page: Page) => page.locator("#incidents > div").first();
const news = (page: Page) => page.locator('[data-stage="news"]');

/** Scroll until this much of something tall has gone by: 0 when it fills the screen, 1 when it is about to leave. */
async function along(page: Page, part: number) {
  await walk(page).evaluate((el, part) => {
    const r = el.getBoundingClientRect();
    scrollTo({ top: r.top + scrollY + part * (r.height - innerHeight), behavior: "instant" });
  }, part);
  await page.waitForTimeout(150);
}

const visit = async (page: Page, hash = "") => {
  await page.goto(`/${hash}`);
  await ready(page);
};

test("scrolling walks through the forest, from day into night", async ({ page }) => {
  await visit(page);
  const facts = page.locator("#incidents article");
  await expect(facts).toHaveCount(6);
  const seen: boolean[] = [];
  const middle = (i: number) =>
    facts.nth(i).evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.left < innerWidth * 0.75 && r.right > innerWidth * 0.25;
    });
  const dark = () =>
    page.evaluate(() => {
      const sky = [...document.querySelectorAll<HTMLElement>('#incidents i[class*="dark"]')][0];
      return Number(getComputedStyle(sky).opacity);
    });
  await along(page, 0);
  expect(await dark()).toBe(0);
  for (let part = 0; part <= 1; part += 0.05) {
    await along(page, part);
    for (let i = 0; i < 6; i++) seen[i] ||= await middle(i);
  }
  expect(seen, "every fact comes by").toEqual(Array(6).fill(true));
  expect(await dark()).toBe(1);
});

test("somebody who prefers less movement gets the six facts side by side", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await visit(page);
  const tall = await page.locator("#incidents").evaluate((el) => el.getBoundingClientRect().height / innerHeight);
  expect(tall).toBeLessThan(4);
  for (const fact of await page.locator("#incidents article").all()) {
    await fact.scrollIntoViewIfNeeded();
    await expect(fact.getByRole("heading")).toBeInViewport();
    await expect(fact.getByRole("img")).toBeVisible();
  }
});

for (const { width, height } of [
  { width: 320, height: 640 },
  { width: 1440, height: 900 },
])
  test(`nothing sticks out sideways on the way at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await visit(page);
    for (const part of [0, 0.5, 1, 1.2]) {
      await along(page, part);
      expect(await page.evaluate(() => [document.documentElement.scrollWidth, scrollX])).toEqual([width, 0]);
    }
  });

test("the forest is really there", async ({ page, request }) => {
  await visit(page);
  const files = await page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll("#incidents *")]
        .flatMap((el) => [...getComputedStyle(el).backgroundImage.matchAll(/url\("([^"]+)"\)/g)])
        .map((m) => m[1])
        .filter((url) => url.includes("/art/")),
    ),
  ]);
  expect(files.length).toBeGreaterThan(3);
  for (const file of files) {
    const answer = await request.get(file);
    expect(answer.status(), file).toBe(200);
    expect(answer.headers()["content-type"]).toContain("image/svg+xml");
  }
});

test("a far link goes by panda, and the keyboard goes along", async ({ page }) => {
  await visit(page);
  await page.getByRole("link", { name: "Real ones" }).click();
  const panda = page.locator("body > div[aria-hidden] > svg");
  await expect(panda).toBeAttached();
  await expect(panda).toHaveCount(0);
  const top = () => page.locator("#real").evaluate((el) => Math.abs(el.getBoundingClientRect().top));
  expect(await top(), "it is there before the panda has left, not still on its way").toBeLessThan(2);
  expect(new URL(page.url()).hash).toBe("#real");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest("#real"))).toBe(true);
  await page.goBack();
  await expect(page.locator("#top")).toBeInViewport();
});

test("a near link just scrolls", async ({ page }) => {
  await visit(page);
  await page.getByRole("link", { name: "Incidents" }).click();
  await expect(page.locator("body > div[aria-hidden] > svg")).toHaveCount(0);
  await expect.poll(() => walk(page).evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2);
});

test("without movement a far link jumps", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await visit(page);
  await page.getByRole("link", { name: "Real ones" }).click();
  await expect(page.locator("#real")).toBeInViewport();
  await expect(page.locator("body > div[aria-hidden] > svg")).toHaveCount(0);
});

test("the cub grows while you drag, and settles on an age we know", async ({ page }) => {
  await visit(page);
  const dial = page.getByLabel("Drag to raise a panda");
  const cub = page.locator("#growing .cub").first();
  const width = () => cub.evaluate((el) => el.getBoundingClientRect().width);
  await dial.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const r = await dial.boundingBox();
  if (!r) throw new Error("There is no dial");
  const x = (age: number) => r.x + 32 + ((r.width - 64) * age) / 6;
  const y = r.y + r.height / 2;
  await page.mouse.move(x(0), y);
  await page.mouse.down();
  let last = await width();
  for (const age of [1.4, 2.3, 3.4, 4.6]) {
    await page.mouse.move(x(age), y, { steps: 4 });
    await page.waitForTimeout(350);
    const now = await width();
    expect(now, `at ${age}`).toBeGreaterThan(last * 1.05);
    last = now;
  }
  await expect(page.locator("#growing")).toContainText("~");
  await page.mouse.up();
  await expect(page.locator("#growing")).toContainText("27 kg");
  await expect(page.locator("#growing")).not.toContainText("~");
  await expect(dial).toHaveAttribute("aria-valuetext", "1 year");
  await dial.press("ArrowLeft");
  await expect(page.locator("#growing")).toContainText("12.5 kg");
});

test.describe("a panda for a friend", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("goes into a link, and lands on their pile", async ({ page, browser, baseURL }) => {
    await visit(page);
    await page.getByLabel("Name").fill("Łukasz");
    await page.locator("#make").getByLabel("Frog hat").check();
    await page.getByRole("button", { name: "Send it to a friend" }).click();
    await expect(page.locator("#make").getByRole("status")).toContainText("Copied a link.");
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link.startsWith(`${baseURL}/#`)).toBe(true);

    const friend = await (await browser.newContext()).newPage();
    await friend.goto(link);
    await expect(news(friend)).toHaveText("A friend sent you Łukasz.", { timeout: 10_000 });
    expect(new URL(friend.url()).hash, "a reload doesn't bring another one").toBe("");
    await friend.reload();
    await ready(friend);
    const kept = await friend.evaluate(() => JSON.parse(localStorage.myPandas));
    expect(kept).toHaveLength(1);
    expect(kept[0]).toMatchObject({ name: "Łukasz", hat: "frog" });
    await friend.context().close();
  });
});

test("a panda from a friend never pushes out your own", async ({ page }) => {
  await page.addInitScript(() => {
    const own = { mood: "calm", hat: "none", hold: "none", color: "#2a9d7c", arm: "", pose: "sit", r: 84, mine: 1 };
    localStorage.myPandas = JSON.stringify([1, 2, 3, 4, 5, 6].map((id) => ({ ...own, id, name: `Own ${id}` })));
  });
  await page.goto("/#panda=Guest&hat=bow");
  await expect(news(page)).toHaveText("A friend sent you Guest.", { timeout: 10_000 });
  const kept = await page.evaluate(() => JSON.parse(localStorage.myPandas).map((o: { name: string }) => o.name));
  expect(kept).toEqual([1, 2, 3, 4, 5, 6].map((id) => `Own ${id}`));
});

test("a link with nonsense in it does no harm", async ({ page }) => {
  await page.goto("/#panda=%3Cb%3Ehi%3C/b%3E&mood=evil&hat=__proto__&color=url(x)");
  await expect(news(page)).toHaveText("A friend sent you <b>hi</b>.", { timeout: 10_000 });
  await expect(page.locator('[data-stage="tag"] b')).toHaveCount(0);
});
