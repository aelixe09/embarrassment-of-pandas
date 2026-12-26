"use client";

import { useRef, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { eaten, HOURS } from "@/lib/games";
import { calm, play } from "@/lib/motion";
import { keepMoving } from "@/lib/tween";
import { Controls } from "./Controls";
import { Scene } from "./Scene";
import s from "./toys.module.css";
import { useTimers } from "./useGame";

const LOG = [
  "Good morning. Dumpling hasn’t eaten since last night.",
  "Breakfast.",
  "Still breakfast.",
  "Second breakfast.",
  "A snack, to get over breakfast.",
  "Lunch, technically.",
  "Lunch again. The first one was practice.",
  "Halfway. Dumpling isn’t worried.",
  "Afternoon bamboo.",
  "This one was for later. Never mind.",
  "Dinner came early.",
  "Dinner.",
  "Dinner’s dinner.",
  "One more for the road. There is no road.",
  "Fourteen hours. Dumpling is asleep, and tomorrow there’s breakfast.",
];

const GULP: Keyframe[] = [
  { transform: "none" },
  { transform: "scale(1.04,.95)", offset: 0.35 },
  { transform: "scale(.98,1.03)", offset: 0.7 },
  { transform: "none" },
];

type Art = { box: string; bamboo: string; dumpling: string; droppings: string };

export function Feast({ art }: { art: Art }) {
  const [hour, setHour] = useState(0);
  const bamboo = useRef<SVGSVGElement>(null);
  const droppings = useRef<SVGSVGElement>(null);
  const belly = useRef<HTMLDivElement>(null);
  const timers = useTimers();
  const { kilos, droppings: count } = eaten(hour);

  /** The next bundle flies to its mouth. The top of the heap goes first. */
  function serve(which: number) {
    const bundle = bamboo.current?.querySelectorAll<SVGGElement>(".bundle")[HOURS - 1 - which];
    if (!bundle) return;
    const gone = () => {
      bundle.style.display = "none";
      bundle.removeAttribute("transform");
    };
    if (calm()) return gone();
    const box = bundle.getBBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    let from = 0;
    keepMoving((now) => {
      from ||= now;
      const p = Math.min(1, (now - from) / 420);
      const e = p * p;
      const [dx, dy] = [(214 - x) * e, (160 - y) * e - Math.sin(p * Math.PI) * 70];
      bundle.setAttribute(
        "transform",
        `translate(${dx} ${dy}) rotate(${p * 200} ${x} ${y}) translate(${x} ${y}) scale(${1 - p * 0.7}) translate(${-x} ${-y})`,
      );
      if (p < 1 && bundle.isConnected) return true;
      gone();
      return false;
    });
    timers.later(400, () => play(belly.current, GULP, 420));
  }

  function feed() {
    if (hour === HOURS) {
      for (const el of bamboo.current?.querySelectorAll<SVGGElement>(".bundle") ?? []) el.style.display = "";
      for (const el of droppings.current?.querySelectorAll<SVGGElement>(".dropping") ?? []) el.style.display = "";
      return setHour(0);
    }
    serve(hour);
    const [was, now] = [count, eaten(hour + 1).droppings];
    const pile = droppings.current?.querySelectorAll<SVGGElement>(".dropping");
    for (let i = was; i < now; i++)
      timers.later(calm() ? 0 : 500 + (i - was) * 90, () => {
        if (pile?.[i]) pile[i].style.display = "inline";
      });
    setHour(hour + 1);
  }

  const done = hour === HOURS;
  const mood = done ? "asleep" : hour > 9 ? "blissful" : "munching";
  return (
    <>
      <Controls
        big={`Hour ${hour} of ${HOURS}`}
        said={
          <>
            {LOG[hour]} <span className={s.tally}>{`${kilos} kg eaten, ${count} droppings.`}</span>
          </>
        }
      >
        <button type="button" onClick={feed}>
          {done ? "Start another day" : "Feed Dumpling"}
        </button>
      </Controls>
      <Scene box={art.box} label={`Dumpling, ${mood}, with ${HOURS - hour} bundles of bamboo to go`}>
        <Drawing ref={bamboo} viewBox={art.box} markup={art.bamboo} />
        <div className={s.belly} ref={belly}>
          <div style={{ transform: `scale(${0.94 + hour * 0.013}, ${0.97 + hour * 0.004})` }}>
            <Drawing alive className={s.face} data-mood={mood} viewBox={art.box} markup={art.dumpling} />
          </div>
        </div>
        <Drawing ref={droppings} className={s.droppings} viewBox={art.box} markup={art.droppings} />
      </Scene>
    </>
  );
}
