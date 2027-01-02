import { describe, expect, it } from 'vitest';
import { nextWorkout } from './trainingWeek';
import { unwrapTodayWorkout } from './workoutResponse';

const week = [1, 2, 0, 3, 4, 0, 0].map((number, index) => ({
  weekday: index + 1,
  workoutPlanDayId: number ? `day-${number}` : null,
  title: number ? `Workout ${number}` : null,
  isMissed: false,
}));

describe('unwrapTodayWorkout', () => {
  it('reads a rest day', () => {
    const today = unwrapTodayWorkout({
      success: true,
      data: { workoutPlanDay: null, isRestDay: true, weekday: 3, week },
    });
    expect(today).toEqual({
      day: null,
      isRestDay: true,
      movedFromYesterday: false,
      weekday: 3,
      week,
    });
  });

  it('is no rest day without a plan or from an older server', () => {
    const today = unwrapTodayWorkout({
      success: true,
      data: { workoutPlanDay: null },
    });
    expect(today).toMatchObject({ day: null, isRestDay: false, week: [] });
    expect(unwrapTodayWorkout({ success: true, data: null })).toBeNull();
  });
});

describe('nextWorkout', () => {
  const next = (weekday: number, days = week) =>
    nextWorkout({
      day: null,
      isRestDay: true,
      movedFromYesterday: false,
      weekday,
      week: days,
    });

  it('finds the next workout, also in the next week', () => {
    expect(next(3)).toEqual({ title: 'Workout 3', day: 'tomorrow' });
    expect(next(6)).toEqual({ title: 'Workout 1', day: 'on Monday' });
    expect(next(7)?.day).toBe('tomorrow');
    expect(next(1, [])).toBeNull();
  });

  it('knows a skipped weekday has a workout next week', () => {
    const skipped = week.map((day) =>
      day.weekday === 1
        ? { ...day, workoutPlanDayId: null, title: null, isMissed: true }
        : day,
    );
    expect(next(7, skipped)).toEqual({ title: null, day: 'tomorrow' });
  });
});
