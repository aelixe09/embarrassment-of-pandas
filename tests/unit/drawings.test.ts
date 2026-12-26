import { describe, expect, it } from "vitest";
import { headOf, MOODS, type Mood } from "@/panda/faces";
import { fur, limb, ring, rng } from "@/panda/geometry";
import { GIANT } from "@/panda/giant";
import { AGES, family } from "@/panda/growing";
import { SPOTS } from "@/panda/hiding";
import { PARADE } from "@/panda/parade";
import { PARTS } from "@/panda/parts";
import { ARMS, type Arm, back, climb, curl, loaf, sit, walk } from "@/panda/poses";
import { hills } from "@/panda/scenery";
import { SCENES } from "@/panda/scenes";
import { HATS, type Hat, HOLDS, type Hold } from "@/panda/wardrobe";
import { archive, archiveHtml, difference } from "./archive";

/* The art was ported from archive/index.html. These tests run the original
   script next to the port and compare the markup, character for character. When
   you redraw something on purpose, take it out of the comparison here. */

const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T & string)[];
const same = (ours: string, theirs: string) => expect(difference(ours, theirs)).toBeNull();

describe("drawings match the archive", () => {
  it("fur, limbs and random numbers", () => {
    const ours = rng(49);
    const theirs = archive.rng(49);
    for (let i = 0; i < 100; i++) expect(ours()).toBe(theirs());
    same(fur(ring(3, 4, 50, 40, 12), 3, 7, 9), archive.fur(archive.ring(3, 4, 50, 40, 12), 3, 7, 9));
    expect(limb([1, 2, 30, 40, 50, 6], 30, 20)).toEqual(archive.limb([1, 2, 30, 40, 50, 6], 30, 20));
  });

  it("shared parts", () => same(PARTS, archive.PARTS));

  it("offers the same moods, hats, snacks and arms", () => {
    expect(keys(MOODS)).toEqual([...keys(archive.MOODS), "yawning"]);
    expect(keys(HATS)).toEqual(keys(archive.HATS));
    expect(keys(HOLDS)).toEqual(keys(archive.HOLDS));
    expect(ARMS).toMatchObject(archive.ARMS);
  });

  it.each(keys(archive.MOODS) as Mood[])("mood: %s", (mood) => {
    same(headOf(mood), archive.headOf(mood));
    same(walk(mood), archive.walk(mood));
    same(climb(mood), archive.climb(mood).replace('<g class="cane"/>', ""));
    for (const arm of keys(archive.ARMS) as Arm[]) same(sit({ mood, arm }), archive.sit({ mood, arm }));
  });

  it.each(keys(HATS) as Hat[])("hat: %s", (hat) => {
    const look = { hat, color: "#3f8fd2" };
    same(sit(look), archive.sit(look));
    same(back(look), archive.back(look));
    same(loaf(look), archive.loaf(look));
  });

  it.each(keys(HOLDS) as Hold[])("holding: %s", (hold) => {
    const look = { hold, color: "#ff8a3d" };
    same(sit(look), archive.sit(look));
  });

  it("curled up", () => same(curl(), archive.curl()));

  /* the other two have their layers in a different order: the browser tests compare how they look */
  it.each(["eat", "nap", "roll", "sled"] as const)("incident: %s", (id) =>
    same(SCENES[id].join(""), archive.SCENES[id]),
  );

  it("hills", () => same(hills(), archive.elements.hills.innerHTML));

  it("hide and seek", () => {
    expect(SPOTS).toHaveLength(archive.SPOTS.length);
    SPOTS.forEach((spot, i) => {
      const [tease, found, up, rear, who, front] = archive.SPOTS[i];
      expect([spot.tease, spot.found, spot.up]).toEqual([tease, found, up]);
      same(spot.rear, rear);
      same(spot.front, front);
      if (who) {
        same(spot.who?.[0] ?? "", who[0](who[1]));
        same(spot.who?.[1] ?? "", who[0](who[2]));
      } else expect(spot.who).toBeNull();
    });
  });

  it.each([0, 1, 2, 3, 4, 5, 6])("growing up: age %i", (i) => {
    const [kg, lb, what] = archive.GROW[i];
    expect([AGES[i].kg, AGES[i].lb, AGES[i].what]).toEqual([kg, lb, what]);
    for (const short of [false, true]) {
      archive.stacked.matches = short;
      archive.grow(i);
      same(family(i, short), archive.elements.stage.innerHTML);
    }
  });

  it("the parade", () => {
    const theirs = [
      archive.walk("calm"),
      archive.walk("cheerful", archive.HATS.sprout()),
      archive.walk("delighted", archive.HATS.duck()),
      archive.walk("startled"),
      archive.curl(),
      archive.walk("teary", archive.HATS.frog()),
    ];
    PARADE.forEach((p, i) => {
      same(p.markup, theirs[i]);
    });
  });

  it("the giant panda", () => {
    const ours = `${GIANT.defs}<g clip-path="url(#c-sill)">${GIANT.head}<g id="gaze">${GIANT.gaze}</g><g id="shut" style="display:none">${GIANT.shut}</g><g id="glee" style="display:none">${GIANT.glee}</g>${GIANT.cheeksAndNose}</g>${GIANT.paws}`;
    same(ours, archive.giant);
  });
});

it("still has the archive it is compared with", () => expect(archiveHtml).toContain("An embarrassment of&nbsp;pandas"));
