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

const ROOM = 6;

const same = (a: Panda, b: Panda) =>
  (["name", "mood", "hat", "hold", "color"] as const).every((key) => a[key] === b[key]);

function save(pandas: Panda[]) {
  try {
    localStorage.myPandas = JSON.stringify(pandas.slice(-ROOM));
  } catch {
    /* private browsing: it still lands on the pile, it just isn't remembered */
  }
}

/** A panda from a friend stays too, unless there is no room: it never pushes out one the visitor made. */
export function keep(panda: Panda) {
  const kept = savedPandas();
  if (kept.length < ROOM && !kept.some((o) => same(o, panda))) save([...kept, panda]);
}

/** Save a panda and throw it on the pile, if there is one on this page. */
export function throwOnPile(panda: Panda) {
  save([...savedPandas(), panda]);
  for (const fn of listeners) fn(panda);
}

export function onThrow(fn: (panda: Panda) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
