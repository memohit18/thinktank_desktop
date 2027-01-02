import type { Gear } from './gear';
import type { Muscle } from './muscles';
import { bothSides, hold, play, rep, type Key, type Values } from './pose';

export type Move3d = {
  /** The length of one loop. */
  seconds: number;
  at: (time: number) => Values;
  /** What stays where it is when straight arms or legs just do not reach. */
  hold: 'feet' | 'hands' | 'none';
  gear: Gear[];
  /** Where we look from: 0 = front, 90 = his left side, 180 = back. And how high. */
  view: [around: number, above: number];
  muscles: Muscle[];
};

type Options = Partial<Pick<Move3d, 'hold' | 'gear' | 'view'>> & {
  base?: Values;
};

export const move = (
  seconds: number,
  muscles: Muscle[],
  keys: Key[],
  { base, hold: holds = 'feet', gear = [], view = [40, 12] }: Options = {},
): Move3d => ({
  seconds,
  muscles,
  at: play(keys, base),
  hold: holds,
  gear,
  view,
});

export { bothSides, hold, rep };
export type { Key, Values };

export const GRIP = { curl: 62, thumb: 62, thumbIn: 20 } satisfies Values;
export const FLAT = {
  curl: 2,
  thumb: -38,
  thumbIn: 0,
  fx: 0.1,
  fy: 0,
  fz: 1,
  px: 0,
  py: -1,
  pz: 0,
} satisfies Values;

/** A squat, standing and at the bottom. */
export const TALL = {
  ballX: 0.17,
  ballZ: 0.09,
  toeOut: 14,
  kneeX: 0.32,
  hipY: 0.94,
  hipZ: 0,
  pelvis: 2,
  chest: 2,
  head: 0,
} satisfies Values;
export const LOW = {
  hipY: 0.53,
  hipZ: -0.215,
  pelvis: 36,
  chest: 32,
  head: 7,
} satisfies Values;

const DEGREES = 180 / Math.PI;

/** One straight line from the ankles (y, z) to the shoulders at this height. */
export function straight(
  shoulderY: number,
  [ankleY, ankleZ] = [0.135, -0.807],
): Values {
  const angle = Math.asin((shoulderY - ankleY) / 1.36);
  const pelvis = 90 - angle * DEGREES;
  return {
    pelvis,
    chest: pelvis - 3,
    head: pelvis - 22,
    hipY: ankleY + 0.885 * Math.sin(angle) + 0.006,
    hipZ: ankleZ + 0.885 * Math.cos(angle),
  };
}
/** On the toes, legs straight, hands flat on the floor. */
export const ON_TOES = {
  ...FLAT,
  fk: 0,
  hx: 0.285,
  hy: 0.045,
  hz: 0.465,
  ex: 0.75,
  ey: 0.25,
  ez: -0.8,
  ballX: 0.085,
  ballY: 0.03,
  ballZ: -0.86,
  foot: 78,
  toeOut: 0,
  kneeX: 0,
  kneeY: -1,
  kneeZ: 0.1,
} satisfies Values;

/** On the back, head toward -z, knees up and feet flat. */
export const ON_BACK = {
  hipY: 0.115,
  hipZ: 0,
  pelvis: -90,
  chest: -90,
  head: -84,
  ballX: 0.13,
  ballZ: 0.56,
  kneeY: 1,
  kneeZ: 0.3,
  kneeX: 0.05,
} satisfies Values;

/** On a flat bench, feet on the floor. */
export const ON_BENCH = {
  ...ON_BACK,
  hipY: 0.565,
  ballX: 0.2,
  ballZ: 0.58,
  toeOut: 10,
  kneeZ: 0.6,
} satisfies Values;
export const BENCH: Gear = { kind: 'bench', z: [-0.84, 0.1] };

/** Both hands at the chest, around one weight. Places from the shoulder. */
export const AT_CHEST = {
  ...GRIP,
  curl: 40,
  fk: 0,
  from: 1,
  hx: -0.15,
  hy: -0.17,
  hz: 0.2,
  ex: 0.35,
  ey: -1,
  ez: 0,
  fx: 0,
  fy: 1,
  fz: 0.15,
  px: -1,
  py: 0,
  pz: 0,
} satisfies Values;
