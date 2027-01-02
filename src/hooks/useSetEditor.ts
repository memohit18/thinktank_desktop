'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import { useUpdateWorkoutSetMutation } from '@/lib/services/workoutApi';
import type { SetUnit } from '@/lib/fitness/workout/exercisePrescription';
import type { WorkoutSetLog } from '@/lib/fitness/workout/types';

type SetEditorOptions = {
  set: WorkoutSetLog;
  exerciseId: string;
  unit: SetUnit;
  disabled?: boolean;
};

/** Correcting a set that was already logged. */
export function useSetEditor({
  set,
  exerciseId,
  unit,
  disabled = false,
}: SetEditorOptions) {
  const { showToast } = useToast();
  const [updateSet, { isLoading }] = useUpdateWorkoutSetMutation();
  const [editing, setEditing] = useState(false);
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');

  const label = `${unit === 'min' ? 'Session' : 'Set'} ${set.setNumber}`;
  // A set still being saved has a temporary id the server does not know.
  const canEdit = !disabled && !set.id.startsWith('temp-');
  const isValid =
    Number.isInteger(Number(reps)) && Number(reps) > 0 && Number(weight) >= 0;

  const startEditing = () => {
    setReps(String(set.reps ?? ''));
    setWeight(String(set.weightKg ?? ''));
    setEditing(true);
  };

  const save = async () => {
    try {
      await updateSet({
        exerciseId,
        setId: set.id,
        reps: Number(reps),
        ...(unit === 'reps' ? { weight: Number(weight) || 0 } : {}),
      }).unwrap();
      setEditing(false);
      showToast(`${label} updated.`);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to update set.'), 'error');
    }
  };

  return {
    label,
    editing: editing && !disabled,
    reps,
    setReps,
    weight,
    setWeight,
    canEdit,
    isValid,
    isLoading,
    startEditing,
    stopEditing: () => setEditing(false),
    save,
  };
}
