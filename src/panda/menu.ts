import type { Mood } from "./faces";
import type { Hat, Hold } from "./wardrobe";

/* What the panda maker offers. */

type Options<T extends string> = readonly (readonly [value: T, label: string])[];

const mood: Options<Mood> = [
  ["calm", "Calm"],
  ["shy", "Shy"],
  ["cheerful", "Cheerful"],
  ["sleepy", "Sleepy"],
  ["smitten", "Smitten"],
  ["grumpy", "Grumpy"],
  ["delighted", "Delighted"],
  ["startled", "Surprised"],
  ["cheeky", "Cheeky"],
  ["amazed", "Amazed"],
  ["teary", "Teary"],
  ["dizzy", "Dizzy"],
];
const hat: Options<Hat> = [
  ["none", "Nothing"],
  ["sprout", "Sprout"],
  ["blossoms", "Blossoms"],
  ["beanie", "Beanie"],
  ["bow", "Bow"],
  ["bun", "A bun"],
  ["duck", "A duck"],
  ["frog", "Frog hat"],
  ["berry", "Strawberry"],
  ["bunny", "Bunny ears"],
  ["party", "Party hat"],
  ["phones", "Headphones"],
];
const hold: Options<Hold> = [
  ["none", "Nothing"],
  ["bamboo", "Bamboo"],
  ["heart", "Heart"],
  ["bun", "A bun"],
  ["cub", "A cub"],
  ["boba", "Bubble tea"],
  ["ice", "Ice cream"],
  ["melon", "Watermelon"],
  ["star", "A star"],
  ["bee", "A bee"],
  ["daisy", "A flower"],
  ["letter", "A letter"],
];
const color: Options<string> = [
  ["#7a3bdc", "Grape"],
  ["#ff8a3d", "Orange"],
  ["#ffc93d", "Yellow"],
  ["#2a9d7c", "Green"],
  ["#3f8fd2", "Blue"],
  ["#b794f6", "Lilac"],
];

export const MENU = { mood, hat, hold, color };
export type MenuKey = keyof typeof MENU;

export const COMBINATIONS = Object.values(MENU).reduce((n, options) => n * options.length, 1);

/** The easel's background for each favorite color, by day and by night. */
export const EASEL: Record<string, readonly [day: string, night: string]> = {
  "#7a3bdc": ["#b798ff", "#5a34b4"],
  "#ff8a3d": ["#ffd0a8", "#b0602b"],
  "#ffc93d": ["#ffe79a", "#a17a22"],
  "#2a9d7c": ["#a8dcc0", "#2c7a60"],
  "#3f8fd2": ["#a9d3f2", "#2f6aa0"],
  "#b794f6": ["#d6c4ff", "#8062c8"],
};
