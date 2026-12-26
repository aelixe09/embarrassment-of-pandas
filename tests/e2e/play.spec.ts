import { readFileSync } from "node:fs";
import { test as base, expect, type Page } from "@playwright/test";
import { PNG } from "pngjs";
import { ready } from "./archive";

/* Every toy on the page, played with the way a visitor would. */

const test = base.extend<{ home: Page }>({
  home: async ({ page }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    await page.goto("/");
    await ready(page);
    await use(page);
    expect(problems, "errors in the browser").toEqual([]);
  },
});

const count = (page: Page) => page.locator(".p:not(.gone)").count();
const news = (page: Page) => page.locator('[data-stage="news"]');
const heap = (page: Page) =>
  page.locator(".p").evaluateAll((all) => all.map((el) => new DOMMatrix(getComputedStyle(el).transform).f));

/** The middle of a panda that nothing is in front of. */
async function someone(page: Page) {
  return page.locator(".p").evaluateAll((all) => {
    for (const el of all) {
      const r = el.getBoundingClientRect();
      const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
      if (y < innerHeight && document.elementFromPoint(x, y)?.closest(".p") === el) return { x, y };
    }
    throw new Error("Every panda is covered");
  });
}

const stillness = async (page: Page) => {
  let before = await heap(page);
  await expect(async () => {
    const now = await heap(page);
    const moved = now.some((y, i) => Math.abs(y - (before[i] ?? 0)) > 0.5);
    before = now;
    expect(moved).toBe(false);
  }).toPass({ intervals: [300], timeout: 15_000 });
};

test.describe("the pile", () => {
  test.beforeEach(async ({ home }) => {
    await home.waitForTimeout(1500); /* three latecomers roll in */
    await stillness(home);
  });

  test("poking one makes it hop and say something", async ({ home }) => {
    const { x, y } = await someone(home);
    await home.mouse.click(x, y);
    await expect(news(home)).not.toBeEmpty();
    await expect(home.locator('[data-stage="tag"]')).toHaveClass(/on/);
  });

  test("holding one cuddles it, with hearts", async ({ home }) => {
    const { x, y } = await someone(home);
    await home.mouse.move(x, y);
    await home.mouse.down();
    await expect(home.locator(".puff").first()).toBeAttached();
    await home.mouse.up();
  });

  test("one can be picked up and thrown", async ({ home }) => {
    const { x, y } = await someone(home);
    await home.mouse.move(x, y);
    await home.mouse.down();
    await home.mouse.move(x + 20, y - 120, { steps: 6 });
    await expect(home.locator(".p.held")).toHaveCount(1);
    await home.mouse.move(x + 200, y - 300, { steps: 4 });
    await home.mouse.up();
    await expect(home.locator(".p.held")).toHaveCount(0);
    await stillness(home);
    const q = await home.locator("#top").boundingBox();
    for (const top of await heap(home)) expect(top).toBeLessThan(q?.height ?? 0);
  });

  test("another drops in, and the button counts along", async ({ home }) => {
    const n = await count(home);
    await home.getByRole("button", { name: `Drop in panda ${n + 1}` }).click();
    await expect(home.getByRole("button", { name: `Drop in panda ${n + 2}` })).toBeVisible();
    await expect(news(home)).toHaveText(/ is here\.$/);
    expect(await count(home)).toBe(n + 1);
  });

  test("the pile never holds more than 44", async ({ home }) => {
    const drop = home.getByRole("button", { name: /^Drop in panda/ });
    for (let n = await count(home); n < 47; n++) await drop.click();
    await expect(drop).toHaveText("Drop in panda 45");
    await expect.poll(() => count(home)).toBe(44);
  });

  test("shaking sends them up, and they settle again", async ({ home }) => {
    const before = await heap(home);
    await home.getByRole("button", { name: "Shake them up" }).click();
    await expect(news(home)).toHaveText("Everyone is in the air.");
    await expect
      .poll(async () => (await heap(home)).filter((y, i) => y < before[i] - 40).length)
      .toBeGreaterThan(before.length / 2);
    await stillness(home);
  });

  test("feeding throws snacks, which get eaten", async ({ home }) => {
    await home.getByRole("button", { name: "Feed them" }).click();
    await expect(news(home)).toHaveText(/^Snacks for \d\.$/);
    await expect(home.locator(".eating").first()).toBeAttached();
    await expect(home.locator(".snack")).toHaveCount(0);
    await expect(home.locator(".eating")).toHaveCount(0);
  });

  test("bedtime turns the whole page dark, and morning comes back", async ({ home }) => {
    await home.getByRole("button", { name: "Bedtime" }).click();
    await expect(home.locator("html")).toHaveClass(/night/);
    await expect(news(home)).toHaveText("Everyone is asleep.");
    await home.getByRole("button", { name: "Wake them up" }).click();
    await expect(home.locator("html")).not.toHaveClass(/night/);
  });

  test("a keyboard can poke and cuddle too", async ({ home }) => {
    const poke = home.getByRole("button", { name: "Poke one" });
    await home.getByRole("button", { name: "Bedtime" }).focus();
    await home.keyboard.press("Tab");
    await expect(poke).toBeFocused();
    expect((await poke.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await home.keyboard.press("Enter");
    await expect(news(home)).not.toBeEmpty();
    await home.keyboard.press("Tab");
    await home.keyboard.press("Enter");
    await expect(home.locator(".puff").first()).toBeAttached();
  });
});

test("hide and seek can be won and played again", async ({ home }) => {
  const game = home.locator("#hiding");
  const spots = game.locator("button:has(svg)");
  await expect(game.getByText("8 still hiding", { exact: true })).toBeVisible();
  await expect(spots).toHaveCount(8);
  for (const spot of await spots.all()) await spot.click();
  await expect(game.getByText("That’s everyone", { exact: true })).toBeVisible();
  await game.getByRole("button", { name: "Hide again" }).click();
  await expect(game.getByText("8 still hiding", { exact: true })).toBeVisible();
  await expect(spots.first()).toBeFocused();
});

test("the cub grows up and stays grown after a reload", async ({ home }) => {
  const dial = home.getByLabel("Drag to raise a panda");
  const section = home.locator("#growing");
  await expect(section).toContainText("100 g");
  await dial.focus();
  await dial.press("End");
  await expect(section).not.toContainText("100 g");
  const label = await dial.getAttribute("aria-valuetext");
  await home.reload();
  await expect(dial).toHaveAttribute("aria-valuetext", label ?? "");
});

test("the family walks along while you scroll", async ({ home }) => {
  const first = home.locator("#growing > div[aria-hidden] svg").first();
  const x = () => first.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).e);
  await first.scrollIntoViewIfNeeded();
  const before = await x();
  await home.mouse.wheel(0, 200);
  await expect.poll(async () => Math.abs((await x()) - before)).toBeGreaterThan(50);
});

