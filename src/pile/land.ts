import { clamp, n1, rng } from "@/panda/geometry";
import { climb } from "@/panda/poses";
import { flower, leaves } from "@/panda/props";
import { cane } from "@/panda/scenery";
import { put } from "@/panda/svg";
import type { World } from "./world";

type Spray = readonly (readonly [rot: number, scale: number])[];

/** The big bamboo at either side and the ground, drawn to fit the window. */
export function land(world: World, under: number) {
  const { W, H, unit } = world;
  const colors = ["var(--bam)", "var(--green)", "var(--leaf)"] as const;
  const h = H / unit + 60;
  const big = W > 700;
  const f = big ? 1 : 0.42;
  const side = -128 * clamp(0, (700 - W) / 260, 1);
  const top = (x: number, l: Spray, color: string) =>
    leaves(
      x,
      big ? -8 : -30,
      l.map(([a, k]) => [a, k * f] as const),
      color,
    );
  const perch = W >= 600 ? 400 : under / unit + 120;

  const left =
    cane(168, -40, h, 30, ...colors, 11) +
    cane(98, -60, h, 44, ...colors, 4) +
    cane(24, -40, h, 54, ...colors, 7) +
    top(
      150,
      [
        [40, 3],
        [70, 3.4],
        [100, 2.8],
        [14, 2.6],
      ],
      "var(--bam)",
    ) +
    top(
      60,
      [
        [30, 3.4],
        [62, 3.8],
        [94, 3],
      ],
      "var(--leaf)",
    );
  const right =
    cane(-174, -40, h, 30, ...colors, 8) +
    cane(-94, -60, h, 46, ...colors, 5) +
    cane(-20, -40, h, 54, ...colors, 3) +
    top(
      -140,
      [
        [140, 3],
        [110, 3.4],
        [80, 2.8],
        [166, 2.6],
      ],
      "var(--bam)",
    ) +
    top(
      -50,
      [
        [150, 3.4],
        [118, 3.8],
        [86, 3],
      ],
      "var(--leaf)",
    ) +
    put(-94, perch, 0, 1.05, climb("cheerful"));

  let back = "";
  let front = "";
  let tufts = "";
  let flowers = "";
  const random = rng(9);
  for (let x = 0; x <= W + 20; x += 20) {
    const y = world.floor(x);
    back += `L${x} ${n1(y - 30 * unit + Math.sin(x / 47) * 4)}`;
    front += `L${x} ${n1(y - 9 * unit + Math.sin(x / 31 + 2) * 3)}`;
  }
  for (let x = 0; x < W; x += 9 + random() * 16) {
    const y = world.floor(x) - 7 * unit;
    const tall = (12 + random() * 17) * unit;
    const d = (random() - 0.5) * 16;
    tufts += `M${n1(x - 4)} ${n1(y + 8)}Q${n1(x + d * 0.3)} ${n1(y - tall * 0.5)} ${n1(x + d)} ${n1(y - tall)}Q${n1(x + 4 + d * 0.3)} ${n1(y - tall * 0.4)} ${n1(x + 5)} ${n1(y + 8)}Z`;
  }
  for (let x = random() * 60; x < W; x += 70 + random() * 150)
    flowers += put(
      n1(x),
      n1(world.floor(x) + (4 + random() * 16) * unit),
      n1(random() * 70),
      n1((0.65 + random() * 0.4) * unit ** 0.5),
      flower(random() < 0.6 ? "#fff" : "#cbb2ff"),
    );

  return {
    sides: put(side * unit, 0, 0, unit, left) + put(W - side * unit, 0, 0, unit, right),
    slope: `<path d="M0 ${H}${back}V${H}Z" fill="var(--grass)"/>`,
    lip: `<path d="M0 ${H}${front}V${H}Z" fill="var(--green)"/><path d="${tufts}" fill="var(--green)"/>${flowers}`,
    /** The nose of the panda up the bamboo. */
    nose: [W - side * unit - (94 + 1.05 * 50) * unit, (perch - 1.05 * 60) * unit] as const,
  };
}
