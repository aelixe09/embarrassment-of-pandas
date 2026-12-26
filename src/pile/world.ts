import { clamp, type Random, rng } from "@/panda/geometry";
import { headroom, invent, NAMES, type Panda } from "./cast";

/* The physics of the pile, with no DOM in sight. Pandas are round bodies in a
   grassy dip. They roll downhill and right themselves like roly-poly toys. */

export type Body = {
  o: Panda;
  r: number;
  x: number;
  y: number;
  /** Where it was before this step. */
  px: number;
  py: number;
  vx: number;
  vy: number;
  /** Angle, spin, and the angle it settles at. */
  a: number;
  w: number;
  lean: number;
  /** Inverse mass. */
  im: number;
  /** Squash, and how fast the squash is changing. */
  sq: number;
  sv: number;
  /** Seconds since it last touched anything. */
  air: number;
  /** Hardest knock during this step. */
  hit: number;
  /** Speed before this step's collisions. */
  v0: number;
  touch: boolean;
  ground: boolean;
};

export const TICK = 1 / 240;

export function body(o: Panda, x: number, y: number, unit: number, random: Random = Math.random): Body {
  const r = o.r * unit;
  return {
    o,
    r,
    x,
    y,
    px: x,
    py: y,
    vx: 0,
    vy: 0,
    a: (random() - 0.5) * 0.6,
    w: 0,
    lean: o.lean ?? (random() - 0.5) * 0.34,
    im: 1 / (r * r),
    sq: 0,
    sv: 0,
    air: 0,
    hit: 0,
    v0: 0,
    touch: false,
    ground: false,
  };
}

export class World<B extends Body = Body> {
  bodies: B[] = [];
  /** The panda being dragged and where to. */
  held: { b: B; x: number; y: number } | null = null;
  W = 0;
  H = 0;
  cx = 0;
  /** Ground level in the middle, and how far it climbs at the sides. */
  base = 0;
  rise = 0;
  /** Scale of everything for this window. */
  unit = 1;
  grip = 0.16;

  measure(width: number, height: number) {
    this.W = width;
    this.H = height;
    this.cx = width / 2;
    this.unit = clamp(0.58, 0.42 + width / 2500, 1.18);
    this.base = height - 34 * this.unit;
    this.rise = Math.min(height * 0.3, width * 0.2);
  }

  floor(x: number) {
    const { base, rise, cx } = this;
    return base - rise * Math.max(0, (Math.min(1.1, Math.abs(x - cx) / cx) - 0.4) / 0.6) ** 1.6;
  }

  settle(steps: number) {
    for (let i = 0; i < steps; i++) this.step(TICK);
  }

