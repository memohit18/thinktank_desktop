import {
  add,
  ANKLE,
  bar,
  bench,
  COLORS,
  disc,
  dumbbell,
  FLOOR,
  front,
  leanOf,
  LEG,
  mix,
  rep,
  shadow,
  side,
  SPINE,
  type Arm,
  type Drawing,
  type FrontPose,
  type Joints,
  type Leg,
  type Movement,
  type Point,
  type SidePose,
} from './figure';

/* Starting positions that several exercises share. */

/** One slow repetition, drawn for how far it is, from 0 to 1. */
export const reps = (
  draw: (k: number) => Drawing,
  { seconds = 3.2, around }: { seconds?: number; around?: Point[] } = {},
): Movement => ({ seconds, around, draw: (time) => draw(rep(time)) });

/** Held still. Only the breath moves, and hardly. */
export const hold = (
  draw: (breath: number) => Drawing,
  around?: Point[],
): Movement => ({
  seconds: 4,
  around,
  draw: (time) => draw(Math.sin(time * 2 * Math.PI) * 0.6),
});

export const flat = (x: number): Leg => ({ at: [x, ANKLE] });

/** Upright from the side. */
export const standing = (pose: Partial<SidePose> & Pick<SidePose, 'arms'>) =>
  side({
    hip: [168, 187],
    lean: 2,
    head: 0,
    legs: [flat(168)],
    ...pose,
    behind: join(shadow(178, 52), pose.behind),
  });

/** Upright, seen from the front. */
export const facing = (pose: Partial<FrontPose> & Pick<FrontPose, 'arms'>) =>
  front({
    hip: [170, 196],
    legs: [{ at: [148, ANKLE] }, { at: [192, ANKLE] }],
    ...pose,
    behind: join(shadow(170, 62), pose.behind),
  });

type Prop = SidePose['behind'];
export const join =
  (...props: Prop[]) =>
  (joints: Joints) =>
    props
      .map((prop) => (typeof prop === 'function' ? prop(joints) : (prop ?? '')))
      .join('');

/** A straight body from the toes to the shoulders, at this shoulder height. */
export function straightBody(
  feet: Point,
  shoulderY: number,
  pose: Pick<SidePose, 'arms'> & Partial<SidePose>,
) {
  const length = SPINE + LEG;
  const shoulder: Point = [
    feet[0] + Math.sqrt(length ** 2 - (feet[1] - shoulderY) ** 2),
    shoulderY,
  ];
  const hip = mix(shoulder, feet, SPINE / length);
  return side({
    hip,
    lean: leanOf(hip, shoulder),
    head: -18,
    legs: [
      { at: feet, toe: 82 },
      { at: add(feet, 4, 0), toe: 82 },
    ],
    ...pose,
  });
}

/** On the back on a bench, head to the left. */
export const onBench = (pose: Partial<SidePose> & Pick<SidePose, 'arms'>) =>
  side({
    hip: [200, 247],
    lean: -90,
    head: 4,
    legs: [flat(262)],
    ...pose,
    behind: join(shadow(180, 108), bench(88, 222), pose.behind),
  });

/** On the back on the floor, knees bent. */
export const onBack = (pose: Partial<SidePose> & Pick<SidePose, 'arms'>) =>
  side({
    hip: [190, 301],
    lean: -90,
    head: 4,
    legs: [flat(252)],
    ...pose,
    behind: join(shadow(180, 120), pose.behind),
  });

/** Leaning forward from the hips with a flat back. */
export const hinged = (pose: Partial<SidePose> & Pick<SidePose, 'arms'>) =>
  side({
    hip: [138, 200],
    lean: 62,
    head: -28,
    legs: [flat(160)],
    ...pose,
    behind: join(shadow(180, 66), pose.behind),
  });

/** A pull-up bar that points at us, on a stand to the right. */
export const BAR: Point = [184, 40];
export const pullUpStand = (center = 200) =>
  shadow(center, 92) +
  bar([272, BAR[1]], [272, FLOOR], 9) +
  bar(BAR, [272, BAR[1]], 7) +
  disc(BAR, 7, COLORS.metal);

/** A pull-up bar from the front, with its two posts. */
export const wideBar = bar([42, 52], [298, 52], 7);
export const posts =
  shadow(170, 130) +
  bar([48, 52], [48, FLOOR], 9) +
  bar([292, 52], [292, FLOOR], 9);

/* Things in the hands. */

/** A barbell or dumbbell that points at us. */
export const plate =
  (radius: number) =>
  ({ end }: { end: Point }) =>
    disc(end, radius);
/** Only in the near hand, for one bar that both hands hold. */
export const barbell =
  (radius = 21) =>
  ({ arms }: Joints) =>
    disc(arms[0].end, radius);
/** A dumbbell in line with the forearm's side, as in a hammer curl. */
export const alongHand = ({ end, angle }: { end: Point; angle: number }) =>
  dumbbell(end, -angle);

/** A long bar across the picture, through both hands. */
export const longBar =
  (half = 92, size = 20) =>
  ({ arms }: Joints) => {
    const [x, y] = mix(arms[0].end, arms[1].end, 0.5);
    return (
      bar([x - half, y], [x + half, y], 4) +
      [-half + 8, half - 8]
        .map((off) =>
          bar([x + off, y - size], [x + off, y + size], 9, COLORS.dark),
        )
        .join('')
    );
  };

/** A wall to lean on or to hold. */
export const wall = (x: number, top = 60) => bar([x, top], [x, FLOOR - 2], 16);

/** The ankle when the heel lifts and the toes stay where they are. */
export function onToes(x: number, angle: number): { at: Point; toe: number } {
  const turn = (angle * Math.PI) / 180;
  const toes: Point = [x + 24, FLOOR];
  return {
    at: [
      toes[0] - 24 * Math.cos(turn) + 12 * Math.sin(turn),
      toes[1] - 24 * Math.sin(turn) - 12 * Math.cos(turn),
    ],
    toe: angle,
  };
}

/** Arm angles between two positions. */
export const swing = (
  from: [upper: number, lower: number],
  to: [upper: number, lower: number],
  k: number,
) => ({ upper: mix(from[0], to[0], k), lower: mix(from[1], to[1], k) });

export const both = (arm: Arm): [Arm, Arm] => [arm, arm];
