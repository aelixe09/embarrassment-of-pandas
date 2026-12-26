"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { calm, play } from "@/lib/motion";
import { Timers } from "@/lib/timers";
import { pick } from "@/panda/geometry";
import s from "./HideAndSeek.module.css";

type Props = {
  spots: { tease: string; found: string; up: number; drawing: ReactNode }[];
};

const HOP: Keyframe[] = [
  { offset: 0, transform: "none" },
  { offset: 0.3, transform: "translateY(-16px) rotate(-3deg)" },
  { offset: 0.62, transform: "scale(1.05,.94)" },
  { offset: 0.8, transform: "translateY(-5px)" },
  { offset: 1, transform: "none" },
];
const RUSTLE: Keyframe[] = [0, -2.2, 2.2, -2.2, 2.2, 0].map((deg) => ({
  transform: deg ? `rotate(${deg}deg)` : "none",
}));

const drawingIn = (el: Element | null | undefined) => el?.querySelector("svg");
const status = (left: number) => (left ? `${left} still hiding` : "That’s everyone");

export function HidingGame({ spots }: Props) {
  const [found, setFound] = useState<readonly number[]>([]);
  const [round, setRound] = useState(0);
  const [news, setNews] = useState("");
  const shelves = useRef<HTMLDivElement>(null);
  const timers = useRef(new Timers());
  const left = spots.length - found.length;

  useEffect(() => {
    const t = timers.current;
    return () => t.stop();
  }, []);

  /* now and then something rustles */
  useEffect(() => {
    const el = shelves.current;
    if (!el) return;
    let near = false;
    const watch = new IntersectionObserver((entries) => {
      near = entries[entries.length - 1].isIntersecting;
    });
    watch.observe(el);
    const rustling = setInterval(() => {
      if (!near || document.hidden || calm()) return;
      const hidden = [...el.querySelectorAll("[data-hiding]")];
      if (hidden.length) play(drawingIn(pick(hidden)), RUSTLE, 700);
    }, 2400);
    return () => {
      watch.disconnect();
      clearInterval(rustling);
    };
  }, []);

  /* a new round takes the button away, so put the keyboard somewhere useful */
  useEffect(() => {
    if (round) shelves.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [round]);

  function look(i: number, button: HTMLElement) {
    play(drawingIn(button), HOP, 550);
    if (found.includes(i)) return;
    setFound([...found, i]);
    setNews(`${spots[i].found} ${status(left - 1)}.`);
    if (left > 1) return;
    const everyone = [...(shelves.current?.children ?? [])];
    everyone.forEach((el, k) => {
      timers.current.later(700 + k * 90, () => play(drawingIn(el), HOP, 550));
    });
  }

  function hideAgain() {
    timers.current.stop();
    setFound([]);
    setRound(round + 1);
    setNews("All eight are hiding again.");
  }

  return (
    <>
      <div className={s.head}>
        <h2>Then they hid in the{"\u00a0"}kitchen</h2>
        <div>
          <p>Eight of them, and not one is any good at it. Tap whatever looks suspicious.</p>
          <div className={s.tally}>
            <strong>{status(left)}</strong>
            {left === 0 && (
              <button type="button" onClick={hideAgain}>
                Hide again
              </button>
            )}
          </div>
        </div>
      </div>
      <div className={s.shelves} key={round} ref={shelves}>
        {spots.map(({ tease, found: caught, up, drawing }, i) => (
          <button
            type="button"
            key={tease}
            className={`${s.spot} ${found.includes(i) ? s.got : ""}`}
            data-hiding={found.includes(i) ? undefined : ""}
            style={{ "--up": `${up}px` } as CSSProperties}
            onClick={(e) => look(i, e.currentTarget)}
          >
            {drawing}
            <span>{found.includes(i) ? caught : tease}</span>
          </button>
        ))}
      </div>
      <a className="more" data-new="" href="/hide-and-seek">
        Try it with the lights out
      </a>
      <p className="sr" role="status">
        {news}
      </p>
    </>
  );
}