  step(h: number) {
    const { bodies, cx, W, unit, grip } = this;
    const held = this.held?.b;
    const G = 2500 * unit ** 0.5;
    const TOP = 2100 * unit ** 0.5;

    for (const b of bodies) {
      b.px = b.x;
      b.py = b.y;
      b.hit = 0;
      if (this.held && b === held) {
        const dx = this.held.x - b.x;
        const dy = this.held.y - b.y;
        const m = Math.min(1, (b.r * 0.4) / (Math.hypot(dx, dy) || 1));
        b.x += dx * Math.min(0.3, m);
        b.y += dy * Math.min(0.3, m);
      } else {
        b.vy += G * h;
        b.vx -= ((b.x - cx) / cx) * G * 0.16 * h;
        b.v0 = Math.hypot(b.vx, b.vy);
        b.x += b.vx * h;
        b.y += b.vy * h;
      }
    }

    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        const am = a === held ? 0 : a.im;
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const R = a.r + b.r;
          if (Math.abs(dx) > R || Math.abs(dy) > R) continue;
          const d = Math.hypot(dx, dy) || 0.01;
          const over = R * 0.965 - d;
          if (over <= 0) continue;
          const bm = b === held ? 0 : b.im;
          const s = am + bm || 1;
          const nx = dx / d;
          const ny = dy / d;
          const ka = am / s;
          const kb = bm / s;
          if (!k) {
            const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            a.hit = Math.max(a.hit, v);
            b.hit = Math.max(b.hit, v);
          }
          a.x -= nx * over * ka;
          a.y -= ny * over * ka;
          b.x += nx * over * kb;
          b.y += ny * over * kb;
          /* friction */
          const slip = (b.x - b.px - a.x + a.px) * -ny + (b.y - b.py - a.y + a.py) * nx;
          const f = clamp(-over * grip, slip, over * grip);
          a.x += -ny * f * ka;
          a.y += nx * f * ka;
          b.x -= -ny * f * kb;
          b.y -= nx * f * kb;
          a.touch = b.touch = true;
        }
        if (am) {
          const e = 2;
          const slope = (this.floor(a.x + e) - this.floor(a.x - e)) / (2 * e);
          const c = 1 / Math.hypot(1, slope);
          const over = a.r * 0.93 - (this.floor(a.x) - a.y) * c;
          if (over > 0) {
            if (!k) a.hit = Math.max(a.hit, (a.vy - a.vx * slope) * c);
            a.x += slope * c * over;
            a.y -= c * over;
            a.ground = true;
          }
          if (a.x < a.r) a.x = a.r;
          if (a.x > W - a.r) a.x = W - a.r;
        }
      }
    }

    for (const b of bodies) {
      if (b === held) {
        b.vx = clamp(-1200, (b.x - b.px) / h, 1200);
        b.vy = clamp(-1200, (b.y - b.py) / h, 1200);
        b.air = 0.2;
        b.w += (clamp(-0.5, b.vx / 900, 0.5) - b.a) * 60 * h - b.w * 9 * h;
        b.a += b.w * h;
        continue;
      }
      b.vx = (b.x - b.px) / h;
      b.vy = (b.y - b.py) / h;
      const on = b.touch || b.ground;
      let v = Math.hypot(b.vx, b.vy);
      /* pushing overlaps apart must not launch anyone */
      const most = Math.min(TOP, on ? Math.max(b.v0, b.hit) + G * h : TOP);
      if (v > most) {
        b.vx *= most / v;
        b.vy *= most / v;
        v = most;
      }
      if (on) {
        const drag = Math.exp(-(v < 60 ? 7 : 1.5) * h);
        b.vx *= drag;
        b.vy *= drag;
        b.air = 0;
        if (b.ground) b.w += (b.vx / b.r - b.w) * Math.min(1, 14 * h) * Math.min(1, v / 160);
      } else b.air += h;
      if (b.hit > 240) b.sv += Math.min(2.6, b.hit / 420) * (b.sq < 0.14 ? 1 : 0);
      b.w += -Math.sin(b.a - b.lean) * (on ? (v < 180 ? 52 : 12) : 5) * h;
      b.w *= Math.exp(-(on ? 4.2 : 0.5) * h);
      b.a += b.w * h;
      b.sv += (-b.sq * 420 - b.sv * 17) * h;
      b.sq = clamp(-0.12, b.sq + b.sv * h, 0.2);
      b.touch = b.ground = false;
    }
  }

  /**
   * Fill the dip with a settled heap. The same window always gets the same pandas.
   * @param under lowest edge of the buttons, which the heap must not cover
   * @param mine pandas the visitor made
   * @param spare how many places to leave for latecomers
   */
  heap(under: number, mine: readonly Panda[], spare: number, make: (o: Panda, x: number, y: number) => B) {
    const { W, cx, base, unit } = this;
    const top = Math.max(under + 60, base - this.H * 0.43);
    let area = 0;
    for (let x = 0; x < W; x += 10) area += Math.max(0, this.floor(x) - top) * 10;
    const n = clamp(8, Math.round((area * 0.78) / (Math.PI * (66 * unit) ** 2)), 32);

    const random = rng(49);
    const names = new Set<string>();
    const crowd = [...mine];
    while (crowd.length < n - spare) {
      const o = invent(random);
      if (names.has(o.name) && names.size < NAMES.length) continue;
      names.add(o.name);
      crowd.push(o);
    }
    this.bodies = [];
    crowd
      .sort((a, b) => b.r - a.r)
      .forEach((o, i) => {
        const r = o.r * unit;
        const x = clamp(r, cx + (random() - 0.5) * W * 0.62, W - r);
        this.bodies.push(make(o, x, base - r - (i >> 2) * 110 * unit));
      });
    this.grip = 0.06;
    this.settle(1500);
    this.grip = 0.16;
    this.settle(300);

    /* keep the peak clear of the buttons */
    for (let k = 0; k < 8; k++) {
      const b = this.bodies.reduce((m, o) => (o.y - o.r < m.y - m.r ? o : m));
      if (b.o.mine || b.y - b.r * headroom(b.o) > under + 4) break;
      this.bodies.splice(this.bodies.indexOf(b), 1);
      this.settle(300);
    }
    for (const b of this.bodies) b.vx = b.vy = b.w = b.sq = b.sv = 0;
  }

  /** Where the pile is lowest, so a newcomer lands in plain sight. */
  gap(r: number, tries = 9) {
    const { W, H, cx } = this;
    let best = cx;
    let low = -1;
    for (let i = 0; i < tries; i++) {
      const x = cx + (tries > 5 ? i / (tries - 1) - 0.5 : Math.random() - 0.5) * W * 0.6;
      const y = Math.min(H, ...this.bodies.filter((b) => Math.abs(b.x - x) < (b.r + r) * 0.8).map((b) => b.y - b.r));
      if (y > low) {
        low = y;
        best = x;
      }
    }
    return best;
  }
}
