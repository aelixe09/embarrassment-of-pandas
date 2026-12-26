"use client";

import { type KeyboardEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { changeDraft, useDraft } from "@/lib/draft";
import { calm } from "@/lib/motion";
import { keepMoving, stopMoving } from "@/lib/tween";
import { useMedia } from "@/lib/useMedia";
import { clamp, n1 } from "@/panda/geometry";
import { AGES, family, growth, weigh } from "@/panda/growing";
import s from "./GrowingUp.module.css";

const LAST = AGES.length - 1;
/** Where the cub sits on the ground, and the hand that holds the magnifying glass. */
const SPOT = [208, 360];
const HAND = [330, 280];
/** A new shape arrives with a little bounce, for this long. */
const BOUNCE = 260;

const KEYS: Record<string, (age: number) => number> = {
  ArrowRight: (a) => a + 1,
  ArrowUp: (a) => a + 1,
  ArrowLeft: (a) => a - 1,
  ArrowDown: (a) => a - 1,
  PageUp: (a) => a + 2,
  PageDown: (a) => a - 2,
  Home: () => 0,
  End: () => LAST,
};

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Drag to raise a panda, from newborn to grown up. It grows all the way while you
 * drag. When you let go it settles on the nearest age, because those are the ages
 * whose weights are known.
 */
export function AgeDial() {
  /* what is saved is where it is heading, so a reload halfway doesn't leave it halfway */
  const { age: heading } = useDraft();
  const [age, setAge] = useState(heading);
  /* matches the breakpoint in GrowingUp.module.css where the drawing moves under the text */
  const stacked = useMedia("(max-width: 1040px)");
  const drawing = useMemo(() => family(age, stacked), [age, stacked]);
  const { kg, lb, what } = AGES[age];

  const words = useRef<HTMLDivElement>(null);
  const picture = useRef<SVGSVGElement>(null);
  const dial = useRef<HTMLInputElement>(null);
  /** Somewhere from 0 to 6, and where it is going. React only knows the nearest whole ones. */
  const now = useRef<number>(age);
  const goal = useRef<number>(age);
  /** The age in the drawing. It can be a frame behind. */
  const drawn = useRef<number>(age);
  /** Dragging with a pointer, as opposed to nudging it with a screen reader. */
  const held = useRef(false);
  const changed = useRef(Number.NEGATIVE_INFINITY);

  /** Put everything where it belongs at this moment. */
  const place = useCallback((time = performance.now()) => {
    const t = now.current;
    const [cub, lens] = ["cub", "lens"].map((name) => picture.current?.querySelector(`.${name}`));
    const p = Math.min(1, (time - changed.current) / BOUNCE);
    const bounce = Math.sin(p * Math.PI * 2) * (1 - p) * 0.12;
    const size = growth(t, drawn.current);
    const around = ([x, y]: number[], sx: number, sy: number) =>
      `translate(${x} ${y}) scale(${Math.round(sx * 1000) / 1000} ${Math.round(sy * 1000) / 1000}) translate(${-x} ${-y})`;
    cub?.setAttribute("transform", around(SPOT, size * (1 + bounce), size * (1 - bounce)));
    /* nobody needs a magnifying glass for long */
    const glass = clamp(0.001, 1 - (t - 1) / 0.5, 1);
    lens?.setAttribute("transform", around(HAND, glass, glass));

    const exact = Number.isInteger(t);
    const about = exact ? AGES[t] : weigh(t);
    if (words.current) {
      const [big, small] = words.current.children;
      big.textContent = about.kg;
      small.textContent = about.lb;
      words.current.ariaBusy = exact ? null : "true";
    }
    if (dial.current) dial.current.value = String(n1(t * 100) / 100);
    return p < 1;
  }, []);

  /** Be this old. */
  const be = useCallback((t: number) => {
    const age = Math.round(t);
    const older = age !== Math.round(now.current);
    now.current = t;
    if (!older) return;
    changed.current = calm() ? Number.NEGATIVE_INFINITY : performance.now();
    setAge(age);
  }, []);

  const move = useCallback(
    (time: number) => {
      const left = goal.current - now.current;
      be(Math.abs(left) < 0.01 ? goal.current : now.current + left * 0.16);
      return place(time) || now.current !== goal.current;
    },
    [be, place],
  );

  const goTo = useCallback(
    (t: number) => {
      goal.current = clamp(0, t, LAST);
      changeDraft({ age: goal.current });
      if (!calm()) return keepMoving(move);
      be(goal.current);
      place();
    },
    [be, move, place],
  );

  /* it came from storage, not from the dial */
  useBeforePaint(() => {
    if (Math.round(goal.current) === heading) return;
    now.current = heading;
    goal.current = heading;
    setAge(heading);
  }, [heading]);

  /* a new drawing starts out at the size the old one had */
  useBeforePaint(() => {
    drawn.current = age;
    place();
  }, [drawing, age, place]);

  useEffect(() => {
    const el = dial.current;
    /* React calls every movement a change. This is the real one: letting go. */
    const letGo = () => {
      held.current = false;
      goTo(Math.round(goal.current));
    };
    el?.addEventListener("change", letGo);
    return () => {
      el?.removeEventListener("change", letGo);
      stopMoving(move);
    };
  }, [goTo, move]);

  function drag(value: number) {
    const by = value - goal.current;
    /* a nudge is worth a whole age, or it would only fall back */
    if (!held.current) goTo(Math.abs(by) < 1 ? Math.round(goal.current) + Math.sign(by) : Math.round(value));
    else if (calm()) goTo(Math.round(value));
    else {
      goal.current = value;
      if (Math.round(value) !== heading) changeDraft({ age: Math.round(value) });
      be(value);
      keepMoving(move);
    }
  }

  function press(e: KeyboardEvent) {
    const next = KEYS[e.key];
    if (!next || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    goTo(next(Math.round(goal.current)));
  }

  return (
    <>
      <div aria-live="polite" ref={words}>
        <strong className={s.kg}>{kg}</strong>
        <span className={s.lb}>{lb}</span>
        <p className={s.what}>{what}</p>
      </div>
      <Drawing
        alive
        ref={picture}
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
          ref={dial}
          min="0"
          max={LAST}
          step="any"
          defaultValue={age}
          aria-valuetext={AGES[heading].label}
          onInput={(e) => drag(+e.currentTarget.value)}
          onKeyDown={press}
          onPointerDown={() => {
            held.current = true;
          }}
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
