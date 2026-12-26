"use client";

import { type CSSProperties, type FormEvent, memo, type ReactNode, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { changeDraft, type Me, NAME_LENGTH, useDraft } from "@/lib/draft";
import { seated } from "@/lib/friend";
import { throwOnPile } from "@/lib/saved";
import { send } from "@/lib/send";
import { LivePanda } from "@/life/LivePanda";
import { headOf, type Mood } from "@/panda/faces";
import { pick } from "@/panda/geometry";
import { COMBINATIONS, EASEL, MENU } from "@/panda/menu";
import { line } from "@/panda/svg";
import { HATS, type Hat, HOLDS, type Hold } from "@/panda/wardrobe";
import { NAMES } from "@/pile/cast";
import s from "./Maker.module.css";
import { fileName, picture } from "./picture";

const NOTHING = line("M-20 55h40", "currentColor", 7);

/** Each option is drawn as a small picture of itself, in the chosen color. */
const Thumb = memo(function Thumb({
  kind,
  value,
  color,
}: {
  kind: "mood" | "hat" | "hold";
  value: string;
  color: string;
}) {
  switch (kind) {
    case "mood":
      return <Drawing viewBox="-104 -112 208 160" markup={headOf(value as Mood)} />;
    case "hat":
      return <Drawing viewBox="-104 -136 208 160" markup={headOf("calm", HATS[value as Hat](color))} />;
    case "hold":
      return (
        <Drawing
          viewBox={value === "bamboo" ? "-84 -34 206 150" : "-70 0 140 110"}
          markup={HOLDS[value as Hold]?.(color) ?? NOTHING}
        />
      );
  }
});

const FIELDS = [
  ["mood", "Mood"],
  ["hat", "On its head"],
  ["hold", "In its paws"],
] as const;

/** `page` is for its own page, where there is no pile to see it land on. */
export function Maker({ page }: { page?: boolean }) {
  const { me } = useDraft();
  const [note, setNote] = useState<ReactNode>("");
  const [day, night] = EASEL[me.color];
  const change = (next: Partial<Me>) => changeDraft({ me: next });

  function surprise() {
    change({
      mood: pick(MENU.mood)[0],
      hat: pick(MENU.hat)[0],
      hold: pick(MENU.hold)[0],
      color: pick(MENU.color)[0],
      name: pick(NAMES),
    });
  }

  function throwIt(e: FormEvent) {
    e.preventDefault();
    setNote("");
    const panda = seated(me);
    if (throwOnPile(panda)) return;
    setNote(
      <>
        {panda.name} is on your shelf, and also on the pile. <a href="/">Go and look</a>
      </>,
    );
  }

  async function sendIt() {
    setNote("");
    const { how, url } = await send(me);
    if (how === "copied")
      setNote(`Copied a link. ${me.name.trim() || "Nobody"} lands on the pile of whoever opens it.`);
    if (how === "neither")
      setNote(
        <>
          Send this link: <a href={url}>{url}</a>
        </>,
      );
  }

  async function save() {
    setNote("");
    try {
      const url = URL.createObjectURL(await picture(me));
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName(me.name);
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      setNote("Pictures can’t be saved here.");
    }
  }

  return (
    <section className={s.make} id="make" style={{ "--pick": day, "--dusk": night } as CSSProperties}>
      <div className={s.easel}>
        <div className={s.stand}>
          <LivePanda
            className={s.me}
            viewBox="-122 -136 244 262"
            label="Your panda"
            mood={me.mood}
            hat={me.hat}
            hold={me.hold}
            color={me.color}
          />
          <div className={s.plate}>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              maxLength={NAME_LENGTH}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="done"
              value={me.name}
              onChange={(e) => change({ name: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
          </div>
        </div>
      </div>
      <form className={s.form} onSubmit={throwIt}>
        <div>
          {page ? <h1>The panda workshop</h1> : <h2>Make one and throw it on the pile</h2>}
          <p className={s.many}>
            {COMBINATIONS.toLocaleString("en-US")} different ones are possible. All of them blush.
          </p>
        </div>
        {FIELDS.map(([kind, legend]) => (
          <fieldset key={kind}>
            <legend>{legend}</legend>
            <div className={s.opts}>
              {MENU[kind].map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name={kind}
                    value={value}
                    checked={me[kind] === value}
                    onChange={() => change({ [kind]: value })}
                  />
                  <Thumb kind={kind} value={value} color={me.color} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <fieldset>
          <legend>Favorite color</legend>
          <div className={s.dots}>
            {MENU.color.map(([value, label]) => (
              <label key={value} style={{ "--d": value } as CSSProperties}>
                <input
                  type="radio"
                  name="color"
                  value={value}
                  aria-label={label}
                  checked={me.color === value}
                  onChange={() => change({ color: value })}
                />
              </label>
            ))}
          </div>
        </fieldset>
        <div className={s.acts}>
          <button type="submit" className={s.go}>
            Throw it on the pile
          </button>
          <button type="button" className="soft" onClick={sendIt}>
            Send it to a friend
          </button>
          <button type="button" className="soft" onClick={surprise}>
            Surprise me
          </button>
          <button type="button" className="soft" onClick={save}>
            Save picture
          </button>
        </div>
        {!page && (
          <a className="more" data-new="" href="/make">
            See everyone you’ve made
          </a>
        )}
        <p className={`${s.note} small`} role="status">
          {note}
        </p>
      </form>
    </section>
  );
}
