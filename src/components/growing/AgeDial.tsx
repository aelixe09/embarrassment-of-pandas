"use client";

import { useMemo } from "react";
import { Drawing } from "@/components/Drawing";
import { changeDraft, useDraft } from "@/lib/draft";
import { useMedia } from "@/lib/useMedia";
import { AGES, family } from "@/panda/growing";
import s from "./GrowingUp.module.css";

/** Drag to raise a panda, from newborn to grown up. */
export function AgeDial() {
  const { age } = useDraft();
  /* matches the breakpoint in GrowingUp.module.css where the drawing moves under the text */
  const stacked = useMedia("(max-width: 1040px)");
  const drawing = useMemo(() => family(age, stacked), [age, stacked]);
  const { kg, lb, what, label } = AGES[age];
  return (
    <>
      <div aria-live="polite">
        <strong className={s.kg}>{kg}</strong>
        <span className={s.lb}>{lb}</span>
        <p className={s.what}>{what}</p>
      </div>
      <Drawing
        alive
        className={s.stage}
        viewBox="0 0 760 390"
        label="A panda cub next to its mother, drawn roughly to scale"
        markup={drawing}
      />
      <div className={s.dial}>
        <label htmlFor="age">Drag to raise a panda</label>
        <input
          type="range"
          id="age"
          min="0"
          max={AGES.length - 1}
          step="1"
          value={age}
          aria-valuetext={label}
          onChange={(e) => changeDraft({ age: +e.target.value })}
        />
        <div className={s.ticks} aria-hidden="true">
          {AGES.map((a, i) => {
            const [first, second] = a.label.split(" ");
            return (
              <span key={a.label} className={i === age ? s.now : undefined}>
                {first} {second && <br />}
                {second}
              </span>
            );
          })}
        </div>
      </div>
    </>
  );
}
