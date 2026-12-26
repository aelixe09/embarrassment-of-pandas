"use client";

import { useState } from "react";
import { Drawing } from "@/components/Drawing";
import { fahrenheit, type Mood, weather } from "@/lib/games";
import { clamp } from "@/panda/geometry";
import { Controls } from "./Controls";
import { Scene } from "./Scene";
import s from "./toys.module.css";

const [COLDEST, WARMEST] = [-15, 30];
const SAID: Record<Mood, string> = {
  hot: "Much too warm. Not one panda was filmed rolling above 20 degrees.",
  tempted: "Biscuit hasn’t noticed the manure. Biscuit keeps saying so.",
  rolling: "There it goes. Between −5 and 15 degrees is when the cameras caught nearly all of them.",
  freezing: "Too cold even for that. Hardly anybody was filmed rolling below −5 degrees.",
};
const LOOKS: Record<Mood, string> = {
  hot: "Biscuit with an ice cream",
  tempted: "Biscuit pretending not to look at a heap of horse manure",
  rolling: "Biscuit rolling in horse manure, delighted",
  freezing: "Biscuit shivering in a knitted hat",
};
const degrees = (c: number) => `${c < 0 ? "−" : ""}${Math.abs(c)}`;

type Art = { box: string; heap: string; horse: string; snow: string; biscuit: Record<Mood, string> };

export function Weather({ art }: { art: Art }) {
  const [c, setC] = useState(26);
  const mood = weather(c);
  const chill = clamp(0, (16 - c) / 24, 1);
  return (
    <>
      <Controls big={`${degrees(c)} °C`} said={SAID[mood]}>
        <div className={s.thermometer}>
          <label htmlFor="weather">Turn the weather up or down</label>
          <input
            id="weather"
            type="range"
            min={COLDEST}
            max={WARMEST}
            value={c}
            aria-valuetext={`${degrees(c)} degrees Celsius, ${degrees(fahrenheit(c))} Fahrenheit`}
            onChange={(e) => setC(+e.target.value)}
          />
          <div className={s.band} aria-hidden="true">
            <span>Rolling weather</span>
          </div>
        </div>
      </Controls>
      <Scene box={art.box} label={`${LOOKS[mood]}, while a horse looks on`}>
        <div className={s.chill} style={{ opacity: chill * 0.75 }} />
        <Drawing viewBox={art.box} markup={art.heap} />
        {(Object.keys(art.biscuit) as Mood[]).map((m) => (
          <Drawing
            key={m}
            alive
            className={m === "rolling" ? s.rolling : undefined}
            data-out={m === mood ? undefined : ""}
            viewBox={art.box}
            markup={art.biscuit[m]}
          />
        ))}
        <Drawing alive viewBox={art.box} markup={art.horse} />
        <div className={s.weather}>
          <Drawing
            alive
            className={s.snow}
            style={{ opacity: clamp(0, (3 - c) / 8, 1) }}
            viewBox={art.box}
            markup={art.snow}
          />
        </div>
      </Scene>
    </>
  );
}
