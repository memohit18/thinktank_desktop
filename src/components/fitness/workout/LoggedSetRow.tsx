'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import RepInput from '@/components/fitness/workout/RepInput';
import WeightInput from '@/components/fitness/workout/WeightInput';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import { useUpdateWorkoutSetMutation } from '@/lib/services/workoutApi';
import type { WorkoutSetLog } from '@/lib/fitness/workout/types';

type LoggedSetRowProps = {
  set: WorkoutSetLog;
  exerciseId: string;
  durationBased: boolean;
  disabled?: boolean;
};

export default function LoggedSetRow({
  set,
  exerciseId,
  durationBased,
  disabled = false,
}: LoggedSetRowProps) {
  const { showToast } = useToast();
  const [updateSet, { isLoading }] = useUpdateWorkoutSetMutation();
  const [editing, setEditing] = useState(false);
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');

  const label = `${durationBased ? 'Session' : 'Set'} ${set.setNumber}`;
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
        ...(durationBased ? {} : { weight: Number(weight) || 0 }),
      }).unwrap();
      setEditing(false);
      showToast(`${label} updated.`);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to update set.'), 'error');
    }
  };

  if (editing && !disabled) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (isValid && !isLoading) void save();
        }}
        className="space-y-2 rounded-lg border border-accent/40 bg-background p-2.5"
      >
        <p className="text-xs font-semibold text-foreground">Edit {label}</p>
        <div className="grid grid-cols-2 gap-2">
          <RepInput
            label={durationBased ? 'Minutes' : 'Reps'}
            value={reps}
            onChange={setReps}
            disabled={isLoading}
          />
          {durationBased ? null : (
            <WeightInput
              value={weight}
              onChange={setWeight}
              disabled={isLoading}
            />
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="none"
            type="submit"
            disabled={!isValid || isLoading}
            className="rounded-lg bg-accent px-3 py-2.5 text-xs font-semibold text-accent-foreground disabled:opacity-50 dark:text-black"
          >
            {isLoading ? 'Saving…' : 'Save'}
          </Button>
          <Button
            variant="none"
            type="button"
            disabled={isLoading}
            onClick={() => setEditing(false)}
            className="rounded-lg border border-border px-3 py-2.5 text-xs font-semibold text-foreground disabled:opacity-50"
          >
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex min-h-10 items-center justify-between rounded-lg border border-border bg-background pl-2.5 text-xs">
      <span className="font-semibold text-foreground">{label}</span>
      <span className="flex items-center text-muted-foreground">
        {durationBased
          ? `${set.reps ?? '—'} min`
          : `${set.reps ?? '—'} reps · ${set.weightKg ?? '—'} kg`}
        {canEdit ? (
          <Button
            variant="none"
            type="button"
            aria-label={`Edit ${label}`}
            onClick={startEditing}
            className="ml-1 inline-flex size-10 items-center justify-center rounded-lg hover:text-foreground"
          >
            <Pencil className="size-3.5" />
          </Button>
        ) : (
          <span className="w-2.5" />
        )}
      </span>
    </div>
  );
}
