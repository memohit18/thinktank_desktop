'use client';
import Button from '@/components/ui/Button';

import LoggedSetRow from '@/components/fitness/workout/LoggedSetRow';
import RepInput from '@/components/fitness/workout/RepInput';
import WeightInput from '@/components/fitness/workout/WeightInput';
import { useNextSet } from '@/hooks/useNextSet';
import { formatExerciseTarget } from '@/lib/fitness/workout/exercisePrescription';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

type SetLoggerProps = {
  exercise: WorkoutExercise;
  disabled?: boolean;
  isSubmitting?: boolean;
  onLogSet: (values: { reps: number; weight: number }) => void | Promise<boolean>;
};

export default function SetLogger({
  exercise,
  disabled = false,
  isSubmitting = false,
  onLogSet,
}: SetLoggerProps) {
  const { unit, nextSet, reps, setReps, weight, setWeight, values } =
    useNextSet(exercise);

  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-foreground">
          {unit === 'min'
            ? `Log session ${nextSet}${exercise.targetSets ? ` / ${exercise.targetSets}` : ''}`
            : `Log set ${nextSet}${exercise.targetSets ? ` / ${exercise.targetSets}` : ''}`}
        </p>
        <p className="text-right text-[11px] text-muted-foreground">
          Target {formatExerciseTarget(exercise)}
        </p>
      </div>

      {exercise.loggedSets.length > 0 ? (
        <div className="space-y-1">
          {exercise.loggedSets.map((set) => (
            <LoggedSetRow
              key={set.id}
              set={set}
              exerciseId={exercise.id}
              unit={unit}
              disabled={disabled}
            />
          ))}
        </div>
      ) : null}

      {unit !== 'reps' ? (
        <label className="block space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Duration ({unit})
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={reps}
            disabled={disabled}
            onChange={(event) => setReps(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm outline-none ring-accent focus:ring-2 disabled:opacity-50"
            placeholder="30"
          />
          <p className="text-[11px] text-muted-foreground">
            {unit === 'min'
              ? 'Cardio / recovery — log minutes completed. No weight needed.'
              : 'Log how many seconds you held it. No weight needed.'}
          </p>
        </label>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <RepInput value={reps} onChange={setReps} disabled={disabled} />
          <WeightInput value={weight} onChange={setWeight} disabled={disabled} />
        </div>
      )}

      <Button variant="none"
        type="button"
        disabled={disabled || isSubmitting || !values}
        onClick={() => {
          if (values) void onLogSet(values);
        }}
        className="w-full rounded-xl bg-accent px-3 py-3 text-sm font-semibold text-accent-foreground disabled:opacity-50 dark:text-black"
      >
        {isSubmitting
          ? 'Saving…'
          : unit !== 'reps'
            ? `Log ${reps || '—'} ${unit}`
            : `Complete Set ${nextSet}`}
      </Button>
    </div>
  );
}
