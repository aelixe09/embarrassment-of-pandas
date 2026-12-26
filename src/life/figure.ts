import { calm, play } from "@/lib/motion";
import { keepMoving, stopMoving } from "@/lib/tween";
import type { Mood } from "@/panda/faces";
import { type Curve, clamp } from "@/panda/geometry";
import { ARMS, armOf, armPair, armsInFront, type Look, POSES, type Pose } from "@/panda/poses";
import { Gaze } from "./gaze";
import {
  APPEAR,
  DURING,
  flick,
  LAND,
  type Move,
  NOD,
  OPEN,
  type PartName,
  QUICK,
  SPEAK,
  type State,
  transform,
  WAG,
} from "./moves";

/* A panda that moves. Give it an <svg> and tell it how to look: it finds its
   own way there. Arms swing, a new expression pops open, and a change from
   lying to sitting happens inside a squash, where you can't see the cut.

   Parts are moved by setting their transform here, not with CSS animations:
   those make Chrome work out the layers of the whole page again each time one
   starts or stops. Only the whole <svg> may use CSS. */

export type Posture = { pose: Pose; look: Look; state?: State };

const SWING = 300;
const DUCK = 90;
const CROUCH: Keyframe[] = [{ transform: "none" }, { transform: "scale(1.1,.8)" }];
const RISE: Keyframe[] = [
  { transform: "scale(1.1,.8)" },
  { transform: "scale(.95,1.08)", offset: 0.45 },
  { transform: "scale(1.02,.98)", offset: 0.75 },
  { transform: "none" },
];

const ASLEEP = new Set<Mood>(["sleepy", "nibbling", "yawning"]);

/** Goes a little too far and comes back, like something soft. */
const springy = (p: number) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
const mix = (a: Curve, b: Curve, p: number) => a.map((n, i) => n + (b[i] - n) * p) as unknown as Curve;

/** The figures on the page, by their drawing. */
export const figures = new WeakMap<Element, Figure>();

type Playing = Move & { from: number; times: number };

export class Figure {
  private now: Posture | null = null;
  /** When it comes back up from a squash, or 0. */
  private down = 0;
  private parts = new Map<string, SVGElement | null>();
  private once = new Map<PartName, Playing>();
  private during = new Map<PartName, Playing>();
  /** Where the left arm is at this moment, and where it is going. */
  private curve: Curve = ARMS.rest;
  private swing: { from: Curve; to: Curve; start: number; tuck: boolean } | null = null;
  private gaze = new Gaze();
  /** Following something, not just looking around. */
  private keen = false;
  private last = 0;

  constructor(
    readonly svg: SVGSVGElement,
    already?: Posture,
  ) {
    figures.set(svg, this);
    if (!already) return;
    this.now = already;
    this.curve = ARMS[armOf(already.look)];
  }

  /** Stop moving for good. */
  destroy() {
    stopMoving(this.move);
    figures.delete(this.svg);
  }

  /** Take on a new look. `instant` skips the movement in between. */
  show(next: Posture, instant = calm()) {
    const was = this.now;
    this.now = next;
    if (instant || !was) {
      this.down = 0;
      this.draw();
      if (!instant) this.start();
    } else if (this.down) return; /* it comes up as whatever it should be by then */
    else if (was.pose !== next.pose) {
      this.down = performance.now() + DUCK;
      play(this.svg, CROUCH, DUCK);
      keepMoving(this.move);
    } else this.change(was.look, next.look);
  }

  private part(name: string) {
    let el = this.parts.get(name);
    if (el === undefined) {
      el = this.svg.querySelector<SVGElement>(`.${name}`);
      this.parts.set(name, el);
    }
    return el;
  }

  private draw() {
    if (!this.now) return;
    const { pose, look } = this.now;
    this.parts.clear();
    this.once.clear();
    this.during.clear();
    this.swing = null;
    this.curve = ARMS[armOf(look)];
    this.svg.innerHTML = POSES[pose](look);
    if (this.gaze.moved) this.turnFace();
  }

