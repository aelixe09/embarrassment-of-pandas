/** Whether the visitor has asked their device for less movement. */
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Play an animation from the start, unless the visitor prefers stillness. */
export function play(el: Element | null | undefined, frames: Keyframe[], duration: number) {
  if (el && !calm())
    el.animate(
      frames.map((f) => ({ easing: "ease", ...f })),
      duration,
    );
}
