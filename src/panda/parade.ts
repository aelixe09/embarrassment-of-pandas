import { curl, walk } from "./poses";
import { HATS } from "./wardrobe";

export type Walker = {
  /** Size, where the mother is 1. */
  scale: number;
  /** Rolls along instead of walking. */
  rolls?: boolean;
  /** Extra gap in front of it, in body lengths. */
  late?: number;
};

/** The family that walks along the bottom of "growing up" as you scroll. */
export const PARADE: readonly (Walker & { markup: string })[] = [
  { scale: 1, markup: walk("calm") },
  { scale: 0.47, markup: walk("cheerful", HATS.sprout()) },
  { scale: 0.42, markup: walk("delighted", HATS.duck()) },
  { scale: 0.5, markup: walk("startled") },
  { scale: 0.4, markup: curl(), rolls: true },
  { scale: 0.44, markup: walk("teary", HATS.frog()), late: 0.5 },
];
