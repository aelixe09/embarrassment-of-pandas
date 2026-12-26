"use client";

import { useRef, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { score, useBest } from "@/lib/best";
import { mark, STANCES, type Stance, swing } from "@/lib/games";
import { calm, play } from "@/lib/motion";
import { keepMoving, stopMoving } from "@/lib/tween";
import { Controls } from "./Controls";
import { Scene } from "./Scene";
import s from "./toys.module.css";
import { useTimers } from "./useGame";

const SAID: Record<Stance, string> = {
  squat: "A squat. The next panda sniffs it and thinks: somebody small.",
  back: "Backed up to the tree. The next panda sniffs it and thinks: somebody medium.",
  leg: "One leg up. The next panda sniffs it and thinks: somebody rather big.",
  handstand: "A full handstand. The next panda sniffs it, thinks of somebody enormous, and leaves.",
};
const NAMES: Record<Stance, string> = { squat: "Squat", back: "Back up", leg: "Leg up", handstand: "Handstand" };

const KICK: Keyframe[] = [
  { transform: "translateY(4%) scale(1.06,.86)" },
  { transform: "translateY(-7%) scale(.96,1.06)", offset: 0.45 },
  { transform: "scale(1.03,.97)", offset: 0.75 },
  { transform: "none" },
];

type Art = { box: string; tree: string; stances: Record<Stance, string>; splash: string; passer: string[] };

export function Aim({ art }: { art: Art }) {
  const [stage, setStage] = useState<"ready" | "aiming" | "done">("ready");
  const [now, setNow] = useState<ReturnType<typeof mark>>({ stance: "back", paws: 0 });
  const [visitor, setVisitor] = useState(false);
  const best = useBest("noodle");
  const needle = useRef<HTMLSpanElement>(null);
  const noodle = useRef<HTMLDivElement>(null);
  const power = useRef(0);
  const from = useRef(0);
  const timers = useTimers();

  const aim = useRef((t: number) => {
    from.current ||= t;
    power.current = swing(t - from.current);
    if (!needle.current) return false;
    needle.current.style.transform = `translateX(${power.current * 100}%)`;
    return true;
  });

  function press() {
    /* with less movement there is no needle to catch: the tree decides */
    if (stage !== "aiming" && !calm()) {
      timers.stop();
      setVisitor(false);
      setStage("aiming");
      from.current = 0;
      keepMoving(aim.current);
      return;
    }
    stopMoving(aim.current);
    if (calm()) power.current = Math.random();
    const result = mark(power.current);
    setNow(result);
    setStage("done");
    score("noodle", result.paws);
    play(noodle.current, KICK, 480);
    setVisitor(false);
    timers.later(calm() ? 0 : 900, () => setVisitor(true));
    /* one look at a mark that high is enough */
    if (result.stance === "handstand") timers.later(calm() ? 2500 : 2900, () => setVisitor(false));
  }

  const aiming = stage === "aiming";
  const y = 306 - now.paws * 22;
  return (
    <>
      <Controls
        big={
          stage === "done"
            ? `${now.paws} paws high`
            : aiming
              ? "Steady"
              : best
                ? `Best so far: ${best} paws`
                : "Aim high"
        }
        said={
          stage === "done"
            ? SAID[now.stance]
            : aiming
              ? "Press when the needle is as far right as it goes."
              : "The higher the mark, the bigger Noodle seems."
        }
      >
        <button type="button" onClick={press}>
          {aiming ? "Now!" : stage === "done" ? "Once more" : "Get ready"}
        </button>
        <div className={s.gauge} aria-hidden="true" data-on={aiming ? "" : undefined}>
          {STANCES.map((stance) => (
            <span key={stance} data-hit={stage === "done" && stance === now.stance ? "" : undefined}>
              {NAMES[stance]}
            </span>
          ))}
          <span className={s.needle} ref={needle} />
        </div>
      </Controls>
      <Scene
        box={art.box}
        label={stage === "done" ? `Noodle at the tree: ${NAMES[now.stance].toLowerCase()}` : "Noodle, back to a tree"}
      >
        {art.passer.map((panda, startled) => (
          <Drawing
            key={panda}
            className={s.passer}
            data-here={visitor && (now.stance === "handstand") === !!startled ? "" : undefined}
            viewBox={art.box}
            markup={panda}
          />
        ))}
        <Drawing viewBox={art.box} markup={art.tree} />
        {best !== undefined && stage === "done" && best > now.paws && (
          <Drawing
            viewBox={art.box}
            markup={`<g transform="translate(340 ${306 - best * 22}) scale(.7)" opacity=".55">${art.splash}</g>`}
          />
        )}
        <Drawing
          key={`${stage}${now.paws}`}
          className={s.pop}
          style={{ transformOrigin: `68% ${((y + 44) / 384) * 100}%` }}
          viewBox={art.box}
          markup={stage === "done" ? `<g transform="translate(344 ${y})">${art.splash}</g>` : ""}
        />
        <div ref={noodle} className={s.kicker}>
          {STANCES.map((stance) => (
            <Drawing
              key={stance}
              alive
              data-out={stance === (stage === "done" ? now.stance : "back") ? undefined : ""}
              viewBox={art.box}
              markup={art.stances[stance]}
            />
          ))}
        </div>
      </Scene>
    </>
  );
}
