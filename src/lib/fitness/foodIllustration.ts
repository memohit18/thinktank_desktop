export type FoodIllustrationKind =
  | 'egg'
  | 'rice'
  | 'chicken'
  | 'paneer'
  | 'oats'
  | 'milk'
  | 'breakfast'
  | 'lunch'
  | 'snack'
  | 'dinner'
  | 'vegetable'
  | 'fruit'
  | 'grain'
  | 'protein'
  | 'dairy'
  | 'generic';

const NAME_RULES: ReadonlyArray<readonly [string, FoodIllustrationKind]> = [
  ['egg', 'egg'],
  ['rice', 'rice'],
  ['chicken', 'chicken'],
  ['paneer', 'paneer'],
  ['oat', 'oats'],
  ['milk', 'milk'],
];

const CATEGORY_RULES: ReadonlyArray<readonly [string, FoodIllustrationKind]> = [
  ['breakfast', 'breakfast'],
  ['lunch', 'lunch'],
  ['snack', 'snack'],
  ['dinner', 'dinner'],
  ['vegetable', 'vegetable'],
  ['veg', 'vegetable'],
  ['fruit', 'fruit'],
  ['grain', 'grain'],
  ['cereal', 'grain'],
  ['protein', 'protein'],
  ['meat', 'protein'],
  ['fish', 'protein'],
  ['pulse', 'protein'],
  ['legume', 'protein'],
  ['dairy', 'dairy'],
];

export function getFoodIllustrationKind(
  name?: string | null,
  category?: string | null,
): FoodIllustrationKind {
  const normalizedName = typeof name === 'string' ? name.toLowerCase().trim() : '';
  if (normalizedName) {
    for (const [needle, kind] of NAME_RULES) {
      if (normalizedName.includes(needle)) return kind;
    }
  }

  const normalizedCategory =
    typeof category === 'string'
      ? category.toLowerCase().replace(/[_-]/g, ' ').trim()
      : '';
  if (normalizedCategory) {
    for (const [needle, kind] of CATEGORY_RULES) {
      if (normalizedCategory.includes(needle)) return kind;
    }
  }

  return 'generic';
}
