import { describe, expect, it } from 'vitest';
import { servingsOf, servingUnit, splitAmount } from './mealAmount';

describe('typed amounts', () => {
  it.each([
    ['3 sattu ke parathe', { count: 3, unit: null, name: 'sattu ke parathe' }],
    ['250g curd', { count: 250, unit: 'g', name: 'curd' }],
    ['1.5 l milk', { count: 1500, unit: 'ml', name: 'milk' }],
    ['3 grapes', { count: 3, unit: null, name: 'grapes' }],
    ['litchi', { count: null, unit: null, name: 'litchi' }],
  ])('splits "%s"', (text, expected) => {
    expect(splitAmount(text)).toEqual(expected);
  });

  it('knows what a serving is counted in', () => {
    expect(servingUnit('1 roti (40 g)')).toMatchObject({ base: 1, unit: 'roti' });
    expect(servingUnit('2 pieces')).toMatchObject({ base: 2, unit: 'pieces' });
    expect(servingUnit('100g')).toMatchObject({ base: 100, unit: 'g' });
    expect(servingUnit(null)).toMatchObject({ base: 1, unit: 'serving' });
  });

  it('turns them into servings', () => {
    expect(servingsOf(splitAmount('3 roti'), '1 roti (40 g)')).toBe(3);
    expect(servingsOf(splitAmount('3 idli'), '2 pieces')).toBe(1.5);
    expect(servingsOf(splitAmount('250 g curd'), '100 g')).toBe(2.5);
    expect(servingsOf(splitAmount('250 g roti'), '1 roti')).toBe(1);
  });
});
