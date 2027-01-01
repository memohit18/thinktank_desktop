import { describe, expect, it } from 'vitest';
import type { ProgressEntry } from '@/lib/fitness/progress/types';
import type { Transformation } from '@/lib/fitness/transformation/types';
import {
  currentWeek,
  plannedBodyFat,
  plannedWeight,
  valueAt,
  weighInLine,
  weighInOfWeek,
} from './planLine';

const plan: Transformation = {
  id: 'plan',
  currentWeightKg: 78,
  targetWeightKg: 72,
  currentBodyFat: null,
  targetBodyFat: 14,
  bmi: 24,
  bmr: 1700,
  tdee: 2500,
  dailyCalories: 2100,
  dailyProtein: 140,
  estimatedWeeks: 12,
  status: 'ACTIVE',
  createdAt: '2026-12-01',
  milestones: [
    { weekNumber: 12, targetWeightKg: 72, status: 'pending' },
    { weekNumber: 4, targetWeightKg: 75, status: 'completed' },
  ],
};

const entry = (recordedAt: string, weightKg: number | null): ProgressEntry => ({
  id: recordedAt,
  recordedAt,
  weightKg,
  bodyFatPercentage: null,
  waistCm: null,
  chestCm: null,
  armCm: null,
  thighCm: null,
});

describe('planned line', () => {
  it('runs through the milestones', () => {
    const line = plannedWeight(plan);
    expect(line).toEqual([
      { x: 0, y: 78 },
      { x: 4, y: 75 },
      { x: 12, y: 72 },
    ]);
    expect(valueAt(line, 2)).toBe(76.5);
    expect(valueAt(line, 0)).toBe(78);
    expect(valueAt(line, 20)).toBe(72);
  });

  it('is empty when a number is missing', () => {
    expect(plannedBodyFat(plan)).toEqual([]);
    expect(plannedWeight({ ...plan, estimatedWeeks: 0 })).toEqual([]);
    expect(valueAt([], 3)).toBeNull();
  });
});

describe('currentWeek', () => {
  it('starts at 1 and stops at the last week', () => {
    expect(currentWeek(plan, new Date(2026, 11, 1, 9))).toBe(1);
    expect(currentWeek(plan, new Date(2026, 11, 8, 9))).toBe(2);
    expect(currentWeek(plan, new Date(2027, 11, 1))).toBe(12);
    expect(currentWeek({ ...plan, createdAt: undefined })).toBeNull();
  });
});

describe('weigh-ins', () => {
  it('keeps those inside the plan and finds the last of a week', () => {
    const line = weighInLine(plan, [
      entry('2026-12-10', 76.8),
      entry('2026-12-08', 77),
      entry('2026-11-20', 79),
      entry('2026-12-09', null),
      entry('2026-12-01', 78),
    ]);
    expect(line.map(({ y }) => y)).toEqual([78, 77, 76.8]);
    expect(weighInOfWeek(line, 1)).toBe(78);
    expect(weighInOfWeek(line, 2)).toBe(76.8);
    expect(weighInOfWeek(line, 3)).toBeNull();
  });
});
