import { MENU, type MenuKey } from "@/panda/menu";
import type { Panda } from "@/pile/cast";
import { type Me, NAME_LENGTH } from "./draft";

/* A panda in a link. All of it stands after the # sign, which browsers keep to
   themselves: no server ever hears about it. */

const KEYS = Object.keys(MENU) as MenuKey[];
/** What a panda is like where the link makes no sense. */
const PLAIN = { mood: "shy", hat: "none", hold: "none", color: "#2a9d7c" } as const;

const slug = (label: string) => label.toLowerCase().replaceAll(" ", "-");
const options = (key: MenuKey) => MENU[key] as readonly (readonly [value: string, label: string])[];

/** For example `panda=Pudding&mood=shy&hat=sprout&hold=bamboo&color=green`. */
export function pack(me: Me) {
  const parts = new URLSearchParams({ panda: me.name.trim() || "Nobody" });
  for (const key of KEYS) {
    const option = options(key).find(([value]) => value === me[key]);
    if (option) parts.set(key, slug(option[1]));
  }
  return parts.toString();
}

/** The panda in the part of an address after the #, or null if there is none. Anybody can write a link, so only what is on the menu gets through. */
export function unpack(hash: string): Me | null {
  const parts = new URLSearchParams(hash.replace(/^#/, ""));
  const written = parts.get("panda");
  if (written === null) return null;
  const name = written
    .replace(/(?!\u200d)[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, "")
    .trim()
    .slice(0, NAME_LENGTH);
  const me: Me = { name: name || "Somebody", ...PLAIN };
  for (const key of KEYS) {
    const option = options(key).find(([, label]) => slug(label) === parts.get(key));
    if (option) Object.assign(me, { [key]: option[0] });
  }
  return me;
}

export const linkTo = (me: Me) => `${location.origin}/#${pack(me)}`;

/** The panda that came with this visit, once. Asking takes it out of the address. */
export function unwrap(): Me | null {
  const me = unpack(location.hash);
  if (me) history.replaceState(history.state, "", location.pathname + location.search);
  return me;
}

/** Ready for the pile. */
export const seated = (me: Me): Panda => ({
  ...me,
  name: me.name.trim() || "Nobody",
  id: Date.now(),
  mine: 1,
  pose: "sit",
  r: 84,
  lean: 0,
  arm: "",
});
