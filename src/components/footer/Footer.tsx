import { INCIDENTS, pathOf } from "@/lib/incidents";
import s from "./Footer.module.css";

const PAGES = [
  ["The pile", "/"],
  ...INCIDENTS.map((incident) => [`${incident.who}’s incident`, pathOf(incident)]),
  ["Hide and seek in the dark", "/hide-and-seek"],
  ["The panda workshop", "/make"],
  ["Real pandas", "/real"],
] as const;

/** Every fact on the first page has its source here. The other pages keep theirs next to each fact. */
const SOURCES = [
  ["The word “embarrassment”", "https://animals.howstuffworks.com/mammals/what-is-a-group-of-pandas-called.htm"],
  ["Eating, WWF", "https://assets.wwf.org.uk/custom/pandainfographic/"],
  ["Digestion and winter, IFAW", "https://www.ifaw.org/international/journal/15-fascinating-facts-giant-pandas"],
  ["Handstands, Science News", "https://www.sciencenews.org/article/real-pandas-do-handstands"],
  ["Naps, China Highlights", "https://www.chinahighlights.com/giant-panda/behavior.htm"],
  ["Horse manure, PNAS", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7768701"],
  ["Bleating, San Diego Zoo", "https://animals.sandiegozoo.org/animals/giant-panda"],
  ["Snow days, CBC Kids", "https://www.cbc.ca/kidsnews/post/watch-pandas-snow-fun"],
  [
    "Cubs, National Zoo",
    "https://nationalzoo.si.edu/sites/default/files/documents/giantpandasbackgrounder_2021.08.20.pdf",
  ],
  ["Survey numbers, PBS", "https://www.pbs.org/newshour/world/giant-panda-off-endangered-species-list"],
  [
    "Red pandas, Smithsonian Magazine",
    "https://www.smithsonianmag.com/science-nature/eight-amazing-facts-about-red-pandas-180979708/",
  ],
] as const;

export function Footer() {
  return (
    <footer className={`${s.footer} pad`}>
      <div className={`${s.grid} mid`}>
        <nav className={s.pages} aria-label="All pages" data-new="">
          <p className="small">Everywhere you can go</p>
          <ul>
            {PAGES.map(([text, href]) => (
              <li key={href}>
                <a href={href}>{text}</a>
              </li>
            ))}
          </ul>
        </nav>
        <h2>The pandas here are made up. The facts aren’t.</h2>
        <div>
          <p className="small">Where the facts come from</p>
          <ul className="small">
            {SOURCES.map(([text, href]) => (
              <li key={href}>
                <a href={href}>{text}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
