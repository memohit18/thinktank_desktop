import { describe, expect, it } from 'vitest';
import { STEPS } from '@/lib/fitness/workout/exerciseSteps';
import { FLOOR, type Point } from './figure';
import { frameOf, movementOf, MOVEMENTS, outline } from './index';

const FRAMES = 120;
const times = Array.from({ length: FRAMES }, (_, i) => i / FRAMES);
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('the drawn movements', () => {
  it('cover every exercise of the home plans', () => {
    expect(Object.keys(MOVEMENTS).sort()).toEqual(Object.keys(STEPS).sort());
    expect(movementOf('push-up')).toBe(MOVEMENTS['Push Ups']);
    expect(movementOf('Leg Press')).toBeUndefined();
  });

  describe.each(Object.entries(MOVEMENTS))('%s', (_, move) => {
    const drawings = times.map((time) => move.draw(time));

    it('is a whole picture', () => {
      for (const { svg } of drawings) expect(svg).not.toMatch(/NaN|undefined/);
      const [left, top, size] = frameOf(move).split(' ').map(Number);
      for (const [x, y] of times.flatMap((time) => outline(move, time))) {
        expect(x).toBeGreaterThan(left + 12);
        expect(x).toBeLessThan(left + size - 12);
        expect(y).toBeGreaterThan(top + 12);
        expect(y).toBeLessThan(top + size - 12);
      }
    });

    it('keeps every joint above the floor', () => {
      for (const [, y] of times.flatMap((time) => outline(move, time))) {
        expect(y).toBeLessThan(FLOOR);
      }
    });

    it('moves without a jump, also where the loop starts again', () => {
      const points = times.map((time) => outline(move, time));
      const seconds = move.seconds / FRAMES;
      points.forEach((now, i) => {
        const before = points.at(i - 1)!;
        const fastest = Math.max(...now.map((p, j) => distance(p, before[j])));
        // No joint crosses the picture in less than a fifth of a second.
        expect(fastest / seconds).toBeLessThan(1300);
      });
    });
  });

  it('lifts the heels in calf raises, with straight legs', () => {
    const { draw } = MOVEMENTS['Calf Raises'];
    const [down, up] = [draw(0).joints, draw(0.5).joints];
    expect(up.legs[0].end[1]).toBeLessThan(down.legs[0].end[1] - 8);
    for (const { hip, legs } of [down, up]) {
      expect(distance(hip, legs[0].end)).toBeGreaterThan(118);
    }
  });

  it.each(['Plank', 'Side Plank', 'Wall Sit', 'Dead Hang', 'Dip Support Hold'])(
    'holds still in %s',
    (name) => {
      const move = MOVEMENTS[name];
      const start = outline(move, 0);
      for (const time of times) {
        outline(move, time).forEach((point, i) =>
          expect(distance(point, start[i])).toBeLessThan(2),
        );
      }
    },
  );

  it.each([
    'Push Ups',
    'Pull Ups',
    'Chin Ups',
    'Triceps Dips',
    'Hanging Leg Raises',
    'Barbell Squats',
  ])('keeps the hands on what they hold in %s', (name) => {
    const { draw } = MOVEMENTS[name];
    const holds = ({ joints }: ReturnType<typeof draw>): Point => {
      const [x, y] = joints.arms[0].end;
      // The bar of a squat moves along with the shoulders.
      return name === 'Barbell Squats'
        ? [distance(joints.arms[0].end, joints.shoulder), 0]
        : [x, y];
    };
    const start = holds(draw(0));
    for (const time of times) {
      expect(distance(holds(draw(time)), start)).toBeLessThan(1);
    }
  });
});
