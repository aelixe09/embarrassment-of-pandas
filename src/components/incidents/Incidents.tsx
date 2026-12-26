import type { CSSProperties } from "react";
import { Drawing } from "@/components/Drawing";
import { INCIDENTS, pathOf } from "@/lib/incidents";
import { leaves } from "@/panda/props";
import { cane } from "@/panda/scenery";
import { heap, SCENES, type SceneId } from "@/panda/scenes";
import { Backdrop, Walker } from "./Forest";
import s from "./Incidents.module.css";
import { SledRun } from "./SledRun";

/* What each scene needs around it once it stands in a forest and not in a tile. */
const BAMBOO = ["var(--bam)", "var(--green)", "var(--leaf)"] as const;
const BREAKFAST: Parameters<typeof heap>[] = [
  [240, 306, 9, 41, 500],
  [236, 262, 8, 42, 400],
  [244, 218, 7, 43, 300],
  [238, 176, 5, 44, 190],
  [240, 138, 3, 45, 90],
];
const TREE = `<path d="M-96 350Q-70 200-78-960H12Q-10 60 0 210Q4 290 30 350Z" fill="var(--bark)"/><path d="M-30 350Q-22 160-30-960H12Q-10 60 0 210Q4 290 30 350Z" fill="var(--bark2)"/>`;
const TWIG = `<path d="M488 207.500Q560 196 640 160Q592 220 488 247.500Z" fill="var(--bark)"/><path d="M488 233Q560 220 640 160Q592 220 488 247.500Z" fill="var(--bark2)"/>${leaves(
  632,
  166,
  [
    [-60, 1.2],
    [-15, 1.3],
    [30, 1.1],
  ],
)}`;
const THICKET =
  cane(566, -700, 350, 34, ...BAMBOO, 6) +
  cane(516, -660, 350, 46, ...BAMBOO, 9) +
  cane(618, -640, 350, 28, ...BAMBOO, 4);

/** Only there on the walk. */
const Extra = ({ markup, className = "" }: { markup: string; className?: string }) => (
  <Drawing className={`${s.extra} ${className}`} viewBox="0 0 480 340" markup={markup} />
);

const BEHIND: Partial<Record<SceneId, React.ReactNode>> = {
  eat: <Extra className={s.breakfast} markup={BREAKFAST.map((row) => heap(...row)).join("")} />,
  nap: (
    <>
      <Extra markup={TREE} />
      <Extra className={s.sway} markup={TWIG} />
    </>
  ),
};
const IN_FRONT: Partial<Record<SceneId, React.ReactNode>> = {
  eat: <b className={s.hours} />,
  roll: <Extra markup={THICKET} />,
};

/** How the layers of each scene move on the walk, back to front. See scenes.ts for what is in them. */
const MOVES: Record<SceneId, string[]> = {
  eat: ["", s.munch],
  stand: ["", "", s.kick],
  nap: [s.sway, s.dream],
  roll: ["", s.rub, s.horse],
  bleat: ["", s.sheep, s.hello, s.baa],
  sled: [""],
};

/**
 * Six true things, twice. Most visitors walk past them through a forest that goes
 * from morning into night while they scroll. With reduced motion, in a low window
 * or in a browser that can't tie movement to scrolling, they are six tiles.
 */
export function Incidents() {
  return (
    <section className={s.facts} id="incidents">
      <div className={s.walk}>
        <div className={s.stage}>
          <Backdrop />
          <div className={s.strip}>
            <div className={`${s.intro} pad`}>
              <div className={`${s.head} mid`}>
                <h2>What they’re embarrassed about</h2>
                <p>Six true things about giant pandas. We changed the names.</p>
              </div>
            </div>
            <div className={s.tiles}>
              {INCIDENTS.map(({ name, scene, title, fact, label, color, text, dare }, i) => (
                <article key={scene} style={{ "--c": color, "--t": text, "--i": i } as CSSProperties}>
                  <div className={s.text}>
                    <h3>{title}</h3>
                    <p>{fact}</p>
                    <a className="more" data-new="" href={pathOf({ name })}>
                      {dare}
                    </a>
                  </div>
                  <div className={s.art} role="img" aria-label={label}>
                    {BEHIND[scene]}
                    {SCENES[scene].map((markup, layer) => (
                      <Drawing
                        key={markup}
                        alive
                        className={MOVES[scene][layer]}
                        viewBox="0 0 480 340"
                        markup={markup}
                      />
                    ))}
                    {IN_FRONT[scene]}
                  </div>
                </article>
              ))}
            </div>
          </div>
          <Walker />
        </div>
      </div>
      <SledRun />
    </section>
  );
}
