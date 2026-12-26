import { describe, expect, test } from "vitest";
import { MOODS } from "@/panda/faces";
import { COMBINATIONS, EASEL, MENU } from "@/panda/menu";
import { PARTS } from "@/panda/parts";
import { sit } from "@/panda/poses";
import { HATS, HOLDS } from "@/panda/wardrobe";
import { COLORS } from "@/pile/cast";

const values = (options: readonly (readonly [string, string])[]) => options.map(([value]) => value);

describe("the panda maker", () => {
  test("offers every hat and everything to hold", () => {
    expect(values(MENU.hat).sort()).toEqual(Object.keys(HATS).sort());
    expect(values(MENU.hold).sort()).toEqual([...new Set(["none", ...Object.keys(HOLDS)])].sort());
  });

  test("offers only moods that exist", () => {
    for (const mood of values(MENU.mood)) expect(MOODS).toHaveProperty(mood);
  });

  test("has an easel for every color the pandas use", () => {
    expect(values(MENU.color).sort()).toEqual([...COLORS].sort());
    expect(Object.keys(EASEL).sort()).toEqual([...COLORS].sort());
  });

  test("counts its combinations", () => {
    expect(COMBINATIONS).toBe(10_368);
  });

  /* A saved picture is a drawing on its own: a shape or color it can't find is simply missing. */
  test("draws only with shapes and colors that a saved picture has too", async () => {
    const { DAY } = await import("@/components/maker/picture");
    const colors = new Set([...DAY.matchAll(/(--\w+):/g)].map((m) => m[1]));
    const shapes = new Set([...PARTS.matchAll(/ id="([\w-]+)"/g)].map((m) => m[1]));
    const looks = [
      ...MENU.hat.map(([hat]) => ({ hat })),
      ...MENU.hold.map(([hold]) => ({ hold })),
      ...MENU.mood.map(([mood]) => ({ mood })),
    ];
    for (const look of looks) {
      const drawing = sit({ mood: "calm", hat: "none", hold: "none", color: COLORS[0], ...look });
      for (const [, name] of (drawing + PARTS).matchAll(/var\((--\w+)/g)) expect(colors, name).toContain(name);
      for (const [, id] of drawing.matchAll(/(?:href="#|url\(#)([\w-]+)/g)) expect(shapes, id).toContain(id);
    }
  });
});
