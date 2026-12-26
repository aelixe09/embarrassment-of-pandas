"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { calm } from "@/lib/motion";
import { clamp, n1 } from "@/panda/geometry";
import type { Walker } from "@/panda/parade";
import s from "./GrowingUp.module.css";

type Props = { walkers: Walker[]; children: ReactNode };

/** A family that walks along the bottom edge for as long as you scroll. */
export function Parade({ walkers, children }: Props) {
  const road = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = road.current;
    if (!el) return;
    const drawings = [...el.children] as SVGSVGElement[];
    let request = 0;
    let from = Number.NaN;
    let face = 1;
    let wide = 0;
    let length = 0;
    let places: { x: number; w: number }[] = [];

    const measure = () => {
      wide = el.clientWidth;
      const big = clamp(128, wide * 0.15, 200);
      length = 0;
      places = walkers.map(({ scale, rolls, late = 0 }, i) => {
        const w = big * scale * (rolls ? 0.72 : 1);
        const x = length + late * w;
        drawings[i].style.width = `${n1(w)}px`;
        length = x + w * 0.93;
        return { x, w };
      });
    };

    const step = (always: boolean) => {
      request = 0;
      const q = el.getBoundingClientRect();
      if (!always && (q.bottom < -40 || q.top > innerHeight + 40)) return;
      const span = innerHeight + q.height;
      const p = calm() ? 0.5 : (innerHeight - q.top) / span;
      const x0 = (wide - length) / 2 + (0.5 - p) * span * 1.1;
      if (Math.abs(x0 - from) > 0.5) face = x0 > from ? -1 : 1;
      from = x0;
      places.forEach(({ x, w }, i) => {
        const stride = x0 / (w * 0.13) + i * 1.3;
        drawings[i].style.transform = walkers[i].rolls
          ? `translateX(${n1(x0 + x)}px) rotate(${n1(((x0 + x) / w) * 2)}rad)`
          : `translate(${n1(x0 + x)}px,${n1(-Math.abs(Math.cos(stride)) * w * 0.045)}px) rotate(${n1(Math.sin(stride) * 3.5)}deg) scaleX(${face})`;
      });
    };

    const scrolled = () => {
      request ||= requestAnimationFrame(() => step(false));
    };
    const watch = new ResizeObserver(() => {
      measure();
      step(true);
    });
    measure();
    step(true);
    watch.observe(el);
    addEventListener("scroll", scrolled, { passive: true });
    return () => {
      watch.disconnect();
      removeEventListener("scroll", scrolled);
      cancelAnimationFrame(request);
    };
  }, [walkers]);

  return (
    <div className={s.parade} ref={road} aria-hidden="true">
      {children}
    </div>
  );
}
