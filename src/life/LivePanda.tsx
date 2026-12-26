"use client";

import { useEffect, useRef, useState } from "react";
import { Drawing } from "@/components/Drawing";
import { type Look, sit } from "@/panda/poses";
import { Figure } from "./figure";

type Props = Required<Pick<Look, "mood" | "hat" | "hold" | "color">> & {
  label: string;
  viewBox: string;
  className?: string;
};

/** What the visitor made last time comes back this soon after the page opens, and is simply there. */
const OPENING = 600;

/** A sitting panda that breathes, and moves when its look changes. */
export function LivePanda({ mood, hat, hold, color, className, ...rest }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const figure = useRef<Figure>(null);
  const opened = useRef(0);
  /* React draws it once. After that the figure is in charge of what is inside. */
  const [first] = useState<Look>({ mood, hat, hold, color });
  const [markup] = useState(() => sit(first));

  useEffect(() => {
    if (!svg.current) return;
    const f = new Figure(svg.current, { pose: "sit", look: first });
    figure.current = f;
    opened.current = performance.now();
    return () => f.destroy();
  }, [first]);

  useEffect(() => {
    const opening = performance.now() - opened.current < OPENING;
    figure.current?.show({ pose: "sit", look: { mood, hat, hold, color } }, opening || undefined);
  }, [mood, hat, hold, color]);

  return <Drawing {...rest} ref={svg} alive className={`breathes ${className ?? ""}`} markup={markup} />;
}
