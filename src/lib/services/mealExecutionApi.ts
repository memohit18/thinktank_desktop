import { unwrapTodayMeals } from '@/lib/fitness/meals/mealResponse';
import type { TodayMeals } from '@/lib/fitness/meals/types';
import { mealExecutionService } from '@/lib/services/mealExecution.service';
import { mealApi } from '@/lib/services/mealApi';
import { apiSlice } from './apiSlice';
import { invalidateTagsOnSuccess } from './rtkQueryDefaults';

type CompleteArgs = {
  mealId: string;
  consumedQuantity?: number;
  notes?: string;
};

type PartialArgs = {
  mealId: string;
  consumedQuantity: number;
};

type ReplaceArgs = {
  mealId: string;
  foodId: string;
  quantity: number;
  /** Marks the other pending foods of that meal as skipped. */
  skipRest: boolean;
};

type LogEatenArgs = {
  foodId: string;
  mealType: string;
  quantity: number;
  notes?: string;
};

export const mealExecutionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    executeCompleteMeal: builder.mutation<TodayMeals | null, CompleteArgs>({
      query: ({ mealId, consumedQuantity, notes }) =>
        mealExecutionService.complete(mealId, { consumedQuantity, notes }),
      transformResponse: (response: unknown) => unwrapTodayMeals(response),
      async onQueryStarted({ mealId }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          mealApi.util.updateQueryData('getTodayMeals', undefined, (draft) => {
            if (!draft) return;
            const meal = draft.meals.find((item) => item.id === mealId);
            if (!meal) return;
            meal.status = 'completed';
            draft.mealsRemaining = draft.meals.filter(
              (item) =>
                item.status !== 'completed' && item.status !== 'skipped',
            ).length;
          }),
        );
        try {
          const { data } = await queryFulfilled;
          if (data) {
            dispatch(
              mealApi.util.updateQueryData(
                'getTodayMeals',
                undefined,
                () => data,
              ),
            );
          }
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'MealPlan',
        'Checkin',
        'Dashboard',
        'Diet',
      ]),
    }),
    executePartialMeal: builder.mutation<TodayMeals | null, PartialArgs>({
      query: ({ mealId, consumedQuantity }) =>
        mealExecutionService.partial(mealId, consumedQuantity),
      transformResponse: (response: unknown) => unwrapTodayMeals(response),
      async onQueryStarted({ mealId }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          mealApi.util.updateQueryData('getTodayMeals', undefined, (draft) => {
            if (!draft) return;
            const meal = draft.meals.find((item) => item.id === mealId);
            if (!meal) return;
            meal.status = 'partial';
            draft.mealsRemaining = draft.meals.filter(
              (item) =>
                item.status !== 'completed' &&
                item.status !== 'skipped' &&
                item.status !== 'partial',
            ).length;
          }),
        );
        try {
          const { data } = await queryFulfilled;
          if (data) {
            dispatch(
              mealApi.util.updateQueryData(
                'getTodayMeals',
                undefined,
                () => data,
              ),
            );
          }
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'MealPlan',
        'Checkin',
        'Dashboard',
        'Diet',
      ]),
    }),
    executeUndoMeal: builder.mutation<TodayMeals | null, string>({
      query: (mealId) => mealExecutionService.undo(mealId),
      transformResponse: (response: unknown) => unwrapTodayMeals(response),
      async onQueryStarted(mealId, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          mealApi.util.updateQueryData('getTodayMeals', undefined, (draft) => {
            if (!draft) return;
            const meal = draft.meals.find((item) => item.id === mealId);
            if (!meal) return;
            if (meal.isExtra) {
              // Not planned, so there is nothing to go back to.
              draft.meals = draft.meals.filter((item) => item.id !== mealId);
            } else {
              meal.status = 'pending';
            }
            draft.mealsRemaining = draft.meals.filter(
              (item) =>
                item.status !== 'completed' &&
                item.status !== 'skipped' &&
                item.status !== 'partial',
            ).length;
          }),
        );
        try {
          const { data } = await queryFulfilled;
          if (data) {
            dispatch(
              mealApi.util.updateQueryData(
                'getTodayMeals',
                undefined,
                () => data,
              ),
            );
          }
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'MealPlan',
        'Checkin',
        'Dashboard',
        'Diet',
      ]),
    }),
    executeSkipMeal: builder.mutation<TodayMeals | null, string>({
      query: (mealId) => mealExecutionService.skip(mealId),
      transformResponse: (response: unknown) => unwrapTodayMeals(response),
      async onQueryStarted(mealId, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          mealApi.util.updateQueryData('getTodayMeals', undefined, (draft) => {
            if (!draft) return;
            const meal = draft.meals.find((item) => item.id === mealId);
            if (!meal) return;
            meal.status = 'skipped';
            draft.mealsRemaining = draft.meals.filter(
              (item) =>
                item.status !== 'completed' && item.status !== 'skipped',
            ).length;
          }),
        );
        try {
          const { data } = await queryFulfilled;
          if (data) {
            dispatch(
              mealApi.util.updateQueryData(
                'getTodayMeals',
                undefined,
                () => data,
              ),
            );
          }
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'MealPlan',
        'Checkin',
        'Dashboard',
        'Diet',
      ]),
    }),
    executeReplaceMeal: builder.mutation<TodayMeals | null, ReplaceArgs>({
      query: ({ mealId, ...body }) =>
        mealExecutionService.replace(mealId, body),
      transformResponse: (response: unknown) => unwrapTodayMeals(response),
      invalidatesTags: invalidateTagsOnSuccess([
        'MealPlan',
        'Checkin',
        'Dashboard',
        'Diet',
      ]),
    }),
    executeLogEatenMeal: builder.mutation<unknown, LogEatenArgs>({
      query: (body) => mealExecutionService.logEaten(body),
      invalidatesTags: invalidateTagsOnSuccess([
        'MealPlan',
        'Checkin',
        'Dashboard',
        'Diet',
      ]),
    }),
  }),
  overrideExisting: true,
});

export const {
  useExecuteCompleteMealMutation,
  useExecutePartialMealMutation,
  useExecuteUndoMealMutation,
  useExecuteSkipMealMutation,
  useExecuteReplaceMealMutation,
  useExecuteLogEatenMealMutation,
} = mealExecutionApi;
