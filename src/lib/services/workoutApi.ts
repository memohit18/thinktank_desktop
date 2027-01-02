import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import {
  isFitnessErrorEnvelope,
  isMissingFitnessProfileError,
  unwrapFitnessData,
} from '@/lib/fitness/fitnessResponse';
import {
  normalizeWorkoutExercise,
  unwrapActiveWorkout,
  unwrapTodayWorkout,
  unwrapWorkoutHistory,
  unwrapWorkoutSession,
  unwrapWorkoutSet,
} from '@/lib/fitness/workout/workoutResponse';
import type {
  ActiveWorkoutPlan,
  CompleteExercisePayload,
  EndWorkoutSessionPayload,
  ExerciseSwap,
  LogSetPayload,
  UpdateSetPayload,
  TodayWorkout,
  WorkoutExercise,
  WorkoutHistoryResponse,
  WorkoutSession,
  WorkoutSetLog,
} from '@/lib/fitness/workout/types';
import {
  workoutService,
  type WorkoutHistoryParams,
} from '@/lib/services/workout.service';
import { apiSlice } from './apiSlice';
import {
  RTK_QUERY_FRESH_CACHE,
  invalidateTagsOnSuccess,
  withQueryDefaults,
} from './rtkQueryDefaults';

export type { WorkoutHistoryParams };

const workoutQueryOptions = {
  keepUnusedDataFor: RTK_QUERY_FRESH_CACHE.keepUnusedDataFor,
};

function errorMessage(error: FetchBaseQueryError) {
  if (typeof error.data === 'string') return error.data;
  if (error.data && typeof error.data === 'object' && 'message' in error.data) {
    const message = (error.data as { message?: unknown }).message;
    return typeof message === 'string' ? message : '';
  }
  return '';
}

/** No plan or no session is an empty workout, not a connection failure. */
function isAbsentWorkoutError(error: FetchBaseQueryError) {
  if (isMissingFitnessProfileError(error)) return true;
  return /not found|no active workout|no workout/i.test(errorMessage(error));
}

