import type { ReactNode } from "react";
import s from "./toys.module.css";

type Props = {
  /** The large line, like a score. */
  big: ReactNode;
  /** What happened last. */
  said: ReactNode;
  children: ReactNode;
};

/** The words and buttons that go with a toy. Screen readers hear the words when they change. */
export const Controls = ({ big, said, children }: Props) => (
  <div className={s.controls}>
    <div className={s.said} role="status">
      <strong>{big}</strong>
      <p>{said}</p>
    </div>
    <div className={s.buttons}>{children}</div>
  </div>
);
