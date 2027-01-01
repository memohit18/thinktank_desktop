'use client';

import { useId, type ReactNode } from 'react';
import { Check, Dumbbell, Minus, Play, Plus } from 'lucide-react';
import ExerciseDemo from '@/components/fitness/phone/train/ExerciseDemo';
import LoggedSetChip from '@/components/fitness/phone/train/LoggedSetChip';
import {
  Bar,
  Hero,
  PhoneButton,
  RoundButton,
  SMALL_CLASS,
  Stats,
} from '@/components/phone/kit';
import { useNextSet } from '@/hooks/useNextSet';
import type { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import { isDurationPrescription } from '@/lib/fitness/workout/exercisePrescription';
import { isOpenExercise, stepValue } from '@/lib/fitness/workout/training';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';
import { formatClock, formatVolume } from '@/lib/phoneFormat';

type Workout = ReturnType<typeof useWorkoutExecution>;

type PlayerProps = {
  workout: Workout;
  exercise: WorkoutExercise;
};

/** The dark card: the shown exercise and the one thing to do next. */
export default function SetPlayer({
  workout,
  exercise,
  onFinish,
}: {
  workout: Workout;
  exercise: WorkoutExercise | null;
  onFinish: () => void;
}) {
  const isResting = workout.restSecondsLeft > 0;

  if (!exercise) {
    return <Summary workout={workout} onFinish={onFinish} />;
  }

  const logged = exercise.loggedSets.length;
  const isOpen = isOpenExercise(exercise);
  const hint = exercise.completed
    ? 'Done'
    : exercise.skipped
      ? 'Skipped'
      : logged < exercise.targetSets
        ? `Set ${logged + 1} of ${exercise.targetSets}`
        : 'All sets logged';

  return (
    <Hero tone="ink" label="Current exercise" className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-between gap-3.5">
        <div className="flex items-start justify-between gap-3">
          <Title
            hint={isResting && isOpen ? `Next: ${hint.toLowerCase()}` : hint}
            title={exercise.name}
          />
          <PhoneButton
            tone="onInk"
            size="sm"
            className="min-h-11 shrink-0"
            debounce={false}
            disabled={workout.isEnding}
            onClick={onFinish}
          >
            Finish
          </PhoneButton>
        </div>

        <ExerciseDemo key={exercise.id} exercise={exercise} />

        {isResting ? (
          <Rest workout={workout} />
        ) : isOpen ? (
          <SetForm key={exercise.id} workout={workout} exercise={exercise} />
        ) : (
          <>
            <LoggedSets workout={workout} exercise={exercise} />
            <PhoneButton
              debounce={false}
              onClick={() => workout.setExpandedExerciseId(null)}
            >
              {workout.remainingRequired ? 'Next exercise' : 'Continue'}
            </PhoneButton>
          </>
        )}
      </div>
    </Hero>
  );
}

function Title({ hint, title }: { hint: string; title: string }) {
  return (
    <div className="min-w-0">
      <p className={`opacity-70 ${SMALL_CLASS}`}>{hint}</p>
      <h2 className="mt-0.5 line-clamp-2 text-[21px] font-bold leading-[26px] tracking-[-0.4px]">
        {title}
      </h2>
    </div>
  );
}

/** Nothing left to do: finish the session, or see what a finished one held. */
function Summary({
  workout,
  onFinish,
}: {
  workout: Workout;
  onFinish: () => void;
}) {
  const { status, analytics, exercises } = workout;
  const isLive = status === 'active' || status === 'paused';
  const isEmpty = exercises.length === 0;
  return (
    <Hero tone="ink" label="Current exercise" className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-between gap-5">
        <div className="my-auto flex flex-col items-center gap-3 py-4 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-accent text-accent-foreground">
            {isEmpty ? (
              <Dumbbell className="size-9" aria-hidden />
            ) : (
              <Check className="size-10" strokeWidth={3} aria-hidden />
            )}
          </span>
          <h2 className="text-2xl font-bold leading-8 tracking-[-0.5px]">
            {isEmpty
              ? 'No exercises planned for today'
              : status === 'finished'
                ? 'Workout saved'
                : 'Every exercise is done or skipped'}
          </h2>
        </div>
        {analytics.setsCompleted ? (
          <Stats
            on="ink"
            items={[
              { label: 'Sets', value: analytics.setsCompleted },
              { label: 'Lifted', value: formatVolume(analytics.volumeKg) },
              { label: 'Time', value: formatClock(workout.elapsedSeconds) },
            ]}
          />
        ) : null}
        {isLive ? (
          <PhoneButton
            icon={Check}
            debounce={false}
            disabled={workout.isEnding}
            onClick={onFinish}
          >
            Finish workout
          </PhoneButton>
        ) : isEmpty ? null : (
          <PhoneButton
            icon={Play}
            disabled={workout.isStarting}
            onClick={workout.start}
          >
            Start again
          </PhoneButton>
        )}
      </div>
    </Hero>
  );
}

function Rest({ workout }: { workout: Workout }) {
  return (
    <section
      aria-label="Rest"
      className="flex flex-1 flex-col justify-between gap-4"
    >
      <div className="my-auto text-center">
        <p className={`opacity-70 ${SMALL_CLASS}`}>Rest</p>
        <p className="mb-3 text-[64px] font-bold tabular-nums leading-[72px] tracking-[-2px]">
          {formatClock(workout.restSecondsLeft)}
        </p>
        <Bar
          on="ink"
          label="Rest left"
          value={workout.restSecondsLeft}
          max={workout.restTotalSeconds}
        />
      </div>
      <div className="flex gap-2.5">
        <PhoneButton
          tone="onInk"
          className="flex-1"
          debounce={false}
          onClick={() => workout.extendRest(15)}
        >
          Add 15 s
        </PhoneButton>
        <PhoneButton
          className="flex-[1.6]"
          debounce={false}
          onClick={workout.clearRest}
        >
          Skip rest
        </PhoneButton>
      </div>
    </section>
  );
}

function SetForm({ workout, exercise }: PlayerProps) {
  // The sets below open a form of their own, so this one cannot hold them.
  const formId = useId();
  const next = useNextSet(exercise);
  const canLog = workout.status === 'active';
  const isBusy = workout.isLoggingSet || workout.isCompletingExercise;
  const hasAllSets = exercise.loggedSets.length >= exercise.targetSets;

  const done = (
    <PhoneButton
      tone={hasAllSets ? 'accent' : 'onInk'}
      size={hasAllSets ? 'md' : 'sm'}
      icon={hasAllSets ? Check : undefined}
      className={hasAllSets ? 'w-full' : 'min-h-11 flex-1'}
      disabled={isBusy}
      onClick={() => workout.markExerciseComplete(exercise, false)}
    >
      Exercise done
    </PhoneButton>
  );
  const log = (
    <PhoneButton
      type="submit"
      form={formId}
      tone={hasAllSets ? 'onInk' : 'accent'}
      size={hasAllSets ? 'sm' : 'md'}
      icon={hasAllSets ? undefined : Check}
      className={hasAllSets ? 'min-h-11 flex-1' : 'w-full'}
      disabled={isBusy || !next.values}
    >
      {next.durationBased ? 'Log session' : `Log set ${next.nextSet}`}
    </PhoneButton>
  );

  return (
    <div className="flex flex-col gap-3.5">
      <form
        id={formId}
        className="grid gap-2 md:grid-cols-2 md:gap-8"
        onSubmit={(event) => {
          event.preventDefault();
          if (next.values && canLog && !isBusy) {
            void workout.logExerciseSet(exercise, next.values);
          }
        }}
      >
        {next.durationBased ? null : (
          <Stepper
            label="Weight in kg"
            name="weight"
            unit="kg"
            step={2.5}
            value={next.weight}
            disabled={!canLog}
            onChange={next.setWeight}
          />
        )}
        <Stepper
          label={next.durationBased ? 'Minutes' : 'Reps'}
          name={next.durationBased ? 'time' : 'reps'}
          unit={next.durationBased ? 'min' : 'reps'}
          step={next.durationBased ? 5 : 1}
          min={1}
          value={next.reps}
          disabled={!canLog}
          onChange={next.setReps}
        />
      </form>

      <LoggedSets workout={workout} exercise={exercise} />

      {canLog ? (
        <>
          {hasAllSets ? done : log}
          <div className="flex gap-2.5">
            <PhoneButton
              tone="onInk"
              size="sm"
              className="min-h-11 flex-1"
              disabled={isBusy}
              onClick={() => workout.markExerciseComplete(exercise, true)}
            >
              Skip
            </PhoneButton>
            {hasAllSets ? log : done}
          </div>
        </>
      ) : (
        <PhoneButton
          icon={Play}
          disabled={workout.isResuming}
          onClick={workout.resume}
        >
          Resume workout
        </PhoneButton>
      )}
    </div>
  );
}

function Stepper({
  label,
  name,
  unit,
  step,
  min = 0,
  value,
  disabled,
  onChange,
}: {
  label: string;
  /** For the buttons, e.g. "Less weight". */
  name: string;
  unit: string;
  step: number;
  min?: number;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <RoundButton
        icon={Minus}
        label={`Less ${name}`}
        tone="onInk"
        debounce={false}
        disabled={disabled}
        onClick={() => onChange(stepValue(value, -step, min))}
      />
      <label className="flex min-w-0 flex-1 items-baseline justify-center gap-1.5">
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
          className="w-[3.2ch] min-w-0 rounded-lg bg-transparent text-right text-[44px] font-bold leading-[48px] tracking-[-1.5px] outline-none [appearance:textfield] placeholder:text-inverse-foreground/40 focus-visible:bg-inverse-foreground/10 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span aria-hidden className="w-9 text-sm opacity-70">
          {unit}
        </span>
      </label>
      <RoundButton
        icon={Plus}
        label={`More ${name}`}
        tone="onInk"
        debounce={false}
        disabled={disabled}
        onClick={() => onChange(stepValue(value, step, min))}
      />
    </div>
  );
}

/** What was logged, and empty places for the sets still planned. */
function LoggedSets({ workout, exercise }: PlayerProps) {
  const isDuration = isDurationPrescription(exercise.targetReps);
  const planned = isOpenExercise(exercise)
    ? Math.max(exercise.targetSets - exercise.loggedSets.length, 0)
    : 0;
  const places: ReactNode[] = Array.from({ length: planned }, (_, index) => {
    const number = exercise.loggedSets.length + index + 1;
    return (
      <li
        key={`planned-${number}`}
        className="flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-inverse-foreground/10 px-2.5 text-[13px] opacity-70"
      >
        Set {number}
      </li>
    );
  });
  if (!exercise.loggedSets.length && !places.length) return null;
  return (
    <ul aria-label="Sets" className="flex flex-wrap gap-2">
      {exercise.loggedSets.map((set) => (
        <LoggedSetChip
          key={set.id}
          set={set}
          exerciseId={exercise.id}
          durationBased={isDuration}
          disabled={workout.status !== 'active'}
        />
      ))}
      {places}
    </ul>
  );
}