export const workoutApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTodayWorkout: builder.query<TodayWorkout | null, void>({
      async queryFn(_arg, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(workoutService.today());
        if (result.error) {
          if (isAbsentWorkoutError(result.error)) return { data: null };
          return { error: result.error };
        }
        if (isFitnessErrorEnvelope(result.data)) return { data: null };
        return { data: unwrapTodayWorkout(result.data) };
      },
      providesTags: ['Workout'],
      ...workoutQueryOptions,
    }),
    getActiveWorkout: builder.query<ActiveWorkoutPlan | null, void>({
      async queryFn(_arg, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(workoutService.active());
        if (result.error) {
          if (isAbsentWorkoutError(result.error)) return { data: null };
          return { error: result.error };
        }
        if (isFitnessErrorEnvelope(result.data)) return { data: null };
        return { data: unwrapActiveWorkout(result.data) };
      },
      providesTags: ['Workout'],
      ...workoutQueryOptions,
    }),
    getWorkoutHistory: builder.query<
      WorkoutHistoryResponse,
      WorkoutHistoryParams | void
    >({
      async queryFn(params, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(
          workoutService.history(params ?? undefined),
        );
        if (result.error) return { data: { items: [] } };
        if (isFitnessErrorEnvelope(result.data)) return { data: { items: [] } };
        return { data: unwrapWorkoutHistory(result.data) };
      },
      providesTags: ['Workout'],
      ...workoutQueryOptions,
    }),
    getActiveWorkoutSession: builder.query<WorkoutSession | null, void>({
      async queryFn(_arg, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(workoutService.activeSession());
        if (result.error) {
          if (isAbsentWorkoutError(result.error)) return { data: null };
          return { error: result.error };
        }
        if (isFitnessErrorEnvelope(result.data)) return { data: null };
        return { data: unwrapWorkoutSession(result.data) };
      },
      providesTags: ['Workout'],
      ...workoutQueryOptions,
    }),
    getWorkoutSession: builder.query<WorkoutSession | null, string>({
      async queryFn(sessionId, _queryApi, _extraOptions, baseQuery) {
        if (!sessionId) return { data: null };
        const result = await baseQuery(workoutService.session(sessionId));
        if (result.error) {
          if (result.error.status === 404) return { data: null };
          return { error: result.error };
        }
        if (isFitnessErrorEnvelope(result.data)) return { data: null };
        return { data: unwrapWorkoutSession(result.data) };
      },
      // A finished session no longer changes, so logging a set need not reload it.
      providesTags: (session) => (session?.endedAt ? [] : ['Workout']),
      ...workoutQueryOptions,
    }),
    generateWorkoutPlan: builder.mutation<ActiveWorkoutPlan | null, void>({
      query: () => workoutService.generate(),
      transformResponse: (response: unknown) => unwrapActiveWorkout(response),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (!data) return;
          dispatch(
            workoutApi.util.updateQueryData(
              'getActiveWorkout',
              undefined,
              () => data,
            ),
          );
        } catch {
          // keep previous cache
        }
      },
      invalidatesTags: invalidateTagsOnSuccess(['Workout']),
    }),
    activateWorkoutPlan: builder.mutation<ActiveWorkoutPlan | null, string>({
      query: (planId) => workoutService.activate(planId),
      transformResponse: (response: unknown) => unwrapActiveWorkout(response),
      async onQueryStarted(_planId, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (!data) return;
          dispatch(
            workoutApi.util.updateQueryData(
              'getActiveWorkout',
              undefined,
              () => data,
            ),
          );
        } catch {
          // keep previous cache
        }
      },
      invalidatesTags: invalidateTagsOnSuccess(['Workout']),
    }),
    getExerciseSwaps: builder.query<ExerciseSwap[], string>({
      query: (itemId) => workoutService.swaps(itemId),
      transformResponse: (response: unknown) =>
        unwrapFitnessData<ExerciseSwap[]>(response) ?? [],
      // Another exercise or other equipment changes the choices.
      keepUnusedDataFor: 0,
    }),
    swapExercise: builder.mutation<
      WorkoutExercise | null,
      { itemId: string; exerciseName: string }
    >({
      query: ({ itemId, exerciseName }) =>
        workoutService.swap(itemId, exerciseName),
      transformResponse: (response: unknown) =>
        normalizeWorkoutExercise(unwrapFitnessData(response)),
      async onQueryStarted({ itemId }, { dispatch, queryFulfilled, getState }) {
        let next: WorkoutExercise | null;
        try {
          next = (await queryFulfilled).data;
        } catch {
          return;
        }
        if (!next) return;
        const swapIn = (exercises?: WorkoutExercise[]) => {
          const index = exercises?.findIndex(({ id }) => id === itemId) ?? -1;
          if (exercises && index >= 0 && next) exercises[index] = next;
        };
        // Every screen shows it at once rather than after the refetch.
        dispatch(
          workoutApi.util.updateQueryData(
            'getTodayWorkout',
            undefined,
            (draft) => swapIn(draft?.day?.exercises),
          ),
        );
        dispatch(
          workoutApi.util.updateQueryData(
            'getActiveWorkout',
            undefined,
            (draft) => {
              draft?.days.forEach((day) => swapIn(day.exercises));
              swapIn(draft?.today?.exercises);
            },
          ),
        );
        dispatch(
          workoutApi.util.updateQueryData(
            'getActiveWorkoutSession',
            undefined,
            (draft) => swapIn(draft?.exercises),
          ),
        );
        for (const entry of workoutApi.util.selectInvalidatedBy(getState(), [
          'Workout',
        ])) {
          if (entry.endpointName !== 'getWorkoutSession') continue;
          dispatch(
            workoutApi.util.updateQueryData(
              'getWorkoutSession',
              entry.originalArgs as string,
              (draft) => swapIn(draft?.exercises),
            ),
          );
        }
      },
      invalidatesTags: invalidateTagsOnSuccess(['Workout']),
    }),
    startWorkoutSession: builder.mutation<
      WorkoutSession | null,
      string | void
    >({
      query: (workoutPlanDayId) =>
        workoutService.start(
          typeof workoutPlanDayId === 'string' ? workoutPlanDayId : undefined,
        ),
      transformResponse: (response: unknown) => unwrapWorkoutSession(response),
      invalidatesTags: invalidateTagsOnSuccess(['Workout', 'Checkin', 'Dashboard']),
    }),
    pauseWorkoutSession: builder.mutation<WorkoutSession | null, string>({
      query: (sessionId) => workoutService.pause(sessionId),
      transformResponse: (response: unknown) => unwrapWorkoutSession(response),
      invalidatesTags: invalidateTagsOnSuccess(['Workout']),
    }),
    resumeWorkoutSession: builder.mutation<WorkoutSession | null, string>({
      query: (sessionId) => workoutService.resume(sessionId),
      transformResponse: (response: unknown) => unwrapWorkoutSession(response),
      invalidatesTags: invalidateTagsOnSuccess(['Workout']),
    }),
    endWorkoutSession: builder.mutation<
      WorkoutSession | null,
      EndWorkoutSessionPayload
    >({
      query: (body) => workoutService.finish(body),
      transformResponse: (response: unknown) => unwrapWorkoutSession(response),
      invalidatesTags: invalidateTagsOnSuccess(['Workout', 'Checkin', 'Dashboard']),
    }),
    logWorkoutSet: builder.mutation<WorkoutSetLog | null, LogSetPayload>({
      query: (body) => workoutService.completeSet(body),
      transformResponse: (response: unknown) => unwrapWorkoutSet(response),
      async onQueryStarted(body, { dispatch, queryFulfilled }) {
        const pushSet = (exercise: { loggedSets: WorkoutSetLog[]; restSeconds: number } | undefined) => {
          if (!exercise) return;
          exercise.loggedSets.push({
            id: `temp-${Date.now()}`,
            setNumber: body.setNumber ?? exercise.loggedSets.length + 1,
            reps: body.reps,
            weightKg: body.weight,
            completed: true,
            restSeconds: body.restSeconds ?? exercise.restSeconds,
          });
        };

        const patchToday = dispatch(
          workoutApi.util.updateQueryData(
            'getTodayWorkout',
            undefined,
            (draft) => {
              pushSet(
                draft?.day?.exercises.find(
                  (item) => item.id === body.exerciseId,
                ),
              );
            },
          ),
        );
        const patchSession = body.sessionId
          ? dispatch(
              workoutApi.util.updateQueryData(
                'getWorkoutSession',
                body.sessionId,
                (draft) => {
                  if (!draft) return;
                  if (!draft.exercises) draft.exercises = [];
                  pushSet(
                    draft.exercises.find((item) => item.id === body.exerciseId),
                  );
                },
              ),
            )
          : null;
        const patchActiveSession = dispatch(
          workoutApi.util.updateQueryData(
            'getActiveWorkoutSession',
            undefined,
            (draft) => {
              if (!draft) return;
              if (!draft.exercises) draft.exercises = [];
              pushSet(
                draft.exercises.find((item) => item.id === body.exerciseId),
              );
            },
          ),
        );
        try {
          await queryFulfilled;
        } catch {
          patchToday.undo();
          patchSession?.undo();
          patchActiveSession.undo();
        }
      },
      invalidatesTags: invalidateTagsOnSuccess(['Workout']),
    }),
    updateWorkoutSet: builder.mutation<WorkoutSetLog | null, UpdateSetPayload>({
      query: (body) => workoutService.updateSet(body),
      transformResponse: (response: unknown) => unwrapWorkoutSet(response),
      async onQueryStarted(body, { dispatch, queryFulfilled, getState }) {
        try {
          await queryFulfilled;
        } catch {
          return;
        }
        // Show the new numbers at once rather than after the refetch.
        for (const entry of workoutApi.util.selectInvalidatedBy(getState(), [
          'Workout',
        ])) {
          if (entry.endpointName !== 'getWorkoutSession') continue;
          dispatch(
            workoutApi.util.updateQueryData(
              'getWorkoutSession',
              entry.originalArgs as string,
              (draft) => {
                const set = draft?.exercises
                  ?.find((item) => item.id === body.exerciseId)
                  ?.loggedSets.find((item) => item.id === body.setId);
                if (!set) return;
                if (body.reps != null) set.reps = body.reps;
                if (body.weight != null) set.weightKg = body.weight;
              },
            ),
          );
        }
      },
      invalidatesTags: invalidateTagsOnSuccess(['Workout']),
    }),
    completeWorkoutExercise: builder.mutation<
      unknown,
      CompleteExercisePayload
    >({
      query: (body) => workoutService.completeExercise(body),
      async onQueryStarted(body, { dispatch, queryFulfilled }) {
        const mark = (
          exercise:
            | { completed: boolean; skipped: boolean }
            | undefined,
        ) => {
          if (!exercise) return;
          if (body.skip) {
            exercise.skipped = true;
            exercise.completed = false;
          } else {
            exercise.completed = true;
            exercise.skipped = false;
          }
        };

        const patchToday = dispatch(
          workoutApi.util.updateQueryData(
            'getTodayWorkout',
            undefined,
            (draft) => {
              mark(
                draft?.day?.exercises.find(
                  (item) => item.id === body.exerciseId,
                ),
              );
            },
          ),
        );
        const patchActive = dispatch(
          workoutApi.util.updateQueryData(
            'getActiveWorkout',
            undefined,
            (draft) => {
              if (!draft?.today) return;
              mark(
                draft.today.exercises.find(
                  (item) => item.id === body.exerciseId,
                ),
              );
            },
          ),
        );
        const patchSession = body.sessionId
          ? dispatch(
              workoutApi.util.updateQueryData(
                'getWorkoutSession',
                body.sessionId,
                (draft) => {
                  if (!draft) return;
                  if (!draft.exercises) draft.exercises = [];
                  let exercise = draft.exercises.find(
                    (item) => item.id === body.exerciseId,
                  );
                  if (!exercise) {
                    exercise = {
                      id: body.exerciseId,
                      name: 'Exercise',
                      targetSets: 0,
                      targetReps: null,
                      targetWeightKg: null,
                      restSeconds: 60,
                      order: draft.exercises.length,
                      completed: false,
                      skipped: false,
                      loggedSets: [],
                    };
                    draft.exercises.push(exercise);
                  }
                  mark(exercise);
                },
              ),
            )
          : null;
        const patchActiveSession = dispatch(
          workoutApi.util.updateQueryData(
            'getActiveWorkoutSession',
            undefined,
            (draft) => {
              if (!draft) return;
              if (!draft.exercises) draft.exercises = [];
              let exercise = draft.exercises.find(
                (item) => item.id === body.exerciseId,
              );
              if (!exercise) {
                exercise = {
                  id: body.exerciseId,
                  name: 'Exercise',
                  targetSets: 0,
                  targetReps: null,
                  targetWeightKg: null,
                  restSeconds: 60,
                  order: draft.exercises.length,
                  completed: false,
                  skipped: false,
                  loggedSets: [],
                };
                draft.exercises.push(exercise);
              }
              mark(exercise);
            },
          ),
        );

        try {
          await queryFulfilled;
        } catch (err) {
          const error = err as { error?: { data?: unknown } };
          const data = error.error?.data;
          const message =
            data &&
            typeof data === 'object' &&
            'message' in data &&
            typeof (data as { message: unknown }).message === 'string'
              ? (data as { message: string }).message
              : '';
          // Keep optimistic state when backend already marked it done.
          if (/already completed|already skipped/i.test(message)) return;
          patchToday.undo();
          patchActive.undo();
          patchSession?.undo();
          patchActiveSession.undo();
        }
      },
      invalidatesTags: invalidateTagsOnSuccess(['Workout', 'Checkin', 'Dashboard']),
    }),
  }),
  overrideExisting: true,
});

