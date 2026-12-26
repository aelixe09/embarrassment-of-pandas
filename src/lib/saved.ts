import { useSyncExternalStore } from "react";
import type { Panda } from "@/pile/cast";

/* Pandas the visitor made. They live in this browser only. */

/** Colours the site used to have, still in visitors' saved pandas. */
const WAS: Record<string, string> = { "#e5305f": "#7a3bdc", "#9a5bd0": "#b794f6" };

export function recolor<T extends { color: string }>(panda: T): T {
  if (WAS[panda.color]) panda.color = WAS[panda.color];
  return panda;
}

export function savedPandas(): Panda[] {
  try {
    return JSON.parse(localStorage.myPandas || "[]").map(recolor);
  } catch {
    return [];
  }
}

const listeners = new Set<(panda: Panda) => void>();

/** How many are remembered. After that, the oldest makes room. */
export const ROOM = 6;

const readers = new Set<() => void>();

const same = (a: Panda, b: Panda) =>
  (["name", "mood", "hat", "hold", "color"] as const).every((key) => a[key] === b[key]);

function save(pandas: Panda[]) {
  try {
    localStorage.myPandas = JSON.stringify(pandas.slice(-ROOM));
  } catch {
    /* private browsing: it still lands on the pile, it just isn't remembered */
  }
  for (const fn of readers) fn();
}

const NOBODY: Panda[] = [];
let known = { text: "", pandas: NOBODY };

/** The pandas on the shelf, oldest first. */
export function useSaved() {
  return useSyncExternalStore(
    (fn) => {
      readers.add(fn);
      addEventListener("storage", fn);
      return () => {
        readers.delete(fn);
        removeEventListener("storage", fn);
      };
    },
    () => {
      let text = "";
      try {
        text = localStorage.myPandas || "";
      } catch {
        /* nothing is kept here */
      }
      if (known.text !== text) known = { text, pandas: savedPandas() };
      return known.pandas;
    },
    () => NOBODY,
  );
}

/** Take a panda off the shelf. Returns a way to put it back where it was. */
export function letGo(panda: Panda) {
  const before = savedPandas();
  save(before.filter((p) => p.id !== panda.id));
  return () => save(before);
}

/** A panda from a friend stays too, unless there is no room: it never pushes out one the visitor made. */
export function keep(panda: Panda) {
  const kept = savedPandas();
  if (kept.length < ROOM && !kept.some((o) => same(o, panda))) save([...kept, panda]);
}

/** Save a panda and throw it on the pile. Returns false if there is no pile on this page: then it waits there. */
export function throwOnPile(panda: Panda) {
  save([...savedPandas(), panda]);
  for (const fn of listeners) fn(panda);
  return listeners.size > 0;
}

export function onThrow(fn: (panda: Panda) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
