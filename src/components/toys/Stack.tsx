"use client";

import { useRef, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { score, useBest } from "@/lib/best";
import { sneeze } from "@/lib/games";
import { calm, play } from "@/lib/motion";
import { keepMoving } from "@/lib/tween";
import { pick } from "@/panda/geometry";
import { Controls } from "./Controls";
import { Scene } from "./Scene";
import s from "./toys.module.css";
import { useSaid, useTimers } from "./useGame";

const CALMLY = ["Nothing. Not even a twitch.", "Mochi snores on.", "A small sigh.", "Mochi smiles a little."];
const RISKY = ["An ear moved.", "Mochi’s nose is twitching.", "That was nearly it.", "Careful now."];

const SHAKE: Keyframe[] = [0, -1.6, 1.6, -1.2, 1, 0].map((deg) => ({ transform: `rotate(${deg}deg)` }));

type Props = {
  art: { box: string; mochi: string; dream: string };
  things: readonly { name: string; markup: string }[];
  perches: readonly (readonly [x: number, y: number, lean: number])[];
};

export function Stack({ art, things, perches }: Props) {
  /** Which thing lies on which perch. */
  const [on, setOn] = useState<number[]>([]);
  const [face, setFace] = useState<"asleep" | "sneeze" | "awake">("asleep");
  const [said, say] = useSaid("Mochi is fast asleep. Put something on top, and tiptoe away before it wakes up.");
  const best = useBest("mochi");
  const pile = useRef<SVGSVGElement>(null);
  const whole = useRef<HTMLDivElement>(null);
  const timers = useTimers();
  const busy = face !== "asleep";
  const full = on.length === perches.length;

  function add() {
    if (busy) return;
    if (!on.length) timers.stop();
    const thing = pick(things.map((_, i) => i).filter((i) => !on.includes(i)));
    const now = [...on, thing];
    setOn(now);
    if (Math.random() < sneeze(now.length)) {
      say(`${things[thing].name}. Oh no.`);
      setFace("sneeze");
      timers.later(calm() ? 900 : 750, () => blow(now.length));
      return;
    }
    if (now.length === perches.length) return bank(now.length);
    say(`${things[thing].name}. ${pick(now.length < 5 ? CALMLY : RISKY)}`);
    if (now.length >= 5) timers.later(500, () => play(whole.current, SHAKE, 500));
  }

  /** Everything flies off. */
  function blow(lost: number) {
    setFace("awake");
    say(`Hatchoo! There go all ${lost} of them. Mochi would like to know what happened.`);
    const flying = [...(pile.current?.querySelectorAll<SVGGElement>("[data-thing]") ?? [])].map((el, i) => ({
      el,
      home: el.getAttribute("transform") ?? "",
      vx: (i % 2 ? 1 : -1) * (120 + Math.random() * 320),
      vy: -420 - Math.random() * 260,
      spin: (Math.random() - 0.5) * 900,
    }));
    let from = 0;
    if (!calm())
      keepMoving((now) => {
        from ||= now;
        const t = (now - from) / 1000;
        for (const { el, home, vx, vy, spin } of flying) {
          el.setAttribute("transform", `translate(${vx * t} ${vy * t + 720 * t * t}) ${home} rotate(${spin * t})`);
          el.style.opacity = `${Math.min(1, 2.4 - t * 2)}`;
        }
        return t < 1.2 && !!pile.current;
      });
    timers.later(calm() ? 0 : 1250, () => setOn([]));
    timers.later(2600, () => setFace("asleep"));
  }

  function bank(things: number) {
    const record = score("mochi", things);
    say(
      things === perches.length
        ? "Every single thing there is, and Mochi slept through it. You may put them all back now."
        : `You got away with ${things}.${record ? " A new record." : ` The record is ${Math.max(best ?? 0, things)}.`}`,
    );
    timers.later(calm() ? 0 : 1600, () => setOn([]));
  }

  return (
    <>
      <Controls
        big={
          on.length > 1
            ? `${on.length} things`
            : on.length
              ? "1 thing"
              : best
                ? `Best so far: ${best} things`
                : "Nothing on Mochi"
        }
        said={<span key={said.id}>{said.text}</span>}
      >
        <button type="button" onClick={add} aria-disabled={busy || full}>
          Put something on Mochi
        </button>
        <button type="button" className="soft" onClick={() => bank(on.length)} hidden={!on.length || busy || full}>
          Tiptoe away
        </button>
      </Controls>
      <Scene
        box={art.box}
        label={`Mochi on a branch, ${face === "asleep" ? "asleep" : "awake"}, with ${on.length ? on.map((i) => things[i].name.toLowerCase()).join(", ") : "nothing"} on top`}
      >
        <div ref={whole} className={s.kicker}>
          <Drawing className={s.face} data-mood={face} viewBox={art.box} markup={art.mochi} />
          <svg ref={pile} viewBox={art.box} aria-hidden="true">
            {on.map((thing, i) => (
              <Landing key={`${thing}`} at={perches[i]} markup={things[thing].markup} />
            ))}
          </svg>
        </div>
        <Drawing className={s.dream} data-off={busy ? "" : undefined} viewBox={art.box} markup={art.dream} />
      </Scene>
    </>
  );
}

/** Something that has just been put down: it falls the last bit. */
function Landing({ at: [x, y, lean], markup }: { at: readonly [number, number, number]; markup: string }) {
  const started = useRef(false);
  return (
    <g
      data-thing=""
      transform={`translate(${x} ${y}) rotate(${lean})`}
      ref={(el) => {
        if (!el || started.current) return;
        started.current = true;
        if (calm()) return;
        const inner = el.firstElementChild;
        let from = 0;
        keepMoving((now) => {
          from ||= now;
          const p = Math.min(1, (now - from) / 420);
          const fall = p < 0.6 ? -110 * (1 - (p / 0.6) ** 2) : -9 * Math.sin(((p - 0.6) / 0.4) * Math.PI);
          inner?.setAttribute("transform", `translate(0 ${fall})`);
          return p < 1 && el.isConnected;
        });
      }}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: the markup is our own art, made in src/panda
      dangerouslySetInnerHTML={{ __html: `<g>${markup}</g>` }}
    />
  );
}
