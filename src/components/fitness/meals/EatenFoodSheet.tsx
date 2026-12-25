'use client';

import { useState } from 'react';
import { ImageIcon, Minus, Plus, Salad, Sparkles } from 'lucide-react';
import ImageLibraryPicker from '@/components/images/ImageLibraryPicker';
import {
  Chips,
  Field,
  IconTile,
  PhoneButton,
  ROW_CLASS,
  RoundButton,
  RowText,
  SMALL_CLASS,
  Tag,
  TextButton,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import Button from '@/components/ui/Button';
import {
  NUTRITION_FIELDS,
  useEatenFoodForm,
  type EatenFood,
} from '@/hooks/useEatenFoodForm';
import { useFoods } from '@/hooks/useFoods';
import type { AddedMeal } from '@/hooks/useMealExecution';
import { MEAL_TYPE_LABELS, MEAL_TYPE_ORDER } from '@/lib/fitness/meals/constants';
import { formatMealAmount, splitAmount } from '@/lib/fitness/meals/mealAmount';
import type { MealItem, MealType } from '@/lib/fitness/meals/types';

type EatenFoodForm = ReturnType<typeof useEatenFoodForm>;

const MEAL_OPTIONS = MEAL_TYPE_ORDER.map((value) => ({
  value,
  label: MEAL_TYPE_LABELS[value],
}));

/** Foods of a meal that are planned and not logged yet. */
const pendingFoods = (meals: MealItem[], type: MealType) =>
  meals.filter((meal) => meal.type === type && meal.status === 'pending');

const namesOf = (meals: MealItem[]) => meals.map(({ name }) => name).join(', ');

/**
 * "Add a meal you ate": takes the place of what is planned for that meal, or
 * is added on top of it. Snacks and meals that were started are added to.
 */
export function AddMealSheet({
  meals,
  isSubmitting,
  onClose,
  onConfirm,
}: {
  /** All of today's foods. */
  meals: MealItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (input: AddedMeal) => Promise<boolean>;
}) {
  const [mealType, setMealType] = useState<MealType>('snack');
  /** Null until the box is used. */
  const [choice, setChoice] = useState<boolean | null>(null);
  const planned = pendingFoods(meals, mealType);
  const isStarted = meals.some(
    ({ type, status }) =>
      type === mealType && status !== 'pending' && status !== 'skipped',
  );
  const isSwap = choice ?? (mealType !== 'snack' && !isStarted);

  return (
    <EatenFoodSheet
      title="Add a meal you ate"
      isSubmitting={isSubmitting}
      onClose={onClose}
      onConfirm={(eaten) =>
        onConfirm({
          ...eaten,
          mealType,
          replaceMealId: isSwap ? (planned[0]?.id ?? null) : null,
        })
      }
    >
      <Chips
        label="Meal"
        options={MEAL_OPTIONS}
        value={mealType}
        onChange={(type) => {
          setMealType(type);
          setChoice(null);
        }}
      />
      {planned.length > 0 ? (
        <CheckRow checked={isSwap} onChange={setChoice}>
          I ate this instead of the planned{' '}
          {MEAL_TYPE_LABELS[mealType].toLowerCase()} ({namesOf(planned)})
        </CheckRow>
      ) : null}
    </EatenFoodSheet>
  );
}

function CheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-start gap-3 text-sm leading-5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-[18px] shrink-0 accent-foreground"
      />
      <span>{children}</span>
    </label>
  );
}

/** "Ate something else": takes the place of a planned food, today only. */
export function AteSomethingElseSheet({
  meal,
  meals,
  isSubmitting,
  onClose,
  onConfirm,
}: {
  meal: MealItem;
  /** All of today's foods. */
  meals: MealItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (input: EatenFood & { skipRest: boolean }) => Promise<boolean>;
}) {
  const [skipRest, setSkipRest] = useState(true);
  const label = MEAL_TYPE_LABELS[meal.type].toLowerCase();
  const rest = pendingFoods(meals, meal.type).filter(
    ({ id }) => id !== meal.id,
  );
  return (
    <EatenFoodSheet
      title={`What did you eat for ${label}?`}
      isSubmitting={isSubmitting}
      onClose={onClose}
      onConfirm={(eaten) =>
        onConfirm({ ...eaten, skipRest: skipRest && rest.length > 0 })
      }
    >
      <p className="text-sm leading-[21px] text-muted-foreground">
        Instead of {meal.name}, {Math.round(meal.calories)} kcal.
      </p>
      {rest.length > 0 ? (
        <CheckRow checked={skipRest} onChange={setSkipRest}>
          I did not eat the rest of {label} ({namesOf(rest)})
        </CheckRow>
      ) : null}
    </EatenFoodSheet>
  );
}

