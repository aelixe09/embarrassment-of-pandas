import { describe, expect, it } from "vitest";
import {
  eaten,
  fahrenheit,
  fly,
  HOURS,
  judge,
  mark,
  RUN_UP,
  STANCES,
  slope,
  sneeze,
  swing,
  timing,
  weather,
} from "@/lib/games";
import { INCIDENTS, pathOf } from "@/lib/incidents";
import { everything, type Place, shuffle, sneak } from "@/lib/kitchen";
import { APART, BETTER, CAMS, SURVEYS, TOGETHER, WORSE } from "@/lib/real";
import { rng } from "@/panda/geometry";
import { SPOTS } from "@/panda/hiding";
import { SCENES } from "@/panda/scenes";
import * as toys from "@/panda/toys";

describe("what the pages say", () => {
  const findings = [...INCIDENTS.flatMap((i) => i.findings), APART, TOGETHER, ...BETTER, ...WORSE, ...SURVEYS];

  it("never states anything without where it comes from", () => {
    expect(findings.length).toBeGreaterThan(20);
    for (const { text, source } of findings) {
      expect(text.length).toBeGreaterThan(20);
      expect(source[0]).not.toBe("");
      expect(new URL(source[1]).protocol).toBe("https:");
    }
  });
  it("has a page for every incident, and only one", () => {
    expect(new Set(INCIDENTS.map(pathOf)).size).toBe(INCIDENTS.length);
    expect(new Set(INCIDENTS.map((i) => i.scene))).toEqual(new Set(Object.keys(SCENES)));
    for (const { name, who, title } of INCIDENTS) {
      expect(name).toBe(who.toLowerCase());
      expect(title.startsWith(who)).toBe(true);
    }
  });
  it("knows when the National Zoo is live", () => {
    const at = (iso: string) => CAMS[0].status(new Date(iso));
    /* 7 in the morning in Washington is 12:00 UTC in winter and 11:00 in summer */
    expect(at("2026-01-10T11:59:00Z")).toContain("again");
    expect(at("2026-01-10T12:00:00Z")).toContain("Live");
    expect(at("2026-07-10T11:00:00Z")).toContain("Live");
    expect(at("2026-07-10T23:00:00Z")).toContain("again");
  });
});

describe("the toys", () => {
  it("are drawn without holes", () => {
    const strings = (x: unknown): string[] =>
      typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(strings) : [];
    const all = strings({ ...toys });
    expect(all.length).toBeGreaterThan(60);
    for (const markup of all) expect(markup).not.toMatch(/NaN|undefined|null|\[object/);
  });
  it("have as much to eat as there are hours, and fifty droppings", () => {
    expect(toys.FEAST.bamboo.match(/class="bundle"/g)).toHaveLength(HOURS);
    expect(toys.FEAST.droppings.match(/class="dropping"/g)).toHaveLength(50);
    expect(eaten(0)).toEqual({ kilos: 0, droppings: 0 });
    expect(eaten(HOURS)).toEqual({ kilos: 14, droppings: 50 });
  });
  it("mark the tree between one paw and twelve", () => {
    expect(mark(0)).toEqual({ stance: "squat", paws: 1 });
    expect(mark(1)).toEqual({ stance: "handstand", paws: 12 });
    expect([0.1, 0.3, 0.6, 0.9].map((p) => mark(p).stance)).toEqual(STANCES);
    expect(mark(7).paws).toBe(12);
    expect(swing(0)).toBe(0);
    expect(swing(1050)).toBeCloseTo(1);
  });
  it("let Mochi sleep through the first few things", () => {
    expect([0, 1, 2, 3].map(sneeze)).toEqual([0, 0, 0, 0]);
    expect(sneeze(8)).toBeGreaterThan(sneeze(5));
    expect(toys.PERCHES).toHaveLength(toys.THINGS.length);
  });
  it("roll when the study says they roll", () => {
    expect([21, 20, 16, 15, -5, -6].map(weather)).toEqual([
      "hot",
      "tempted",
      "tempted",
      "rolling",
      "rolling",
      "freezing",
    ]);
    expect([0, 100, -15].map(fahrenheit)).toEqual([32, 212, 5]);
  });
  it("land on the hill, and further the better the timing", () => {
    let last = 0;
    for (const quality of [0, 0.25, 0.5, 0.75, 1]) {
      const flight = fly(quality);
      const [x, y] = flight.at(flight.seconds);
      expect(y).toBeCloseTo(slope(x), 3);
      expect(x).toBeLessThan(2500);
      expect(flight.pandas).toBeGreaterThan(last);
      last = flight.pandas;
    }
    expect([timing(-5), timing(0), timing(460), timing(RUN_UP)]).toEqual([0, 1, 0, 0]);
  });
  it("have a third judge who never gives more than a 2", () => {
    for (const quality of [0, 0.5, 1]) {
      const marks = judge(fly(quality));
      expect(marks[2]).toBe(2);
      for (const n of marks) expect(n >= 1 && n <= 10).toBe(true);
    }
    expect(judge(fly(1))).toEqual([10, 10, 2]);
  });
});

describe("the dark kitchen", () => {
  const places = everything(SPOTS.length, toys.DECOYS.length);
  const pandas = (list: readonly Place[]) => list.filter((p) => "panda" in p).length;

  it("has eyes for everyone who doesn't cover them", () => {
    expect(toys.EYES).toHaveLength(SPOTS.length);
    expect(toys.EYES.filter((eyes) => !eyes)).toHaveLength(1);
  });
  it("loses nobody when they are shuffled or sneak off", () => {
    let now: Place[] = shuffle(places, rng(1));
    expect(now).not.toEqual(places);
    for (let i = 0; i < 50; i++) {
      now = sneak(now, new Set(), rng(i));
      expect(new Set(now.map((p) => JSON.stringify(p))).size).toBe(12);
      expect(pandas(now)).toBe(8);
    }
  });
  it("lets nobody sneak away from the light", () => {
    const lit = new Set([0, 3, 5]);
    for (let i = 0; i < 50; i++) {
      const next = sneak(places, lit, rng(i));
      for (const at of lit) expect(next[at]).toBe(places[at]);
      expect(next).not.toEqual(places);
    }
    expect(sneak(places, new Set(places.keys()))).toEqual(places);
  });
});
