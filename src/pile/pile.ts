import { calm } from "@/lib/motion";
import { isNight, onNightChange, setNight } from "@/lib/night";
import { travel } from "@/lib/roll";
import { savedPandas } from "@/lib/saved";
import { type TimerId, Timers } from "@/lib/timers";
import { Figure } from "@/life/figure";
import { type State, YAWN } from "@/life/moves";
import { clamp, n1, pick, rng } from "@/panda/geometry";
import type { Arm } from "@/panda/poses";
import { heart } from "@/panda/props";
import { line } from "@/panda/svg";
import { HOLDS, type Hold } from "@/panda/wardrobe";
import { Butterfly } from "./butterfly";
import { ATE, headroom, LOVED, newcomer, type Panda, posture, SAID } from "./cast";
import { land } from "./land";
import { Life } from "./life";
import { type Body, body, TICK, World } from "./world";

/* The pile on the page. React renders the stage once; from then on this class
   owns what happens inside it, because it moves every panda on every frame.
   The class names it uses are in pile.css. */

export type Actor = Body & {
  el: HTMLElement;
  figure: Figure;
  /** What it was last seen doing. Empty makes the next look count as new. */
  state: State | "";
  /** Doing something until `until`, and not to be redrawn meanwhile. */
  busy: boolean;
  until: number;
  /** Arms stay up until then. */
  up: number;
  shy: Arm;
  snack: Hold;
  z: number;
  love?: TimerId;
  calm?: TimerId;
  peek?: TimerId;
};

export type Stage = {
  hero: HTMLElement;
  title: HTMLElement;
  /** The row of buttons, which the heap must not cover. */
  actions: HTMLElement;
  pile: HTMLElement;
  sides: SVGSVGElement;
  slope: SVGSVGElement;
  lip: SVGSVGElement;
  fly: HTMLElement;
  tag: HTMLElement;
  /** Read out by screen readers. */
  news: HTMLElement;
};

type Reports = { count: (n: number) => void; night: (night: boolean) => void };

type Snack = {
  el: HTMLElement;
  b: Actor;
  kind: Hold;
  last: boolean;
  /** Start time, duration, height of the arc and spin. */
  t: number;
  d: number;
  up: number;
  spin: number;
};

type Gesture = {
  b: Actor;
  id: number;
  sx: number;
  sy: number;
  ox: number;
  oy: number;
  x: number;
  y: number;
  moved: boolean;
  held: boolean;
  hold?: TimerId;
  log: [time: number, x: number, y: number][];
};

const FULL = 44;

/** Seconds per frame. Above the first, movement is simplified until it is below the second again. */
const TOO_SLOW = 0.027;
const FINE = 0.02;

const make = (className: string, viewBox: string, markup: string) => {
  const el = document.createElement("i");
  el.className = className;
  el.innerHTML = `<svg viewBox="${viewBox}">${markup}</svg>`;
  return el;
};

export class Pile {
  readonly world = new World<Actor>();
  readonly hero: HTMLElement;
  nose: readonly [number, number] = [0, 0];
  /** Scrolled out of sight. */
  away = false;

  private timers = new Timers();
  private off = new AbortController();
  private cleanups: (() => void)[] = [];
  private life: Life;
  private pace = 1 / 60;
  private simple = false;
  readonly butterfly: Butterfly;
  private snacks: Snack[] = [];
  private gesture: Gesture | null = null;
  private told: { b: Actor; up: number; timer: TimerId } | null = null;
  private raf = 0;
  private lastFrame = 0;
  private rest = 0;
  private lag = 0;
  private frame = 0;
  private side = 1;
  private pokes = 0;

