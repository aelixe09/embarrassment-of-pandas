import type { Metadata } from "next";
import { Findings } from "@/components/page/Findings";
import { Top } from "@/components/page/Top";
import { Cams } from "@/components/real/Cams";
import { Corridor } from "@/components/real/Corridor";
import { Count } from "@/components/real/Count";
import { GiantPanda } from "@/components/real/GiantPanda";
import { APART, BETTER, TOGETHER, WORSE } from "@/lib/real";
import { FORESTS } from "@/panda/toys";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Real pandas",
  description: "How giant pandas are doing in the wild, how many there are, and where to watch them live.",
};

export default function RealPage() {
  return (
    <main>
      <section className={s.counted}>
        <Top here="/real" />
        <div className="pad">
          <div className="mid">
            <h1>How the real ones are doing</h1>
            <p className={s.lead}>
              Better than they were. They’re not out of the woods yet, but then that is where they want to be.
            </p>
            <Count />
          </div>
        </div>
      </section>

      <section className={`${s.apart} pad`}>
        <div className="mid">
          <Corridor {...FORESTS}>
            <div>
              <h2>They keep missing each other</h2>
              <Findings of={[APART, TOGETHER]} />
            </div>
          </Corridor>
        </div>
      </section>

      <section className={`${s.news} pad`}>
        <div className={`${s.two} mid`}>
          <div>
            <h2>The good news</h2>
            <Findings of={BETTER} />
          </div>
          <div>
            <h2>The rest of it</h2>
            <Findings of={WORSE} />
          </div>
        </div>
      </section>

      <section className={s.watch}>
        <div className="pad">
          <div className={`${s.cams} mid`}>
            <h2>Go and watch some</h2>
            <Cams />
          </div>
        </div>
        <GiantPanda />
      </section>
    </main>
  );
}
