"use client";

import { useState } from "react";
import { Drawing } from "@/components/Drawing";
import { speak, type Voice } from "@/lib/voices";
import { LivePanda } from "@/life/LivePanda";
import type { Mood } from "@/panda/faces";
import type { Hold } from "@/panda/wardrobe";
import { Controls } from "./Controls";
import { Scene } from "./Scene";
import s from "./toys.module.css";
import { useTimers } from "./useGame";

type Line = { word: string; mood: Mood; hold?: Hold; means: string; answer: string };

/** What the sounds mean comes from the National Zoo and is in lib/incidents.ts. What the sheep says is ours. */
const LINES: Record<Voice, Line> = {
  Bleat: { word: "Meh-eh-eh", mood: "bleat", means: "A friendly hello.", answer: "Baa?" },
  Honk: { word: "Honk", mood: "teary", means: "Something is wrong.", answer: "Oh dear." },
  Bark: { word: "Woof", mood: "grumpy", means: "Go away, whoever you are.", answer: "Rude." },
  Squeal: { word: "Eeeee", mood: "mortified", means: "Ouch, or: you win.", answer: "Shh!" },
  Chomp: { word: "Clack clack", mood: "munching", means: "A polite threat, made with the teeth.", answer: "Hm." },
  Chirp: { word: "Chirp", mood: "smitten", means: "It’s spring, and I’m over here.", answer: "Ahem." },
};
const VOICES = Object.keys(LINES) as Voice[];

export function Voices({ sheep }: { sheep: string }) {
  const [now, setNow] = useState<{ voice: Voice; id: number }>();
  const [answered, setAnswered] = useState(false);
  const timers = useTimers();
  const line = now && LINES[now.voice];

  function say(voice: Voice) {
    timers.stop();
    setNow({ voice, id: performance.now() });
    setAnswered(false);
    const length = speak(voice);
    timers.later(length * 1000 + 350, () => setAnswered(true));
  }

  return (
    <>
      <Controls
        big={now ? now.voice : "Six things to say"}
        said={line ? line.means : "Turn the sound on. These are only our impressions, done by a computer."}
      >
        <div className={s.voices}>
          {VOICES.map((voice) => (
            <button type="button" key={voice} className="soft" onClick={() => say(voice)}>
              {voice}
            </button>
          ))}
        </div>
      </Controls>
      <Scene box="0 0 480 300">
        <LivePanda
          className={s.bean}
          viewBox="-122 -136 244 262"
          label="Bean"
          mood={line?.mood ?? "shy"}
          hat="none"
          hold={line?.hold ?? "none"}
          color="#7a3bdc"
        />
        <Drawing alive className={s.sheep} viewBox="270 170 240 176" markup={sheep} label="A sheep" />
        {line && (
          <b className={s.word} key={now.id} aria-hidden="true">
            {line.word}
          </b>
        )}
        {line && answered && (
          <b className={s.answer} aria-hidden="true">
            {line.answer}
          </b>
        )}
      </Scene>
    </>
  );
}