test("a panda you make lands on the pile and is still there next time", async ({ home }) => {
  await home.getByLabel("Name").fill("Łukasz");
  await home.locator("#make").getByLabel("Frog hat").check();
  await home.locator("#make").getByLabel("Orange").check();
  await home.getByRole("button", { name: "Throw it on the pile" }).click();
  await expect(news(home)).toHaveText("Łukasz made it.");
  await home.reload();
  await ready(home);
  const saved = await home.evaluate(() => JSON.parse(localStorage.myPandas));
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({ name: "Łukasz", hat: "frog", color: "#ff8a3d", mine: 1 });
  await expect(home.getByLabel("Name")).toHaveValue("Łukasz");
});

test("a picture can be saved", async ({ home }) => {
  await home.getByLabel("Name").fill("Crème Brûlée");
  const download = home.waitForEvent("download");
  await home.getByRole("button", { name: "Save picture" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("creme-brulee.png");
  const png = PNG.sync.read(readFileSync(await file.path()));
  expect([png.width, png.height]).toEqual([1080, 1240]);
  const colors = new Set<number>();
  for (let i = 0; i < png.data.length; i += 4 * 97) colors.add(png.data.readUInt32BE(i));
  expect(colors.size, "there is a panda in it").toBeGreaterThan(20);
});

test("surprise me changes the panda", async ({ home }) => {
  const me = home.getByRole("img", { name: "Your panda" });
  const before = await me.innerHTML();
  await expect(async () => {
    await home.getByRole("button", { name: "Surprise me" }).click();
    expect(await me.innerHTML()).not.toBe(before);
  }).toPass();
});

test("the enormous panda likes having its nose booped", async ({ home }) => {
  await home.getByRole("button", { name: "Boop its nose" }).click();
  await expect(home.getByText(/^(Boop|Honk)$/)).toBeAttached();
  await expect(home.getByText("The panda is delighted.")).toBeAttached();
  await expect(home.getByText(/^(Boop|Honk)$/)).toHaveCount(0);
});

test("pandas and settings saved by the original page still work", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.panda = JSON.stringify({
      me: { name: "Oldie", mood: "grumpy", hat: "gone", hold: "boba", color: "#e5305f" },
      age: 99,
    });
    localStorage.myPandas = "not json";
  });
  await page.goto("/");
  await ready(page);
  await expect(page.getByLabel("Name")).toHaveValue("Oldie");
  await expect(page.locator("#make").getByLabel("Grape")).toBeChecked();
  await expect(page.locator("#make").getByLabel("Grumpy")).toBeChecked();
  await expect(page.getByLabel("Drag to raise a panda")).toHaveValue("6");
});

test("nothing sticks out sideways on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await ready(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("a wrong address gets the lost panda", async ({ page }) => {
  const response = await page.goto("/nobody-home");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Nobody here" })).toBeVisible();
  await page.getByRole("link", { name: "Back to the pile" }).click();
  await ready(page);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the facts and drawings are still there", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Dumpling ate for 14 hours" })).toBeVisible();
    await expect(page.getByRole("img", { name: "A panda asleep on a branch with its legs dangling" })).toBeVisible();
    await expect(page.locator("noscript p")).toBeVisible();
  });
});
