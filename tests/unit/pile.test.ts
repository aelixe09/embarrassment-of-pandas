import { describe, expect, it } from "vitest";
import { rng } from "@/panda/geometry";
import { ATE, COLORS, invent, LOVED, NAMES, newcomer, SAID } from "@/pile/cast";
import { land } from "@/pile/land";
import { body, TICK, World } from "@/pile/world";
import { archive, archivePile, difference } from "./archive";

const SIZES = [
  [1440, 900],
  [820, 1000],
  [390, 760],
] as const;

const heaped = (w: number, h: number, under = 440) => {
  const world = new World();
  world.measure(w, h);
  world.heap(under, [], 3, (o, x, y) => body(o, x, y, world.unit, () => 0.5));
  return world;
};

describe("the cast", () => {
  it("says and is called the same things as in the archive", () => {
    expect([NAMES, COLORS, SAID, LOVED, ATE]).toEqual([
      archive.NAMES,
      archive.COLORS,
      archive.SAID,
      archive.LOVED,
      archive.ATE,
    ]);
  });

  it("invents the same pandas", () => {
    const ours = rng(49);
    const theirs = rng(49);
    for (let i = 0; i < 300; i++) expect(invent(ours)).toEqual(archivePile().invent(theirs));
  });

  it("avoids names that are taken", () => {
    const taken = NAMES.slice(1).map((name) => ({ ...invent(rng(1)), name }));
    expect(newcomer(taken.slice(0, 20), rng(5)).name).not.toBeOneOf(taken.slice(0, 20).map((o) => o.name));
  });
});

describe.each(SIZES)("in a %i x %i window", (w, h) => {
  it("moves exactly as the archive does", () => {
    const world = new World();
    world.measure(w, h);
    const old = archivePile();
    old.measure(w, h);
    expect([world.unit, world.base, world.rise]).toEqual([old.unit(), old.base(), old.rise()]);
    const random = rng(7);
    for (let i = 0; i < 24; i++) {
      const o = invent(random);
      const x = random() * w;
      world.bodies.push(body(o, x, -i * 60, world.unit, () => 0.3));
      old.all.push(body(o, x, -i * 60, world.unit, () => 0.3));
    }
    for (let i = 0; i < 1200; i++) {
      world.step(TICK);
      old.step(TICK);
    }
    world.bodies.forEach((b, i) => {
      const { x, y, a, sq, vx, vy } = old.all[i];
      expect([b.x, b.y, b.a, b.sq, b.vx, b.vy]).toEqual([x, y, a, sq, vx, vy]);
    });
  });

  it("draws the same ground and bamboo", () => {
    const world = new World();
    world.measure(w, h);
    const old = archivePile();
    old.measure(w, h);
    const theirs = old.land(440);
    const ours = land(world, 440);
    expect(difference(ours.sides, theirs.sides.replace('<g class="cane"/>', ""))).toBeNull();
    expect(difference(ours.slope, theirs.slope)).toBeNull();
    expect(difference(ours.lip, theirs.lip)).toBeNull();
    expect(ours.nose).toEqual(theirs.nose);
  });

  it("settles into a heap that stays inside the window and above the ground", () => {
    const world = heaped(w, h);
    expect(world.bodies.length).toBeGreaterThanOrEqual(4);
    for (const b of world.bodies) {
      expect(b.x).toBeGreaterThanOrEqual(b.r - 0.01);
      expect(b.x).toBeLessThanOrEqual(w - b.r + 0.01);
      expect(b.y).toBeLessThan(world.floor(b.x));
    }
  });

  it("is the same heap every time", () => {
    const names = () => heaped(w, h).bodies.map((b) => [b.o.name, b.x, b.y]);
    expect(names()).toEqual(names());
  });

  it("never loses a panda when shaken hard", () => {
    const world = heaped(w, h);
    const random = rng(3);
    for (const b of world.bodies) {
      b.vy -= (500 + random() * 750) * world.unit ** 0.5;
      b.vx += (random() - 0.5) * 900 * world.unit;
    }
    world.settle(2400);
    for (const b of world.bodies) {
      expect(Number.isFinite(b.x + b.y + b.a)).toBe(true);
      expect(b.y).toBeLessThan(world.floor(b.x) + 1);
      expect(b.y).toBeGreaterThan(0);
    }
  });
});
