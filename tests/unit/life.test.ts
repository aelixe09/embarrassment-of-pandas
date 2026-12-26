import { describe, expect, it, test } from "vitest";
import { Gaze, towards } from "@/life/gaze";
import * as moves from "@/life/moves";
import { MOODS } from "@/panda/faces";
import { rng } from "@/panda/geometry";
import { POSES } from "@/panda/poses";
import { invent, posture } from "@/pile/cast";

const still = { x: 0, y: 0, turn: 0, sx: 1, sy: 1 };

describe("moves", () => {
  const { OPEN, SPEAK, NOD, APPEAR, LAND, WAG, flick } = moves;
  it.each(Object.entries({ OPEN, SPEAK, NOD, APPEAR, LAND, WAG, left: flick(-1), right: flick(1) }))(
    "%s ends where the drawing is",
    (_, move) => expect(move.at(1)).toEqual(still),
  );

  it("turns a part around its joint", () => {
    expect(moves.transform("head", { turn: 10 })).toMatch(
      /^translate\(0\.004 36\) rotate\(10\) .* translate\(0 -36\)$/,
    );
  });
});

describe("looking", () => {
  const near = ([x, y]: readonly number[], [a, b]: readonly number[]) => {
    expect(x).toBeCloseTo(a);
    expect(y).toBeCloseTo(b);
  };

  it("aims at things, and further away means looking further", () => {
    near(towards(100, 0, 0, 100), [1, 0]);
    near(towards(0, -500, 0, 100), [0, -1]);
    near(towards(50, 0, 0, 100), [0.5, 0]);
    near(towards(0, 0, 0, 100), [0, 0]);
  });

  it("takes into account that the panda is tilted", () => {
    near(towards(100, 0, Math.PI / 2, 100), [0, -1]);
    near(towards(100, 0, Math.PI, 100), [-1, 0]);
  });

  it("gets there and then rests", () => {
    const gaze = new Gaze();
    gaze.aim(1, 0.5);
    let frames = 0;
    while (gaze.move(16)) frames++;
    expect(frames).toBeGreaterThan(5);
    expect(frames).toBeLessThan(40);
  });
});

test("every panda has a drawing for everything that can happen to it", () => {
  const random = rng(5);
  for (let i = 0; i < 60; i++) {
    const o = invent(random);
    for (const night of [false, true])
      for (const state of ["rest", "air", "poked", "peek", "love", "eat", "yawn"] as const) {
        const { pose, look } = posture(o, state, { shy: "hide", snack: "bun", night });
        expect(MOODS).toHaveProperty(look.mood ?? "calm");
        expect(POSES[pose](look)).not.toMatch(/undefined|NaN/);
        expect([look.hat, look.color]).toEqual([o.hat, o.color]);
      }
  }
});
