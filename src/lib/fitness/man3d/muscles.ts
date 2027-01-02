/** Where each muscle is on the resting body (arms out to the sides), left side. */
type Spot = [
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  /** The side of the body it is on: 1 front, -1 back, 0 all around. */
  facing: 1 | 0 | -1,
];

export const MUSCLES = {
  chest: [[0.095, 1.32, 0.1, 0.12, 0.075, 0.1, 1]],
  frontDelts: [[0.2, 1.45, 0.02, 0.07, 0.07, 0.07, 1]],
  sideDelts: [[0.22, 1.49, -0.04, 0.08, 0.05, 0.08, 0]],
  rearDelts: [[0.2, 1.45, -0.1, 0.08, 0.07, 0.07, -1]],
  triceps: [[0.34, 1.44, -0.09, 0.13, 0.07, 0.07, -1]],
  biceps: [[0.34, 1.44, 0, 0.11, 0.06, 0.06, 1]],
  forearms: [[0.53, 1.43, -0.04, 0.11, 0.07, 0.07, 0]],
  lats: [[0.14, 1.26, -0.07, 0.09, 0.13, 0.12, -1]],
  midBack: [[0.05, 1.38, -0.1, 0.09, 0.1, 0.08, -1]],
  lowerBack: [[0.04, 1.13, -0.08, 0.07, 0.1, 0.09, -1]],
  abs: [[0.03, 1.17, 0.11, 0.07, 0.14, 0.08, 1]],
  obliques: [[0.125, 1.15, 0.03, 0.06, 0.09, 0.1, 0]],
  hipFlexors: [[0.08, 0.95, 0.09, 0.08, 0.08, 0.07, 1]],
  quads: [[0.1, 0.7, 0.05, 0.1, 0.2, 0.11, 1]],
  hamstrings: [[0.1, 0.7, -0.05, 0.1, 0.19, 0.11, -1]],
  glutes: [[0.085, 0.93, -0.1, 0.11, 0.1, 0.1, -1]],
  sideGlutes: [[0.15, 0.97, -0.02, 0.07, 0.1, 0.11, 0]],
  calves: [[0.09, 0.36, -0.1, 0.1, 0.17, 0.1, -1]],
} satisfies Record<string, Spot[]>;

export type Muscle = keyof typeof MUSCLES;

/** How much of these muscles there is at one point of the skin, 0 to 1. */
export function glowAt(
  muscles: Muscle[],
  [x, y, z]: number[],
  normalZ: number,
) {
  let glow = 0;
  for (const [cx, cy, cz, width, height, depth, facing] of muscles.flatMap(
    (name): Spot[] => MUSCLES[name] as Spot[],
  )) {
    const away = Math.hypot(
      (Math.abs(x) - cx) / width,
      (y - cy) / height,
      (z - cz) / depth,
    );
    const side = facing
      ? Math.min(1, Math.max(0, 0.5 + facing * normalZ * 1.1))
      : 1;
    glow = Math.max(glow, Math.max(0, 1.25 - away) * side);
  }
  return Math.min(1, glow);
}
