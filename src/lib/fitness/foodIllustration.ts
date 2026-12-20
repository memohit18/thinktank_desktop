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

type Rule = readonly [RegExp, FoodIllustrationKind];

// Whole-word match with an optional simple plural, so 'eggplant', 'goat' and
// 'price' do not match egg, oat or rice. Keywords are plain letters/spaces.
function rule(keyword: string, kind: FoodIllustrationKind): Rule {
  return [new RegExp(`\\b${keyword}(?:s|es)?\\b`), kind];
}

// Protein foods first so 'Chicken rice' gives chicken. First match wins.
const NAME_RULES: ReadonlyArray<Rule> = [
  rule('egg', 'egg'),
  rule('chicken', 'chicken'),
  rule('paneer', 'paneer'),
  rule('rice', 'rice'),
  rule('oat', 'oats'),
  rule('milk', 'milk'),
];

// Non-veg rules must stay before veg rules.
const CATEGORY_RULES: ReadonlyArray<Rule> = [
  rule('non veg', 'protein'),
  rule('nonveg', 'protein'),
  rule('non vegetarian', 'protein'),
  rule('nonvegetarian', 'protein'),
  rule('breakfast', 'breakfast'),
  rule('lunch', 'lunch'),
  rule('snack', 'snack'),
  rule('dinner', 'dinner'),
  rule('vegetable', 'vegetable'),
  rule('vegetarian', 'vegetable'),
  rule('veg', 'vegetable'),
  rule('fruit', 'fruit'),
  rule('grain', 'grain'),
  rule('cereal', 'grain'),
  rule('protein', 'protein'),
  rule('meat', 'protein'),
  rule('fish', 'protein'),
  rule('pulse', 'protein'),
  rule('legume', 'protein'),
  rule('dairy', 'dairy'),
];

function normalise(value?: string | null): string {
  return typeof value === 'string'
    ? value.toLowerCase().replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim()
    : '';
}

function firstMatch(
  text: string,
  rules: ReadonlyArray<Rule>,
): FoodIllustrationKind | null {
  if (!text) return null;
  for (const [pattern, kind] of rules) {
    if (pattern.test(text)) return kind;
  }
  return null;
}

export function getFoodIllustrationKind(
  name?: string | null,
  category?: string | null,
): FoodIllustrationKind {
  return (
    firstMatch(normalise(name), NAME_RULES) ??
    firstMatch(normalise(category), CATEGORY_RULES) ??
    'generic'
  );
}
