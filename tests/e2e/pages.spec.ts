import { expect, type Page, test } from "@playwright/test";
import { ready } from "./archive";

/* Every page but the first. */

const INCIDENTS = ["dumpling", "noodle", "mochi", "biscuit", "bean", "tofu"].map((name) => `/incidents/${name}`);
const PAGES = [...INCIDENTS, "/hide-and-seek", "/make", "/real"];

const status = (page: Page) => page.locator("main").getByRole("status").first();
/** How many are on screen. checkVisibility() says yes to parts of a drawing with `display: none`. */
const showing = (page: Page, what: string) =>
  page.locator(what).evaluateAll((all) => all.filter((el) => getComputedStyle(el).display !== "none").length);
const press = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).click();

/** Collects what goes wrong on a page. */
function troubles(page: Page) {
  const list: string[] = [];
  page.on("pageerror", (e) => list.push(e.message));
  page.on("console", (m) => m.type() === "error" && list.push(m.text()));
  return list;
}

for (const path of PAGES)
  test(`${path} opens, by day and night, on a small phone`, async ({ page }) => {
    const wrong = troubles(page);
    await page.setViewportSize({ width: 320, height: 640 });
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      const answer = await page.goto(path);
      expect(answer?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page).toHaveTitle(/ \| Embarrassment of pandas$/);
      await expect(page.locator("html")).toHaveClass(colorScheme === "dark" ? /night/ : /^(?!.*night)/);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(wide, "nothing sticks out").toBeLessThanOrEqual(0);
    }
    const names = await page
      .locator("a, button, input")
      .evaluateAll(
        (all) =>
          all.filter(
            (el) =>
              !(
                el.textContent?.trim() ||
                el.ariaLabel ||
                (el as HTMLInputElement).labels?.length ||
                el.querySelector("[aria-label]")
              ),
          ).length,
      );
    expect(names, "links and buttons without a name").toBe(0);
    expect(wrong).toEqual([]);
  });

test("every page can be reached from the first, and every link leads somewhere", async ({ page, request }) => {
  await page.goto("/");
  const found = new Set<string>();
  for (const path of ["/", ...PAGES]) {
    await page.goto(path);
    for (const href of await page.locator('a[href^="/"]').evaluateAll((all) => all.map((a) => a.getAttribute("href"))))
      found.add(`${href}`.split("#")[0]);
  }
  expect([...found].sort()).toEqual(["/", ...PAGES].sort());
  for (const path of found) expect((await request.get(path)).status(), path).toBe(200);
});

test("the big panda brings you to a page, and pandas there notice you", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.locator("footer").getByRole("link", { name: "Hide and seek in the dark" }).click();
  await expect(page).toHaveURL(/hide-and-seek$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await page.waitForTimeout(700);
  const teapot = page.locator("[data-place] .face").first();
  const before = await teapot.getAttribute("transform");
  await page.mouse.move(1000, 700);
  await expect.poll(() => teapot.getAttribute("transform")).not.toBe(before);
  await page.goBack();
  await ready(page);
  await expect(page.locator("#incidents")).toBeAttached();
});

test("Dumpling eats for fourteen hours and falls asleep", async ({ page }) => {
  await page.goto("/incidents/dumpling");
  for (let hour = 1; hour <= 14; hour++) {
    await press(page, "Feed Dumpling");
    await expect(status(page)).toContainText(`Hour ${hour} of 14`);
  }
  await expect(status(page)).toContainText("14 kg eaten, 50 droppings.");
  await expect(page.getByRole("img", { name: /Dumpling, asleep/ })).toBeVisible();
  await expect.poll(() => showing(page, ".dropping")).toBe(50);
  await expect.poll(() => showing(page, ".bundle")).toBe(0);
  await press(page, "Start another day");
  await expect(status(page)).toContainText("Hour 0");
  await expect.poll(() => showing(page, ".bundle")).toBe(14);
});

test("Noodle leaves a mark as high as the needle", async ({ page }) => {
  await page.goto("/incidents/noodle");
  await press(page, "Get ready");
  await page.waitForFunction(
    () => {
      const needle = document.querySelector<HTMLElement>('[class*="needle"]');
      if (!needle || Number.parseFloat(needle.style.transform.slice(11)) < 93) return false;
      [...document.querySelectorAll("button")].find((b) => b.textContent === "Now!")?.click();
      return true;
    },
    null,
    { polling: "raf" },
  );
  await expect(status(page)).toContainText("handstand");
  await expect(status(page)).toContainText(/1[12](\.5)? paws high/);
  await page.reload();
  await expect(status(page)).toContainText(/Best so far: 1[12]/);
});

