import { useSyncExternalStore } from "react";
import { recolor } from "@/lib/saved";
import type { Mood } from "@/panda/faces";
import { clamp } from "@/panda/geometry";
import { MENU, type MenuKey } from "@/panda/menu";
import type { Hat, Hold } from "@/panda/wardrobe";

/* What the visitor had going: the panda in the maker and the age on the dial.
   It is kept in this browser, in the same place as the original page kept it. */

export type Me = { name: string; mood: Mood; hat: Hat; hold: Hold; color: string };
export type Draft = { me: Me; age: number };

const FIRST: Draft = {
  me: { name: "Pudding", mood: "shy", hat: "sprout", hold: "bamboo", color: "#2a9d7c" },
  age: 0,
};
export const NAME_LENGTH = 14;

let draft: Draft | null = null;
const listeners = new Set<() => void>();

/** Keep only what still makes sense: the menu may have changed since it was saved. */
function restore(): Draft {
  try {
    const saved = JSON.parse(localStorage.panda || "{}");
    const me = { ...FIRST.me };
    if (saved.me) {
      recolor(saved.me);
      if (typeof saved.me.name === "string") me.name = saved.me.name.slice(0, NAME_LENGTH);
      for (const k of Object.keys(MENU) as MenuKey[])
        if (MENU[k].some(([v]) => v === saved.me[k])) Object.assign(me, { [k]: saved.me[k] });
    }
    return { me, age: clamp(0, saved.age | 0, 6) };
  } catch {
    return FIRST;
  }
}

function current() {
  draft ??= restore();
  return draft;
}

export function changeDraft(change: { me?: Partial<Me>; age?: number }) {
  const now = current();
  draft = { me: { ...now.me, ...change.me }, age: change.age ?? now.age };
  try {
    localStorage.panda = JSON.stringify(draft);
  } catch {
    /* private browsing: nothing is remembered */
  }
  for (const fn of listeners) fn();
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const useDraft = () => useSyncExternalStore(subscribe, current, () => FIRST);
