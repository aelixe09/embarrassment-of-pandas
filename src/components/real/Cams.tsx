"use client";

import { useEffect, useState } from "react";
import { CAMS, clockIn } from "@/lib/real";
import s from "./RealOnes.module.css";

/** The two cams, and what time it is over there. The time only shows once the page runs. */
export function Cams() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    setNow(new Date());
    const clock = setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(clock);
  }, []);
  return CAMS.map(({ href, pandas, zoo, zone, status }) => (
    <a className={s.cam} href={href} key={href}>
      <b>{pandas}</b>
      <span>{zoo}</span>
      <span className={s.when}>{now ? `It’s ${clockIn(zone, now)} there. ${status(now)}.` : "\u00a0"}</span>
      <u>Open the panda cam</u>
    </a>
  ));
}
