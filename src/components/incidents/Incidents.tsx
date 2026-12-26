import type { CSSProperties } from "react";
import { Drawing } from "@/components/Drawing";
import { SCENES, type SceneId } from "@/panda/scenes";
import s from "./Incidents.module.css";

type Incident = {
  scene: SceneId;
  title: string;
  /** Has to be true. The sources are in the footer. */
  fact: string;
  label: string;
  color: string;
  text: string;
};

const DARK_OR_WHITE = "light-dark(#2d2733,#fff)";

const INCIDENTS: Incident[] = [
  {
    scene: "eat",
    title: "Dumpling ate for 14 hours",
    fact: "Pandas can spend up to 14 hours a day on bamboo, and they only digest about a fifth of it. You can guess where the rest goes.",
    label: "A round panda chewing bamboo on top of a heap of bamboo",
    color: "light-dark(#b592ff,#6d45c4)",
    text: DARK_OR_WHITE,
  },
  {
    scene: "stand",
    title: "Noodle did a handstand to pee",
    fact: "Males back up a tree on their front paws so the scent lands as high as possible. A high mark suggests a very large panda.",
    label: "A blushing panda upside down against a tree trunk",
    color: "light-dark(#b5df97,#2f7350)",
    text: DARK_OR_WHITE,
  },
  {
    scene: "nap",
    title: "Mochi fell asleep up here",
    fact: "Naps last two to four hours, in between meals. Any spot will do: the ground, a tree trunk, a branch that looked wide enough.",
    label: "A panda asleep on a branch with its legs dangling",
    color: "light-dark(#d4c0ff,#4a3088)",
    text: "var(--ink)",
  },
  {
    scene: "roll",
    title: "Biscuit rolled in horse manure",
    fact: "Wild pandas really do this when it’s cold. A 2020 study found compounds in fresh manure that seem to dull the chill.",
    label: "A delighted, muddy panda on its back while a horse looks on",
    color: "light-dark(#ffe9c9,#d8a05a)",
    text: "#2d2733",
  },
  {
    scene: "bleat",
    title: "Bean said hello like a lamb",
    fact: "No growling here. A friendly panda bleats, and it sounds like a lamb or a baby goat.",
    label: "A panda saying meh-eh to a puzzled sheep",
    color: "light-dark(#6b2fd0,#5628ad)",
    text: "#fff",
  },
  {
    scene: "sled",
    title: "Tofu skipped hibernation to go sledding",
    fact: "Pandas stay up all winter. Two at the National Zoo in Washington were filmed sliding downhill and somersaulting in the snow.",
    label: "A panda in a scarf sliding down a snowy hill on its stomach",
    color: "light-dark(#14594a,#0c3a33)",
    text: "#fff",
  },
];

export function Incidents() {
  return (
    <section className={s.facts} id="incidents">
      <div className="pad">
        <div className={`${s.head} mid`}>
          <h2>What they’re embarrassed about</h2>
          <p>Six true things about giant pandas. We changed the names.</p>
        </div>
      </div>
      <div className={s.tiles}>
        {INCIDENTS.map(({ scene, title, fact, label, color, text }) => (
          <article key={scene} style={{ "--c": color, "--t": text } as CSSProperties}>
            <div>
              <h3>{title}</h3>
              <p>{fact}</p>
            </div>
            <Drawing alive viewBox="0 0 480 340" label={label} markup={SCENES[scene]} />
          </article>
        ))}
      </div>
    </section>
  );
}
