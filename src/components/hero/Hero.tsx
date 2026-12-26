import { Drawing } from "@/components/Drawing";
import { headOf } from "@/panda/faces";
import s from "./Hero.module.css";
import { HeroStage } from "./HeroStage";

const LINKS = [
  ["#incidents", "Incidents"],
  ["#growing", "Growing up"],
  ["#make", "Make one"],
  ["#real", "Real ones"],
] as const;

export function Hero() {
  return (
    <HeroStage>
      <nav className={s.nav} aria-label="Main">
        <a href="#top" aria-label="Back to the pile">
          <Drawing alive viewBox="-104 -112 208 160" markup={headOf("calm")} />
        </a>
        {LINKS.map(([href, text]) => (
          <a key={href} href={href}>
            {text}
          </a>
        ))}
      </nav>
    </HeroStage>
  );
}
