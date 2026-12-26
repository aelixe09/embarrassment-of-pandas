"use client";

import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { useTimers } from "@/components/toys/useGame";
import { score, useBest } from "@/lib/best";
import { everything, type Place, shuffle, sneak } from "@/lib/kitchen";
import { calm, play } from "@/lib/motion";
import s from "./Kitchen.module.css";

type Hiding = { found: string; up: number; drawing: string; eyes: string };
type Decoy = { name: string; said: string; markup: string; glow: string };

const BOX = "0 0 240 230";
const HOP: Keyframe[] = [
  { transform: "none" },
  { transform: "translateY(-16px) rotate(-3deg)", offset: 0.3 },
  { transform: "scale(1.05,.94)", offset: 0.62 },
  { transform: "none" },
];
const WOBBLE: Keyframe[] = [0, -4, 4, -3, 2, 0].map((deg) => ({ transform: `rotate(${deg}deg)` }));
/** The eyes shut when the light comes this close, in widths of a place. */
const SHY = 0.95;

const seconds = (n: number) => (n === 1 ? "1 second" : `${n} seconds`);

/** The kitchen with the lights out. The cursor is a torch, and somebody keeps moving. */
export function Kitchen({ hiding, decoys }: { hiding: readonly Hiding[]; decoys: readonly Decoy[] }) {
  const [places, setPlaces] = useState<readonly Place[]>(() => tidy(hiding.length, decoys.length));
  const [dark, setDark] = useState(false);
  const [opened, setOpened] = useState<ReadonlySet<number>>(new Set());
  const [said, setSaid] = useState(
    "Eight pandas are in here somewhere. The other four things are what they look like.",
  );
  const [time, setTime] = useState(0);
  const [won, setWon] = useState(false);
  const best = useBest("kitchen");
  const room = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  /** Places near the light. */
  const lit = useRef(new Set<number>());
  const began = useRef(0);
  const timers = useTimers();

  const left = hiding.length - [...opened].filter((i) => "panda" in places[i]).length;

  /* the clock, and somebody who can't sit still */
  useEffect(() => {
    if (!dark) return;
    const clock = setInterval(() => setTime(Math.round((performance.now() - began.current) / 1000)), 500);
    const moving = setInterval(() => {
      if (!document.hidden) setPlaces((now) => sneak(now, new Set([...opened, ...lit.current])));
    }, 5200);
    return () => {
      clearInterval(clock);
      clearInterval(moving);
    };
  }, [dark, opened]);

  /** Point the torch at a place on the screen. */
  function shine(x: number, y: number) {
    const box = room.current?.getBoundingClientRect();
    if (!box || !shade.current) return;
    shade.current.style.transform = `translate(${x - box.left}px, ${y - box.top}px)`;
    for (const [i, el] of [...(room.current?.querySelectorAll<HTMLElement>("[data-place]") ?? [])].entries()) {
      const r = el.getBoundingClientRect();
      const near = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) < r.width * SHY;
      el.toggleAttribute("data-lit", near);
      if (near) lit.current.add(i);
      else lit.current.delete(i);
    }
  }
  const follow = (e: PointerEvent) => shine(e.clientX, e.clientY);

  function lightsOut() {
    timers.stop();
    setPlaces(shuffle(everything(hiding.length, decoys.length)));
    setOpened(new Set());
    setWon(false);
    setTime(0);
    setSaid("It’s dark. Two eyes blink. They shut when the light comes near, and then somebody moves.");
    began.current = performance.now();
    setDark(true);
    /* the light starts in the middle, until somebody points it */
    requestAnimationFrame(() => {
      const box = room.current?.getBoundingClientRect();
      if (box) shine(box.left + box.width / 2, box.top + box.height * 0.55);
      if (box && (box.top < 0 || box.top > innerHeight * 0.4))
        room.current?.scrollIntoView({ behavior: calm() ? "instant" : "smooth", block: "center" });
      room.current?.querySelector("button")?.focus({ preventScroll: true });
    });
  }

  function open(i: number, el: HTMLElement) {
    const place = places[i];
    const drawing = el.querySelector("svg");
    if ("decoy" in place) {
      play(drawing, WOBBLE, 450);
      if (dark) setOpened(new Set([...opened, i]));
      return setSaid(decoys[place.decoy].said);
    }
    play(drawing, HOP, 550);
    if (opened.has(i)) return;
    setOpened(new Set([...opened, i]));
    if (left > 1) {
      setSaid(`${hiding[place.panda].found} ${left - 1} to go.`);
      return;
    }
    if (!dark) return setSaid("That’s everyone. Now try it with the lights out.");
    const took = Math.max(1, Math.round((performance.now() - began.current) / 1000));
    const record = score("kitchen", took, true);
    setTime(took);
    setDark(false);
    setWon(true);
    setSaid(`All eight, in ${seconds(took)}.${record ? " Nobody here has ever been faster." : ""} Lights on!`);
    const everyone = [...(room.current?.querySelectorAll("[data-place] svg") ?? [])];
    for (const [k, svg] of everyone.entries()) timers.later(500 + k * 70, () => play(svg, HOP, 550));
    timers.later(60, () => start.current?.focus({ preventScroll: true }));
  }

  const label = (i: number) => {
    const place = places[i];
    if (opened.has(i)) return "panda" in place ? hiding[place.panda].found : decoys[place.decoy].name;
    if (!dark) return `Something in the kitchen, ${i + 1} of ${places.length}`;
    const looks = "panda" in place ? hiding[place.panda].eyes && "two eyes" : decoys[place.decoy].glow && "a light";
    return `In the dark, ${i + 1} of ${places.length}: ${looks || "nothing to see"}`;
  };

  return (
    <div className={s.game} data-dark={dark ? "" : undefined}>
      <div className={s.head}>
        <div className={s.said} role="status">
          <p>{said}</p>
        </div>
        <div className={s.tally}>
          {dark || won ? (
            <strong>
              {dark ? `${left} still hiding` : "Found them all"}
              <span aria-hidden="true">{seconds(time)}</span>
            </strong>
          ) : (
            best !== undefined && <strong>{`Your best: ${seconds(best)}`}</strong>
          )}
          <button
            type="button"
            ref={start}
            onClick={() => {
              if (!dark) return lightsOut();
              setDark(false);
              setSaid("Lights on. They’ll pretend that never happened.");
            }}
          >
            {dark ? "Lights on" : won ? "Lights out again" : "Turn off the lights"}
          </button>
        </div>
      </div>
      {/* the torch is a treat for whoever has a pointer: with a keyboard it goes along with the focus */}
      <div className={s.room} ref={room} onPointerMove={follow} onPointerDown={follow}>
        {places.map((place, i) => {
          const panda = "panda" in place ? hiding[place.panda] : undefined;
          const decoy = "decoy" in place ? decoys[place.decoy] : undefined;
          return (
            <button
              type="button"
              // biome-ignore lint/suspicious/noArrayIndexKey: a place stays where it is, and who is in it changes
              key={i}
              className={s.place}
              data-place=""
              data-open={opened.has(i) ? "" : undefined}
              data-found={panda && opened.has(i) ? "" : undefined}
              aria-label={label(i)}
              style={{ "--up": `${panda?.up ?? 0}px`, "--i": i } as CSSProperties}
              onClick={(e) => open(i, e.currentTarget)}
              onFocus={(e) => {
                if (!dark || !e.currentTarget.matches(":focus-visible")) return;
                const r = e.currentTarget.getBoundingClientRect();
                shine(r.left + r.width / 2, r.top + r.height / 2);
              }}
            >
              <Drawing alive viewBox={BOX} markup={panda?.drawing ?? decoy?.markup ?? ""} />
              {dark && !opened.has(i) && (
                <Drawing className={s.glow} viewBox={BOX} markup={panda?.eyes ?? decoy?.glow ?? ""} />
              )}
            </button>
          );
        })}
        <div className={s.shade} aria-hidden="true">
          <div ref={shade} />
        </div>
      </div>
    </div>
  );
}

/** With the lights on, before the first game: the things that are only things stand in between. */
function tidy(pandas: number, decoys: number): Place[] {
  const all = everything(pandas, decoys);
  const things = all.slice(pandas);
  return all.slice(0, pandas).flatMap((panda, i) => (i % 2 ? [panda, things[(i - 1) / 2]].filter(Boolean) : [panda]));
}
