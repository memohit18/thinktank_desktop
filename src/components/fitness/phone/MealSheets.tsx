'use client';

import { useState } from 'react';
import { ChevronRight, Minus, Plus, Replace } from 'lucide-react';
import FoodPicker from '@/components/fitness/phone/FoodPicker';
import {
  Chips,
  Field,
  IconTile,
  PhoneButton,
  ROW_CLASS,
  RoundButton,
  RowText,
  Segments,
  TextButton,
  TITLE_CLASS,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import Button from '@/components/ui/Button';
import {
  useEatenMealForm,
  type EatenMealInput,
  type OwnFoodValues,
} from '@/hooks/useEatenMealForm';
import type { Food } from '@/lib/fitness/food/types';
import { MEAL_TYPE_LABELS, MEAL_TYPE_ORDER } from '@/lib/fitness/meals/constants';
import type { MealItem } from '@/lib/fitness/meals/types';

const MEAL_OPTIONS = MEAL_TYPE_ORDER.map((value) => ({
  value,
  label: MEAL_TYPE_LABELS[value],
}));

const MACRO_FIELDS: { key: keyof OwnFoodValues; label: string }[] = [
  { key: 'calories', label: 'Calories' },
  { key: 'protein', label: 'Protein (g)' },
  { key: 'carbs', label: 'Carbs (g)' },
  { key: 'fats', label: 'Fats (g)' },
];

export function AddMealSheet({
  isSubmitting,
  onClose,
  onConfirm,
}: {
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (input: EatenMealInput) => Promise<boolean>;
}) {
  const form = useEatenMealForm(onConfirm);
  const isSaving = isSubmitting || form.isCreatingFood;
  const quantity = form.quantityValue ?? 1;
  const setQuantity = (value: number) =>
    form.setQuantity(String(Math.max(0.5, value)));

  return (
    <PhoneSheet
      title={form.isOwnFood ? 'Add your own food' : 'Add a meal you ate'}
      onClose={onClose}
      footer={
        <>
          {form.error ? (
            <p role="alert" className="text-sm text-difficulty-hard-text">
              {form.error}
            </p>
          ) : null}
          <PhoneButton disabled={isSaving} onClick={form.save}>
            {isSaving ? 'Saving' : 'Save meal'}
          </PhoneButton>
        </>
      }
    >
      <Chips
        label="Meal"
        options={MEAL_OPTIONS}
        value={form.mealType}
        onChange={form.setMealType}
      />
      {form.isOwnFood ? (
        <>
          <Field
            label="Name"
            value={form.ownFood.name}
            onChange={(value) => form.setOwnFoodValue('name', value)}
          />
          <Field
            label="One serving"
            placeholder="1 bowl"
            value={form.ownFood.servingSize}
            onChange={(value) => form.setOwnFoodValue('servingSize', value)}
          />
          <div className="grid grid-cols-2 gap-3">
            {MACRO_FIELDS.map(({ key, label }) => (
              <Field
                key={key}
                type="number"
                label={label}
                value={form.ownFood[key]}
                onChange={(value) => form.setOwnFoodValue(key, value)}
              />
            ))}
          </div>
        </>
      ) : (
        <FoodPicker
          selected={form.selectedFood}
          onSelect={form.setSelectedFood}
        />
      )}
      <TextButton
        debounce={false}
        className="self-start"
        onClick={() => {
          form.setIsOwnFood(!form.isOwnFood);
          form.setSelectedFood(null);
        }}
      >
        {form.isOwnFood ? 'Pick a listed food' : 'Not listed? Add the food'}
      </TextButton>
      <div className="flex items-center gap-3">
        <RowText
          title="Amount you ate"
          hint={form.total ? `${form.total.calories} kcal in total` : 'Servings'}
        />
        <RoundButton
          icon={Minus}
          label="Less"
          debounce={false}
          disabled={quantity <= 0.5}
          onClick={() => setQuantity(quantity - 0.5)}
        />
        <output className={`min-w-8 text-center ${TITLE_CLASS}`}>
          {quantity}
        </output>
        <RoundButton
          icon={Plus}
          label="More"
          debounce={false}
          onClick={() => setQuantity(quantity + 0.5)}
        />
      </div>
    </PhoneSheet>
  );
}

export function ReplaceMealSheet({
  meal,
  isSubmitting,
  onClose,
  onConfirm,
}: {
  meal: MealItem;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (foodId: string) => void | Promise<void>;
}) {
  const [food, setFood] = useState<Food | null>(null);
  return (
    <PhoneSheet
      title={`Replace ${MEAL_TYPE_LABELS[meal.type].toLowerCase()}`}
      onClose={onClose}
      footer={
        <PhoneButton
          disabled={!food || isSubmitting}
          onClick={() => (food ? onConfirm(food.id) : undefined)}
        >
          {isSubmitting ? 'Replacing' : 'Replace meal'}
        </PhoneButton>
      }
    >
      <p className="text-sm leading-[21px] text-muted-foreground">
        Swapping out {meal.name}, {Math.round(meal.calories)} kcal.
      </p>
      <FoodPicker selected={food} onSelect={setFood} />
    </PhoneSheet>
  );
}

const PORTIONS = [
  { value: 0.25, label: '¼' },
  { value: 0.5, label: '½' },
  { value: 0.75, label: '¾' },
  { value: 1, label: 'All of it' },
];

/** The "…" of a meal: other portions, a note, and replacing it. */
export function PortionSheet({
  meal,
  isSubmitting,
  onClose,
  onSave,
  onReplace,
}: {
  meal: MealItem;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (portion: number, notes?: string) => void | Promise<void>;
  onReplace: () => void;
}) {
  const [portion, setPortion] = useState(1);
  const [notes, setNotes] = useState('');
  return (
    <PhoneSheet
      title={meal.name}
      onClose={onClose}
      footer={
        <PhoneButton
          disabled={isSubmitting}
          onClick={() =>
            onSave(portion, portion === 1 ? notes.trim() || undefined : undefined)
          }
        >
          {isSubmitting ? 'Saving' : 'Save as eaten'}
        </PhoneButton>
      }
    >
      <div className="flex flex-col gap-2">
        <p className="text-[13px] font-semibold">How much did you eat?</p>
        <Segments
          label="Portion"
          options={PORTIONS}
          value={portion}
          onChange={setPortion}
        />
      </div>
      {/* The server only keeps a note on a meal that was eaten in full. */}
      {portion === 1 ? (
        <Field
          label="Note"
          rows={3}
          placeholder="Feeling full, swapped sides"
          value={notes}
          onChange={setNotes}
        />
      ) : null}
      {meal.canSwap !== false ? (
        <Button
          variant="none"
          debounce={false}
          onClick={onReplace}
          className={ROW_CLASS}
        >
          <IconTile icon={Replace} />
          <RowText title="Replace this meal" />
          <ChevronRight
            className="size-[18px] shrink-0 text-muted-foreground"
            aria-hidden
          />
        </Button>
      ) : null}
    </PhoneSheet>
  );
}
