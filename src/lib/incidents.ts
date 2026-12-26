import type { Look } from "@/panda/poses";
import type { SceneId } from "@/panda/scenes";

/* The six incidents: what the home page says about them, and what their own pages add. */

export type Source = readonly [name: string, href: string];

/** Something true. It never goes anywhere without where it comes from. */
export type Finding = { text: string; source: Source };

export type Incident = {
  /** Also the last part of the address: /incidents/dumpling. */
  name: string;
  who: string;
  scene: SceneId;
  title: string;
  /** Has to be true. The sources are in the footer. */
  fact: string;
  label: string;
  color: string;
  text: string;
  /** The ground they stand on, for under the drawing on their own page. */
  ground: string;
  /** What a visitor can do there. */
  dare: string;
  /** Made up, and the page says so. */
  excuse: string;
  /** How they look while saying it. */
  look: Look;
  findings: readonly Finding[];
};

const DARK_OR_WHITE = "light-dark(#2d2733,#fff)";

const SHEET: Source = ["San Diego Zoo fact sheet", "https://ielc.libguides.com/sdzg/factsheets/giantpanda/diet"];
const PNAS: Source = ["Zhou and others, PNAS, 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7768701"];
const ZOO_FAQ: Source = ["National Zoo", "https://nationalzoo.si.edu/animals/giant-panda-faqs"];
const FIFTY: Source = [
  "National Zoo",
  "https://nationalzoo.si.edu/animals/news/50-panda-facts-celebrate-50-years-giant-pandas-smithsonians-national-zoo",
];

