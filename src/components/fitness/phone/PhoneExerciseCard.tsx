'use client';

import { useState } from 'react';
import { ChevronUp, Dumbbell, Pencil } from 'lucide-react';
import { Card, IconTile, PhoneButton, RowText } from '@/components/phone/kit';
import Button from '@/components/ui/Button';
import { useNextSet } from '@/hooks/useNextSet';
import { useSetEditor } from '@/hooks/useSetEditor';
import {
  isDurationPrescription,
} from '@/lib/fitness/workout/exercisePrescription';
import type { WorkoutExercise, WorkoutSetLog } from '@/lib/fitness/workout/types';

/** "4 sets of 8 at 60 kg", or "30-45 minutes" for cardio. */
export function describeTarget(exercise: WorkoutExercise) {
  const { targetSets: sets, targetReps: reps, targetWeightKg: kg } = exercise;
  const count = `${sets} ${sets === 1 ? 'set' : 'sets'}`;
  if (isDurationPrescription(reps)) {
    return sets > 1 ? `${count}, ${reps}` : String(reps);
  }
  return `${count}${reps ? ` of ${reps}` : ''}${kg ? ` at ${kg} kg` : ''}`;
}

type PhoneExerciseCardProps = {
  exercise: WorkoutExercise;
  /** Sets can only be logged while the workout runs. */
  canLog: boolean;
  isLogging: boolean;
  isCompleting: boolean;
  onCollapse: () => void;
  onLogSet: (values: { reps: number; weight: number }) => Promise<boolean>;
  onComplete: () => Promise<boolean>;
  onSkip: () => Promise<boolean>;
};

/** The open exercise: its movement, the logged sets and the next one. */
export default function PhoneExerciseCard({
  exercise,
  canLog,
  isLogging,
  isCompleting,
  onCollapse,
  onLogSet,
  onComplete,
  onSkip,
}: PhoneExerciseCardProps) {
  const isDone = exercise.completed || exercise.skipped;
  const rest = exercise.restSeconds > 0 ? `, rest ${exercise.restSeconds} seconds` : '';

  return (
    <Card className="flex flex-col gap-3">
      <Button
        variant="none"
        debounce={false}
        aria-expanded
        onClick={onCollapse}
        className="flex w-full items-center gap-3 text-left"
      >
        <IconTile icon={Dumbbell} tone="accent" />
        <RowText
          title={exercise.name}
          hint={`${describeTarget(exercise)}${rest}`}
        />
        <ChevronUp className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </Button>
      <ExerciseAnimation exercise={exercise} />
      {exercise.loggedSets.map((set) => (
        <LoggedSet
          key={set.id}
          set={set}
          exercise={exercise}
          disabled={!canLog}
        />
      ))}
      {isDone ? (
        <p className="text-sm text-muted-foreground">
          {exercise.completed ? 'Exercise done.' : 'Exercise skipped.'}
        </p>
      ) : (
        <>
          <NextSet
            exercise={exercise}
            disabled={!canLog || isLogging}
            onLogSet={onLogSet}
          />
          <div className="mt-1 flex gap-2">
            <PhoneButton
              tone="outline"
              size="sm"
              className="flex-1"
              disabled={!canLog || isCompleting}
              onClick={async () => {
                await onSkip();
              }}
            >
              Skip
            </PhoneButton>
            <PhoneButton
              tone="ink"
              size="sm"
              className="flex-1"
              disabled={!canLog || isCompleting}
              onClick={async () => {
                await onComplete();
              }}
            >
              Exercise done
            </PhoneButton>
          </div>
        </>
      )}
    </Card>
  );
}

/**
 * Square slot for the movement. It shows today's GIF until the new animations
 * are ready, and takes no space for an exercise without one.
 */
