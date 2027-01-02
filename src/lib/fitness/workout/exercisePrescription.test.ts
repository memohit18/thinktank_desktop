import { describe, expect, it } from 'vitest';
import { setUnit } from './exercisePrescription';

describe('setUnit', () => {
  it.each([
    ['20-30 seconds', 'sec'],
    ['30 sec hold', 'sec'],
    ['45s', 'sec'],
    ['30-45 minutes', 'min'],
    ['2 min hold', 'min'],
    ['Light jog', 'min'],
    ['8-12', 'reps'],
    ['10 per side', 'reps'],
    [12, 'reps'],
    [null, 'reps'],
  ])('reads %s as %s', (target, unit) => {
    expect(setUnit(target)).toBe(unit);
  });
});