export const INCIDENTS: readonly Incident[] = [
  {
    name: "dumpling",
    who: "Dumpling",
    scene: "eat",
    title: "Dumpling ate for 14 hours",
    fact: "Pandas can spend up to 14 hours a day on bamboo, and they only digest about a fifth of it. You can guess where the rest goes.",
    label: "A round panda chewing bamboo on top of a heap of bamboo",
    color: "light-dark(#b592ff,#6d45c4)",
    text: DARK_OR_WHITE,
    ground: "light-dark(#a37bf5,#5c37ad)",
    dare: "Feed Dumpling",
    excuse: "It was one meal. It just had a lot of middle.",
    look: { mood: "shy", hold: "bamboo" },
    findings: [
      {
        text: "A wild panda gets through 12 to 15 kg of leaves and stems a day. When the soft new shoots come up, it is 23 to 38 kg.",
        source: SHEET,
      },
      {
        text: "They hold the bamboo with a sort of thumb. It is really a wrist bone that grew long, with a soft pad over it.",
        source: ["National Zoo", "https://nationalzoo.si.edu/animals/giant-panda"],
      },
      { text: "Bamboo is through a panda in 5 to 13 hours, and comes out in about 50 droppings a day.", source: SHEET },
    ],
  },
  {
    name: "noodle",
    who: "Noodle",
    scene: "stand",
    title: "Noodle did a handstand to pee",
    fact: "Males back up a tree on their front paws so the scent lands as high as possible. A high mark suggests a very large panda.",
    label: "A blushing panda upside down against a tree trunk",
    color: "light-dark(#b5df97,#2f7350)",
    text: DARK_OR_WHITE,
    ground: "var(--bam)",
    dare: "See how high Noodle gets",
    excuse: "You weren’t supposed to walk past just then.",
    look: { mood: "mortified", arm: "cheek" },
    findings: [
      {
        text: "There are four ways to do it: squat, back up to the tree, lift a leg, or go all the way up. In one count, 16 marks in every 100 were made in a handstand.",
        source: [
          "Global Ecology and Conservation, 2020",
          "https://www.sciencedirect.com/science/article/pii/S2351989420309732",
        ],
      },
      {
        text: "In a test at a panda center, marks at handstand height got the longest sniff. Nearly grown males then kept well away from them.",
        source: ["Science News", "https://www.sciencenews.org/article/real-pandas-do-handstands"],
      },
      {
        text: "They like a wide tree with rough bark. The cracks hold on to the smell, and a wide tree is easier to hit upside down.",
        source: ["NBC News", "https://www.nbcnews.com/id/wbna48814938"],
      },
    ],
  },
  {
    name: "mochi",
    who: "Mochi",
    scene: "nap",
    title: "Mochi fell asleep up here",
    fact: "Naps last two to four hours, in between meals. Any spot will do: the ground, a tree trunk, a branch that looked wide enough.",
    label: "A panda asleep on a branch with its legs dangling",
    color: "light-dark(#d4c0ff,#4a3088)",
    text: "var(--ink)",
    ground: "light-dark(#c3a9fb,#3d2672)",
    dare: "Put things on Mochi",
    excuse: "I was resting my eyes. All of me, but mostly my eyes.",
    look: { mood: "sleepy", hat: "duck" },
    findings: [
      {
        text: "Pandas in one study used only 38% of the energy you would expect of an animal their size. That is less than a koala, and closer to a three-toed sloth.",
        source: ["Phys.org", "https://phys.org/news/2015-07-under-active-pandas-energy-sloths.html"],
      },
      {
        text: "Small brains, livers and kidneys help keep the bill down. So does very little thyroid hormone.",
        source: ["EurekAlert", "https://www.eurekalert.org/news-releases/805211"],
      },
      {
        text: "They are still up for around 14 hours of every 24, resting a few hours at a time between the big meals.",
        source: ["San Diego Zoo fact sheet", "https://ielc.libguides.com/sdzg/factsheets/giantpanda/behavior"],
      },
    ],
  },
  {
    name: "biscuit",
    who: "Biscuit",
    scene: "roll",
    title: "Biscuit rolled in horse manure",
    fact: "Wild pandas really do this when it’s cold. A 2020 study found compounds in fresh manure that seem to dull the chill.",
    label: "A delighted, muddy panda on its back while a horse looks on",
    color: "light-dark(#ffe9c9,#d8a05a)",
    text: "#2d2733",
    ground: "light-dark(#f3d3a2,#c08a45)",
    dare: "Turn down the heat",
    excuse: "It’s a skincare routine.",
    look: { mood: "cheeky", hat: "bow", color: "#ff8a3d" },
    findings: [
      {
        text: "Hidden cameras in the Qinling mountains filmed it 38 times in a year. The shortest roll took 6 seconds, and the longest more than 8 minutes.",
        source: PNAS,
      },
      {
        text: "There is an order to it. First a careful sniff, then the cheeks, then a proper roll, and then it gets rubbed in all over.",
        source: PNAS,
      },
      {
        text: "Not everybody is convinced that it is about the cold. It may have to do with scent, or with keeping parasites away.",
        source: ["Science News", "https://www.sciencenews.org/article/giant-pandas-roll-horse-poop-warm-chemical"],
      },
    ],
  },
  {
    name: "bean",
    who: "Bean",
    scene: "bleat",
    title: "Bean said hello like a lamb",
    fact: "No growling here. A friendly panda bleats, and it sounds like a lamb or a baby goat.",
    label: "A panda saying meh-eh to a puzzled sheep",
    color: "light-dark(#6b2fd0,#5628ad)",
    text: "#fff",
    ground: "light-dark(#5a23b8,#471f92)",
    dare: "Hear what Bean has to say",
    excuse: "It was meant to come out deeper.",
    look: { mood: "teary", arm: "lap" },
    findings: [
      {
        text: "A bleat is like a sheep’s “baa”, only higher and with a longer wobble at the end. What the other sounds up there mean comes from the same keepers.",
        source: ZOO_FAQ,
      },
      {
        text: "Pandas mostly live alone and keep quiet about it. In spring, when they go looking for each other, they hardly stop talking.",
        source: FIFTY,
      },
      {
        text: "They also honk, huff, bark and growl. They can even roar, only not the way you’d expect from a bear. Scientists count 12 different sounds.",
        source: ["San Diego Zoo", "https://animals.sandiegozoo.org/animals/giant-panda"],
      },
    ],
  },
  {
    name: "tofu",
    who: "Tofu",
    scene: "sled",
    title: "Tofu skipped hibernation to go sledding",
    fact: "Pandas stay up all winter. Two at the National Zoo in Washington were filmed sliding downhill and somersaulting in the snow.",
    label: "A panda in a scarf sliding down a snowy hill on its stomach",
    color: "light-dark(#14594a,#0c3a33)",
    text: "#fff",
    ground: "#ece2ff",
    dare: "Give Tofu a push",
    excuse: "The hill started it.",
    look: { mood: "shy", hat: "beanie", arm: "cheek" },
    findings: [
      {
        text: "Black bears in the same forests sleep through the winter. Pandas can’t: bamboo doesn’t make them fat enough, so they stay up and keep eating.",
        source: FIFTY,
      },
      {
        text: "Their fur is thick and waterproof, and they like the cold. In winter they are usually more active, not less.",
        source: [
          "National Zoo",
          "https://nationalzoo.si.edu/animals/news/see-how-pandas-and-other-animals-enjoyed-chilly-snow-day",
        ],
      },
      {
        text: "The two in the video are Mei Xiang and Tian Tian, on January 31, 2021. It has been watched more than 22 million times.",
        source: [
          "Smithsonian",
          "https://www.smithsonianmag.com/blogs/national-zoo-conservation-biology-institute/2022/04/13/a-decade-of-adorable-giant-panda-cam-moments/",
        ],
      },
    ],
  },
];

export const pathOf = ({ name }: Pick<Incident, "name">) => `/incidents/${name}`;