  constructor(
    private stage: Stage,
    private reports: Reports,
  ) {
    this.hero = stage.hero;
    this.night();
    this.fill();
    this.butterfly = new Butterfly(stage.fly, stage.title, this, this.timers);
    this.life = new Life(this, this.timers, this.off.signal);

    if (!this.still) this.timers.later(500, () => this.latecomers());
    document.fonts?.ready.then(() => {
      if (!this.off.signal.aborted && this.hero.clientHeight !== this.world.H) this.fill();
    });

    const { signal } = this.off;
    const { pile, fly } = stage;
    pile.addEventListener("pointerdown", (e) => this.grab(e), { signal });
    pile.addEventListener("pointermove", (e) => this.drag(e), { signal });
    pile.addEventListener("pointerup", (e) => this.release(e), { signal });
    pile.addEventListener("pointercancel", (e) => this.release(e), { signal });
    /* a long press is a cuddle, not a menu */
    pile.addEventListener("contextmenu", (e) => this.gesture && e.preventDefault(), { signal });
    fly.addEventListener("pointerenter", () => this.butterfly.disturb(), { signal });

    this.cleanups.push(onNightChange(() => this.night()));
    let sized: TimerId | undefined;
    const watch = new ResizeObserver(() => {
      this.timers.clear(sized);
      sized = this.timers.later(180, () => {
        const { W, H } = this.world;
        if (this.hero.clientWidth !== W || Math.abs(this.hero.clientHeight - H) > 90) this.fill();
      });
    });
    watch.observe(this.hero);
    this.cleanups.push(() => watch.disconnect());
    /* nobody breathes, blinks or yawns while the pile is off screen */
    const seen = new IntersectionObserver((entries) => {
      this.away = !entries[entries.length - 1].isIntersecting;
      stage.pile.classList.toggle("resting", this.away);
    });
    seen.observe(this.hero);
    this.cleanups.push(() => seen.disconnect());
  }

  destroy() {
    this.off.abort();
    this.timers.stop();
    cancelAnimationFrame(this.raf);
    for (const fn of this.cleanups) fn();
    for (const b of this.world.bodies) b.figure.destroy();
    this.stage.pile.textContent = "";
  }

  /** The visitor prefers less movement: pandas still react, but nothing travels. */
  get still() {
    return calm();
  }

  /** Nobody is being handled and nothing is being said. */
  get quiet() {
    return !this.gesture && !this.stage.tag.classList.contains("on");
  }

  /* ---- setting the scene ---- */

  /** Measure the window, then build a settled heap before anything is shown. */
  private fill() {
    const { world, stage, hero } = this;
    world.measure(hero.clientWidth, hero.clientHeight);
    const under = stage.actions.getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
    const scene = land(world, under);
    stage.sides.innerHTML = scene.sides;
    stage.slope.innerHTML = scene.slope;
    stage.lip.innerHTML = scene.lip;
    this.nose = scene.nose;

    const mine = [...world.bodies.filter((b) => b.o.mine).map((b) => b.o), ...savedPandas()].filter(
      (o, i, list) => list.findIndex((p) => p.id === o.id) === i,
    );
    stage.pile.textContent = "";
    for (const b of world.bodies) b.figure.destroy();
    world.heap(under, mine, this.still ? 0 : 3, (o, x, y) => this.actor(o, x, y));
    for (const b of world.bodies) {
      this.look(b, "rest");
      stage.pile.append(b.el);
    }
    this.count();
    this.layer();
    this.paint();
    this.butterfly?.goHome();
  }

  /** Three more roll in from the sides once the page has opened. */
  private latecomers() {
    const { world, timers } = this;
    const random = rng(3);
    [-0.86, 0.88, -0.8].forEach((s, i) => {
      timers.later(i * 420, () => {
        const { cx, unit } = world;
        const o: Panda = { ...this.newcomer(random), pose: "sit", r: [58, 70, 50][i] };
        const b = this.add(o, cx + s * cx, world.floor(cx + s * cx) - 90 * unit);
        b.vx = -s * 420 * unit;
        b.w = -s * 7;
      });
    });
  }

  private actor(o: Panda, x: number, y: number): Actor {
    const b = body(o, x, y, this.world.unit);
    const el = document.createElement("div");
    el.className = "p";
    el.style.width = `${n1(b.r * 2.37)}px`;
    el.style.height = `${n1(b.r * 2.546)}px`;
    el.style.setProperty("--breath", `${n1(1.5 + Math.random() * 0.6)}s`);
    el.style.setProperty("--late", `${n1(-3 * Math.random())}s`);
    el.innerHTML = '<svg viewBox="-115 -128 230 247"></svg>';
    return Object.assign(b, {
      el,
      figure: new Figure(el.firstChild as SVGSVGElement),
      state: "" as const,
      busy: false,
      until: 0,
      up: 0,
      shy: Math.random() < 0.5 ? ("hide" as const) : ("cheek" as const),
      snack: "none" as const,
      z: -1,
    });
  }

