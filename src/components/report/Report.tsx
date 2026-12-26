import type { CSSProperties, ReactNode } from "react";
import { Drawing } from "@/components/Drawing";
import { Findings } from "@/components/page/Findings";
import { Top } from "@/components/page/Top";
import { INCIDENTS, type Incident, pathOf } from "@/lib/incidents";
import { sit } from "@/panda/poses";
import { SCENES } from "@/panda/scenes";
import s from "./Report.module.css";

const colors = ({ color, text, ground }: Incident) =>
  ({ "--c": color, "--t": text, "--ground": ground }) as CSSProperties;

/** One incident on a page of its own: a toy to try, what is known, and what the panda has to say. */
export function Report({ incident, wide, children }: { incident: Incident; wide?: boolean; children: ReactNode }) {
  const at = INCIDENTS.indexOf(incident);
  const next = INCIDENTS[(at + 1) % INCIDENTS.length];
  const { who, title, fact, findings, excuse, look } = incident;
  return (
    <main>
      <section className={s.stage} style={colors(incident)} data-wide={wide ? "" : undefined}>
        <Top />
        <div className={`${s.play} mid`}>
          <div className={s.text}>
            <h1>{title}</h1>
            <p>{fact}</p>
          </div>
          {children}
        </div>
      </section>

      <section className={`${s.file} pad`}>
        <div className={`${s.sheet} mid`}>
          <div>
            <h2>What else we know</h2>
            <Findings of={findings} />
          </div>
          <figure className={s.excuse}>
            <blockquote>{excuse}</blockquote>
            <Drawing alive viewBox="-122 -136 244 262" markup={sit(look)} label={`${who}, blushing`} />
            <figcaption className="small">{who} didn’t really say this. The rest is true.</figcaption>
          </figure>
        </div>
      </section>

      <a className={s.next} href={pathOf(next)} style={colors(next)}>
        <span className="mid">
          <span className={s.teaser}>
            <span>Next incident</span>
            <b>{next.title}</b>
          </span>
          <span className={s.peek}>
            {SCENES[next.scene].map((layer) => (
              <Drawing key={layer} viewBox="0 0 480 340" markup={layer} />
            ))}
          </span>
        </span>
      </a>
    </main>
  );
}
