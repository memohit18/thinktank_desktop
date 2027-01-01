import { isDurationPrescription } from '@/lib/fitness/workout/exercisePrescription';
import type {
  WorkoutDay,
  WorkoutExercise,
  WorkoutHistoryItem,
} from '@/lib/fitness/workout/types';

export const isOpenExercise = (exercise: WorkoutExercise) =>
  !exercise.completed && !exercise.skipped;

/** The exercise the user picked, or the first one still open. */
export function pickExercise(
  exercises: WorkoutExercise[],
  pickedId: string | null,
) {
  return (
    exercises.find(({ id }) => id === pickedId) ??
    exercises.find(isOpenExercise) ??
    null
  );
}

/** "4 sets of 8 at 60 kg", or "30-45 minutes" for cardio. */
export function describeTarget(exercise: WorkoutExercise) {
  const { targetSets: sets, targetReps: reps, targetWeightKg: kg } = exercise;
  const count = `${sets} ${sets === 1 ? 'set' : 'sets'}`;
  if (isDurationPrescription(reps)) {
    return sets > 1 ? `${count}, ${reps}` : String(reps);
  }
  return `${count}${reps ? ` of ${reps}` : ''}${kg ? ` at ${kg} kg` : ''}`;
}

/** Text of a number field after one tap on plus or minus. */
export function stepValue(value: string, step: number, min = 0) {
  const next = Math.max((Number(value) || 0) + step, min);
  return String(Number(next.toFixed(2)));
}

/** Newest finished session of the same workout. Only totals are available. */
export function findLastTime(
  history: WorkoutHistoryItem[],
  today: WorkoutDay,
  sessionId: string | null,
) {
  const name = (item: { label?: string | null; focus?: string | null }) =>
    (item.label || item.focus || '').trim().toLowerCase();
  const wanted = name(today);
  if (!wanted) return null;
  return (
    history
      .filter(
        (item) =>
          name(item) === wanted &&
          (item.volumeKg ?? 0) > 0 &&
          (!sessionId || (item.sessionId !== sessionId && item.id !== sessionId)),
      )
      .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))[0] ?? null
  );
}
