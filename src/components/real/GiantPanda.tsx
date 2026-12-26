"use client";

import { useEffect, useRef, useState } from "react";
import { calm, play } from "@/lib/motion";
import { Timers } from "@/lib/timers";
import { n1, pick } from "@/panda/geometry";
import { GIANT } from "@/panda/giant";
import s from "./RealOnes.module.css";

type Eyes = "gaze" | "shut" | "glee";

const BOOP: Keyframe[] = [
  { offset: 0, transform: "none" },
  { offset: 0.3, transform: "scale(1.03,.95)" },
  { offset: 0.65, transform: "scale(.985,1.03)" },
  { offset: 1, transform: "none" },
];

/* The parts that never change, so React can leave them alone. */
const defs = { __html: GIANT.defs };
const head = { __html: GIANT.head };
const eyes: Record<Eyes, { __html: string }> = {
  gaze: { __html: GIANT.gaze },
  shut: { __html: GIANT.shut },
  glee: { __html: GIANT.glee },
};
const cheeksAndNose = { __html: GIANT.cheeksAndNose };
const paws = { __html: GIANT.paws };

/** The one who watches you. It has a nose to boop. */
export function GiantPanda() {
  const drawing = useRef<SVGSVGElement>(null);
  const gaze = useRef<SVGGElement>(null);
  const happyUntil = useRef(0);
  const timers = useRef(new Timers());
  const [look, setLook] = useState<Eyes>("gaze");
  const [words, setWords] = useState<{ id: number; text: string }[]>([]);
  const [news, setNews] = useState("");

  useEffect(() => {
    const t = timers.current;
    const follow = (e: PointerEvent) => {
      const b = drawing.current?.getBoundingClientRect();
      if (!b || b.top > innerHeight || b.bottom < 0) return;
      const dx = e.clientX - b.left - b.width / 2;
      const dy = e.clientY - b.top - b.height * 0.67;
      const d = Math.hypot(dx, dy) || 1;
      const m = Math.min(1, d / 260);
      gaze.current?.setAttribute("transform", `translate(${n1((dx / d) * m * 17)} ${n1((dy / d) * m * 19)})`);
    };
    addEventListener("pointermove", follow, { passive: true });
    addEventListener("pointerdown", follow, { passive: true });
    const blinking = setInterval(() => {
      if (happyUntil.current || calm()) return;
      setLook("shut");
      t.later(150, () => {
        if (!happyUntil.current) setLook("gaze");
      });
    }, 4300);
    return () => {
      removeEventListener("pointermove", follow);
      removeEventListener("pointerdown", follow);
      clearInterval(blinking);
      t.stop();
    };
  }, []);

  function boop() {
    const now = performance.now();
    const word = { id: now, text: pick(["Boop", "Boop", "Boop", "Honk"]) };
    happyUntil.current = now + 1300;
    setLook("glee");
    setNews("The panda is delighted.");
    setWords((all) => [...all, word]);
    play(drawing.current, BOOP, 500);
    timers.current.later(1000, () => setWords((all) => all.filter((w) => w !== word)));
    timers.current.later(1310, () => {
      if (performance.now() < happyUntil.current - 30) return; /* booped again since */
      happyUntil.current = 0;
      setNews("");
      setLook("gaze");
    });
  }

  const shown = (e: Eyes) => (look === e ? undefined : { display: "none" });
  return (
    <div className={s.nosy}>
      <svg
        className={s.peek}
        ref={drawing}
        viewBox="-360 -372 720 404"
        role="img"
        aria-label="An enormous panda peeking over the edge, watching your cursor"
      >
        {/* biome-ignore-start lint/security/noDangerouslySetInnerHtml: the markup is our own art, made in src/panda */}
        <defs dangerouslySetInnerHTML={defs} />
        <g clipPath="url(#c-sill)">
          <g dangerouslySetInnerHTML={head} />
          <g ref={gaze} style={shown("gaze")} dangerouslySetInnerHTML={eyes.gaze} />
          <g style={shown("shut")} dangerouslySetInnerHTML={eyes.shut} />
          <g style={shown("glee")} dangerouslySetInnerHTML={eyes.glee} />
          <g dangerouslySetInnerHTML={cheeksAndNose} />
        </g>
        <g dangerouslySetInnerHTML={paws} />
        {/* biome-ignore-end lint/security/noDangerouslySetInnerHtml: see above */}
      </svg>
      <button type="button" className={s.boop} aria-label="Boop its nose" onClick={boop} />
      {words.map((w) => (
        <b className={s.pop} key={w.id} aria-hidden="true">
          {w.text}
        </b>
      ))}
      <p className="sr" role="status">
        {news}
      </p>
    </div>
  );
}
