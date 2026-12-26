import { useCallback, useSyncExternalStore } from "react";

/* The visitor's best scores in the small games. Kept in this browser only. */

export type Game = "noodle" | "mochi" | "tofu" | "kitchen";

const listeners = new Set<() => void>();
let scores: Partial<Record<Game, number>> | null = null;

function read() {
  if (scores) return scores;
  scores = {};
  try {
    const saved = JSON.parse(localStorage.best || "{}");
    for (const game of ["noodle", "mochi", "tofu", "kitchen"] as const)
      if (Number.isFinite(saved[game])) scores[game] = saved[game];
  } catch {
    /* nothing saved, or nothing sensible */
  }
  return scores;
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

/** Keep a score if it beats the one there is. `low` is for games where less is better. */
export function score(game: Game, points: number, low = false) {
  const was = read()[game];
  if (was !== undefined && (low ? points >= was : points <= was)) return false;
  scores = { ...read(), [game]: points };
  try {
    localStorage.best = JSON.stringify(scores);
  } catch {
    /* private browsing: it counts until the page closes */
  }
  for (const fn of listeners) fn();
  return true;
}

/** The best score so far, or undefined. */
export function useBest(game: Game) {
  const now = useCallback(() => read()[game], [game]);
  return useSyncExternalStore(subscribe, now, () => undefined);
}
