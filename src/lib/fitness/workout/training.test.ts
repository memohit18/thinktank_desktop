import { describe, expect, it } from 'vitest';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';
import {
  beatsLastSet,
  describeSet,
  describeTarget,
  findLastSets,
  findLastTime,
  pickExercise,
  stepValue,
} from './training';
import { unwrapWorkoutHistory } from './workoutResponse';

const exercise = (id: string, extra: Partial<WorkoutExercise> = {}) => ({
  id,
  name: id,
  targetSets: 3,
  targetReps: '8-10',
  targetWeightKg: 40,
  restSeconds: 90,
  order: 1,
  completed: false,
  skipped: false,
  loggedSets: [],
  ...extra,
});

describe('pickExercise', () => {
  const list = [
    exercise('bench', { completed: true }),
    exercise('fly', { skipped: true }),
    exercise('press'),
  ];

  it('follows the user, then the first open exercise', () => {
    expect(pickExercise(list, 'bench')?.id).toBe('bench');
    expect(pickExercise(list, null)?.id).toBe('press');
    expect(pickExercise(list, 'gone')?.id).toBe('press');
  });

  it('is empty when everything is done', () => {
    expect(pickExercise(list.slice(0, 2), null)).toBeNull();
  });
});

describe('describeTarget', () => {
  it('covers weights, body weight and cardio', () => {
    expect(describeTarget(exercise('a'))).toBe('3 sets of 8-10 at 40 kg');
    expect(describeTarget(exercise('a', { targetWeightKg: null }))).toBe(
      '3 sets of 8-10',
    );
    expect(
      describeTarget(exercise('a', { targetSets: 1, targetReps: '30 minutes' })),
    ).toBe('30 minutes');
  });
});

describe('stepValue', () => {
  it('steps without rounding errors and stops at the minimum', () => {
    expect(stepValue('40', 2.5)).toBe('42.5');
    expect(stepValue('', 2.5)).toBe('2.5');
    expect(stepValue('0.1', 0.2)).toBe('0.3');
    expect(stepValue('1', -2.5)).toBe('0');
    expect(stepValue('1', -1, 1)).toBe('1');
  });
});

describe('findLastTime', () => {
  const today = { id: 'day', label: 'Upper body', exercises: [] };
  const item = (id: string, date: string, extra = {}) => ({
    id,
    label: 'Upper body',
    date,
    volumeKg: 1000,
    ...extra,
  });

  it('takes the newest session of the same workout, not the running one', () => {
    const history = [
      item('old', '2026-12-01'),
      item('now', '2027-01-02'),
      item('last', '2026-12-28'),
      item('legs', '2026-12-30', { label: 'Legs' }),
      item('empty', '2026-12-31', { volumeKg: 0 }),
    ];
    expect(findLastTime(history, today, 'now')?.id).toBe('last');
    expect(findLastTime([], today, null)).toBeNull();
    expect(
      findLastTime(history, { ...today, label: null }, null),
    ).toBeNull();
  });

  it('reads the list as the API sends it, without names or volume', () => {
    const { items } = unwrapWorkoutHistory({
      success: true,
      data: {
        items: [
          {
            id: 'skipped',
            status: 'skipped',
            createdAt: '2027-01-01T08:00:00Z',
            workoutPlanDay: { id: 'day', title: 'Upper body' },
          },
          {
            id: 'same-day',
            status: 'completed',
            createdAt: '2026-12-28T08:00:00Z',
            workoutPlanDay: { id: 'day', title: 'Upper body' },
          },
        ],
      },
    });
    expect(items[0].label).toBe('Upper body');
    expect(findLastTime(items, { ...today, label: null }, null)?.id).toBe(
      'same-day',
    );
  });
});

const set = (weightKg: number | null, reps: number) => ({
  id: `${weightKg}-${reps}`,
  setNumber: 1,
  weightKg,
  reps,
  completed: true,
});

describe('findLastSets', () => {
  const session = {
    sessionId: 's1',
    status: 'completed',
    exercises: [exercise('old-id', { name: 'Cable fly', loggedSets: [set(20, 12)] })],
  };

  it('matches by id, then by name for a new plan', () => {
    expect(findLastSets(session, exercise('old-id'))).toHaveLength(1);
    expect(
      findLastSets(session, exercise('new-id', { name: 'cable fly ' })),
    ).toHaveLength(1);
    expect(findLastSets(session, exercise('squat'))).toEqual([]);
    expect(findLastSets(null, exercise('squat'))).toEqual([]);
  });
});

describe('sets', () => {
  it('describes weights, body weight and time', () => {
    expect(describeSet(set(42.5, 10))).toBe('42.5 × 10');
    expect(describeSet(set(0, 10))).toBe('10 reps');
    expect(describeSet(set(0, 20), 'min')).toBe('20 min');
    expect(describeSet(set(0, 30), 'sec')).toBe('30 sec');
  });

  it('compares with the same set last time', () => {
    expect(beatsLastSet(set(40, 11), set(40, 10))).toBe(true);
    expect(beatsLastSet(set(40, 10), set(40, 10))).toBe(false);
    expect(beatsLastSet(set(null, 12), set(null, 10))).toBe(true);
    expect(beatsLastSet(set(40, 10))).toBe(false);
  });
});
