import { clamp } from "@/panda/geometry";
import { near } from "./moves";

/** Eyes that look at things. They jump to a new place, and the face turns after them. */
export class Gaze {
  private goal: readonly [x: number, y: number] = [0, 0];
  private eyes = [0, 0];
  private face = [0, 0];

  aim(x: number, y: number) {
    this.goal = [x, y];
  }

  /** Move for `dt` milliseconds. Returns false once it is looking where it wants to. */
  move(dt: number) {
    const eyes = this.follow(this.eyes, dt / 35);
    return this.follow(this.face, dt / 85) || eyes;
  }

  private follow(at: number[], k: number) {
    const dx = this.goal[0] - at[0];
    const dy = this.goal[1] - at[1];
    if (Math.abs(dx) + Math.abs(dy) < 0.04) return false;
    const part = 1 - Math.exp(-k);
    at[0] += dx * part;
    at[1] += dy * part;
    return true;
  }

  get moved() {
    return [...this.goal, ...this.eyes].some((n) => n !== 0);
  }

  /** Put the face and the eyes where they are now. `shy` eyes already look aside, so they have less room. */
  show(face: Element | null, eyes: Element | null, shy = false) {
    const room = shy ? 2.6 : 5.4;
    face?.setAttribute("transform", near(this.face[0] * 4.6, this.face[1] * 3.6));
    eyes?.setAttribute("transform", near(this.eyes[0] * room, this.eyes[1] * room));
  }
}

/** Turn a direction on the page into one a panda can aim at, given how far it is tilted and how big it is. */
export function towards(dx: number, dy: number, angle: number, size: number): [number, number] {
  const d = Math.hypot(dx, dy) || 1;
  const k = clamp(0, d / size, 1) / d;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [(dx * cos + dy * sin) * k, (dy * cos - dx * sin) * k];
}