  private add(o: Panda, x: number, y: number) {
    const b = this.actor(o, x, y);
    this.world.bodies.push(b);
    this.look(b, "rest");
    this.stage.pile.append(b.el);
    if (this.still) {
      this.world.settle(500);
      this.paint();
    } else {
      this.life.follow(b);
      this.wake();
    }
    this.count();
    return b;
  }

  private remove(b: Actor) {
    this.world.bodies.splice(this.world.bodies.indexOf(b), 1);
    this.count();
    b.el.classList.add("gone");
    b.figure.destroy();
    this.timers.later(320, () => b.el.remove());
  }

  /** Someone leaves when the pile is full. Never the visitor's own, if that can be helped. */
  private makeRoom() {
    const { bodies } = this.world;
    if (bodies.length >= FULL) this.remove(bodies.find((b) => !b.o.mine) || bodies[0]);
  }

  private newcomer(random = Math.random) {
    return newcomer(
      this.world.bodies.map((b) => b.o),
      random,
    );
  }

  private count() {
    this.reports.count(this.world.bodies.length);
  }

  /** Something happened at this spot, so those nearby look. */
  noticed(x: number, y: number) {
    this.life.notice(() => [x, y], 1800, 300);
  }

  /* ---- drawing ---- */

  /** Have a panda look the way things are for it. */
  private look(b: Actor, state: State, instant = this.still || this.simple) {
    if (b.state === state) return;
    b.state = state;
    b.el.dataset.state = state;
    b.figure.show(posture(b.o, state, { shy: b.shy, snack: b.snack, night: isNight() }), instant);
  }

  /** Swinging arms are lovely, but not worth a stutter. */
  private keepPace(dt: number) {
    this.pace += (dt - this.pace) * 0.1;
    const simple = this.pace > (this.simple ? FINE : TOO_SLOW);
    this.simple = simple;
  }

  private paint() {
    for (const b of this.world.bodies)
      b.el.style.transform = `translate(${n1(b.x - b.r * 1.185)}px,${n1(b.y - b.r * 1.36)}px) scale(${n1(100 + b.sq * 60) / 100},${n1(100 - b.sq * 100) / 100}) rotate(${Math.round(b.a * 1000) / 1000}rad)`;
  }

  /** Lower pandas sit in front. */
  private layer() {
    [...this.world.bodies]
      .sort((a, b) => a.y - b.y)
      .forEach((b, i) => {
        if (b.z === i) return;
        b.z = i;
        b.el.style.zIndex = String(i);
      });
  }

  /** Start the animation loop. It stops by itself once everyone has settled. */
  private wake() {
    this.rest = 0;
    if (this.raf || this.still) return;
    this.lastFrame = performance.now();
    this.raf = requestAnimationFrame((t) => this.tick(t));
  }

  private tick(t: number) {
    const { world, butterfly } = this;
    const dt = Math.min(0.034, (t - this.lastFrame) / 1000 || 0.016);
    this.lastFrame = t;
    this.keepPace(dt);
    for (this.lag += dt; this.lag >= TICK; this.lag -= TICK) world.step(TICK);
    this.paint();
    let busy = !!world.held;
    this.toss(t);
    if (this.snacks.length) busy = true;
    const perch = butterfly.on;
    if (perch && (perch.busy || Math.hypot(perch.vx, perch.vy) > 70)) butterfly.flit();
    for (const b of world.bodies) {
      const speed = Math.hypot(b.vx, b.vy);
      if (!b.busy) {
        const flying =
          b === world.held?.b ||
          t < b.up ||
          (b.air > 0.16 && speed > 140) ||
          (b.state === "air" && (b.air > 0 || speed > 90));
        this.look(b, flying ? "air" : "rest");
      } else if (t > b.until) this.calmDown(b);
      else if (b.state === "eat" && !(this.frame % 10)) b.sv += 1.1;
      if (speed > 5 || Math.abs(b.w) > 0.05 || Math.abs(b.sv) > 0.05 || b.state !== "rest") busy = true;
    }
    if (!(++this.frame % 12)) this.layer();
    this.placeTag();
    this.rest = busy ? 0 : this.rest + dt;
    this.raf = this.rest < 0.5 ? requestAnimationFrame((n) => this.tick(n)) : 0;
  }

