/* Movement worked out frame by frame. Everything shares one animation frame,
   and nothing runs while nothing moves. */

/** Moves something, and says whether there is more to come. Slow, small movements say
    "slowly" and get every other frame: they look the same, at half the cost. */
export type Mover = (now: number) => boolean | "slowly";

const movers = new Set<Mover>();
let asked = 0;
let nap: ReturnType<typeof setTimeout> | undefined;

function ask() {
  clearTimeout(nap);
  nap = undefined;
  if (!asked && movers.size) asked = requestAnimationFrame(frame);
}

function frame(now: number) {
  asked = 0;
  let hurry = false;
  for (const move of [...movers]) {
    const more = movers.has(move) && move(now);
    if (!more) movers.delete(move);
    else if (more === true) hurry = true;
  }
  if (hurry) ask();
  /* Asking for a frame and then doing nothing with it is not free: Chrome goes over
     everything that breathes. So sleep past the next one, and take the one after. */ else if (movers.size && !asked)
    nap ??= setTimeout(ask, 20);
}

/** Call `move` on every frame until it returns false. Asking twice is the same as asking once. */
export function keepMoving(move: Mover) {
  if (movers.has(move) && nap) return;
  movers.add(move);
  ask();
}

export const stopMoving = (move: Mover) => movers.delete(move);
