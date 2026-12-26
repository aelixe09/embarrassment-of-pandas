import type { Mood } from "@/panda/faces";
import { pick, type Random } from "@/panda/geometry";
import { type Arm, back, curl, type Look, loaf, sit } from "@/panda/poses";
import type { Hat, Hold } from "@/panda/wardrobe";

/* Who is in the pile, what they say, and how they look while things happen to them. */

export const POSES = { sit, back, curl, loaf };
export type Pose = keyof typeof POSES;

export type Panda = Required<Look> & {
  name: string;
  pose: Pose;
  /** Radius, before scaling to the window. */
  r: number;
  /** The angle it comes to rest at. Random if left out. */
  lean?: number;
  /** Made by the visitor. */
  mine?: 1;
  id?: number;
};

export const NAMES =
  "Dumpling Biscuit Noodle Mochi Tofu Bean Pudding Waffle Pickle Button Peanut Sesame Crumpet Nugget Pretzel Radish Truffle Muffin Turnip Wonton Custard Pebble Olive Gnocchi Bramble Marzipan Potato Scone Bagel Clementine Popcorn Cinnamon Miso Ramen Udon Matcha Yuzu Lychee Walnut Cashew Doughnut Macaron Tapioca Cobbler Strudel Chutney Pumpkin Kumquat".split(
    " ",
  );

export const COLORS = ["#7a3bdc", "#ff8a3d", "#ffc93d", "#2a9d7c", "#3f8fd2", "#b794f6"] as const;

/** After "Miso …" when Miso is poked. */
export const SAID = [
  "is mortified.",
  "has gone purple.",
  "wasn’t ready.",
  "needs a minute.",
  "would like to leave.",
  "is pretending to be a rock.",
  "would rather you hadn’t.",
  "hoped nobody saw that.",
];

/** … when Miso is cuddled. */
export const LOVED = [
  "leans in.",
  "has melted a little.",
  "forgives you.",
  "will remember this.",
  "would like this to be the whole day.",
];

/** … when Miso is fed. */
export const ATE = [
  "says thank you with its mouth full.",
  "had two.",
  "isn’t sharing.",
  "has hidden some for later.",
  "is looking at yours.",
];

const CROWD_MOODS: Mood[] = [
  "calm",
  "calm",
  "cheerful",
  "cheerful",
  "shy",
  "startled",
  "delighted",
  "grumpy",
  "cheeky",
  "amazed",
];
const CROWD_HATS: Hat[] = [
  "sprout",
  "blossoms",
  "beanie",
  "bow",
  "bun",
  "duck",
  "frog",
  "berry",
  "bunny",
  "party",
  "phones",
];
const CROWD_ARMS: Arm[] = ["rest", "rest", "lap", "cheek"];
const CROWD_HOLDS: Hold[] = [
  "bamboo",
  "bamboo",
  "cub",
  "heart",
  "bun",
  "boba",
  "melon",
  "ice",
  "star",
  "bee",
  "daisy",
  "letter",
];

/** Make somebody up. The order of the random calls decides who is in the opening pile. */
export function invent(random: Random = Math.random): Panda {
  const p = random();
  const panda: Panda = {
    name: pick(NAMES, random),
    pose: p < 0.62 ? "sit" : p < 0.76 ? "loaf" : p < 0.9 ? "curl" : "back",
    mood: pick(CROWD_MOODS, random),
    hat: random() < 0.46 ? pick(CROWD_HATS, random) : "none",
    color: pick(COLORS, random),
    hold: "none",
    arm: pick(CROWD_ARMS, random),
    r: pick([82, 76, 70, 64, 58, 46], random),
  };
  if (panda.pose === "sit" && random() < 0.42) {
    panda.hold = pick(CROWD_HOLDS, random);
    panda.arm = "";
    if (panda.hold === "bamboo") panda.mood = "munching";
    if (panda.hold === "cub") panda.mood = "calm";
  }
  return panda;
}

/** Make up somebody whose name isn't taken. */
export function newcomer(taken: readonly Panda[], random: Random = Math.random): Panda {
  let panda = invent(random);
  for (let i = 1; i < 60 && taken.some((o) => o.name === panda.name); i++) panda = invent(random);
  return panda;
}

export type State = "rest" | "air" | "poked" | "love" | "eat";

/** Draw a panda for what is happening to it. Pandas the visitor made stay up at night. */
export function portrait(o: Panda, state: State, { shy, snack, night }: { shy: Arm; snack: Hold; night: boolean }) {
  const asleep = night && !o.mine;
  switch (state) {
    case "air":
      return sit({ ...o, hold: "none", mood: "delighted", arm: "up" });
    case "poked":
      return sit({ ...o, hold: "none", mood: "mortified", arm: shy });
    case "love":
      return sit({ ...o, hold: "none", mood: "bliss", arm: "lap" });
    case "eat":
      return sit({ ...o, hold: snack, mood: asleep ? "nibbling" : "munching", arm: "" });
    case "rest":
      if (!asleep || o.pose === "curl" || o.pose === "back") return POSES[o.pose](o);
      return POSES[o.pose]({ ...o, mood: "sleepy", arm: "lap" });
  }
}

/** Top of the head in radii, hat included. */
export const headroom = (o: Panda) => (o.hat === "bunny" || o.hat === "party" ? 1.62 : 1.38);
