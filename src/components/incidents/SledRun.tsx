import type { CSSProperties } from "react";
import { Drawing } from "@/components/Drawing";
import { sit } from "@/panda/poses";
import { drift, type Run, route, slopes, TALL, WIDE } from "@/panda/snow";
import { oval, word } from "@/panda/svg";
import { SLEDDING } from "@/panda/tofu";
import s from "./SledRun.module.css";

/* Tofu goes down the page while you scroll. There are two ways down: one for
   wide windows and one for phones. Both only show on the walk. */

const r2 = (n: number) => Math.round(n * 100) / 100;

function keyframes(run: Run) {
  const path = route(run);
  /* a tenth of a percent of the page's width is one unit */
  const move = path.map(
    ({ at, x, y, turn, facing }) =>
      `${r2(at * 100)}%{transform:translate(${r2(x / 10)}cqw,${r2(y / 10)}cqw) rotate(${r2(turn)}deg) scaleX(${facing})}`,
  );
  const spray = path.map(({ at, down }) => `${r2(at * 100)}%{opacity:${down && at < 0.985 ? 1 : 0}}`);
  return `@keyframes sled-${run.id}{${move.join("")}}@keyframes spray-${run.id}{${spray.join("")}}`;
}

const SPRAY = [
  [-150, 40, 16],
  [-176, 18, 12],
  [-186, 52, 14],
  [-206, 30, 9],
  [-214, 2, 6],
  [-228, 48, 7],
]
  .map(([x, y, r], i) => oval(x, y, r, r * 0.9, i % 2 ? "#d9ccf5" : "#fff"))
  .join("");

/** The neighbors have opinions. */
const JURY = [
  { mood: "delighted", hat: "beanie", color: "#3f8fd2", score: "10" },
  { mood: "smitten", hat: "bow", color: "#ff8a3d", score: "10" },
  { mood: "grumpy", hat: "none", color: "#7a3bdc", score: "2" },
] as const;

const card = (score: string) =>
  `<rect x="-52" y="-196" width="104" height="82" rx="16" fill="#fff"/>${word(0, -136, 62, "#2d2733", score)}`;

type Seat = readonly [x: number, y: number, size: number];

function Way({ run, seats, className }: { run: Run; seats: readonly Seat[]; className: string }) {
  const { top, to } = run.ledges[2];
  const box = `0 0 1000 ${run.height}`;
  return (
    <div
      className={`${s.way} ${className}`}
      style={
        {
          "--tall": run.height / 10,
          "--size": run.size,
          "--sled": `sled-${run.id}`,
          "--spray": `spray-${run.id}`,
        } as CSSProperties
      }
    >
      <style>{keyframes(run)}</style>
      <Drawing className={s.slopes} viewBox={box} markup={slopes(run)} />
      <div className={s.tofu}>
        <Drawing className={s.spray} viewBox="-240 -125 420 230" markup={SPRAY} />
        <Drawing alive viewBox="-200 -125 380 230" markup={SLEDDING} />
      </div>
      <Drawing className={s.drift} viewBox={box} markup={drift(run)} />
      {JURY.map(({ score, ...look }, i) => {
        const [x, y, size] = seats[i];
        return (
          <div
            key={look.mood}
            className={s.judge}
            style={{ "--x": x / 10, "--y": y / 10, "--w": size * 23, "--n": i } as CSSProperties}
          >
            <Drawing className={s.card} viewBox="-115 -128 230 247" markup={card(score)} />
            <Drawing alive viewBox="-115 -128 230 247" markup={sit({ ...look, arm: "up" })} />
          </div>
        );
      })}
      <b className={s.says} style={{ "--x": to / 10, "--y": (top[3][1] - 130 * run.size) / 10 } as CSSProperties}>
        Nobody saw that.
      </b>
    </div>
  );
}

export function SledRun() {
  return (
    <div className={s.run} aria-hidden="true">
      <Way
        run={WIDE}
        className={s.wide}
        seats={[
          [744, 1018, 0.42],
          [842, 1030, 0.42],
          [940, 1018, 0.42],
        ]}
      />
      <Way
        run={TALL}
        className={s.narrow}
        seats={[
          [210, 2370, 1.05],
          [500, 2420, 1.05],
          [790, 2370, 1.05],
        ]}
      />
    </div>
  );
}
