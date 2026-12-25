import { expect, test } from 'vitest';
import { normalizeMealItem, normalizeNutritionSummary } from './mealResponse';

const planned = {
  id: 'item',
  mealType: 'breakfast',
  foodName: 'Oats',
  quantity: 1,
  calories: 300,
  carbs: 50,
  status: 'replaced',
};

test('shows the food that was eaten instead of the planned one', () => {
  const eaten = {
    foodId: 'p',
    foodName: 'Sattu Paratha',
    imageUrl: 'https://cdn/p.webp',
    servingSize: '1 piece',
    quantity: 3,
    calories: 750,
    carbs: 108,
  };
  expect(normalizeMealItem({ ...planned, eaten })).toMatchObject({
    id: 'item',
    name: 'Sattu Paratha',
    insteadOf: 'Oats',
    imageUrl: 'https://cdn/p.webp',
    quantity: 3,
    calories: 750,
    carbs: 108,
    status: 'replaced',
  });
});

test('leaves other meals alone', () => {
  expect(normalizeMealItem({ ...planned, eaten: null })).toMatchObject({
    name: 'Oats',
    insteadOf: null,
    isExtra: false,
  });
});

test('keeps the daily goal apart from what was eaten', () => {
  const summary = normalizeNutritionSummary({
    calories: 900,
    protein: 34,
    carbs: 120.5,
    fats: 31.5,
    calorieTarget: 2200,
    proteinTarget: 120,
    carbsTarget: 280,
    fatsTarget: 60,
    mealsTotal: 4,
    mealsCompleted: 2,
  });
  expect(summary).toMatchObject({
    calories: { current: 900, goal: 2200 },
    protein: { current: 34, goal: 120 },
    carbs: { current: 120.5, goal: 280 },
    fats: { current: 31.5, goal: 60 },
    mealsAssigned: 4,
    mealsRemaining: 2,
  });
});