function EatenFoodSheet({
  title,
  isSubmitting,
  onClose,
  onConfirm,
  children,
}: {
  title: string;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (eaten: EatenFood) => Promise<boolean>;
  children: React.ReactNode;
}) {
  const form = useEatenFoodForm(onConfirm);
  const isSaving = isSubmitting || form.isCreating;
  return (
    <PhoneSheet
      title={title}
      onClose={onClose}
      footer={
        form.error || form.draft ? (
          <>
            {form.error ? (
              <p role="alert" className="text-sm text-difficulty-hard-text">
                {form.error}
              </p>
            ) : null}
            {form.draft ? (
              <PhoneButton
                disabled={isSaving || form.isLookingUp}
                onClick={form.save}
              >
                {isSaving ? 'Saving' : 'Save meal'}
              </PhoneButton>
            ) : null}
          </>
        ) : null
      }
    >
      {children}
      {form.draft ? <ConfirmFood form={form} /> : <ChooseFood form={form} />}
    </PhoneSheet>
  );
}

function ChooseFood({ form }: { form: EatenFoodForm }) {
  const { typed } = form;
  const { foods, setSearch, isLoading, isFetching, isError, refetch } =
    useFoods({ pageSize: 100, initialSearch: splitAmount(typed).name });

  return (
    <>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!form.isLookingUp) void form.lookUpTyped();
        }}
      >
        <Field
          label="What did you eat?"
          placeholder="3 sattu ke parathe"
          value={typed}
          onChange={(value) => {
            form.setTyped(value);
            setSearch(splitAmount(value).name);
          }}
        />
        <PhoneButton
          type="submit"
          tone="ink"
          icon={Sparkles}
          disabled={form.isLookingUp || typed.trim().length < 2}
        >
          {form.isLookingUp ? 'Working it out' : 'Work out nutrition'}
        </PhoneButton>
      </form>
      <p className={`text-muted-foreground ${SMALL_CLASS}`}>
        Uses your food list first. AI estimates anything new, and you check it
        before it is saved.
      </p>
      {isError ? (
        <p className="flex items-center justify-between py-3 text-sm text-muted-foreground">
          Foods did not load.
          <TextButton onClick={refetch}>Try again</TextButton>
        </p>
      ) : foods.length === 0 ? (
        <p role="status" className="py-3 text-sm text-muted-foreground">
          {isLoading || isFetching ? 'Loading foods' : 'Not in your list yet.'}
        </p>
      ) : (
        <ul
          aria-label="Your foods"
          className={`max-h-56 shrink-0 divide-y divide-border overflow-y-auto ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {foods.map((food) => (
            <li key={food.id}>
              <Button
                variant="none"
                debounce={false}
                disabled={form.isLookingUp}
                onClick={() => form.pick(food)}
                className={ROW_CLASS}
              >
                <IconTile icon={Salad} />
                <RowText
                  title={food.name}
                  hint={[
                    food.servingSize,
                    food.calories != null
                      ? `${Math.round(food.calories)} kcal`
                      : null,
                    food.protein != null
                      ? `${Math.round(food.protein)} g protein`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <TextButton
        debounce={false}
        className="self-start"
        onClick={form.enterMyself}
      >
        Enter the nutrition myself
      </TextButton>
    </>
  );
}

function ConfirmFood({ form }: { form: EatenFoodForm }) {
  const { draft, unit, servings } = form;
  if (!draft) return null;
  const isSaved = Boolean(draft.foodId);
  const step = unit.isMeasure ? 10 : 0.5;
  const setAmount = (value: number) =>
    form.setAmount(String(Math.max(step, Math.round(value * 100) / 100)));
  const amount = Number(form.amount) || 0;
  const total = (value: string) =>
    Math.round((Number(value) || 0) * servings);

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <Tag tone={draft.isEstimate && !isSaved ? 'accent' : 'soft'}>
          {isSaved
            ? 'From your food list'
            : draft.isEstimate
              ? 'AI estimate'
              : 'Your own numbers'}
        </Tag>
        <TextButton debounce={false} onClick={form.startOver}>
          Change food
        </TextButton>
      </div>
      <Photo form={form} />
      {isSaved ? (
        <RowText
          title={draft.name}
          hint={`${draft.servingSize || '1 serving'}: ${Math.round(Number(draft.calories) || 0)} kcal, ${draft.protein || 0} g protein, ${draft.carbs || 0} g carbs, ${draft.fats || 0} g fats`}
        />
      ) : (
        <Field
          label="Food"
          value={draft.name}
          onChange={(value) => form.setValue('name', value)}
        />
      )}
      {form.note ? (
        <p className="text-sm leading-[21px] text-muted-foreground">
          {form.note}
        </p>
      ) : null}
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field
            type="number"
            label={`Amount you ate (${unit.unit})`}
            value={form.amount}
            onChange={form.setAmount}
          />
        </div>
        <RoundButton
          icon={Minus}
          label="Less"
          debounce={false}
          disabled={amount <= step}
          onClick={() => setAmount(amount - step)}
        />
        <RoundButton
          icon={Plus}
          label="More"
          debounce={false}
          onClick={() => setAmount(amount + step)}
        />
      </div>
      {isSaved ? null : (
        <>
          <Field
            label="One serving"
            placeholder="1 piece, 1 bowl or 100 g"
            value={draft.servingSize}
            onChange={form.setServingSize}
          />
          <div className="grid grid-cols-2 gap-3">
            {NUTRITION_FIELDS.map(({ key, label }) => (
              <Field
                key={key}
                type="number"
                label={label}
                value={draft[key]}
                onChange={(value) => form.setValue(key, value)}
              />
            ))}
          </div>
          <TextButton
            className="self-start"
            disabled={form.isLookingUp || draft.name.trim().length < 2}
            onClick={async () => {
              await form.lookUpAgain();
            }}
          >
            {form.isLookingUp
              ? 'Working it out'
              : draft.isEstimate
                ? 'Work it out again with AI'
                : 'Fill in with AI'}
          </TextButton>
        </>
      )}
      {form.isAmountValid ? (
        <p role="status" className="text-sm font-semibold leading-5">
          Total for {formatMealAmount(servings, draft.servingSize)}:{' '}
          {total(draft.calories)} kcal, {total(draft.protein)} g protein,{' '}
          {total(draft.carbs)} g carbs, {total(draft.fats)} g fats
        </p>
      ) : null}
    </>
  );
}

function Photo({ form }: { form: EatenFoodForm }) {
  const [isPicking, setIsPicking] = useState(false);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const { draft } = form;
  if (!draft) return null;
  const { imageUrl, imageCredit, name } = draft;
  const isEditable = !draft.foodId;
  if (!isEditable && !imageUrl) return null;

  return (
    <div className="flex items-center gap-3">
      <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-muted text-muted-foreground">
        {imageUrl && imageUrl !== failedUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={name}
            className="size-full object-cover"
            onError={() => setFailedUrl(imageUrl)}
          />
        ) : (
          <ImageIcon className="size-6" aria-hidden />
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        {isEditable ? (
          <>
            {form.isFindingPhoto ? (
              <p role="status" className="text-sm text-muted-foreground">
                Looking for a photo
              </p>
            ) : form.nextPhoto && imageUrl ? (
              <TextButton debounce={false} onClick={form.nextPhoto}>
                Try another photo
              </TextButton>
            ) : !imageUrl && form.noPhotoFound ? (
              <p className="text-sm text-muted-foreground">
                No free photo found.
              </p>
            ) : !imageUrl && name.trim().length > 1 ? (
              <TextButton
                onClick={async () => {
                  await form.searchPhoto();
                }}
              >
                Find a photo
              </TextButton>
            ) : null}
            <TextButton debounce={false} onClick={() => setIsPicking(true)}>
              Use my own photo
            </TextButton>
            {imageUrl ? (
              <TextButton debounce={false} onClick={() => form.setPhoto(null)}>
                Remove photo
              </TextButton>
            ) : null}
          </>
        ) : null}
        {imageCredit ? (
          <p className="max-w-full break-words text-[11px] leading-4 text-muted-foreground">
            {imageCredit.replace(/ https?:\/\/\S+$/, '')}
          </p>
        ) : null}
      </div>
      <ImageLibraryPicker
        open={isPicking}
        selectedImageUrl={imageUrl}
        title="Choose a food photo"
        description="Pick one of your photos or add a new one"
        type="food"
        uploadType="food"
        overlayClassName="z-[70]"
        onClose={() => setIsPicking(false)}
        onSelect={(_image, url) => {
          form.setPhoto(url);
          setIsPicking(false);
        }}
      />
    </div>
  );
}
