"use client";

import { type CSSProperties, useState } from "react";
import { HEAD, SURVEYS } from "@/lib/real";
import s from "./Count.module.css";

const MOST = Math.round(Math.max(...SURVEYS.map(({ pandas }) => pandas)) / HEAD);

/** All the wild pandas there are, ten to a head. */
export function Count() {
  const [at, setAt] = useState(SURVEYS.length - 1);
  const {
    pandas,
    year,
    text,
    source: [name, href],
  } = SURVEYS[at];
  const here = Math.round(pandas / HEAD);
  return (
    <div className={s.count}>
      <div className={s.words}>
        <h2>This many</h2>
        <fieldset>
          <legend className="sr">Which survey</legend>
          {SURVEYS.map((survey, i) => (
            <label key={survey.year}>
              <input type="radio" name="survey" checked={i === at} onChange={() => setAt(i)} />
              <span>{survey.year}</span>
            </label>
          ))}
        </fieldset>
        <div role="status">
          <strong>
            {pandas.toLocaleString("en-US")} <span>wild pandas in {year}</span>
          </strong>
          <p>{text}</p>
        </div>
        <a className="small" href={href}>
          {name}
        </a>
      </div>
      <div>
        <div className={s.crowd} aria-hidden="true">
          {Array.from({ length: MOST }, (_, i) => (
            <i
              // biome-ignore lint/suspicious/noArrayIndexKey: they are all the same, and stay where they are
              key={i}
              data-gone={i < here ? undefined : ""}
              style={
                {
                  "--i": i < here ? i - Math.round(SURVEYS[Math.max(0, at - 1)].pandas / HEAD) : MOST - i,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <p className="small">Each head is ten pandas. These fit on your screen. All of them.</p>
      </div>
    </div>
  );
}
