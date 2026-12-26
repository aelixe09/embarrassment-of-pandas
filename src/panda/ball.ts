import { headOf } from "./faces";
import { fur, limb, ring } from "./geometry";
import { BLK, FUR, line, oval, PAD, put, RIM, SHD, shape } from "./svg";

/** Radius of the ball, inside its fur. */
export const BALL = 116;

const foot = (x: number, turn: number) =>
  put(
    x,
    92,
    turn,
    1,
    shape(fur(ring(0, 0, 27, 24), 3, 5, 7), BLK) +
      oval(0, 4, 11, 9, PAD) +
      oval(-13, -6, 4.4, 5, PAD) +
      oval(-4.6, -12, 4.4, 5, PAD) +
      oval(5.4, -12, 4.4, 5, PAD) +
      oval(13.6, -5, 4.4, 5, PAD),
  );

/** A panda rolled up as round as it will go. It fills a circle, so that it can hide what is behind it. */
export const ball = () =>
  [
    shape(fur(ring(0, 0, BALL + 2), 3, 3, 9), FUR),
    `<clipPath id="c-ball"><circle r="${BALL}"/></clipPath><g clip-path="url(#c-ball)">`,
    `<path d="M-130 20Q-60 52 0 40T130 20V130H-130Z" fill="${BLK}"/>`,
    shape(fur(limb([-122, -20, -96, 40, -30, 82], 60, 40), 3, 9, 9), BLK),
    shape(fur(limb([122, -20, 96, 40, 30, 82], 60, 40), 3, 11, 9), BLK),
    line("M-108-8Q-94 34-60 58M108-8Q94 34 60 58", RIM, 5),
    `<path d="M96-90Q128 0 74 96L130 120V-120Z" fill="${SHD}" opacity=".5"/>`,
    "</g>",
    put(0, 0, 0, 1.06, headOf("dizzy")),
    foot(-44, 24),
    foot(44, -24),
  ].join("");
