"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { seated, unwrap } from "@/lib/friend";
import { keep, onThrow } from "@/lib/saved";
import { hills } from "@/panda/scenery";
import { BUTTERFLY } from "@/pile/butterfly";
import { Pile } from "@/pile/pile";
import "@/pile/pile.css";
import s from "./Hero.module.css";

/* Drawn here rather than on the server: it is a lot of markup, and the pile
   ships the code that draws bamboo anyway. */
const HILLS = hills();

const part = <T extends Element>(root: Element, name: string) => {
  const el = root.querySelector<T & Element>(`[data-stage="${name}"]`);
  if (!el) throw new Error(`The hero has no "${name}"`);
  return el;
};

/** The first screen. React draws the stage and the buttons, and <Pile> looks after the pandas. */
export function HeroStage({ children }: { children: ReactNode }) {
  const hero = useRef<HTMLElement>(null);
  const pile = useRef<Pile>(null);
  const [count, setCount] = useState(24);
  const [night, setNight] = useState(false);

  useEffect(() => {
    const root = hero.current;
    if (!root) return;
    const p = new Pile(
      {
        hero: root,
        title: part<HTMLElement>(root, "title"),
        actions: part<HTMLElement>(root, "actions"),
        pile: part<HTMLElement>(root, "pile"),
        sides: part<SVGSVGElement>(root, "sides"),
        slope: part<SVGSVGElement>(root, "slope"),
        lip: part<SVGSVGElement>(root, "lip"),
        fly: part<HTMLElement>(root, "fly"),
        tag: part<HTMLElement>(root, "tag"),
        news: part<HTMLElement>(root, "news"),
      },
      { count: setCount, night: setNight },
    );
    pile.current = p;
    const stop = onThrow((panda) => p.welcome(panda));
    /* on arrival, or when a link is opened in a tab that is already here */
    const receive = () => {
      const gift = unwrap();
      if (!gift) return;
      const panda = seated(gift);
      p.receive(panda);
      keep(panda);
    };
    const opening = setTimeout(receive);
    addEventListener("hashchange", receive);
    return () => {
      stop();
      clearTimeout(opening);
      removeEventListener("hashchange", receive);
      p.destroy();
      pile.current = null;
    };
  }, []);

  return (
    <header className={s.hero} id="top" ref={hero}>
      <i className={s.orb} />
      <Drawing className={s.fill} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" markup={HILLS} />
      <svg className={s.fill} data-stage="sides" data-alive="" aria-hidden="true" />
      <svg className={s.fill} data-stage="slope" aria-hidden="true" />
      {children}
      <div className={`${s.say} pad`}>
        {/* one piece of text: the butterfly looks up letters in it to sit on */}
        <h1 data-stage="title">{"An embarrassment of\u00a0pandas"}</h1>
        <p>That’s the word for a group of them. Poke one and you’ll see why.</p>
        <div data-stage="actions">
          <button type="button" onClick={() => pile.current?.dropIn()}>{`Drop in panda ${count + 1}`}</button>
          <button type="button" className="soft" onClick={() => pile.current?.shake()}>
            Shake them up
          </button>
          <button type="button" className="soft" onClick={() => pile.current?.feed()}>
            Feed them
          </button>
          <button type="button" className="soft" onClick={() => pile.current?.bedtime()}>
            {night ? "Wake them up" : "Bedtime"}
          </button>
          {/* for keyboards: these two show themselves when focused */}
          <button type="button" className="soft key" onClick={() => pile.current?.pokeSomeone()}>
            Poke one
          </button>
          <button type="button" className="soft key" onClick={() => pile.current?.cuddleSomeone()}>
            Cuddle one
          </button>
        </div>
      </div>
      <div
        className={s.pile}
        data-stage="pile"
        role="img"
        aria-label="A big heap of fluffy cartoon pandas in a grassy dip between two stands of bamboo"
      />
      <svg className={`${s.fill} ${s.lip}`} data-stage="lip" aria-hidden="true" />
      <div className={s.fly} data-stage="fly" aria-hidden="true" hidden>
        <Drawing viewBox="-30 -28 60 54" markup={BUTTERFLY} />
      </div>
      <div className={s.tag} data-stage="tag" aria-hidden="true" />
      <p className="sr" data-stage="news" role="status" />
      <noscript>
        <p className={s.noscript}>The pandas in the pile need JavaScript, which is switched off here.</p>
      </noscript>
    </header>
  );
}
