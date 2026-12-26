"use client";

import { useEffect, useRef, useState } from "react";
import { Timers } from "@/lib/timers";

/** Timers that stop when the visitor leaves the page. */
export function useTimers() {
  const timers = useRef<Timers>(null);
  timers.current ??= new Timers();
  useEffect(() => {
    const t = timers.current;
    return () => t?.stop();
  }, []);
  return timers.current;
}

/** What a toy last said. Saying the same thing twice in a row is still news. */
export function useSaid(first: string) {
  const [said, setSaid] = useState({ text: first, id: 0 });
  return [said, (text: string) => setSaid((was) => ({ text, id: was.id + 1 }))] as const;
}
