'use client';

import { findLastTime } from '@/lib/fitness/workout/training';
import type {
  WorkoutDay,
  WorkoutHistoryItem,
} from '@/lib/fitness/workout/types';
import { useGetWorkoutSessionQuery } from '@/lib/services/workoutApi';

/** The last session of today's workout, with every set it held. */
export function useLastWorkout(
  history: WorkoutHistoryItem[],
  today: WorkoutDay | null | undefined,
  sessionId: string | null,
) {
  const item = today ? findLastTime(history, today, sessionId) : null;
  const id = item?.sessionId ?? item?.id ?? '';
  const { currentData } = useGetWorkoutSessionQuery(id, { skip: !id });

  return {
    date: item?.date ?? null,
    session: currentData ?? null,
    volumeKg: currentData?.volumeKg ?? item?.volumeKg ?? null,
  };
}