test("Mochi sleeps through a few things, then sneezes", async ({ page }) => {
  await page.goto("/incidents/mochi");
  const things = page.locator("[data-thing]");
  await page.evaluate(() => {
    Math.random = () => 0.99;
  });
  for (let i = 1; i <= 5; i++) {
    await press(page, "Put something on Mochi");
    await expect(things).toHaveCount(i);
  }
  await press(page, "Tiptoe away");
  await expect(status(page)).toContainText("You got away with 5. A new record.");
  await expect(things).toHaveCount(0);
  await page.evaluate(() => {
    Math.random = () => 0.001;
  });
  for (let i = 1; i <= 4; i++) await press(page, "Put something on Mochi");
  await expect(status(page)).toContainText("Hatchoo!");
  await expect(things).toHaveCount(0);
  await expect(page.getByRole("img", { name: /Mochi on a branch, asleep/ })).toBeVisible();
});

test("Biscuit rolls when it is cold, and not when it is warm", async ({ page }) => {
  await page.goto("/incidents/biscuit");
  const weather = page.getByRole("slider", { name: "Turn the weather up or down" });
  await expect(page.getByRole("img", { name: /ice cream/ })).toBeVisible();
  await weather.fill("5");
  await expect(page.getByRole("img", { name: /Biscuit rolling/ })).toBeVisible();
  await expect(weather).toHaveAttribute("aria-valuetext", "5 degrees Celsius, 41 Fahrenheit");
  await weather.focus();
  for (let i = 0; i < 11; i++) await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("img", { name: /shivering/ })).toBeVisible();
});

test("Bean has six things to say, and each makes a sound", async ({ page }) => {
  /* listen in on what would come out of the speakers */
  await page.addInitScript(() => {
    const starts: number[] = [];
    Object.assign(window, { starts });
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (at) {
      starts.push(at ?? 0);
      return start.call(this, at);
    };
  });
  await page.goto("/incidents/bean");
  const count = () => page.evaluate(() => (window as unknown as { starts: number[] }).starts.length);
  expect(await count(), "silent until somebody presses").toBe(0);
  let last = 0;
  for (const voice of ["Bleat", "Honk", "Bark", "Squeal", "Chomp", "Chirp"]) {
    await page.getByRole("button", { name: voice, exact: true }).click();
    await expect(status(page).locator("strong")).toHaveText(voice);
    expect(await count()).toBeGreaterThan(last);
    last = await count();
  }
  await expect(page.locator("main").getByText("Ahem.")).toBeVisible();
});

test("Tofu jumps further when you press close to the edge", async ({ page }) => {
  await page.goto("/incidents/tofu");
  const far = async (jump: boolean) => {
    await press(page, /Push Tofu|Again/);
    if (jump) {
      await page.waitForTimeout(2050);
      await press(page, "Jump!");
    }
    await expect(status(page)).toContainText("pandas far", { timeout: 9000 });
    return Number.parseFloat((await status(page).innerText()).replace(/ pandas far.*/s, ""));
  };
  const plop = await far(false);
  const jump = await far(true);
  expect(plop).toBeLessThan(4);
  expect(jump).toBeGreaterThan(6);
  await expect(status(page)).toContainText(/ and 2\.$/);
});

