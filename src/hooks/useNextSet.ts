'use client';

import { useState } from 'react';
import {
  isDurationPrescription,
  parseDurationMinutes,
} from '@/lib/fitness/workout/exercisePrescription';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

/** Targets can be ranges ("8-12"), which a number input cannot hold. */
function initialReps(target?: string | number | null, last?: number | null) {
  if (last != null && last > 0) return String(last);
  return String(target ?? '').match(/\d+/)?.[0] ?? '10';
}

/** Form values for the next set, starting from the last set or the target. */
export function useNextSet(exercise: WorkoutExercise) {
  const durationBased = isDurationPrescription(exercise.targetReps);
  const lastSet = exercise.loggedSets[exercise.loggedSets.length - 1];
  const [reps, setReps] = useState(
    durationBased
      ? String(parseDurationMinutes(exercise.targetReps))
      : initialReps(exercise.targetReps, lastSet?.reps),
  );
  const [weight, setWeight] = useState(
    String(lastSet?.weightKg ?? exercise.targetWeightKg ?? ''),
  );

  return {
    durationBased,
    nextSet: exercise.loggedSets.length + 1,
    reps,
    setReps,
    weight,
    setWeight,
    /** Null until the reps or minutes are filled in. */
    values:
      Number(reps) > 0
        ? { reps: Number(reps), weight: durationBased ? 0 : Number(weight) || 0 }
        : null,
  };
}
