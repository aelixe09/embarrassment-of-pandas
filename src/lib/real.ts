import type { Finding, Source } from "./incidents";

/* What the page about real pandas says. All of it has to be true. */

const WWF: Source = ["WWF", "https://wwf.panda.org/discover/our_focus/wildlife_practice/profiles/mammals/giant_panda/"];
const COUNTS: Source = [
  "WWF on the surveys",
  "https://wwf.panda.org/what_we_do/endangered_species/giant_panda/panda/panda_survey",
];

export type Survey = { year: number; pandas: number; text: string; source: Source };

/** China's national surveys from the second one on. The first, in the seventies, was a rougher guess. */
export const SURVEYS: readonly Survey[] = [
  {
    year: 1988,
    pandas: 1114,
    text: "The second national survey, from 1985 to 1988. It came out at less than half the estimate of ten years before.",
    source: COUNTS,
  },
  {
    year: 2004,
    pandas: 1596,
    text: "The third one. This time people went into the mountains and tried to count every single panda.",
    source: ["WWF, 2004", "https://wwf.panda.org/es/?13662%2FNew-survey-reveals-nearly-1600-giant-pandas-in-the-wild="],
  },
  {
    year: 2014,
    pandas: 1864,
    text: "The fourth, and still the latest. It covered more ground than the one before, so some of the new pandas may have been there all along.",
    source: [
      "National Geographic",
      "https://www.nationalgeographic.com/animals/article/150302-giant-pandas-animals-science-conservation-china",
    ],
  },
];
/** How many pandas one small head stands for. */
export const HEAD = 10;

export const APART: Finding = {
  text: "Wild pandas live in about 33 separate groups, and only 6 of those have more than 100 pandas.",
  source: [
    "WWF climate assessment",
    "https://files.worldwildlife.org/wwfcmsprod/files/Publication/file/5r7vjmt9eq_WWF_Giant_Panda_climate_assessment_web.pdf",
  ],
};
export const TOGETHER: Finding = {
  text: "Bamboo corridors are a real thing. They link up pieces of forest, so that pandas can get to more food, and to each other.",
  source: WWF,
};

export const BETTER: readonly Finding[] = [
  {
    text: "Giant pandas went from endangered to vulnerable in 2016. Vulnerable is still on the list, only further down.",
    source: ["PBS", "https://www.pbs.org/newshour/world/giant-panda-off-endangered-species-list"],
  },
  {
    text: "There are 67 panda reserves. Almost two thirds of all wild pandas live inside one.",
    source: WWF,
  },
  {
    text: "Since 2021 there is one big Giant Panda National Park. It joined up 73 reserves in three provinces, and linked the homes of 13 groups of pandas.",
    source: [
      "The Borneo Post, 2026",
      "https://www.theborneopost.com/2026/06/16/chinas-systematic-push-powers-panda-protection/",
    ],
  },
  {
    text: "Looking after pandas looks after their neighbors. Takins, golden monkeys, red pandas and crested ibises live in the same forests.",
    source: WWF,
  },
];

export const WORSE: readonly Finding[] = [
  {
    text: "Roads, railways and dams keep cutting the forest into smaller pieces.",
    source: WWF,
  },
  {
    text: "Almost half of the forest they live in lies outside any reserve.",
    source: [
      "WWF, 2015",
      "https://wwf.ca/media-releases/chinas-panda-population-on-the-rise-as-habitat-preservation-efforts-continue/",
    ],
  },
  {
    text: "Not every neighbor did well. Leopards are gone from 81 in 100 panda reserves. They need far more room than a panda does.",
    source: ["Nature Ecology & Evolution, 2020", "https://link.springer.com/article/10.1038/s41559-020-1260-0"],
  },
];

/* ---- the cams ---- */

const hour = (zone: string, now: Date) =>
  +new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", hourCycle: "h23" }).format(now);

export const clockIn = (zone: string, now: Date) =>
  new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(now);

export const CAMS = [
  {
    href: "https://nationalzoo.si.edu/webcams/panda-cam",
    pandas: "Bao Li and Qing Bao",
    zoo: "Smithsonian’s National Zoo, Washington",
    zone: "America/New_York",
    /** The zoo gives its hours: live from 7 to 7, and the last twelve hours again after that. */
    status: (now: Date) => {
      const h = hour("America/New_York", now);
      return h >= 7 && h < 19 ? "Live right now" : "Showing the day again until 7 in the morning";
    },
  },
  {
    href: "https://zoo.sandiegozoo.org/cams/giant-panda-cam",
    pandas: "Yun Chuan and Xin Bao",
    zoo: "San Diego Zoo, California",
    zone: "America/Los_Angeles",
    status: () => "Live by day, and the day again after dark",
  },
] as const;
