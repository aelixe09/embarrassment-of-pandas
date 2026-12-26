import type { Posture } from "@/life/figure";
import type { State } from "@/life/moves";
import type { Mood } from "@/panda/faces";
import { pick, type Random } from "@/panda/geometry";
import type { Arm, Look, Pose } from "@/panda/poses";
import type { Hat, Hold } from "@/panda/wardrobe";

/* Who is in the pile, what they say, and how they look while things happen to them. */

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

/** How a panda sits or lies for what is happening to it. Pandas the visitor made stay up at night. */
export function posture(
  o: Panda,
  state: State,
  { shy, snack, night }: { shy: Arm; snack: Hold; night: boolean },
): Posture {
  const asleep = night && !o.mine;
  const { hat, color } = o;
  const sitting = (look: Look): Posture => ({ pose: "sit", look: { hat, color, ...look }, state });
  switch (state) {
    case "air":
      return sitting({ mood: "delighted", arm: "up" });
    case "poked":
      return sitting({ mood: "mortified", arm: shy });
    case "peek":
      return sitting({ mood: "shy", arm: "peek" });
    case "love":
      return sitting({ mood: "bliss", arm: "lap" });
    case "eat":
      return sitting({ mood: asleep ? "nibbling" : "munching", hold: snack });
    case "yawn":
      if (o.pose !== "sit") return { pose: o.pose, look: { hat, color, mood: "yawning" }, state };
      return sitting({ mood: "yawning", hold: o.hold, arm: o.hold === "none" ? "stretch" : "" });
    case "rest": {
      const { pose, mood, hold, arm } = o;
      if (!asleep || pose === "curl" || pose === "back") return { pose, look: { hat, color, mood, hold, arm } };
      return { pose, look: { hat, color, hold, mood: "sleepy", arm: "lap" } };
    }
  }
}

/** Top of the head in radii, hat included. */
export const headroom = (o: Panda) => (o.hat === "bunny" || o.hat === "party" ? 1.62 : 1.38);
