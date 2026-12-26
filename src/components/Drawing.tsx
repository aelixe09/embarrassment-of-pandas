import type { SVGProps } from "react";

type Props = Omit<SVGProps<SVGSVGElement>, "children" | "dangerouslySetInnerHTML"> & {
  /** SVG markup from src/panda. Never pass anything a visitor typed. */
  markup: string;
  /** Describes the drawing to screen readers. Leave out if it is only decoration. */
  label?: string;
};

/** The one place where drawings made of strings become elements. */
export function Drawing({ markup, label, ...rest }: Props) {
  const described = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  // biome-ignore lint/security/noDangerouslySetInnerHtml: the markup is our own art, made in src/panda
  return <svg {...described} {...rest} dangerouslySetInnerHTML={{ __html: markup }} />;
}
