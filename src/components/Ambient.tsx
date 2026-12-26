"use client";

import { useEffect } from "react";
import { calm } from "@/lib/motion";
import { onNightChange, showNight } from "@/lib/night";
import { pick } from "@/panda/geometry";

/** Small things that go on all over the site: night falls, and somebody blinks every second or so. */
export function Ambient() {
  useEffect(() => {
    showNight();
    const stopWatching = onNightChange(showNight);
    const blinking = setInterval(() => {
      if (document.hidden || calm()) return;
      const face = pick([...document.querySelectorAll(".peepers")])?.closest("svg");
      face?.classList.add("blink");
      setTimeout(() => face?.classList.remove("blink"), 140);
    }, 700);
    return () => {
      stopWatching();
      clearInterval(blinking);
    };
  }, []);
  return null;
}
