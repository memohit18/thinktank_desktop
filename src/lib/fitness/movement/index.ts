import { exerciseKey } from '@/lib/fitness/workout/exerciseSteps';
import { CORE_AND_CARDIO } from './core';
import { COLORS, FLOOR, type Movement, type Point } from './figure';
import { LOWER_BODY } from './lowerBody';
import { UPPER_BODY } from './upperBody';

export const MOVEMENTS: Record<string, Movement> = {
  ...UPPER_BODY,
  ...LOWER_BODY,
  ...CORE_AND_CARDIO,
};

const BY_KEY = new Map(
  Object.entries(MOVEMENTS).map(([name, move]) => [exerciseKey(name), move]),
);

/** The drawing for an exercise, by any spelling of its name. */
export const movementOf = (name: string) => BY_KEY.get(exerciseKey(name));

/** Every joint, and the parts of hands, feet and hair beyond them. */
export function outline(move: Movement, time: number): Point[] {
  const { hip, shoulder, head, arms, legs } = move.draw(time).joints;
  return [
    hip,
    shoulder,
    [head[0], head[1] - 10],
    ...[...arms, ...legs].flatMap(({ mid, end }) => [mid, end]),
  ];
}

const frames = new Map<Movement, string>();

/** One square that fits the whole movement, so that nothing is cut off. */
export function frameOf(move: Movement) {
  const known = frames.get(move);
  if (known) return known;
  const points: Point[] = [...(move.around ?? [])];
  for (let i = 0; i < 24; i += 1) points.push(...outline(move, i / 24));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const top = Math.min(...ys);
  const bottom = Math.max(FLOOR - 14, ...ys);
  const size = Math.max(right - left, bottom - top, 190) + 74;
  const frame = [
    (left + right - size) / 2,
    (top + bottom - size) / 2,
    size,
    size,
  ]
    .map((value) => value.toFixed(1))
    .join(' ');
  frames.set(move, frame);
  return frame;
}

export const BACKDROP = COLORS.backdrop;
export type { Movement };
