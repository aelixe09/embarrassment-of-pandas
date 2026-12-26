import type { TimerId, Timers } from "@/lib/timers";
import { clamp, n1, pick } from "@/panda/geometry";
import { line } from "@/panda/svg";
import type { Actor, Pile } from "./pile";

type Perch = { x: number; y: number; b?: Actor };

export const BUTTERFLY = `${[-1, 1]
  .map(
    (s) =>
      `<g transform="scale(${s} 1)"><g class="wing"><path d="M1-2C6-26 28-28 28-14C28-4 16 1 1 1Z" fill="var(--wing)"/><path d="M1 0C16 0 23 6 20 15C16 24 5 16 1 4Z" fill="var(--wing2)"/><circle cx="19" cy="-14" r="4" fill="#fff" opacity=".75"/></g></g>`,
  )
  .join(
    "",
  )}<rect x="-2" y="-9" width="4" height="22" rx="2" fill="#2d2733"/>${line("M0-8q-3-8-8-9M0-8q3-8 8-9", "#2d2733", 1.6)}`;

/** Settles on noses, heads and tall letters, and leaves when it is disturbed. */
export class Butterfly {
  /** The panda it is sitting on. */
  on: Actor | null = null;
  private x: number | undefined;
  private y: number | undefined;
  private flights = 0;
  private introduced = false;
  private timer: TimerId | undefined;
  private ruler = document.createElement("canvas").getContext("2d");

  constructor(
    private el: HTMLElement,
    private title: HTMLElement,
    private pile: Pile,
    private timers: Timers,
  ) {
    this.timer = timers.later(pile.still ? 0 : 2600, () => this.flit());
  }

  /** Back to the nose of the panda up the bamboo, after the window changes size. */
  goHome() {
    if (this.x === undefined) return;
    const [x, y] = this.pile.nose;
    this.on = null;
    this.x = x;
    this.y = y - 6 * this.pile.world.unit;
    this.el.style.transform = `translate(${n1(this.x)}px,${n1(this.y)}px) rotate(-14deg)`;
  }

  /** It hates being pointed at. */
  disturb() {
    if (!this.pile.still && !this.el.classList.contains("flying")) this.flit();
  }

  /** The tops of three tall letters in the title. */
  private ledges(): Perch[] {
    const text = this.title.firstChild;
    const { ruler } = this;
    if (!(text instanceof Text) || !ruler) return [];
    const q = this.pile.hero.getBoundingClientRect();
    const font = getComputedStyle(this.title);
    const range = document.createRange();
    ruler.font = `${font.fontSize} ${font.fontFamily}`;
    return (
      [
        ["A", 0.5],
        ["b", 0.24],
        ["d", 0.76],
      ] as const
    ).flatMap(([letter, k]) => {
      const i = text.data.indexOf(letter);
      if (i < 0) return [];
      const m = ruler.measureText(letter);
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const r = range.getBoundingClientRect();
      return {
        x: r.left - q.left + r.width * k,
        y: r.top - q.top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent - 3,
      };
    });
  }

  private perches(): Perch[] {
    const { world, nose } = this.pile;
    const list: Perch[] = [{ x: nose[0], y: nose[1] - 6 * world.unit }, ...this.ledges()];
    for (const b of [...world.bodies].sort((a, b) => a.y - b.y).slice(0, 7))
      if (b.o.hat === "none" && !b.busy && Math.hypot(b.vx, b.vy) < 20)
        list.push({ b, x: b.x + Math.sin(b.a) * b.r, y: b.y - Math.cos(b.a) * b.r * 1.08 });
    return list.filter(
      (p) => p.x > 14 && p.x < world.W - 14 && Math.hypot(p.x - (this.x ?? 0), p.y - (this.y ?? 0)) > 40,
    );
  }

  flit() {
    const { el, pile, timers } = this;
    timers.clear(this.timer);
    if (!pile.still) this.timer = timers.later(7000 + Math.random() * 5000, () => this.flit());
    if (document.hidden || scrollY > pile.world.H * 0.8) return;
    const to = pick(this.perches());
    if (!to) return;
    const x0 = this.x ?? -30;
    const y0 = this.y ?? pile.world.H * 0.2;
    const d = Math.hypot(to.x - x0, to.y - y0);
    const n = 14;
    const flight = ++this.flights;
    this.on = null;
    this.x = to.x;
    this.y = to.y;
    const end = `translate(${n1(to.x)}px,${n1(to.y)}px) rotate(${to.b ? Math.round(Math.random() * 30 - 15) : -14}deg)`;
    el.style.transform = end;
    el.hidden = false;
    if (pile.still) return;
    el.classList.add("flying");
    pile.noticed(to.x, to.y);
    const path = Array.from({ length: n }, (_, i) => {
      const p = i / n;
      const arc = Math.sin(p * Math.PI);
      const x = x0 + (to.x - x0) * p + Math.sin(i * 1.9) * 22 * arc;
      const y = y0 + (to.y - y0) * p - arc * (60 + d * 0.12) + Math.cos(i * 2.3) * 16 * arc;
      return { transform: `translate(${n1(x)}px,${n1(y)}px) rotate(${Math.round(Math.sin(i * 1.3) * 16)}deg)` };
    });
    const tour = el.animate([...path, { transform: end }], {
      duration: clamp(1100, d * 4, 3200),
      easing: "ease-in-out",
    });
    tour.onfinish = () => {
      if (flight !== this.flights) return;
      el.classList.remove("flying");
      this.on = to.b ?? null;
      if (to.b && !this.introduced && pile.quiet) {
        this.introduced = true;
        pile.tell(to.b, `${to.b.o.name} is holding very still.`, true);
      }
    };
  }
}
