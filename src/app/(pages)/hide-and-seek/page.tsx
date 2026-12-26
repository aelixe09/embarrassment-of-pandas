import type { Metadata } from "next";
import { Drawing } from "@/components/Drawing";
import { WALLPAPER } from "@/components/hiding/HideAndSeek";
import { Kitchen } from "@/components/kitchen/Kitchen";
import { Top } from "@/components/page/Top";
import { SPOTS } from "@/panda/hiding";
import { DECOYS, EYES } from "@/panda/toys";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Hide and seek",
  description: "Eight pandas hide in a kitchen with the lights out. Your cursor is the torch.",
};

const hiding = SPOTS.map(({ found, up, rear, who, front }, i) => ({
  found,
  up,
  eyes: EYES[i],
  drawing: `${rear}${who ? `<g class="who"><g class="a">${who[0]}</g><g class="z">${who[1]}</g></g>` : ""}${front}`,
}));

export default function HideAndSeekPage() {
  return (
    <main className={s.kitchen}>
      <Drawing className={s.paper} markup={WALLPAPER} />
      <Top here="/hide-and-seek" />
      <div className="pad">
        <div className="mid">
          <h1>They hid in the kitchen, in the dark</h1>
          <Kitchen hiding={hiding} decoys={DECOYS} />
        </div>
      </div>
    </main>
  );
}