  /* ---- what they say ---- */

  private placeTag() {
    if (!this.told) return;
    const { b, up } = this.told;
    const { tag } = this.stage;
    const w = tag.offsetWidth / 2;
    tag.style.transform = `translate(${n1(clamp(w + 8, b.x, this.world.W - w - 8) - w)}px,${n1(Math.max(8, b.y - b.r * (headroom(b.o) + 0.07) - tag.offsetHeight - up))}px)`;
  }

  /** @param aside shown a little higher, and not read out */
  tell(b: Actor, text: string, aside = false, ms = 2100) {
    const { tag, news } = this.stage;
    this.timers.clear(this.told?.timer);
    this.told = { b, up: aside ? 22 : 0, timer: this.timers.later(ms, () => tag.classList.remove("on")) };
    tag.textContent = text;
    if (!aside) news.textContent = text;
    tag.classList.add("on");
    this.placeTag();
  }

  private announce(text: string) {
    this.stage.news.textContent = text;
  }

  /** Something floats up beside a panda's head, left and right in turn, so the speech bubble doesn't cover it. */
  private float(b: Actor, className: string, markup: string, ms: number) {
    this.side = -this.side;
    const { side } = this;
    const el = make(className, "-20 -18 40 36", markup);
    el.style.cssText = `left:${n1(b.x + side * b.r * (0.5 + Math.random() * 0.45))}px;top:${n1(b.y - b.r * 0.8)}px;--dx:${Math.round(side * (12 + Math.random() * 34))}px`;
    this.stage.pile.append(el);
    this.timers.later(ms, () => el.remove());
  }

  private puff(b: Actor) {
    this.float(b, "puff", heart(pick(["#7a3bdc", "#b794f6", "#d38cff"]), 1.05), 1300);
  }

  /** A sleeper's z. */
  snore(b: Actor) {
    this.float(b, "snore", line("M-9-10H9L-9 10H9", "var(--ink)", 5.5), 2900);
  }

  /* ---- things that happen to them ---- */

  private calmDown(b: Actor) {
    b.busy = false;
    b.el.classList.remove("eating");
    this.look(b, "rest");
  }

  /** Keep a panda busy for a while. Then it goes back to what it was doing. */
  private act(b: Actor, state: State, ms: number, text?: string | false) {
    this.timers.clear(b.calm);
    this.timers.clear(b.peek);
    b.busy = true;
    b.until = performance.now() + ms;
    b.state = "";
    b.el.classList.toggle("eating", state === "eat");
    this.look(b, state);
    if (text) this.tell(b, `${b.o.name} ${text}`);
    /* a yawn moves nobody, so the physics can stay asleep */
    if (this.still || state === "yawn") this.calmLater(b, ms);
    else this.wake();
  }

  yawn(b: Actor) {
    this.act(b, "yawn", YAWN);
  }

  private calmLater(b: Actor, ms: number) {
    this.timers.clear(b.calm);
    if (Number.isFinite(ms)) b.calm = this.timers.later(ms, () => this.calmDown(b));
  }

  private poke(b: Actor) {
    b.shy = pick(["hide", "cheek", "hide"]);
    this.act(b, "poked", 2100, ++this.pokes === 2 ? "needs a cuddle. Press and hold." : pick(SAID));
    if (this.still) return;
    /* is it over? */
    if (b.shy === "hide")
      b.peek = this.timers.later(1300, () => {
        if (b.state === "poked") this.look(b, "peek");
      });
    b.vy -= 430 * this.world.unit;
    b.vx += (Math.random() - 0.5) * 160;
    b.sv -= 1.4;
  }

  private cuddle(b: Actor) {
    this.timers.clear(b.love);
    this.act(b, "love", Number.POSITIVE_INFINITY, pick(LOVED));
    const beat = () => {
      if (b.state !== "love" || !this.world.bodies.includes(b)) return;
      this.puff(b);
      b.sv += 0.9;
      b.love = this.timers.later(300, beat);
    };
    beat();
  }

  private letGo(b: Actor) {
    this.timers.clear(b.love);
    b.until = performance.now() + 1300;
    if (this.still) this.calmLater(b, 1300);
  }

