/* Night is whatever the visitor's device says, until they press Bedtime. That
   choice is kept in <html data-theme>, and .night on <html> follows both. */

const dark = () => matchMedia("(prefers-color-scheme: dark)");

export const isNight = () => (document.documentElement.dataset.theme || (dark().matches ? "dark" : "light")) === "dark";

export const showNight = () => document.documentElement.classList.toggle("night", isNight());

export function setNight(night: boolean) {
  document.documentElement.dataset.theme = night ? "dark" : "light";
}

export function onNightChange(fn: () => void) {
  const query = dark();
  query.addEventListener("change", fn);
  const watch = new MutationObserver(fn);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    query.removeEventListener("change", fn);
    watch.disconnect();
  };
}

/** Runs before the first paint, so that a dark device never flashes daytime. */
export const NIGHT_SCRIPT = `matchMedia("(prefers-color-scheme: dark)").matches&&document.documentElement.classList.add("night")`;
