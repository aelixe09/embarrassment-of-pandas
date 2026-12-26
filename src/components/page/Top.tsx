import { Drawing } from "@/components/Drawing";
import { headOf } from "@/panda/faces";
import s from "./Top.module.css";

const LINKS = [
  ["/#incidents", "Incidents"],
  ["/hide-and-seek", "Hide and seek"],
  ["/make", "Make one"],
  ["/real", "Real ones"],
] as const;

/** The links at the top of every page but the first. */
export function Top({ here }: { here?: string }) {
  return (
    <nav className={`${s.top} pad`} aria-label="Main">
      <a href="/" aria-label="Back to the pile">
        <Drawing alive viewBox="-104 -112 208 160" markup={headOf("calm")} />
      </a>
      {LINKS.map(([href, text]) => (
        <a key={href} href={href} aria-current={href === here ? "page" : undefined}>
          {text}
        </a>
      ))}
    </nav>
  );
}
