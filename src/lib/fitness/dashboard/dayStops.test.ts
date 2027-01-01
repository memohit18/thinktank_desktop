import { describe, expect, it } from 'vitest';
import type { MealItem } from '@/lib/fitness/meals/types';
import type { WorkoutDay } from '@/lib/fitness/workout/types';
import { buildDayStops, dayHeadline, findNextStop } from './dayStops';

const food = (type: MealItem['type'], status: string, extra = {}): MealItem => ({
  id: `${type}-${status}`,
  type,
  name: type,
  calories: 100,
  protein: 10,
  carbs: 10,
  fats: 10,
  status,
  ...extra,
});

const workout: WorkoutDay = {
  id: 'day-1',
  exercises: [
    {
      id: 'ex-1',
      name: 'Bench press',
      targetSets: 3,
      targetReps: 10,
      targetWeightKg: 40,
      restSeconds: 90,
      order: 1,
      completed: false,
      skipped: false,
      loggedSets: [],
    },
  ],
};

describe('buildDayStops', () => {
  it('puts meals in order and the workout last', () => {
    const stops = buildDayStops(
      [food('dinner', 'pending'), food('breakfast', 'completed')],
      workout,
      false,
    );
    expect(stops.map(({ id }) => id)).toEqual(['breakfast', 'dinner', 'workout']);
  });

  it('keeps a meal open until every food is logged', () => {
    const [lunch] = buildDayStops(
      [food('lunch', 'completed'), food('lunch', 'pending')],
      null,
      false,
    );
    expect(lunch).toMatchObject({ status: 'todo', pending: [{ status: 'pending' }] });
  });

  it('counts a meal as skipped only when all of it was', () => {
    const status = (...statuses: string[]) =>
      buildDayStops(statuses.map((item) => food('snack', item)), null, false)[0]
        .status;
    expect(status('skipped', 'skipped')).toBe('skipped');
    expect(status('skipped', 'partial')).toBe('done');
    expect(status('replaced', 'skipped')).toBe('done');
  });

  it('leaves the workout out when there is none today', () => {
    expect(buildDayStops([], null, false)).toEqual([]);
    expect(buildDayStops([], { ...workout, exercises: [] }, false)).toEqual([]);
    expect(buildDayStops([], null, true)).toMatchObject([{ status: 'done' }]);
  });
});

describe('dayHeadline', () => {
  const headline = (...meals: MealItem[]) =>
    dayHeadline(buildDayStops(meals, null, false));

  it('names the next meal, with its time when the server sends a clock time', () => {
    expect(headline(food('snack', 'pending'))).toBe('Snack is next');
    expect(headline(food('snack', 'pending', { scheduledTime: '9:30:00' }))).toBe(
      'Snack is next at 09:30',
    );
    expect(headline(food('snack', 'pending', { scheduledTime: 'Evening' }))).toBe(
      'Snack is next',
    );
  });

  it('covers a finished day and an empty one', () => {
    expect(headline(food('lunch', 'completed'))).toBe('All done for today');
    expect(headline()).toBe('Nothing planned today');
    expect(findNextStop([])).toBeNull();
  });
});
