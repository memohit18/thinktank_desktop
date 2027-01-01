'use client';

import { useCallback } from 'react';
import { useToast } from '@/components/ui/Toast';
import type { MealType } from '@/lib/fitness/meals/types';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useExecuteCompleteMealMutation,
  useExecuteLogEatenMealMutation,
  useExecutePartialMealMutation,
  useExecuteReplaceMealMutation,
  useExecuteSkipMealMutation,
  useExecuteUndoMealMutation,
} from '@/lib/services/mealExecutionApi';

export type AddedMeal = {
  foodId: string;
  quantity: number;
  mealType: MealType;
  /** The planned food it takes the place of, with the rest of that meal. */
  replaceMealId: string | null;
};

export function useMealExecution() {
  const { showToast } = useToast();
  const [completeMeal, completeState] = useExecuteCompleteMealMutation();
  const [partialMeal, partialState] = useExecutePartialMealMutation();
  const [skipMeal, skipState] = useExecuteSkipMealMutation();
  const [replaceMeal, replaceState] = useExecuteReplaceMealMutation();
  const [undoMeal, undoState] = useExecuteUndoMealMutation();
  const [logEatenMeal, logEatenState] = useExecuteLogEatenMealMutation();

  const logPortion = useCallback(
    async (mealId: string, consumedQuantity: number, notes?: string) => {
      try {
        if (consumedQuantity >= 1) {
          await completeMeal({
            mealId,
            consumedQuantity: Math.min(2, consumedQuantity),
            notes,
          }).unwrap();
          showToast('Meal marked as eaten.');
        } else {
          await partialMeal({ mealId, consumedQuantity }).unwrap();
          showToast(
            consumedQuantity === 0.5
              ? 'Logged half portion.'
              : `Logged ${Math.round(consumedQuantity * 100)}% portion.`,
          );
        }
        return true;
      } catch (error) {
        showToast(
          getApiErrorMessage(error, 'Failed to log meal portion.'),
          'error',
        );
        return false;
      }
    },
    [completeMeal, partialMeal, showToast],
  );

  const ate = useCallback(
    async (mealId: string, notes?: string) => logPortion(mealId, 1, notes),
    [logPortion],
  );

  const halfPortion = useCallback(
    async (mealId: string) => logPortion(mealId, 0.5),
    [logPortion],
  );

  const skip = useCallback(
    async (mealId: string) => {
      try {
        await skipMeal(mealId).unwrap();
        showToast('Meal skipped.');
        return true;
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Failed to skip meal.'), 'error');
        return false;
      }
    },
    [showToast, skipMeal],
  );

  const undo = useCallback(
    async (mealId: string) => {
      try {
        await undoMeal(mealId).unwrap();
        showToast('Meal log reverted.');
        return true;
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Failed to undo meal.'), 'error');
        return false;
      }
    },
    [showToast, undoMeal],
  );

  /**
   * Logs or reverts all given foods of one meal, one request each. It stops at
   * the first failure; what was saved before that stays saved.
   */
  const changeWholeMeal = useCallback(
    async (
      mealIds: string[],
      change: (mealId: string) => Promise<unknown>,
      messages: { done: string; failed: string },
    ) => {
      let saved = 0;
      try {
        for (const mealId of mealIds) {
          await change(mealId);
          saved += 1;
        }
        showToast(messages.done);
        return true;
      } catch (error) {
        const reason = getApiErrorMessage(error, messages.failed);
        showToast(
          saved ? `Saved ${saved} of ${mealIds.length} foods. ${reason}` : reason,
          'error',
        );
        return false;
      }
    },
    [showToast],
  );

  const ateWholeMeal = useCallback(
    (mealIds: string[]) =>
      changeWholeMeal(
        mealIds,
        (mealId) => completeMeal({ mealId, consumedQuantity: 1 }).unwrap(),
        { done: 'Meal marked as eaten.', failed: 'Failed to log meal.' },
      ),
    [changeWholeMeal, completeMeal],
  );

  const undoWholeMeal = useCallback(
    (mealIds: string[]) =>
      changeWholeMeal(mealIds, (mealId) => undoMeal(mealId).unwrap(), {
        done: 'Meal log reverted.',
        failed: 'Failed to undo meal.',
      }),
    [changeWholeMeal, undoMeal],
  );

  const replace = useCallback(
    async (
      mealId: string,
      input: { foodId: string; quantity: number; skipRest: boolean },
    ) => {
      try {
        await replaceMeal({ mealId, ...input }).unwrap();
        showToast('Saved what you ate.');
        return true;
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Failed to save what you ate.'), 'error');
        return false;
      }
    },
    [replaceMeal, showToast],
  );

  const logEaten = useCallback(
    async (input: {
      foodId: string;
      mealType: string;
      quantity: number;
      notes?: string;
    }) => {
      try {
        await logEatenMeal(input).unwrap();
        showToast('Added meal you ate.');
        return true;
      } catch (error) {
        showToast(
          getApiErrorMessage(error, 'Failed to add eaten meal.'),
          'error',
        );
        return false;
      }
    },
    [logEatenMeal, showToast],
  );

  const addMeal = useCallback(
    ({ replaceMealId, foodId, quantity, mealType }: AddedMeal) =>
      replaceMealId
        ? replace(replaceMealId, { foodId, quantity, skipRest: true })
        : logEaten({ foodId, quantity, mealType }),
    [logEaten, replace],
  );

  const pendingMealId =
    (completeState.originalArgs as CompleteArgs | undefined)?.mealId ??
    (partialState.originalArgs as PartialArgs | undefined)?.mealId ??
    (skipState.originalArgs as string | undefined) ??
    (replaceState.originalArgs as ReplaceArgs | undefined)?.mealId ??
    (undoState.originalArgs as string | undefined) ??
    null;

  return {
    ate,
    halfPortion,
    logPortion,
    skip,
    undo,
    ateWholeMeal,
    undoWholeMeal,
    replace,
    addMeal,
    isActing:
      completeState.isLoading ||
      partialState.isLoading ||
      skipState.isLoading ||
      replaceState.isLoading ||
      undoState.isLoading ||
      logEatenState.isLoading,
    isCompleting: completeState.isLoading,
    isPartial: partialState.isLoading,
    isSkipping: skipState.isLoading,
    isReplacing: replaceState.isLoading,
    isAddingMeal: logEatenState.isLoading || replaceState.isLoading,
    pendingMealId,
  };
}

type CompleteArgs = { mealId: string; consumedQuantity?: number; notes?: string };
type PartialArgs = { mealId: string; consumedQuantity: number };
type ReplaceArgs = { mealId: string };
