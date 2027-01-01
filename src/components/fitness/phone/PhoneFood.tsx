'use client';

import { useState } from 'react';
import type { UseFormSetValue } from 'react-hook-form';
import { Ban, Heart, Salad, X } from 'lucide-react';
import type { FoodPreferenceAction } from '@/components/fitness/food-preferences/FoodCard';
import { FitnessPage } from '@/components/fitness/phone/page';
import {
  Card,
  Chips,
  DeleteButton,
  EmptyCard,
  IconTile,
  KeyValues,
  Pager,
  PhoneButton,
  RoundButton,
  RowText,
  SearchField,
  SectionTitle,
  Segments,
  Slider,
  SMALL_CLASS,
  TextButton,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import Button from '@/components/ui/Button';
import type {
  Food,
  FoodCategory,
  FoodPreferencesFormValues,
  PaginationMeta,
} from '@/lib/fitness/food/types';
import type { NutritionPreferencesSchemaValues } from '@/schemas/nutrition-preferences.schema';
import type { NutritionPreferencesFormValues } from '@/types/nutrition-preferences';

const TABS = [
  { value: 'foods', label: 'Foods' },
  { value: 'setup', label: 'Meal setup' },
] as const;

export type PhoneFoodProps = {
  list: {
    foods: Food[];
    search: string;
    onSearch: (value: string) => void;
    categories: FoodCategory[];
    categoryId: string;
    onCategory: (id: string) => void;
    onRetryCategories?: () => void;
    meta?: PaginationMeta;
    onPage: (step: 1 | -1) => void;
    isFetching: boolean;
  };
  /** Every food the page knows, to name the chosen ones. */
  knownFoods: Food[];
  chosen: FoodPreferencesFormValues;
  onToggle: (foodId: string, action: FoodPreferenceAction) => void;
  foodError?: string;
  isAdmin: boolean;
  deletingFoodId: string | null;
  onAdd: () => void;
  onAddToCatalog: () => void;
  onEdit: (food: Food) => void;
  onDelete: (food: Food) => Promise<boolean>;
  mealSetup: NutritionPreferencesFormValues;
  onMealSetup: UseFormSetValue<NutritionPreferencesSchemaValues>;
  isMealSetupInvalid: boolean;
  isSaving: boolean;
  onSave: () => void;
};

/** Fitness, Food tab. FoodPreferencesPage holds the forms and saves them. */
export default function PhoneFood(props: PhoneFoodProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('foods');
  const { foodError, isMealSetupInvalid, isSaving, onSave } = props;

  return (
    <FitnessPage>
      <Segments label="Section" options={TABS} value={tab} onChange={setTab} />
      {tab === 'foods' ? <Foods {...props} /> : <MealSetup {...props} />}

      {foodError || isMealSetupInvalid ? (
        <div role="alert" className="flex flex-col gap-1 text-sm font-medium">
          {foodError ? <p>{foodError}</p> : null}
          {isMealSetupInvalid ? (
            <p>
              Every question in Meal setup needs an answer.{' '}
              {tab === 'foods' ? (
                <TextButton onClick={() => setTab('setup')}>
                  Open meal setup
                </TextButton>
              ) : null}
            </p>
          ) : null}
        </div>
      ) : null}
      <PhoneButton disabled={isSaving} onClick={onSave}>
        {isSaving ? 'Saving' : 'Save preferences'}
      </PhoneButton>
    </FitnessPage>
  );
}

function describe(food: Food) {
  return [
    food.servingSize,
    food.calories ? `${Math.round(food.calories)} kcal` : null,
    food.protein ? `${Math.round(food.protein)} g protein` : null,
  ]
    .filter(Boolean)
    .join(', ');
}

function Foods({
  list,
  knownFoods,
  chosen,
  onToggle,
  isAdmin,
  deletingFoodId,
  onAdd,
  onAddToCatalog,
  onEdit,
  onDelete,
}: PhoneFoodProps) {
  const [openFood, setOpenFood] = useState<Food | null>(null);
  const { foods, meta } = list;
  const statusOf = (id: string): FoodPreferenceAction | null => {
    if (chosen.favoriteFoodIds.includes(id)) return 'favorite';
    if (chosen.restrictedFoodIds.includes(id)) return 'restricted';
    return chosen.availableFoodIds.includes(id) ? 'available' : null;
  };
  const pickNamed = (ids: string[]) =>
    ids.flatMap((id) => knownFoods.find((food) => food.id === id) ?? []);

  return (
    <>
      <SearchField
        on="page"
        placeholder="Search foods"
        value={list.search}
        onChange={list.onSearch}
      />
      <Chips
        scroll
        on="page"
        label="Category"
        options={[
          { value: 'all', label: 'All' },
          ...list.categories.map(({ id, name }) => ({ value: id, label: name })),
        ]}
        value={list.categoryId}
        onChange={list.onCategory}
      />
      {list.onRetryCategories ? (
        <p className="flex items-center justify-between text-sm text-muted-foreground">
          Categories did not load.
          <TextButton onClick={list.onRetryCategories}>Try again</TextButton>
        </p>
      ) : null}

      <Card className="divide-y divide-border py-0 [&>*]:py-4">
        <ChosenFoods
          title="Favourites"
          empty="Tap the heart on at least three foods you like."
          foods={pickNamed(chosen.favoriteFoodIds)}
          onRemove={(id) => onToggle(id, 'favorite')}
        />
        <ChosenFoods
          title="Never suggest"
          empty="Tap the ban sign on foods you do not eat."
          foods={pickNamed(chosen.restrictedFoodIds)}
          onRemove={(id) => onToggle(id, 'restricted')}
        />
      </Card>

      <SectionTitle title="All foods">
        <span className="flex gap-4">
          {isAdmin ? (
            <TextButton onClick={onAddToCatalog}>Add to catalog</TextButton>
          ) : null}
          <TextButton onClick={onAdd}>Add food</TextButton>
        </span>
      </SectionTitle>

      {foods.length === 0 ? (
        <EmptyCard
          icon={Salad}
          title={list.isFetching ? 'Loading foods' : 'No foods found'}
          message={
            list.isFetching
              ? 'One moment.'
              : 'Try another search or category, or add your own.'
          }
        />
      ) : (
        <ul
          className={`flex flex-col gap-2 ${list.isFetching ? 'opacity-60' : ''}`}
        >
          {foods.map((food) => {
            const status = statusOf(food.id);
            return (
              <li
                key={food.id}
                className="flex items-center gap-1.5 rounded-[1.375rem] bg-card p-4"
              >
                <Button
                  variant="none"
                  debounce={false}
                  onClick={() => setOpenFood(food)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <IconTile
                    icon={Salad}
                    tone={status && status !== 'restricted' ? 'accent' : 'soft'}
                  />
                  <RowText
                    title={food.name}
                    hint={
                      <>
                        {describe(food)}
                        {status === 'available' ? (
                          <span className="block font-semibold text-foreground">
                            Happy to eat
                          </span>
                        ) : null}
                      </>
                    }
                  />
                </Button>
                <RoundButton
                  icon={Heart}
                  label={`Favourite ${food.name}`}
                  tone={status === 'favorite' ? 'accent' : 'soft'}
                  aria-pressed={status === 'favorite'}
                  debounce={false}
                  onClick={() => onToggle(food.id, 'favorite')}
                />
                <RoundButton
                  icon={Ban}
                  label={`Never suggest ${food.name}`}
                  tone={status === 'restricted' ? 'danger' : 'soft'}
                  aria-pressed={status === 'restricted'}
                  debounce={false}
                  onClick={() => onToggle(food.id, 'restricted')}
                />
              </li>
            );
          })}
        </ul>
      )}

      {meta ? (
        <Pager
          page={meta.page}
          totalPages={meta.totalPages}
          disabled={list.isFetching}
          onChange={(page) => list.onPage(page > meta.page ? 1 : -1)}
        />
      ) : null}

      {openFood ? (
        <FoodSheet
          food={openFood}
          status={statusOf(openFood.id)}
          canManage={openFood.isCustom || (isAdmin && openFood.isVerified)}
          isDeleting={deletingFoodId === openFood.id}
          onClose={() => setOpenFood(null)}
          onToggle={(action) => onToggle(openFood.id, action)}
          onEdit={() => {
            setOpenFood(null);
            onEdit(openFood);
          }}
          onDelete={async () => {
            if (await onDelete(openFood)) setOpenFood(null);
          }}
        />
      ) : null}
    </>
  );
}

function ChosenFoods({
  title,
  empty,
  foods,
  onRemove,
}: {
  title: string;
  empty: string;
  foods: Food[];
  onRemove: (id: string) => void;
}) {
  return (
    <section>
      <h2 className="text-base font-semibold leading-[22px]">{title}</h2>
      {foods.length ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {foods.map((food) => (
            <li key={food.id}>
              <Button
                variant="none"
                debounce={false}
                aria-label={`Remove ${food.name}`}
                onClick={() => onRemove(food.id)}
                className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-muted px-[15px] text-[13px] font-semibold text-foreground/75"
              >
                {food.name}
                <X className="size-3.5" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`mt-1 text-muted-foreground ${SMALL_CLASS}`}>{empty}</p>
      )}
    </section>
  );
}

const CHOICES = [
  { value: 'favorite', label: 'Favourite' },
  { value: 'available', label: 'Happy to eat' },
  { value: 'restricted', label: 'Never' },
] as const;

function FoodSheet({
  food,
  status,
  canManage,
  isDeleting,
  onClose,
  onToggle,
  onEdit,
  onDelete,
}: {
  food: Food;
  status: FoodPreferenceAction | null;
  canManage?: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onToggle: (action: FoodPreferenceAction) => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const grams = (value?: number | null) =>
    value == null ? null : `${Math.round(value)} g`;
  const facts = [
    { label: 'Category', value: food.categoryName },
    { label: 'Serving', value: food.servingSize },
    {
      label: 'Calories',
      value: food.calories == null ? null : `${Math.round(food.calories)} kcal`,
    },
    { label: 'Protein', value: grams(food.protein) },
    { label: 'Carbs', value: grams(food.carbs) },
    { label: 'Fats', value: grams(food.fats) },
  ].filter((fact) => fact.value);

  return (
    <PhoneSheet title={food.name} onClose={onClose}>
      <Segments
        label="How you feel about this food"
        options={CHOICES}
        value={status}
        onChange={onToggle}
      />
      <KeyValues items={facts} />
      {canManage ? (
        <div className="flex items-center gap-2">
          <PhoneButton tone="soft" className="flex-1" onClick={onEdit}>
            Edit food
          </PhoneButton>
          <DeleteButton
            label={`Delete ${food.name}`}
            disabled={isDeleting}
            onDelete={onDelete}
          />
        </div>
      ) : null}
    </PhoneSheet>
  );
}

const CHANGED = { shouldDirty: true, shouldValidate: true };

const MEALS = ([3, 4, 5, 6] as const).map((value) => ({
  value,
  label: String(value),
}));

const CUISINES = [
  { value: 'indian', label: 'Indian' },
  { value: 'north_indian', label: 'North Indian' },
  { value: 'south_indian', label: 'South Indian' },
  { value: 'mixed', label: 'Mixed' },
  { value: 'international', label: 'International' },
] as const;

const BUDGETS = [
  { value: 'budget', label: 'Budget', hint: 'Affordable staples.' },
  {
    value: 'moderate',
    label: 'Moderate',
    hint: 'Balanced variety with sensible pricing.',
  },
  { value: 'premium', label: 'Premium', hint: 'Room for pricier ingredients.' },
] as const;

const TIMINGS = [
  { value: 'early', label: 'Early', hint: 'Meals sit earlier in the day.' },
  {
    value: 'flexible',
    label: 'Flexible',
    hint: 'Meals move around your schedule.',
  },
  { value: 'late', label: 'Late', hint: 'Meals sit later in the day.' },
] as const;

function MealSetup({ mealSetup, onMealSetup }: PhoneFoodProps) {
  const heading = 'text-base font-semibold leading-[22px]';
  const hintClass = `text-muted-foreground ${SMALL_CLASS}`;
  return (
    <>
      <Card className="flex flex-col gap-3">
        <h2 className={heading}>Meals a day</h2>
        <Chips
          label="Meals a day"
          options={MEALS}
          value={mealSetup.mealsPerDay ?? null}
          onChange={(value) => onMealSetup('mealsPerDay', value, CHANGED)}
        />
      </Card>
      <Card className="flex flex-col gap-3">
        <h2 className={heading}>Preferred cuisine</h2>
        <Chips
          label="Preferred cuisine"
          options={CUISINES}
          value={mealSetup.preferredCuisine ?? null}
          onChange={(value) => onMealSetup('preferredCuisine', value, CHANGED)}
        />
      </Card>
      <Slider
        label="Cooking time"
        hint="The most time you want to spend on one meal."
        unit="min"
        min={15}
        max={120}
        step={5}
        value={mealSetup.cookingTimeMinutes ?? null}
        onChange={(value) => onMealSetup('cookingTimeMinutes', value, CHANGED)}
      />
      <Card className="flex flex-col gap-3">
        <h2 className={heading}>Budget</h2>
        <Segments
          label="Budget"
          options={BUDGETS}
          value={mealSetup.budgetCategory ?? null}
          onChange={(value) => onMealSetup('budgetCategory', value, CHANGED)}
        />
        <p className={hintClass}>
          {BUDGETS.find(({ value }) => value === mealSetup.budgetCategory)?.hint}
        </p>
      </Card>
      <Card className="flex flex-col gap-3">
        <h2 className={heading}>Meal timing</h2>
        <Segments
          label="Meal timing"
          options={TIMINGS}
          value={mealSetup.preferredMealTiming ?? null}
          onChange={(value) => onMealSetup('preferredMealTiming', value, CHANGED)}
        />
        <p className={hintClass}>
          {
            TIMINGS.find(({ value }) => value === mealSetup.preferredMealTiming)
              ?.hint
          }
        </p>
      </Card>
    </>
  );
}
