import type { Me } from "./draft";
import { linkTo } from "./friend";

/** Send a panda to somebody. Returns what became of it, and its link in case nothing worked. */
export async function send(me: Me): Promise<{ how: "shared" | "copied" | "changed mind" | "neither"; url: string }> {
  const url = linkTo(me);
  const name = me.name.trim() || "Nobody";
  try {
    /* phones have a proper way to send something to somebody */
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ title: `${name} is on its way`, text: `${name} would like to join your pile.`, url });
      return { how: "shared", url };
    }
    await navigator.clipboard.writeText(url);
    return { how: "copied", url };
  } catch (error) {
    return { how: (error as Error).name === "AbortError" ? "changed mind" : "neither", url };
  }
}
