import type { Random } from "@/panda/geometry";

/* Hide and seek in the dark: who stands where. Pure, so that it can be tested. */

/** What stands in one place of the kitchen: a panda (by its number in SPOTS) or something that really is what it looks like. */
export type Place = { panda: number } | { decoy: number };

export function shuffle<T>(list: readonly T[], random: Random = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const everything = (pandas: number, decoys: number): Place[] => [
  ...Array.from({ length: pandas }, (_, panda) => ({ panda })),
  ...Array.from({ length: decoys }, (_, decoy) => ({ decoy })),
];

/** Somebody sneaks to another place. Places in `fixed` stay as they are: they are lit, or already opened. */
export function sneak(places: readonly Place[], fixed: ReadonlySet<number>, random: Random = Math.random): Place[] {
  const free = places.map((_, i) => i).filter((i) => !fixed.has(i));
  const from = shuffle(
    free.filter((i) => "panda" in places[i]),
    random,
  )[0];
  const to = shuffle(
    free.filter((i) => i !== from),
    random,
  )[0];
  if (from === undefined || to === undefined) return [...places];
  const out = [...places];
  [out[from], out[to]] = [out[to], out[from]];
  return out;
}
