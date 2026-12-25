'use client';

import { useRef, useState } from 'react';
import type {
  CreateFoodPayload,
  Food,
  FoodPhoto,
} from '@/lib/fitness/food/types';
import {
  servingsOf,
  servingUnit,
  splitAmount,
} from '@/lib/fitness/meals/mealAmount';
import {
  useCreateCustomFoodMutation,
  useLazyFindFoodPhotosQuery,
  useLookUpFoodMutation,
} from '@/lib/services/foodApi';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';

/** Same limits as the API. */
const MIN_SERVINGS = 0.1;
const MAX_SERVINGS = 50;

export const NUTRITION_FIELDS = [
  { key: 'calories', label: 'Calories' },
  { key: 'protein', label: 'Protein (g)' },
  { key: 'carbs', label: 'Carbs (g)' },
  { key: 'fats', label: 'Fats (g)' },
] as const;

type NutritionKey = (typeof NUTRITION_FIELDS)[number]['key'];

/** The food to confirm. Numbers are for one serving, as typed. */
type FoodDraft = Record<NutritionKey, string> & {
  /** Set once it is in the list. It is not edited here after that. */
  foodId: string | null;
  isEstimate: boolean;
  name: string;
  servingSize: string;
  imageUrl: string | null;
  imageCredit: string | null;
  /** Details from the AI that have no field of their own. */
  details: Pick<
    CreateFoodPayload,
    'category' | 'dietType' | 'servingAmount' | 'servingUnit'
  >;
};

export type EatenFood = { foodId: string; quantity: number };

const round2 = (value: number) => Math.round(value * 100) / 100;
const text = (value?: number | null) => (value == null ? '' : String(value));

function fromFood(food: Food): FoodDraft {
  return {
    foodId: food.id,
    isEstimate: false,
    name: food.name,
    servingSize: food.servingSize ?? '',
    calories: text(food.calories),
    protein: text(food.protein),
    carbs: text(food.carbs),
    fats: text(food.fats),
    imageUrl: food.imageUrl ?? null,
    imageCredit: food.imageCredit ?? null,
    details: {},
  };
}

/**
 * "What did you eat?": the food comes from the list, from the AI, or is typed
 * in, and is confirmed before it is saved.
 */
