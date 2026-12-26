"use client";

import { Fragment, type ReactNode, useRef, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { play } from "@/lib/motion";
import s from "./Corridor.module.css";

type Props = {
  /** Every group of pandas: on its own, and once it has company. */
  groups: readonly { alone: string; together: string }[];
  road: string;
  bamboo: string;
  children: ReactNode;
};

const JOY: Keyframe[] = [
  { transform: "none" },
  { transform: "translateY(-12%) scale(.97,1.04)", offset: 0.4 },
  { transform: "scale(1.04,.95)", offset: 0.75 },
  { transform: "none" },
];
const SAID = [
  "Four small forests, with roads in between. Press a road to plant bamboo across it.",
  "Two groups can visit each other now.",
  "One road left.",
  "One forest. They would like you to know that they were not lonely. They were busy.",
];

/** Pieces of forest with roads in between, and bamboo to grow across them. */
export function Corridor({ groups, road, bamboo, children }: Props) {
  const [planted, setPlanted] = useState<readonly number[]>([]);
  const land = useRef<HTMLDivElement>(null);
  const met = (i: number) => planted.includes(i - 1) || planted.includes(i);

  function plant(gap: number) {
    const now = planted.includes(gap) ? planted.filter((g) => g !== gap) : [...planted, gap];
    setPlanted(now);
    if (now.length < planted.length) return;
    const everyone = land.current?.querySelectorAll("[data-group]") ?? [];
    for (const i of [gap, gap + 1]) play(everyone[i]?.querySelector("svg"), JOY, 600);
  }

  return (
    <div>
      <div className={s.head}>
        {children}
        <p className={s.said} role="status">
          {SAID[planted.length]}
        </p>
      </div>
      <div className={s.land} ref={land}>
        {groups.map(({ alone, together }, i) => (
          <Fragment key={alone}>
            {i > 0 && (
              <button
                type="button"
                className={s.gap}
                aria-pressed={planted.includes(i - 1)}
                aria-label={`Bamboo between forest ${i} and forest ${i + 1}`}
                onClick={() => plant(i - 1)}
              >
                <Drawing className={s.road} viewBox="0 0 120 240" preserveAspectRatio="none" markup={road} />
                <Drawing
                  className={s.bamboo}
                  viewBox="0 0 120 240"
                  preserveAspectRatio="xMidYMax slice"
                  markup={bamboo}
                />
              </button>
            )}
            <div className={s.forest} data-group="" data-met={met(i) ? "" : undefined}>
              <Drawing alive viewBox="0 0 300 260" markup={met(i) ? together : alone} />
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