for (const [width, height] of [
  [1280, 600],
  [320, 568],
])
  test(`you can see Tofu fly in a window of ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/incidents/tofu");
    await press(page, "Push Tofu");
    await page.waitForTimeout(2050);
    await press(page, "Jump!");
    await page.waitForTimeout(900);
    const seen = await page.getByRole("img", { name: /^Tofu on its stomach/ }).evaluate((svg) => {
      const r = svg.querySelector(".head")?.getBoundingClientRect();
      return !!r && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
    });
    expect(seen).toBe(true);
  });

test("with less movement every toy still works", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/incidents/noodle");
  await press(page, "Get ready");
  await expect(status(page)).toContainText("paws high");
  await page.goto("/incidents/tofu");
  await press(page, "Push Tofu");
  await expect(status(page)).toContainText("pandas far", { timeout: 1000 });
  await page.goto("/incidents/dumpling");
  await press(page, "Feed Dumpling");
  await expect(status(page)).toContainText("Hour 1");
});

test("the dark kitchen can be played with a mouse", async ({ page }) => {
  await page.goto("/hide-and-seek");
  await press(page, "Turn off the lights");
  await expect(page.getByText("8 still hiding")).toBeVisible();
  /* only pandas and lights show in the dark, and eyes shut when the torch comes near */
  const eyes = page.getByRole("button", { name: /two eyes/ });
  await expect(eyes).toHaveCount(7);
  const first = page.locator("[data-place]").first();
  await first.hover();
  await expect(first).toHaveAttribute("data-lit", "");
  for (let left = 7; left > 0; left--) {
    await page
      .getByRole("button", { name: /two eyes/ })
      .first()
      .click();
    await expect(page.getByText(`${left} still hiding`)).toBeVisible();
  }
  /* the last one hides behind its own paws */
  const dark = page.getByRole("button", { name: /nothing to see/ });
  while (await dark.count()) await dark.first().click();
  await expect(page.getByText("Found them all")).toBeVisible();
  await expect(page.getByRole("status").first()).toContainText(/All eight, in \d+ seconds?\./);
  await expect(page.getByRole("button", { name: "Lights out again" })).toBeFocused();
});

test("the dark kitchen can be played with a keyboard", async ({ page }) => {
  await page.goto("/hide-and-seek");
  await page.getByRole("button", { name: "Turn off the lights" }).focus();
  await page.keyboard.press("Enter");
  const places = page.locator("[data-place]");
  await expect(places.first()).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await expect(places.nth(i)).toBeFocused();
    await expect(places.nth(i), "the torch follows").toHaveAttribute("data-lit", "");
    await page.keyboard.press("Enter");
    if (await page.getByText("Found them all").isVisible()) break;
    await page.keyboard.press("Tab");
  }
  await expect(page.getByText("Found them all")).toBeVisible();
});

test("the workshop keeps what you make, and lets it go again", async ({ page }) => {
  await page.goto("/make");
  await expect(page.getByText("Nobody yet")).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill("<b>Waffle</b>");
  await page.getByRole("radio", { name: "Frog hat" }).check();
  await press(page, "Throw it on the pile");
  await expect(page.getByText("is on your shelf, and also on the pile.")).toBeVisible();
  const shelf = page.locator("#shelf");
  await expect(shelf.getByRole("heading", { level: 3 })).toHaveText("<b>Waffle</b>");

  await page.getByRole("radio", { name: "Bunny ears" }).check();
  await shelf.getByRole("button", { name: /^Change/ }).click();
  await expect(page.getByRole("radio", { name: "Frog hat" })).toBeChecked();
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();

  await shelf.getByRole("button", { name: /^Let/ }).click();
  await expect(shelf.getByRole("listitem")).toHaveCount(0);
  await press(page, "Call it back");
  await expect(shelf.getByRole("listitem")).toHaveCount(1);

  await page.goto("/");
  await ready(page);
  /* poke them until one of them turns out to be Waffle */
  const tag = page.locator('[data-stage="tag"]');
  await expect(async () => {
    for (const panda of await page.locator(".p").all()) {
      const box = await panda.boundingBox();
      if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      if (`${await tag.textContent()}`.includes("<b>Waffle</b>")) return;
    }
    throw new Error("Waffle isn't here");
  }).toPass({ timeout: 15_000 });
});

test("the shelf copes with pandas from another time", async ({ page }) => {
  const wrong = troubles(page);
  await page.addInitScript(() => {
    localStorage.myPandas = JSON.stringify([
      { name: "Old", mood: "gone", hat: "crown", hold: "sword", color: "url(x)", id: 1 },
      { name: "Fine", mood: "shy", hat: "frog", hold: "bee", color: "#ff8a3d", id: 2 },
    ]);
  });
  await page.goto("/make");
  await expect(page.locator("#shelf").getByRole("listitem")).toHaveCount(2);
  expect(wrong).toEqual([]);
});

test("the forests can be joined, and the counts compared", async ({ page }) => {
  await page.goto("/real");
  const heads = page.locator('main i:not([data-gone])[style*="--i"]');
  await expect(heads).toHaveCount(186);
  await page.getByRole("radio", { name: "1988" }).check();
  await expect(heads).toHaveCount(111);
  await expect(status(page)).toContainText("1,114");
  const gaps = page.getByRole("button", { name: /^Bamboo between/ });
  await expect(gaps).toHaveCount(3);
  for (const gap of await gaps.all()) await gap.click();
  await expect(page.getByText("One forest.")).toBeVisible();
  await gaps.first().click();
  await expect(page.getByText("One road left.")).toBeVisible();
  await expect(page.getByText(/^It’s \d+:\d\d [AP]M there\./)).toHaveCount(2);
});
