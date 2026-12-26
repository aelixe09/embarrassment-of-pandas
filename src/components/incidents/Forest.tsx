import type { CSSProperties } from "react";
import { Drawing } from "@/components/Drawing";
import { CREST, GONE, HILL, hillPicture } from "@/panda/snow";
import { SLEDDING, STROLLING } from "@/panda/tofu";
import s from "./Incidents.module.css";

/* What surrounds the incidents on the walk. The forest itself is pictures from
   /art, so that it costs next to nothing to move. All of the movement is in
   Incidents.module.css, except for what follows the shape of the hill. */

const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);
const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Up to the top while the hill comes by underneath. */
const CLIMB = steps(14).map((p) => {
  const u = p * CREST;
  const lean = p === 1 ? 0 : (HILL(u + 0.01) - HILL(u - 0.01)) / 0.02;
  return `${r3(p * 100)}%{transform:translateY(calc(-1*max(0px,var(--rise)*${r3(HILL(u))} - var(--lane)))) rotate(calc(${r3(-Math.min(1, lean / 3))}*min(1,max(0,${r3(HILL(u) * 6)}))*24deg))}`;
});

/** A look around, a flop onto the stomach, and off it goes. */
const FLOP = 0.2;
const SLIDE = [
  "0%{transform:none}",
  ...steps(18).map((p) => {
    const u = CREST + (GONE - CREST) * p ** 1.5;
    return `${r3((FLOP + (1 - FLOP) * p) * 100)}%{transform:translate(calc(${r3(u - CREST)}*var(--end)*1cqw),calc(${r3(HILL(CREST) - HILL(u))}*var(--rise)))}`;
  }),
];
const LEAN = [
  "0%{transform:none}",
  "6%{transform:translateY(4%) scale(1.06,.9)}",
  "13%{transform:translateY(-34%) rotate(-10deg)}",
  ...steps(12).map((p) => {
    const u = CREST + (GONE - CREST) * p ** 1.5;
    const [dx, dy] = [0.02, HILL(u - 0.01) - HILL(u + 0.01)];
    return `${r3((FLOP + (1 - FLOP) * p) * 100)}%{transform:rotate(atan2(calc(${r3(dy)}*var(--rise)),calc(${dx}*var(--end)*1cqw)))}`;
  }),
];

const KEYFRAMES = `@keyframes tofu-climb{${CLIMB.join("")}}@keyframes tofu-slide{${SLIDE.join("")}}@keyframes tofu-lean{${LEAN.join("")}}`;

/* CSS Modules rename the keyframes they know about, and they don't know about these */
const NAMES = { "--climb": "tofu-climb", "--slide": "tofu-slide", "--lean": "tofu-lean" } as CSSProperties;

export function Backdrop() {
  return (
    <div className={s.backdrop} aria-hidden="true">
      <i className={s.noon} />
      <i className={s.gold} />
      <i className={s.dusk} />
      <i className={s.dark} />
      <i className={s.stars} />
      <i className={s.sun} />
      <i className={s.moon} />
      <i className={`${s.trees} ${s.hills}`} />
      <i className={`${s.trees} ${s.hills} ${s.late}`} />
      <i className={`${s.trees} ${s.far}`} />
      <i className={`${s.trees} ${s.far} ${s.late}`} />
      <i className={`${s.trees} ${s.near}`} />
      <i className={`${s.trees} ${s.near} ${s.late}`} />
      <div className={s.land}>
        <i className={s.mist} />
        <i className={s.grass} />
        <Drawing className={s.hill} viewBox="0 0 1000 1000" preserveAspectRatio="none" markup={hillPicture()} />
      </div>
      <i className={s.canopy} />
    </div>
  );
}

/** Tofu, who comes along for the walk. */
export function Walker() {
  return (
    <div className={s.company} style={NAMES} aria-hidden="true">
      <style>{KEYFRAMES}</style>
      <div className={s.tofu}>
        <div className={s.climb}>
          <div className={s.lean}>
            <div className={s.stroll}>
              <Drawing alive viewBox="-132 -112 264 220" markup={STROLLING} />
            </div>
            <Drawing alive className={s.flat} viewBox="-200 -125 380 230" markup={SLEDDING} />
          </div>
        </div>
      </div>
      <div className={s.land}>
        <i className={s.lip} />
      </div>
    </div>
  );
}
