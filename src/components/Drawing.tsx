import type { SVGProps } from "react";

type Props = Omit<SVGProps<SVGSVGElement>, "children" | "dangerouslySetInnerHTML"> & {
  /** SVG markup from src/panda. Never pass anything a visitor typed. */
  markup: string;
  /** Describes the drawing to screen readers. Leave out if it is only decoration. */
  label?: string;
  /** Its pandas watch the cursor and flick their ears. */
  alive?: boolean;
};

/** The one place where drawings made of strings become elements. */
export function Drawing({ markup, label, alive, style, ...rest }: Props) {
  const described = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  /* keeps its shape while it is off screen and not being drawn: see content-visibility in globals.css */
  const [, , w, h] = rest.viewBox?.split(" ") ?? [];
  const shape = w && h ? { aspectRatio: `${w} / ${h}`, ...style } : style;
  const props = { ...described, ...rest, style: shape, "data-alive": alive ? "" : undefined };
  // biome-ignore lint/security/noDangerouslySetInnerHtml: the markup is our own art, made in src/panda
  return <svg {...props} dangerouslySetInnerHTML={{ __html: markup }} />;
}
