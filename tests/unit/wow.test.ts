import { describe, expect, it } from "vitest";
import { type Me, NAME_LENGTH } from "@/lib/draft";
import { linkTo, pack, unpack } from "@/lib/friend";
import { AGES, growth, weigh } from "@/panda/growing";
import { MENU } from "@/panda/menu";
import { GONE, route, TALL, WIDE } from "@/panda/snow";

const me: Me = { name: "Łukasz & co", mood: "cheeky", hat: "frog", hold: "boba", color: "#ff8a3d" };

describe("a panda in a link", () => {
  it("arrives as it left", () => {
    expect(unpack(`#${pack(me)}`)).toEqual(me);
    for (const [mood] of MENU.mood) expect(unpack(pack({ ...me, mood }))?.mood).toBe(mood);
    for (const [hat] of MENU.hat) expect(unpack(pack({ ...me, hat }))?.hat).toBe(hat);
    for (const [hold] of MENU.hold) expect(unpack(pack({ ...me, hold }))?.hold).toBe(hold);
    for (const [color] of MENU.color) expect(unpack(pack({ ...me, color }))?.color).toBe(color);
  });

  it("stays out of the part that is sent to a server", () => {
    Object.assign(globalThis, { location: { origin: "https://example.com" } });
    expect(linkTo(me)).toMatch(/^https:\/\/example\.com\/#panda=/);
  });

  it("is not mistaken for a link to a section", () => {
    for (const hash of ["", "#", "#make", "#real"]) expect(unpack(hash)).toBeNull();
  });

  it("only brings what is on the menu", () => {
    const odd = unpack("#panda=x&mood=evil&hat=__proto__&hold=<b>&color=url(evil)");
    expect(odd).toEqual({ name: "x", mood: "shy", hat: "none", hold: "none", color: "#2a9d7c" });
  });

  it("has a name of a sensible length without tricks in it", () => {
    expect(unpack("#panda=")?.name).toBe("Somebody");
    expect(unpack(`#panda=${"a".repeat(500)}`)?.name).toHaveLength(NAME_LENGTH);
    expect(unpack("#panda=%E2%80%AEabc%0A%00")?.name).toBe("abc");
  });
});

describe("growing", () => {
  it("is as drawn at every age", () => {
    for (const i of AGES.keys()) expect(growth(i, i)).toBeCloseTo(1);
  });

  it("goes only one way", () => {
    let last = 0;
    for (let t = 0; t <= 6; t += 0.05) {
      const size = growth(t, 0);
      expect(size).toBeGreaterThan(last);
      last = size;
    }
  });

  it("weighs about as much as the nearest measured panda", () => {
    expect(weigh(0.001)).toEqual({ kg: "~100 g", lb: "~3.5 oz" });
    expect(weigh(5.999)).toEqual({ kg: "~100 kg", lb: "~220 lb" });
  });
});

describe("Tofu's way down", () => {
  for (const [name, run] of Object.entries({ wide: WIDE, tall: TALL })) {
    const moments = route(run);
    it(`never goes back up by scrolling down (${name})`, () => {
      expect(moments.length).toBeGreaterThan(10);
      for (const [i, m] of moments.entries()) {
        expect(m.at).toBeGreaterThanOrEqual(0);
        expect(m.at).toBeLessThanOrEqual(100);
        for (const n of [m.x, m.y, m.turn]) expect(n).not.toBeNaN();
        if (i) expect(m.at).toBeGreaterThanOrEqual(moments[i - 1].at);
      }
    });
    it(`ends the right way up (${name})`, () => {
      expect(Math.abs((moments.at(-1)?.turn ?? 1) % 360)).toBeLessThan(20);
    });
  }
  it("picks up where the walk left off", () => {
    expect(GONE).toBeGreaterThan(0.5);
    expect(GONE).toBeLessThan(1);
  });
});
