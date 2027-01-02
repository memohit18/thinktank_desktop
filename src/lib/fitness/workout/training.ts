import {
  isDurationPrescription,
  type SetUnit,
} from '@/lib/fitness/workout/exercisePrescription';
import type {
  WorkoutDay,
  WorkoutExercise,
  WorkoutHistoryItem,
  WorkoutSession,
  WorkoutSetLog,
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

/** Newest finished session of the same workout. */
export function findLastTime(
  history: WorkoutHistoryItem[],
  today: WorkoutDay,
  sessionId: string | null,
) {
  const name = (item: { label?: string | null; focus?: string | null }) =>
    (item.label || item.focus || '').trim().toLowerCase();
  const wanted = name(today);
  return (
    history
      .filter(
        (item) =>
          (item.workoutPlanDayId === today.id ||
            (wanted !== '' && name(item) === wanted)) &&
          item.status !== 'skipped' &&
          // The list of sessions has no volume, so only a known 0 rules one out.
          item.volumeKg !== 0 &&
          (!sessionId || (item.sessionId !== sessionId && item.id !== sessionId)),
      )
      .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))[0] ?? null
  );
}

/** The sets of one exercise in an earlier session. A new plan has new ids. */
export function findLastSets(
  session: WorkoutSession | null | undefined,
  exercise: WorkoutExercise,
): WorkoutSetLog[] {
  const name = (value: string) => value.trim().toLowerCase();
  const exercises = session?.exercises ?? [];
  const match =
    exercises.find(({ id }) => id === exercise.id) ??
    exercises.find((item) => name(item.name) === name(exercise.name));
  return match?.loggedSets ?? [];
}

/** "40 × 10", "10 reps" without a weight, or "20 min". */
export function describeSet(
  set: Pick<WorkoutSetLog, 'reps' | 'weightKg'>,
  unit: SetUnit = 'reps',
) {
  const count = set.reps ?? '–';
  if (unit !== 'reps') return `${count} ${unit}`;
  return set.weightKg ? `${set.weightKg} × ${count}` : `${count} reps`;
}

/** More weight lifted than in the same set last time, or more reps without weight. */
export function beatsLastSet(set: WorkoutSetLog, last?: WorkoutSetLog) {
  if (!last) return false;
  const lifted = (item: WorkoutSetLog) => (item.weightKg ?? 0) * (item.reps ?? 0);
  if (!set.weightKg && !last.weightKg) return (set.reps ?? 0) > (last.reps ?? 0);
  return lifted(set) > lifted(last);
}