export function useEatenFoodForm(
  onConfirm: (eaten: EatenFood) => Promise<boolean>,
) {
  const [lookUpFood, lookUpState] = useLookUpFoodMutation();
  const [findPhotos, photoState] = useLazyFindFoodPhotosQuery();
  const [createFood, createState] = useCreateCustomFoodMutation();
  const [typed, setTyped] = useState('');
  const [draft, setDraft] = useState<FoodDraft | null>(null);
  /** In the unit of the serving: 3 pieces, 250 g. */
  const [amount, setAmount] = useState('1');
  const [note, setNote] = useState<string | null>(null);
  const [photos, setPhotos] = useState<FoodPhoto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Photos of a food that is no longer on screen are ignored. */
  const draftId = useRef(0);

  const unit = servingUnit(draft?.servingSize);
  const parsedAmount = Number(amount.replace(',', '.'));
  const servings =
    amount.trim() && Number.isFinite(parsedAmount)
      ? parsedAmount / unit.base
      : 0;
  const isAmountValid = servings >= MIN_SERVINGS && servings <= MAX_SERVINGS;

  const show = (next: FoodDraft, quantity: number, nextNote?: string | null) => {
    draftId.current += 1;
    setDraft(next);
    setAmount(String(round2(quantity * servingUnit(next.servingSize).base)));
    setNote(nextNote ?? null);
    setPhotos(null);
    setError(null);
  };

  const change = (values: Partial<FoodDraft>) =>
    setDraft((current) => current && { ...current, ...values });

  const searchPhotos = async (name: string) => {
    const id = draftId.current;
    const found = await findPhotos(name, true)
      .unwrap()
      .catch(() => []);
    if (id !== draftId.current) return;
    setPhotos(found);
    const [first] = found;
    if (!first) return;
    // Keeps a photo that was picked while searching.
    setDraft((current) =>
      current && !current.foodId && !current.imageUrl
        ? { ...current, imageUrl: first.url, imageCredit: first.credit }
        : current,
    );
  };

  const lookUp = async (words: string, photo?: Partial<FoodDraft>) => {
    setError(null);
    if (words.trim().length < 2) {
      setError('Type what you ate, for example "3 sattu ke parathe".');
      return;
    }
    try {
      const result = await lookUpFood(words.trim()).unwrap();
      if (result.source === 'list') {
        show(fromFood(result.food), result.quantity, result.note);
        return;
      }
      const { food } = result;
      show(
        {
          foodId: null,
          isEstimate: true,
          name: food.name,
          servingSize: food.servingSize,
          calories: text(food.calories),
          protein: text(food.protein),
          carbs: text(food.carbs),
          fats: text(food.fats),
          imageUrl: photo?.imageUrl ?? null,
          imageCredit: photo?.imageCredit ?? null,
          details: {
            category: food.category ?? undefined,
            dietType: food.dietType ?? undefined,
            servingAmount: food.servingAmount ?? undefined,
            servingUnit: food.servingUnit ?? undefined,
          },
        },
        result.quantity,
        result.note,
      );
      if (!photo?.imageUrl) void searchPhotos(food.name);
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'The nutrition could not be worked out.'),
      );
    }
  };

  const save = async () => {
    if (!draft) return;
    setError(null);
    if (!isAmountValid) {
      setError(
        `Enter an amount from ${round2(MIN_SERVINGS * unit.base)} to ${round2(MAX_SERVINGS * unit.base)}.`,
      );
      return;
    }
    let { foodId } = draft;
    if (!foodId) {
      if (draft.name.trim().length < 2) {
        setError('Enter the name of the food.');
        return;
      }
      const numbers = NUTRITION_FIELDS.map(({ key }) => draft[key]);
      if (numbers.some((n) => !n.trim() || !(Number(n) >= 0))) {
        setError('Fill in calories, protein, carbs and fats for one serving.');
        return;
      }
      try {
        const food = await createFood({
          ...draft.details,
          name: draft.name.trim(),
          servingSize: draft.servingSize.trim() || undefined,
          calories: Math.round(Number(draft.calories)),
          protein: Number(draft.protein),
          carbs: Number(draft.carbs),
          fats: Number(draft.fats),
          imageUrl: draft.imageUrl ?? undefined,
          imageCredit: draft.imageCredit ?? undefined,
        }).unwrap();
        foodId = food.id;
        // If the next step fails, trying again must not add it twice.
        change({ foodId });
      } catch (err) {
        setError(getApiErrorMessage(err, 'The food could not be saved.'));
        return;
      }
    }
    await onConfirm({
      foodId,
      quantity: Math.round(servings * 10000) / 10000,
    });
  };

  const photoIndex =
    photos?.findIndex(({ url }) => url === draft?.imageUrl) ?? -1;

  return {
    typed,
    setTyped,
    draft,
    amount,
    setAmount,
    unit,
    servings,
    isAmountValid,
    note,
    error,
    isLookingUp: lookUpState.isLoading,
    isFindingPhoto: photoState.isFetching,
    isCreating: createState.isLoading,
    noPhotoFound: photos?.length === 0,
    lookUpTyped: () => lookUp(typed),
    /** Works it out again after the name or amount was corrected. */
    lookUpAgain: () =>
      draft
        ? lookUp(
            [amount, unit.isMeasure ? unit.unit : '', draft.name]
              .filter(Boolean)
              .join(' '),
            draft,
          )
        : undefined,
    pick: (food: Food) =>
      show(fromFood(food), servingsOf(splitAmount(typed), food.servingSize)),
    enterMyself: () => {
      const { count, unit: typedUnit, name } = splitAmount(typed);
      const servingSize = typedUnit ? `100 ${typedUnit}` : '1 serving';
      show(
        {
          foodId: null,
          isEstimate: false,
          name,
          servingSize,
          calories: '',
          protein: '',
          carbs: '',
          fats: '',
          imageUrl: null,
          imageCredit: null,
          details: {},
        },
        servingsOf({ count, unit: typedUnit }, servingSize),
      );
    },
    startOver: () => {
      draftId.current += 1;
      setDraft(null);
      setError(null);
    },
    setValue: (key: NutritionKey | 'name', value: string) =>
      change({ [key]: value }),
    setServingSize: (servingSize: string) =>
      setDraft(
        (current) =>
          current && {
            ...current,
            servingSize,
            // They described the serving that was just changed.
            details: {
              category: current.details.category,
              dietType: current.details.dietType,
            },
          },
      ),
    setPhoto: (imageUrl: string | null) =>
      change({ imageUrl, imageCredit: null }),
    searchPhoto: () => (draft ? searchPhotos(draft.name) : undefined),
    nextPhoto:
      photos && photos.length > 1
        ? () => {
            const { url, credit } = photos[(photoIndex + 1) % photos.length];
            change({ imageUrl: url, imageCredit: credit });
          }
        : null,
    save,
  };
}
