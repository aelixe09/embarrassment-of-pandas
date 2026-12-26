"use client";

import { useEffect, useRef, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { score, useBest } from "@/lib/best";
import { type Flight, fly, judge, PANDA, RUN_UP, slope, timing } from "@/lib/games";
import { calm } from "@/lib/motion";
import { keepMoving, stopMoving } from "@/lib/tween";
import { clamp } from "@/panda/geometry";
import { Controls } from "./Controls";
import s from "./toys.module.css";

/** How long the way to the edge takes, and where it starts. */
const DOWN = 2.3;
const START = -RUN_UP;
const ramp = (x: number) => -430 * Math.max(0, -x / RUN_UP) ** 1.45;
const deg = (dx: number, dy: number) => (Math.atan2(dy, dx) * 180) / Math.PI;

/** How it lies up there. */
const TOP = deg(20, ramp(START + 20) - ramp(START));

type Art = {
  sky: string;
  hills: string;
  hill: string;
  best: string;
  tofu: string;
  landed: string;
  puff: string;
  jury: string[];
};
type Stage = "ready" | "down" | "air" | "landed";

/** Where everything is at one moment. */
type Moment = { x: number; y: number; turn: number; puff: number };

export function Jump({ art }: { art: Art }) {
  const [stage, setStage] = useState<Stage>("ready");
  const [pressed, setPressed] = useState(false);
  const [flight, setFlight] = useState<Flight>();
  const best = useBest("tofu");
  const view = useRef<SVGSVGElement>(null);
  const world = useRef<SVGGElement>(null);
  const hills = useRef<SVGGElement>(null);
  const tofu = useRef<SVGGElement>(null);
  const puff = useRef<SVGGElement>(null);
  const quality = useRef(0);
  const at = useRef<Moment>({ x: START, y: ramp(START), turn: TOP, puff: 0 });
  const eye = useRef<{ x: number; y: number }>(undefined);
  const run = useRef<(now: number) => boolean>(undefined);

  function show(dt = 1) {
    const { x, y, turn, puff: snow } = at.current;
    tofu.current?.setAttribute("transform", `translate(${x} ${y}) rotate(${turn})`);
    puff.current?.setAttribute("transform", `translate(${x} ${y}) scale(${snow})`);
    /* the camera looks a little ahead, and is a little late */
    const to = { x: x - 190, y: y - 215 };
    eye.current ??= to;
    const k = Math.min(1, dt * 9);
    eye.current = {
      x: clamp(to.x - 60, eye.current.x + (to.x - eye.current.x) * k, to.x + 60),
      /* never so late that Tofu drops out of a low window */
      y: clamp(to.y - 34, eye.current.y + (to.y - eye.current.y) * k, to.y + 34),
    };
    world.current?.setAttribute("transform", `translate(${-eye.current.x} ${-eye.current.y})`);
    const far = (((eye.current.x * 0.16) % 1600) + 1600) % 1600;
    hills.current?.setAttribute("transform", `translate(${-far} ${-120 - clamp(-60, eye.current.y * 0.05, 90)})`);
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: only once, to stand at the top
  useEffect(() => {
    show();
    return () => {
      if (run.current) stopMoving(run.current);
    };
  }, []);

  function land(f: Flight) {
    score("tofu", f.pandas);
    setFlight(f);
    setStage("landed");
  }

  function push() {
    /* in a low window the snow is partly under the edge */
    view.current?.scrollIntoView({ block: "nearest", behavior: calm() ? "instant" : "smooth" });
    quality.current = 0;
    setPressed(false);
    setFlight(undefined);
    if (calm()) {
      /* no ride: it is simply over there now */
      const f = fly(0.25 + Math.random() * 0.75);
      at.current = { x: f.x + 200, y: slope(f.x + 200), turn: 0, puff: 1 };
      eye.current = undefined;
      show();
      return land(f);
    }
    setStage("down");
    at.current = { x: START, y: ramp(START), turn: TOP, puff: 0 };
    eye.current = undefined;
    let [from, last] = [0, 0];
    let up: Flight | undefined;
    const go = (now: number) => {
      if (!tofu.current) return false;
      from ||= now;
      const t = (now - from) / 1000;
      const dt = Math.min(0.05, t - last);
      last = t;
      if (t < DOWN) {
        const x = START * (1 - (t / DOWN) ** 2);
        at.current = { x, y: ramp(x), turn: deg(20, ramp(x + 20) - ramp(x)), puff: 0 };
      } else {
        if (!up) {
          up = fly(quality.current);
          setStage("air");
        }
        const air = t - DOWN;
        if (air < up.seconds) {
          const [x, y] = up.at(air);
          const p = air / up.seconds;
          const eased = p * p * (3 - 2 * p);
          at.current = { x, y, turn: up.flips * 360 * eased + 23 * p, puff: 0 };
        } else {
          /* it slides on for a bit, and ends up in a heap of snow */
          const p = Math.min(1, (air - up.seconds) / 0.9);
          const x = up.x + 200 * (1 - (1 - p) ** 2);
          at.current = { x, y: slope(x), turn: 23 * (1 - p), puff: p < 1 ? 0.5 + p * 0.7 : 1 };
          if (p === 1) {
            show(dt);
            land(up);
            return false;
          }
        }
      }
      show(dt);
      return true;
    };
    run.current = go;
    keepMoving(go);
  }

  function press() {
    if (stage === "ready" || stage === "landed") return push();
    if (stage !== "down" || pressed) return;
    quality.current = timing(-at.current.x);
    setPressed(true);
  }

  const marks = flight && judge(flight);
  const flips = ["No somersaults.", "One somersault.", "Two somersaults.", "Three somersaults.", "Four somersaults."];
  return (
    <>
      <Controls
        big={flight ? `${flight.pandas.toFixed(1)} pandas far` : best ? `Best so far: ${best} pandas` : "The big jump"}
        said={
          flight && marks
            ? `${flips[flight.flips]} The judges say ${marks[0]}, ${marks[1]} and ${marks[2]}.`
            : stage === "down"
              ? pressed
                ? "Hold on."
                : "Wait for the edge."
              : stage === "air"
                ? "Up it goes."
                : "Push, and then press again as close to the orange edge as you dare."
        }
      >
        <button type="button" onClick={press} aria-disabled={(stage === "down" && pressed) || stage === "air"}>
          {stage === "ready" ? "Push Tofu" : stage === "landed" ? "Again" : "Jump!"}
        </button>
        {marks && (
          <div className={s.jury} aria-hidden="true">
            {art.jury.map((head, i) => (
              <span key={head} style={{ animationDelay: `${i * 0.16}s` }}>
                <b>{marks[i]}</b>
                <Drawing viewBox="-104 -140 208 186" markup={head} />
              </span>
            ))}
          </div>
        )}
      </Controls>
      <div className={s.vista}>
        {/* biome-ignore-start lint/security/noDangerouslySetInnerHtml: the markup is our own art, made in src/panda */}
        <svg
          ref={view}
          viewBox="0 0 1000 420"
          preserveAspectRatio="xMinYMid slice"
          role="img"
          aria-label={
            stage === "landed" ? "Tofu in a heap of snow" : "Tofu on its stomach at the top of a snowy ski jump"
          }
        >
          <g dangerouslySetInnerHTML={{ __html: art.sky }} />
          <g ref={hills} dangerouslySetInnerHTML={{ __html: art.hills }} />
          <g ref={world}>
            <g dangerouslySetInnerHTML={{ __html: art.hill }} />
            {best !== undefined && (
              <g
                transform={`translate(${best * PANDA} ${slope(best * PANDA)})`}
                dangerouslySetInnerHTML={{ __html: art.best }}
              />
            )}
            <g ref={tofu} dangerouslySetInnerHTML={{ __html: stage === "landed" ? art.landed : art.tofu }} />
            <g ref={puff} dangerouslySetInnerHTML={{ __html: art.puff }} />
          </g>
        </svg>
        {/* biome-ignore-end lint/security/noDangerouslySetInnerHtml: see above */}
      </div>
    </>
  );
}
