"use client";

import { type ReactNode, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { changeDraft, type Me } from "@/lib/draft";
import { letGo, ROOM, useSaved } from "@/lib/saved";
import { send } from "@/lib/send";
import { MENU, type MenuKey } from "@/panda/menu";
import { sit } from "@/panda/poses";
import type { Panda } from "@/pile/cast";
import s from "./Shelf.module.css";

/** Saved pandas can be years old, or tampered with: only what is on the menu gets on the shelf. */
function dressed(panda: Panda): Me {
  const me: Me = { name: String(panda.name ?? "Nobody"), mood: "shy", hat: "none", hold: "none", color: "#2a9d7c" };
  for (const key of Object.keys(MENU) as MenuKey[])
    if (MENU[key].some(([value]) => value === panda[key])) Object.assign(me, { [key]: panda[key] });
  return me;
}

/** Everyone the visitor has made, or got from a friend. */
export function Shelf({ nobody }: { nobody: string }) {
  const pandas = useSaved();
  const [note, setNote] = useState<ReactNode>("");

  function edit(me: Me) {
    changeDraft({ me });
    setNote("");
    const name = document.getElementById("name");
    name?.focus({ preventScroll: true });
    name?.closest("section")?.scrollIntoView();
  }

  async function sendOne(me: Me) {
    const { how, url } = await send(me);
    if (how === "copied") setNote(`Copied a link to ${me.name}. It lands on the pile of whoever opens it.`);
    if (how === "neither")
      setNote(
        <>
          Send this link: <a href={url}>{url}</a>
        </>,
      );
  }

  function goodbye(panda: Panda, name: string) {
    const back = letGo(panda);
    setNote(
      <>
        {name} waddled off into the forest.{" "}
        <button
          type="button"
          className={s.back}
          onClick={() => {
            back();
            setNote(`${name} is back, and pretends to have been here all along.`);
          }}
        >
          Call it back
        </button>
      </>,
    );
  }

  return (
    <section className={`${s.shelf} pad`} id="shelf">
      <div className="mid">
        <div className={s.head}>
          <h2>Your shelf</h2>
          <p>
            Everyone you make sits here and on your pile, and so do pandas from friends. There’s room for {ROOM}. After
            that, the oldest one makes room.
          </p>
        </div>
        <p className={s.note} role="status">
          {note}
        </p>
        {pandas.length ? (
          <ul className={s.row}>
            {pandas.map((panda) => {
              const me = dressed(panda);
              return (
                <li key={panda.id}>
                  <Drawing alive viewBox="-122 -140 244 262" markup={sit(me)} label={`${me.name}, on the shelf`} />
                  <div className={s.card}>
                    <h3>{me.name}</h3>
                    <div>
                      <button type="button" aria-label={`Change ${me.name}`} onClick={() => edit(me)}>
                        Change
                      </button>
                      <button type="button" aria-label={`Send ${me.name} to a friend`} onClick={() => sendOne(me)}>
                        Send
                      </button>
                      <button type="button" aria-label={`Let ${me.name} go`} onClick={() => goodbye(panda, me.name)}>
                        Let go
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={s.empty}>
            <Drawing viewBox="-122 -130 244 252" markup={nobody} />
            <p>Nobody yet, except this one, who is only here to dust. Make a panda and throw it on the pile.</p>
          </div>
        )}
      </div>
    </section>
  );
}
