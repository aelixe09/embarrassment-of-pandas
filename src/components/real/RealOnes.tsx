import { GiantPanda } from "./GiantPanda";
import s from "./RealOnes.module.css";

const CAMS = [
  {
    href: "https://nationalzoo.si.edu/webcams/panda-cam",
    pandas: "Bao Li and Qing Bao",
    zoo: "Smithsonian’s National Zoo, Washington",
  },
  {
    href: "https://zoo.sandiegozoo.org/cams/panda-cam",
    pandas: "Yun Chuan and Xin Bao",
    zoo: "San Diego Zoo, California",
  },
];

/* Pandas counted in China's national surveys. */
const SURVEYS = [
  { year: 2004, pandas: 1596 },
  { year: 2014, pandas: 1864 },
];
const MOST = Math.max(...SURVEYS.map((x) => x.pandas));

export function RealOnes() {
  return (
    <section className={s.real} id="real">
      <div className="pad">
        <div className={`${s.grid} mid`}>
          <h2>Now go and look at some real ones</h2>
          <div>
            <p>These two zoos point cameras at their pandas. You get live pandas by day and replays by night.</p>
            {CAMS.map(({ href, pandas, zoo }) => (
              <a className={s.cam} href={href} key={href}>
                <b>{pandas}</b>
                <span>{zoo}</span>
                <u>Open the panda cam</u>
              </a>
            ))}
          </div>
          <div>
            <p>
              Wild pandas live in a few mountain ranges in central China. Each national survey takes years, and the last
              one found more pandas than the one before.
            </p>
            <div className={s.bar}>
              {SURVEYS.map(({ year, pandas }) => (
                <div key={year}>
                  <span>{year}</span>
                  <i
                    className={pandas === MOST ? s.up : undefined}
                    style={{ width: `${((pandas / MOST) * 100).toFixed(1)}%` }}
                  >
                    {pandas.toLocaleString("en-US")}
                  </i>
                </div>
              ))}
            </div>
            <p>
              In 2016 that moved giant pandas from endangered to vulnerable.{" "}
              <a href="https://wwf.panda.org/knowledge_hub/endangered_species/giant_panda/giant_pandas_no_longer_endangered">
                WWF explains what still needs doing.
              </a>
            </p>
            <a className="more" data-new="" href="/real">
              How the wild ones are doing
            </a>
          </div>
        </div>
      </div>
      <GiantPanda />
    </section>
  );
}
