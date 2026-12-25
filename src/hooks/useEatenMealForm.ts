'use client';

import { useState } from 'react';
import type { Food } from '@/lib/fitness/food/types';
import type { MealType } from '@/lib/fitness/meals/types';
import { useCreateCustomFoodMutation } from '@/lib/services/foodApi';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';

export type EatenMealInput = {
  foodId: string;
  mealType: MealType;
  quantity: number;
};

const EMPTY_FOOD = {
  name: '',
  servingSize: '',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
};

export type OwnFoodValues = typeof EMPTY_FOOD;

/**
 * State and rules of "Add a meal you ate", shared by the desktop dialog and
 * the phone sheet. The food is either picked from the list or typed in.
 */
export function useEatenMealForm(
  onConfirm: (input: EatenMealInput) => void | Promise<boolean | void>,
) {
  const [createCustomFood, customState] = useCreateCustomFoodMutation();
  const [mealType, setMealType] = useState<MealType>('snack');
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [isOwnFood, setIsOwnFood] = useState(false);
  const [ownFood, setOwnFood] = useState<OwnFoodValues>(EMPTY_FOOD);
  const [error, setError] = useState<string | null>(null);

  const parsed = Number(quantity);
  const quantityValue =
    Number.isFinite(parsed) && parsed >= 0.1 ? parsed : null;

  const oneServing = isOwnFood
    ? {
        calories: Number(ownFood.calories) || 0,
        protein: Number(ownFood.protein) || 0,
        carbs: Number(ownFood.carbs) || 0,
        fats: Number(ownFood.fats) || 0,
      }
    : selectedFood;

  const scale = (value?: number | null) =>
    Math.round((value ?? 0) * (quantityValue ?? 0) * 10) / 10;

  const total =
    oneServing && quantityValue != null
      ? {
          calories: Math.round(scale(oneServing.calories)),
          protein: scale(oneServing.protein),
          carbs: scale(oneServing.carbs),
          fats: scale(oneServing.fats),
        }
      : null;

  const reset = () => {
    setMealType('snack');
    setSelectedFood(null);
    setQuantity('1');
    setIsOwnFood(false);
    setOwnFood(EMPTY_FOOD);
    setError(null);
  };

  const save = async () => {
    setError(null);
    if (quantityValue == null) {
      setError('Enter an amount of at least 0.1.');
      return;
    }
    try {
      let foodId = selectedFood?.id;
      if (isOwnFood) {
        if (ownFood.name.trim().length < 2) {
          setError('Food name needs at least 2 characters.');
          return;
        }
        if (!Number.isFinite(Number(ownFood.calories))) {
          setError('Enter calories for one serving.');
          return;
        }
        const food = await createCustomFood({
          name: ownFood.name.trim(),
          servingSize: ownFood.servingSize.trim() || undefined,
          calories: Math.round(Number(ownFood.calories)),
          protein: Number(ownFood.protein) || 0,
          carbs: Number(ownFood.carbs) || 0,
          fats: Number(ownFood.fats) || 0,
        }).unwrap();
        foodId = food.id;
      }
      if (!foodId) {
        setError('Choose a food, or add one that is not listed.');
        return;
      }
      await onConfirm({ foodId, mealType, quantity: quantityValue });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save meal.'));
    }
  };

  return {
    mealType,
    setMealType,
    selectedFood,
    setSelectedFood,
    quantity,
    setQuantity,
    quantityValue,
    isOwnFood,
    setIsOwnFood,
    ownFood,
    setOwnFoodValue: (key: keyof OwnFoodValues, value: string) =>
      setOwnFood((current) => ({ ...current, [key]: value })),
    total,
    error,
    isCreatingFood: customState.isLoading,
    reset,
    save,
  };
}