function ExerciseAnimation({ exercise }: { exercise: WorkoutExercise }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!exercise.imageUrl || failedUrl === exercise.imageUrl) return null;
  return (
    // The GIFs have a cream backdrop of their own.
    <div className="overflow-hidden rounded-2xl bg-[#F4E7D4]">
      {/* A plain image keeps the GIF moving. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={exercise.imageUrl}
        alt={`${exercise.name} movement`}
        className="mx-auto aspect-square w-full max-w-72 object-cover"
        onError={() => setFailedUrl(exercise.imageUrl ?? null)}
      />
    </div>
  );
}

const ROW_CLASS = 'flex items-center gap-2';
const CELL_CLASS =
  'flex h-11 min-w-0 flex-1 items-center rounded-[14px] bg-background px-3.5 text-sm font-semibold';

function SetInput({
  label,
  unit,
  value,
  disabled,
  onChange,
}: {
  label: string;
  unit: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label
      className={`${CELL_CLASS} gap-1 border border-transparent focus-within:border-foreground`}
    >
      <span className="sr-only">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        placeholder="0"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="w-full min-w-0 bg-transparent text-base outline-none sm:text-sm"
      />
      <span className="shrink-0 font-normal text-muted-foreground">{unit}</span>
    </label>
  );
}

function SetLabel({ children }: { children: string }) {
  return <span className="w-14 shrink-0 text-sm font-semibold">{children}</span>;
}

function LoggedSet({
  set,
  exercise,
  disabled,
}: {
  set: WorkoutSetLog;
  exercise: WorkoutExercise;
  disabled: boolean;
}) {
  const durationBased = isDurationPrescription(exercise.targetReps);
  const editor = useSetEditor({
    set,
    exerciseId: exercise.id,
    durationBased,
    disabled,
  });

  if (editor.editing) {
    return (
      <form
        className={ROW_CLASS}
        onSubmit={(event) => {
          event.preventDefault();
          if (editor.isValid && !editor.isLoading) void editor.save();
        }}
      >
        <SetLabel>{`Set ${set.setNumber}`}</SetLabel>
        {durationBased ? null : (
          <SetInput
            label="Weight in kg"
            unit="kg"
            value={editor.weight}
            onChange={editor.setWeight}
          />
        )}
        <SetInput
          label={durationBased ? 'Minutes' : 'Reps'}
          unit={durationBased ? 'min' : 'reps'}
          value={editor.reps}
          onChange={editor.setReps}
        />
        <PhoneButton
          type="submit"
          size="sm"
          className="w-[72px]"
          disabled={!editor.isValid || editor.isLoading}
        >
          Save
        </PhoneButton>
      </form>
    );
  }

  return (
    <div className={ROW_CLASS}>
      <SetLabel>{`Set ${set.setNumber}`}</SetLabel>
      {durationBased ? (
        <span className={CELL_CLASS}>{set.reps ?? '–'} min</span>
      ) : (
        <>
          <span className={CELL_CLASS}>{set.weightKg ?? '–'} kg</span>
          <span className={CELL_CLASS}>{set.reps ?? '–'} reps</span>
        </>
      )}
      <PhoneButton
        tone="soft"
        size="sm"
        icon={Pencil}
        debounce={false}
        className="w-[72px]"
        disabled={!editor.canEdit}
        aria-label={`Edit set ${set.setNumber}`}
        onClick={editor.startEditing}
      />
    </div>
  );
}

function NextSet({
  exercise,
  disabled,
  onLogSet,
}: {
  exercise: WorkoutExercise;
  disabled: boolean;
  onLogSet: PhoneExerciseCardProps['onLogSet'];
}) {
  const next = useNextSet(exercise);
  return (
    <form
      className={ROW_CLASS}
      onSubmit={(event) => {
        event.preventDefault();
        if (next.values && !disabled) void onLogSet(next.values);
      }}
    >
      <SetLabel>{`Set ${next.nextSet}`}</SetLabel>
      {next.durationBased ? null : (
        <SetInput
          label="Weight in kg"
          unit="kg"
          value={next.weight}
          disabled={disabled}
          onChange={next.setWeight}
        />
      )}
      <SetInput
        label={next.durationBased ? 'Minutes' : 'Reps'}
        unit={next.durationBased ? 'min' : 'reps'}
        value={next.reps}
        disabled={disabled}
        onChange={next.setReps}
      />
      <PhoneButton
        type="submit"
        size="sm"
        className="w-[72px]"
        disabled={disabled || !next.values}
      >
        Log
      </PhoneButton>
    </form>
  );
}
