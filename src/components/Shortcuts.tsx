"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { calm } from "@/lib/motion";
import { isFar, nextFrame, rollOver } from "@/lib/roll";

/** Long enough for a page to load. After this the panda rolls on whatever happens. */
const PATIENCE = 4000;

/**
 * Links to somewhere far away go by panda: another page, or another part of this
 * one. Everything else about them stays a link. Without scripts, or for visitors
 * who prefer less movement, the browser follows them as always.
 */
export function Shortcuts() {
  const router = useRouter();
  const path = usePathname();
  const arrived = useRef<() => void>(undefined);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new path is what we are waiting for
  useEffect(() => arrived.current?.(), [path]);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target || a.origin !== location.origin || a.hasAttribute("download") || calm()) return;

      if (a.pathname !== location.pathname) {
        e.preventDefault();
        const { pathname, search, hash } = a;
        rollOver(
          () =>
            new Promise<void>((done) => {
              arrived.current = done;
              setTimeout(done, PATIENCE);
              router.push(pathname + search + hash);
            }),
        );
        return;
      }
      const to = a.hash && document.getElementById(a.hash.slice(1));
      if (!to) return;
      const distance = to.getBoundingClientRect().top;
      if (!isFar(distance)) return;
      e.preventDefault();
      const root = document.documentElement;
      rollOver(
        async () => {
          /* the browser's own way of following a link, so that the next Tab starts from there */
          root.style.scrollBehavior = "auto";
          location.hash = a.hash;
          to.scrollIntoView();
          /* it follows the link when it next draws the page, and must not do so smoothly */
          await nextFrame();
          await nextFrame();
          root.style.scrollBehavior = "";
        },
        distance > 0 ? -1 : 1,
      );
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [router]);

  return null;
}
