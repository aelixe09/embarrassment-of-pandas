"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { calm } from "@/lib/motion";
import { onNightChange, showNight } from "@/lib/night";
import { Timers } from "@/lib/timers";
import { keepMoving } from "@/lib/tween";
import { pick } from "@/panda/geometry";
import { figures } from "./figure";
import { Gaze, towards } from "./gaze";
import { flick, transform } from "./moves";

/* Small things that go on all over the site: night falls, somebody blinks every
   second or so, and pandas in drawings marked `alive` watch the cursor and
   flick an ear now and then. The pile looks after itself, in src/pile/life.ts. */

/** Which way is up for a face, and how large it is on screen. */
function standing(face: SVGGraphicsElement) {
  const m = face.getScreenCTM();
  if (!m || !face.getBoundingClientRect().width) return null; /* found pandas have a second face, hidden */
  const size = Math.hypot(m.a, m.b);
  if (!size) return null;
  /* the point between its eyes */
  return { x: m.e - m.c * 27, y: m.f - m.d * 27, angle: Math.atan2(m.b, m.a), size };
}

class Onlooker {
  private gaze = new Gaze();
  private last = 0;
  constructor(private face: SVGGraphicsElement) {}

  aim(x: number, y: number) {
    this.gaze.aim(x, y);
    keepMoving(this.move);
  }

  private move = (now: number) => {
    const dt = Math.min(50, now - this.last);
    this.last = now;
    if (!this.face.isConnected || !this.gaze.move(dt)) return false;
    this.gaze.show(this.face, this.face.querySelector(".peepers"));
    return true;
  };
}

export function Onlookers() {
  const path = usePathname();

  // biome-ignore lint/correctness/useExhaustiveDependencies: another page has other pandas on it
  useEffect(() => {
    const timers = new Timers();
    const off = new AbortController();
    const { signal } = off;

    showNight();
    const stopWatching = onNightChange(showNight);

    const near = new Set<Element>();
    const seen = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.toggleAttribute("data-away", !isIntersecting);
        if (isIntersecting) near.add(target);
        else near.delete(target);
      }
    });
    for (const svg of document.querySelectorAll("svg[data-alive]")) seen.observe(svg);

    const pointer = { x: 0, y: 0, t: Number.NEGATIVE_INFINITY };
    const saw = (e: PointerEvent) => {
      Object.assign(pointer, { x: e.clientX, y: e.clientY, t: performance.now() });
    };
    addEventListener("pointermove", saw, { signal, passive: true });
    addEventListener("pointerdown", saw, { signal, passive: true });

    const minds = new WeakMap<Element, Onlooker>();
    let watching = false;
    const look = () => {
      const interested = performance.now() - pointer.t < 3500;
      if (!interested && !watching) return;
      watching = interested;
      for (const svg of near)
        for (const face of svg.querySelectorAll<SVGGraphicsElement>(".face")) {
          const at = standing(face);
          if (!at) continue;
          const [x, y] = interested
            ? towards(pointer.x - at.x, pointer.y - at.y, at.angle, at.size * 170)
            : ([0, 0] as const);
          const figure = figures.get(svg);
          if (figure) {
            if (figure.awake) figure.aim(x, y);
            break;
          }
          const mind = minds.get(face) ?? new Onlooker(face);
          minds.set(face, mind);
          mind.aim(x, y);
        }
    };

    const twitch = () => {
      const ear = pick([...near].flatMap((svg) => [...svg.querySelectorAll(".ear")]));
      if (!ear) return;
      const left = ear.classList.contains("ear-l");
      const move = flick(left ? -1 : 1);
      const from = performance.now();
      keepMoving((now) => {
        const p = Math.min(1, Math.max(0, now - from) / move.ms);
        ear.setAttribute("transform", transform(left ? "ear-l" : "ear-r", move.at(p)));
        return p < 1 && "slowly";
      });
    };

    const blink = () => {
      const faces = [...document.querySelectorAll(".peepers")];
      for (let i = 0; i < 6; i++) {
        const svg = pick(faces)?.closest("svg");
        const r = svg?.getBoundingClientRect();
        if (!svg || !r || r.bottom < 0 || r.top > innerHeight) continue;
        svg.classList.add("blink");
        timers.later(140, () => svg.classList.remove("blink"));
        return;
      }
    };

    const when = (fn: () => void) => () => {
      if (!document.hidden && !calm()) fn();
    };
    timers.every(() => 120, when(look));
    timers.every(() => 2200 + Math.random() * 3000, when(twitch));
    timers.every(() => 600, when(blink));

    return () => {
      off.abort();
      timers.stop();
      seen.disconnect();
      stopWatching();
    };
  }, [path]);
  return null;
}
