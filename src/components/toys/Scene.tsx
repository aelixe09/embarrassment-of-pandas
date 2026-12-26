import type { ReactNode } from "react";
import s from "./toys.module.css";

type Props = {
  /** The part of the drawings to show, like an SVG's viewBox. Everything in the scene uses the same one. */
  box: string;
  label?: string;
  children: ReactNode;
};

/** Where a toy happens: drawings on top of each other, standing on the ground. */
export function Scene({ box, label, children }: Props) {
  const [, , w, h] = box.split(" ");
  const described = label ? { role: "img", "aria-label": label } : {};
  return (
    <div className={s.scene} style={{ aspectRatio: `${w} / ${h}` }} {...described}>
      {children}
    </div>
  );
}