  /** Snacks on their way through the air, thrown by the panda up the bamboo. */
  private toss(t: number) {
    const { world, nose } = this;
    const { unit } = world;
    for (const s of [...this.snacks]) {
      const p = (t - s.t) / s.d;
      const { b } = s;
      if (p < 0) continue;
      const x = nose[0] - 30 * unit;
      const y = nose[1] + 66 * unit;
      s.el.style.opacity = "1";
      s.el.style.transform = `translate(${n1(x + (b.x - x) * p)}px,${n1(y + (b.y - y) * p - Math.sin(p * Math.PI) * s.up)}px) rotate(${Math.round(p * s.spin)}deg)`;
      if (p < 1) continue;
      s.el.remove();
      this.snacks.splice(this.snacks.indexOf(s), 1);
      if (!world.bodies.includes(b) || b === world.held?.b || b.state === "love") continue;
      b.snack = s.kind;
      this.act(b, "eat", 2600, s.last && pick(ATE));
      b.sv -= 1.3;
      this.puff(b);
    }
  }

  /** The front rows, for people using a keyboard. */
  private someone() {
    return pick([...this.world.bodies].sort((a, b) => a.y - b.y).slice(0, 12));
  }

  /* ---- the buttons ---- */

  dropIn() {
    const o: Panda = { ...this.newcomer(), pose: "sit" };
    const { world } = this;
    this.makeRoom();
    const b = this.add(o, world.gap(o.r * world.unit, 4), -90 * world.unit);
    const hello = () => this.tell(b, `${o.name} is here.`);
    if (this.still) hello();
    else this.timers.later(700, hello);
  }

  shake() {
    const { world } = this;
    if (this.still) {
      this.poke(pick(world.bodies));
      return;
    }
    for (const b of world.bodies) {
      b.busy = false;
      b.el.classList.remove("eating");
      b.vy -= (500 + Math.random() * 750) * world.unit ** 0.5;
      b.vx += (Math.random() - 0.5) * 900 * world.unit;
      b.w += (Math.random() - 0.5) * 12;
      b.up = performance.now() + 500 + Math.random() * 300;
    }
    this.announce("Everyone is in the air.");
    this.wake();
  }

  /** Throw a snack to whoever has a face showing. */
  feed() {
    const { world, hero, stage } = this;
    const { unit } = world;
    const q = hero.getBoundingClientRect();
    const shows = (b: Actor) =>
      document.elementFromPoint(q.left + b.x, q.top + b.y - b.r * 0.25)?.closest(".p") === b.el;
    const faces = world.bodies.filter((b) => (b.o.pose === "sit" || b.o.pose === "loaf") && !b.busy);
    let lucky = faces
      .filter(shows)
      .sort(() => Math.random() - 0.5)
      .slice(0, 9);
    if (lucky.length < 4) lucky = faces.sort((a, b) => a.y - b.y).slice(0, 6);
    if (!lucky.length) return;
    lucky.forEach((b, i) => {
      const kind = pick(["bamboo", "bamboo", "bun", "melon", "ice", "boba"] as const);
      const last = i === lucky.length - 1;
      if (this.still) {
        b.snack = kind;
        this.act(b, "eat", 2600, last && pick(ATE));
        return;
      }
      const el = make("snack", "-50 5 100 110", HOLDS[kind](b.o.color));
      el.style.cssText = `width:${n1(62 * unit)}px;margin:${n1(-34 * unit)}px;opacity:0`;
      stage.pile.append(el);
      this.snacks.push({
        el,
        b,
        kind,
        last,
        t: performance.now() + i * 110,
        d: 620 + Math.random() * 160,
        up: (90 + Math.random() * 90) * unit,
        spin: pick([-300, -220, 240]),
      });
    });
    this.announce(`Snacks for ${lucky.length}.`);
    this.life.notice(() => this.nose, 700); /* everyone looks at who is throwing */
    if (!this.still) this.wake();
  }

  bedtime() {
    const turn = () => {
      setNight(!isNight());
      this.announce(isNight() ? "Everyone is asleep." : "Everyone is up.");
      if (!isNight()) this.life.morning();
    };
    if (this.still || !document.startViewTransition) turn();
    else document.startViewTransition(turn).ready.catch(() => {});
  }