  private start() {
    const moves = DURING[this.now?.state ?? "rest"];
    if (!moves) return;
    const from = performance.now();
    for (const [part, move] of Object.entries(moves))
      this.during.set(part as PartName, { times: Number.POSITIVE_INFINITY, ...move, from });
    keepMoving(this.move);
  }

  private play(part: PartName, move: Move) {
    if (calm() || !this.part(part)) return;
    this.once.set(part, { ...move, from: performance.now(), times: 1 });
    keepMoving(this.move);
  }

  private change(was: Look, look: Look) {
    const from = this.curve;
    this.draw();
    if (was.mood !== look.mood) {
      this.play("eyes", OPEN);
      this.play("mouth", SPEAK);
      this.play("head", NOD);
    }
    if (was.hat !== look.hat) this.play("hat", LAND);
    if (was.hold !== look.hold) this.play("item", APPEAR);
    this.swingArms(from, armsInFront(was) && !armsInFront(look));
    this.start();
  }

  private swingArms(from: Curve, tuck: boolean) {
    const to = this.curve;
    const left = this.part("arm-l");
    const right = this.part("arm-r");
    if (!left || !right || from.every((n, i) => Math.abs(n - to[i]) < 0.5)) return;
    /* paws on their way down stay in front of the face until they are clear of it */
    if (tuck) this.svg.append(left, right);
    this.swing = { from, to, start: performance.now(), tuck };
    this.bend(from);
    keepMoving(this.move);
  }

  private bend(curve: Curve) {
    const left = this.part("arm-l");
    const right = this.part("arm-r");
    this.curve = curve;
    if (left && right) [left.innerHTML, right.innerHTML] = armPair(curve);
  }

  /** One frame. Returns whether there is more to come. */
  private move = (now: number) => {
    const dt = Math.min(50, now - this.last);
    this.last = now;

    if (this.down) {
      if (now < this.down) return true;
      this.down = 0;
      this.draw();
      play(this.svg, RISE, 380);
      this.start();
    }

    if (this.swing) {
      const { from, to, start, tuck } = this.swing;
      const p = clamp(0, (now - start) / SWING, 1);
      this.bend(p < 1 ? mix(from, to, springy(p)) : to);
      if (p === 1) {
        this.swing = null;
        const [left, right] = [this.part("arm-l"), this.part("arm-r")];
        if (tuck && left && right) this.part("head")?.before(left, right);
      }
    }

    for (const [name, m] of this.during)
      if (!this.once.has(name) && !this.advance(name, m, now)) this.during.delete(name);
    for (const [name, m] of this.once) if (!this.advance(name, m, now)) this.once.delete(name);

    const looking = this.gaze.move(dt);
    if (looking) this.turnFace();

    if (this.swing || (looking && this.keen)) return true;
    if (this.during.size && QUICK.states.has(this.now?.state ?? "rest")) return true;
    for (const name of this.once.keys()) if (QUICK.parts.has(name)) return true;
    return this.during.size || this.once.size || looking ? "slowly" : false;
  };

  private advance(name: PartName, m: Playing, now: number) {
    const p = Math.max(0, now - m.from) / m.ms;
    const over = p >= m.times;
    this.part(name)?.setAttribute("transform", transform(name, over ? {} : m.at(p % 1)));
    return !over;
  }

  private turnFace() {
    this.gaze.show(this.part("face"), this.part("peepers"), this.now?.look.mood === "shy");
  }

  /** Look towards something. Both numbers go from -1 to 1, seen from the panda. */
  aim(x: number, y: number, keen = true) {
    this.gaze.aim(x, y);
    this.keen = keen;
    keepMoving(this.move);
  }

  /** Has a face showing, with its eyes open. */
  get awake() {
    if (this.down || !this.now) return false;
    const { pose, look } = this.now;
    return (pose === "sit" || pose === "loaf") && !ASLEEP.has(look.mood ?? "calm");
  }

  /** Flick an ear, or wag the tail if that is what shows. */
  twitch() {
    if (this.down) return;
    if (this.now?.pose === "back" && Math.random() < 0.7) this.play("tail", WAG);
    else if (Math.random() < 0.5) this.play("ear-l", flick(-1));
    else this.play("ear-r", flick(1));
  }
}
