import { isNight } from "@/lib/night";
import type { Timers } from "@/lib/timers";
import { towards } from "@/life/gaze";
import { pick } from "@/panda/geometry";
import type { Actor, Pile } from "./pile";

/* What pandas do when nobody is doing anything to them: look around, watch the
   cursor, flick their ears, and catch each other's yawns.

   It thinks a few times a second instead of on every frame: eyes jump from one
   thing to the next anyway. When nothing is going on, only one or two of them
   move at a time, so that the page is mostly at rest. That saves batteries. */

type Mind = {
  /** Where it is looking. */
  x: number;
  y: number;
  /** Looking around by itself until then. */
  glance: number;
  yawned: number;
};

type Sight = { at: () => readonly [x: number, y: number] | null; until: number; reach: number };

const THINK = 130;
/** The cursor stays interesting for this long after it stops. */
const PATIENCE = 3500;
const YAWN_AGAIN = 16_000;

/** Between its eyes, which are a little above the middle, whichever way it leans. */
const eyes = (b: Actor) => [b.x + Math.sin(b.a) * b.r * 0.28, b.y - Math.cos(b.a) * b.r * 0.28] as const;

const between = (a: number, b: number) => a + Math.random() * (b - a);

export class Life {
  private minds = new WeakMap<Actor, Mind>();
  private pointer = { x: 0, y: 0, t: Number.NEGATIVE_INFINITY };
  private sight: Sight | null = null;
  private waves = 0;

  constructor(
    private pile: Pile,
    private timers: Timers,
    signal: AbortSignal,
  ) {
    const saw = (e: PointerEvent) => {
      this.pointer = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    pile.hero.addEventListener("pointermove", saw, { signal, passive: true });
    pile.hero.addEventListener("pointerdown", saw, { signal, passive: true });

    const when = (fn: () => void) => () => {
      if (!pile.still && !pile.away && !document.hidden) fn();
    };
    timers.every(
      () => THINK,
      when(() => this.look()),
    );
    timers.every(
      () => between(2000, 4600),
      when(() => pick(pile.world.bodies)?.figure.twitch()),
    );
    timers.every(
      () => between(2600, 5200),
      when(() => this.glance()),
    );
    timers.every(
      () => (this.waves ? between(17_000, 30_000) : 7000),
      when(() => this.startYawn()),
    );
    timers.every(
      () => between(500, 1300),
      when(() => this.dream()),
    );
  }

  /** Something worth watching. Only those within `reach` care. */
  notice(at: Sight["at"], ms: number, reach = Number.POSITIVE_INFINITY) {
    this.sight = { at, until: performance.now() + ms, reach };
  }

  /** Everyone watches a newcomer come down. */
  follow(b: Actor) {
    this.notice(() => (this.pile.world.bodies.includes(b) ? [b.x, b.y] : null), 1500);
  }

  private mind(b: Actor) {
    let mind = this.minds.get(b);
    if (!mind) {
      mind = { x: 0, y: 0, glance: 0, yawned: Number.NEGATIVE_INFINITY };
      this.minds.set(b, mind);
    }
    return mind;
  }

  /* ---- looking ---- */

  private look() {
    const { pile, pointer } = this;
    const { world } = pile;
    const now = performance.now();
    let target: readonly [number, number] | null = null;
    let reach = Number.POSITIVE_INFINITY;
    if (this.sight && now < this.sight.until) {
      target = this.sight.at();
      reach = this.sight.reach;
    }
    if (world.held) target = [world.held.x, world.held.y];
    else if (now - pointer.t < PATIENCE && (!target || reach < 1000)) {
      const q = pile.hero.getBoundingClientRect();
      target = [pointer.x - q.left, pointer.y - q.top];
      reach = Number.POSITIVE_INFINITY;
    }

    for (const b of world.bodies) {
      if (b === world.held?.b || !b.figure.awake) continue;
      /* not all at once: they are pandas, not a parade */
      if (Math.random() < 0.55) continue;
      const mind = this.mind(b);
      const [x, y] = eyes(b);
      if (pile.butterfly.on === b) this.aim(b, mind, [0, -1]);
      else if (target && Math.hypot(target[0] - x, target[1] - y) < reach) {
        mind.glance = 0;
        this.aim(b, mind, towards(target[0] - x, target[1] - y, b.a, b.r * 1.7));
      } else if (now > mind.glance) this.aim(b, mind, [0, 0], false);
    }
  }

  /** Two neighbours look at each other, or somebody stares into the distance. */
  private glance() {
    const b = pick(this.pile.world.bodies.filter((o) => o.figure.awake && o.state === "rest"));
    if (!b) return;
    const other = this.pile.world.bodies.find(
      (o) => o !== b && o.figure.awake && Math.hypot(o.x - b.x, o.y - b.y) < (o.r + b.r) * 1.1,
    );
    const until = performance.now() + between(900, 2200);
    if (!other || Math.random() < 0.35) {
      this.mind(b).glance = until;
      this.aim(b, this.mind(b), [between(-1, 1), between(-0.5, 0.6)], false);
      return;
    }
    for (const [one, two] of [
      [b, other],
      [other, b],
    ]) {
      const [x, y] = eyes(one);
      const [tx, ty] = eyes(two);
      this.mind(one).glance = until;
      this.aim(one, this.mind(one), towards(tx - x, ty - y, one.a, one.r), false);
    }
  }

  private aim(b: Actor, mind: Mind, [x, y]: readonly [number, number], keen = true) {
    if (Math.hypot(x - mind.x, y - mind.y) < 0.14) return;
    mind.x = x;
    mind.y = y;
    b.figure.aim(x, y, keen);
  }

  /* ---- yawning ---- */

  private canYawn(b: Actor) {
    return (
      b.state === "rest" &&
      !b.busy &&
      b.figure.awake &&
      performance.now() - this.mind(b).yawned > YAWN_AGAIN &&
      this.pile.world.bodies.includes(b)
    );
  }

  private startYawn(catching = 0.6) {
    const first = pick(this.pile.world.bodies.filter((b) => b.o.pose === "sit" && this.canYawn(b)));
    if (!first) return;
    this.waves++;
    const caught = { n: 0 };
    this.yawn(first, catching, caught);
    this.timers.later(4200, () => {
      const { pile } = this;
      if (caught.n > 3 && this.waves < 3 && pile.quiet && !pile.away)
        pile.tell(first, `${first.o.name} started it.`, true);
    });
  }

  /** One yawns, and halfway through, its neighbours feel one coming too. */
  private yawn(b: Actor, catching: number, caught: { n: number }) {
    /* a wave dies out as soon as nobody can see it */
    if (this.pile.away || !this.canYawn(b)) return;
    this.mind(b).yawned = performance.now();
    this.pile.yawn(b);
    this.timers.later(850, () => {
      for (const other of this.pile.world.bodies) {
        const near = Math.hypot(other.x - b.x, other.y - b.y) < (other.r + b.r) * 1.5;
        if (other === b || !near || !this.canYawn(other) || Math.random() > catching) continue;
        caught.n++;
        this.timers.later(between(80, 900), () => this.yawn(other, catching * 0.9, caught));
      }
    });
  }

  /** Nobody gets up without a good yawn. */
  morning() {
    if (this.pile.still) return;
    this.timers.later(900, () => this.startYawn(0.85));
  }

  /* ---- sleeping ---- */

  private dream() {
    if (!isNight()) return;
    const sleeper = pick(this.pile.world.bodies.filter((b) => b.state === "rest" && !b.o.mine && b.o.pose !== "back"));
    if (sleeper) this.pile.snore(sleeper);
  }
}
