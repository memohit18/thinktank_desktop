import type { FoodPreferenceAction } from '@/components/fitness/food-preferences/FoodCard';
import type { FoodPreferencesFormValues } from '@/lib/fitness/food/types';

function toggleId(ids: string[], foodId: string, enabled: boolean) {
  if (enabled) {
    return ids.includes(foodId) ? ids : [...ids, foodId];
  }
  return ids.filter((id) => id !== foodId);
}

export function applyFoodPreferenceToggle(
  values: FoodPreferencesFormValues,
  foodId: string,
  action: FoodPreferenceAction,
): FoodPreferencesFormValues {
  const without = (ids: string[]) => ids.filter((id) => id !== foodId);

  if (action === 'favorite') {
    const next = !values.favoriteFoodIds.includes(foodId);
    return {
      ...values,
      favoriteFoodIds: toggleId(values.favoriteFoodIds, foodId, next),
      availableFoodIds: next ? without(values.availableFoodIds) : values.availableFoodIds,
      restrictedFoodIds: next ? without(values.restrictedFoodIds) : values.restrictedFoodIds,
    };
  }

  if (action === 'restricted') {
    const next = !values.restrictedFoodIds.includes(foodId);
    return {
      ...values,
      restrictedFoodIds: toggleId(values.restrictedFoodIds, foodId, next),
      favoriteFoodIds: next ? without(values.favoriteFoodIds) : values.favoriteFoodIds,
      availableFoodIds: next ? without(values.availableFoodIds) : values.availableFoodIds,
    };
  }

  const next = !values.availableFoodIds.includes(foodId);
  return {
    ...values,
    availableFoodIds: toggleId(values.availableFoodIds, foodId, next),
    favoriteFoodIds: next ? without(values.favoriteFoodIds) : values.favoriteFoodIds,
    restrictedFoodIds: next ? without(values.restrictedFoodIds) : values.restrictedFoodIds,
  };
}

export function removeFoodFromPreferences(
  values: FoodPreferencesFormValues,
  foodId: string,
): FoodPreferencesFormValues {
  return {
    ...values,
    favoriteFoodIds: values.favoriteFoodIds.filter((id) => id !== foodId),
    restrictedFoodIds: values.restrictedFoodIds.filter((id) => id !== foodId),
    availableFoodIds: values.availableFoodIds.filter((id) => id !== foodId),
  };
}
