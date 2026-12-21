import type { FoodPreferencesFormValues } from '@/lib/fitness/food/types';

// Makes the favorite, restricted and available groups mutually exclusive.
// Duplicates inside each list are removed (first-seen order is kept).
// A food found in several groups stays in one only, by fixed precedence:
// restricted > favorite > available. The input is never mutated.
export function makeFoodGroupsExclusive(
  values: FoodPreferencesFormValues,
): FoodPreferencesFormValues {
  const taken = new Set<string>();

  const take = (ids: string[] | null | undefined) => {
    const result: string[] = [];
    for (const id of ids ?? []) {
      if (taken.has(id)) continue;
      taken.add(id);
      result.push(id);
    }
    return result;
  };

  const restrictedFoodIds = take(values.restrictedFoodIds);
  const favoriteFoodIds = take(values.favoriteFoodIds);
  const availableFoodIds = take(values.availableFoodIds);

  return { favoriteFoodIds, restrictedFoodIds, availableFoodIds };
}
