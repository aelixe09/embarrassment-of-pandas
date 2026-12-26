import { Drawing } from "@/components/Drawing";
import { SPOTS } from "@/panda/hiding";
import s from "./HideAndSeek.module.css";
import { HidingGame } from "./HidingGame";

const PAW = `<ellipse rx="11" ry="9" cy="6"/><circle cx="-12" cy="-5" r="4.4"/><circle cx="-4.5" cy="-10" r="4.4"/><circle cx="4.5" cy="-10" r="4.4"/><circle cx="12" cy="-5" r="4.4"/>`;
export const WALLPAPER = `<defs><pattern id="paws" width="132" height="132" patternUnits="userSpaceOnUse"><g fill="currentColor"><g id="paw1" transform="translate(34 40) rotate(-18)">${PAW}</g><use href="#paw1" x="66" y="66" transform="rotate(30 100 106)"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#paws)"/>`;

const spots = SPOTS.map(({ tease, found, up, rear, who, front }) => ({
  tease,
  found,
  up,
  drawing: (
    <Drawing
      alive
      viewBox="0 0 240 230"
      markup={`${rear}${who ? `<g class="who"><g class="a">${who[0]}</g><g class="z">${who[1]}</g></g>` : ""}${front}`}
    />
  ),
}));

export function HideAndSeek() {
  return (
    <section className={`${s.hide} pad`} id="hiding">
      <Drawing className={s.paper} markup={WALLPAPER} />
      <div className="mid">
        <HidingGame spots={spots} />
      </div>
    </section>
  );
}