  pokeSomeone() {
    this.poke(this.someone());
  }

  cuddleSomeone() {
    const b = this.someone();
    this.cuddle(b);
    this.timers.later(1500, () => this.letGo(b));
  }

  /** A panda the visitor made arrives. */
  async welcome(o: Panda) {
    await travel(this.hero);
    this.timers.later(this.still ? 0 : 120, () => this.arrive(o, `${o.name} made it.`));
  }

  /** A panda from a friend arrives. Everybody has a look at it. */
  receive(o: Panda) {
    this.timers.later(this.still ? 0 : 1500, () => {
      const b = this.arrive(o, `A friend sent you ${o.name}.`, 4200);
      this.life.notice(() => (this.world.bodies.includes(b) ? [b.x, b.y] : null), 4000);
    });
  }

  private arrive(o: Panda, words: string, ms?: number) {
    this.makeRoom();
    const { world } = this;
    const b = this.add(o, world.gap(o.r * world.unit), -100 * world.unit);
    this.timers.later(this.still ? 0 : 900, () => this.tell(b, words, false, ms));
    return b;
  }

  /** Everyone falls asleep or wakes up. */
  private night() {
    this.reports.night(isNight());
    for (const b of this.world.bodies) {
      const state = b.busy && b.state ? b.state : "rest";
      b.state = "";
      this.look(b, state, true);
    }
  }

  /* ---- handling ---- */

  private grab(e: PointerEvent) {
    const el = (e.target as Element).closest(".p");
    const b = this.world.bodies.find((o) => o.el === el);
    if (!b || e.button) return;
    if (this.gesture) this.finish(this.gesture, e);
    const q = this.hero.getBoundingClientRect();
    this.world.held = null;
    const g: Gesture = {
      b,
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: b.x - (e.clientX - q.left),
      oy: b.y - (e.clientY - q.top),
      x: b.x,
      y: b.y,
      moved: false,
      held: false,
      log: [],
    };
    this.gesture = g;
    b.el.setPointerCapture(e.pointerId);
    g.hold = this.timers.later(420, () => {
      g.held = true;
      this.cuddle(b);
    });
  }

  private drag(e: PointerEvent) {
    const g = this.gesture;
    if (!g || g.id !== e.pointerId) return;
    if (!g.moved && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < (g.held ? 44 : 7)) return;
    const { world } = this;
    const { b } = g;
    const q = this.hero.getBoundingClientRect();
    if (!g.moved) {
      g.moved = true;
      this.timers.clear(g.hold);
      if (g.held) this.letGo(b);
      b.busy = false;
      b.el.classList.remove("eating");
    }
    g.x = clamp(b.r, e.clientX - q.left + g.ox, world.W - b.r);
    g.y = Math.min(e.clientY - q.top + g.oy, world.floor(g.x) - b.r * 0.8);
    g.log.push([e.timeStamp, g.x, g.y]);
    if (g.log.length > 6) g.log.shift();
    if (this.still) {
      b.x = g.x;
      b.y = g.y;
      this.paint();
      return;
    }
    world.held = g;
    b.el.classList.add("held");
    this.wake();
  }

  private release(e: PointerEvent) {
    const g = this.gesture;
    if (g && g.id === e.pointerId) this.finish(g, e);
  }

  private finish(g: Gesture, e: PointerEvent) {
    const { b } = g;
    this.gesture = null;
    this.world.held = null;
    b.el.classList.remove("held");
    this.timers.clear(g.hold);
    if (!g.moved) {
      if (g.held) this.letGo(b);
      else if (e.type === "pointerup") this.poke(b);
      return;
    }
    if (this.still) {
      this.world.settle(600);
      this.paint();
      return;
    }
    /* let go while moving and it flies */
    const a = g.log[0];
    const z = g.log[g.log.length - 1];
    const s = (z[0] - a[0]) / 1000;
    if (s > 0.004 && e.timeStamp - z[0] < 90) {
      b.vx = clamp(-1900, (z[1] - a[1]) / s, 1900);
      b.vy = clamp(-2100, (z[2] - a[2]) / s, 1500);
      b.w = clamp(-9, b.vx / 160, 9);
    }
    this.wake();
  }
}