export const useGetTodayWorkoutQuery = withQueryDefaults(
  workoutApi.useGetTodayWorkoutQuery,
  RTK_QUERY_FRESH_CACHE,
);
export const useGetActiveWorkoutQuery = withQueryDefaults(
  workoutApi.useGetActiveWorkoutQuery,
  RTK_QUERY_FRESH_CACHE,
);
export const useGetActiveWorkoutSessionQuery = withQueryDefaults(
  workoutApi.useGetActiveWorkoutSessionQuery,
  RTK_QUERY_FRESH_CACHE,
);
export const useGetWorkoutHistoryQuery = withQueryDefaults(
  workoutApi.useGetWorkoutHistoryQuery,
  RTK_QUERY_FRESH_CACHE,
);
export const useGetWorkoutSessionQuery = withQueryDefaults(
  workoutApi.useGetWorkoutSessionQuery,
  RTK_QUERY_FRESH_CACHE,
);

export const {
  useGetExerciseSwapsQuery,
  useSwapExerciseMutation,
  useGenerateWorkoutPlanMutation,
  useActivateWorkoutPlanMutation,
  useStartWorkoutSessionMutation,
  usePauseWorkoutSessionMutation,
  useResumeWorkoutSessionMutation,
  useEndWorkoutSessionMutation,
  useLogWorkoutSetMutation,
  useUpdateWorkoutSetMutation,
  useCompleteWorkoutExerciseMutation,
} = workoutApi;
