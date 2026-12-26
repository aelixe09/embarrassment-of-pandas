import { BALL, ball } from "@/panda/ball";
import { calm } from "./motion";

/* Getting somewhere far away. Scrolling past ten screens in half a second is a
   blur, so instead a very large panda rolls over the screen, and when it has
   rolled off again you are there. */

const IN = 520;
const LOOK = 160; /* it is as surprised as you are */
const OUT = 560;

export const nextFrame = () => new Promise((done) => requestAnimationFrame(done));

let rolling: Promise<void> | null = null;

/**
 * Roll a panda over the screen, and do something behind its back.
 * @param change called when nothing can be seen. If it takes a while, the panda waits.
 * @param way 1 rolls to the right, -1 to the left
 */
export function rollOver(change: () => unknown, way: 1 | -1 = -1): Promise<void> {
  /* one at a time: it is a big panda */
  rolling ??= roll(change, way).finally(() => {
    rolling = null;
  });
  return rolling;
}

async function roll(change: () => unknown, way: 1 | -1) {
  const [w, h] = [innerWidth, innerHeight];
  /* large enough to cover the corners when it is in the middle */
  const r = Math.hypot(w, h) / 2 + 24;
  const far = w / 2 + r * 1.2;
  const turn = (far / r) * (180 / Math.PI);
  const at = (side: number) => `translate(${side * far}px) rotate(${side * turn}deg)`;

  const box = document.createElement("div");
  box.ariaHidden = "true";
  box.style.cssText = "position:fixed;inset:0;z-index:99;overflow:clip;pointer-events:none";
  const view = BALL * 1.2;
  const size = r * 2 * 1.2;
  box.innerHTML = `<svg viewBox="${-view} ${-view} ${view * 2} ${view * 2}" style="position:absolute;width:${size}px;height:${size}px;left:${w / 2 - size / 2}px;top:${h / 2 - size / 2}px;content-visibility:visible;will-change:transform;transform:${at(-way)}">${ball()}</svg>`;
  document.body.append(box);
  const panda = box.firstElementChild as SVGElement;
  const go = (from: number, to: number, duration: number, easing: string) =>
    panda.animate([{ transform: at(from) }, { transform: at(to) }], { duration, easing, fill: "forwards" }).finished;

  try {
    await go(-way, 0, IN, "cubic-bezier(.3,.1,.35,1)");
    const looked = new Promise((done) => setTimeout(done, LOOK));
    await change();
    /* let the new place be drawn before showing it */
    await nextFrame();
    await nextFrame();
    await looked;
    void go(0, way, OUT, "cubic-bezier(.55,0,.75,.75)").then(() => box.remove());
  } catch {
    box.remove();
  }
}

/** Too far to scroll there and still see anything on the way. */
export const isFar = (distance: number) => Math.abs(distance) > innerHeight * 1.6;

/** Bring something into view: at once, by scrolling, or by panda. Resolves when you are there. */
export async function travel(to: Element) {
  const distance = to.getBoundingClientRect().top;
  if (calm()) return to.scrollIntoView({ behavior: "instant" });
  if (isFar(distance)) return rollOver(() => to.scrollIntoView({ behavior: "instant" }), distance > 0 ? -1 : 1);
  to.scrollIntoView({ behavior: "smooth" });
  await new Promise((done) => setTimeout(done, distance ? 750 : 0));
}
