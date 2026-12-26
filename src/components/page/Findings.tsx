import type { Finding } from "@/lib/incidents";
import s from "./Findings.module.css";

/** True things, each with where it comes from. */
export const Findings = ({ of }: { of: readonly Finding[] }) => (
  <ul className={s.findings}>
    {of.map(({ text, source: [name, href] }) => (
      <li key={text}>
        <p>{text}</p>
        <a className="small" href={href}>
          {name}
        </a>
      </li>
    ))}
  </ul>
);
