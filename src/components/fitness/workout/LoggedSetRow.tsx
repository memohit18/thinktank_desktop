'use client';

import { Pencil } from 'lucide-react';
import RepInput from '@/components/fitness/workout/RepInput';
import WeightInput from '@/components/fitness/workout/WeightInput';
import Button from '@/components/ui/Button';
import { useSetEditor } from '@/hooks/useSetEditor';
import {
  SET_UNIT_LABELS,
  type SetUnit,
} from '@/lib/fitness/workout/exercisePrescription';
import type { WorkoutSetLog } from '@/lib/fitness/workout/types';

type LoggedSetRowProps = {
  set: WorkoutSetLog;
  exerciseId: string;
  unit: SetUnit;
  disabled?: boolean;
};

export default function LoggedSetRow({
  set,
  exerciseId,
  unit,
  disabled = false,
}: LoggedSetRowProps) {
  const {
    label,
    editing,
    reps,
    setReps,
    weight,
    setWeight,
    canEdit,
    isValid,
    isLoading,
    startEditing,
    stopEditing,
    save,
  } = useSetEditor({ set, exerciseId, unit, disabled });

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
            label={SET_UNIT_LABELS[unit]}
            value={reps}
            onChange={setReps}
            disabled={isLoading}
          />
          {unit === 'reps' ? (
            <WeightInput
              value={weight}
              onChange={setWeight}
              disabled={isLoading}
            />
          ) : null}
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
            onClick={() => stopEditing()}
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
        {unit === 'reps'
          ? `${set.reps ?? '—'} reps · ${set.weightKg ?? '—'} kg`
          : `${set.reps ?? '—'} ${unit}`}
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
