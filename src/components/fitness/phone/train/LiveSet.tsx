'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import Dial from '@/components/fitness/phone/train/Dial';
import ExercisePicture from '@/components/fitness/phone/train/ExercisePicture';
import HowToSheet from '@/components/fitness/phone/train/HowToSheet';
import LoggedSetChip from '@/components/fitness/phone/train/LoggedSetChip';
import { PhoneButton, RoundButton, SMALL_CLASS } from '@/components/phone/kit';
import { useNextSet } from '@/hooks/useNextSet';
import type { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import { isDurationPrescription } from '@/lib/fitness/workout/exercisePrescription';
import {
  beatsLastSet,
  describeSet,
  describeTarget,
  isOpenExercise,
} from '@/lib/fitness/workout/training';
import type {
  WorkoutExercise,
  WorkoutSetLog,
} from '@/lib/fitness/workout/types';

type LiveSetProps = {
  workout: ReturnType<typeof useWorkoutExecution>;
  exercise: WorkoutExercise;
  /** The sets of this exercise last time. */
  lastSets: WorkoutSetLog[];
};

/** The movement, and under it the one set to do now. Key it by exercise. */
export default function LiveSet({ workout, exercise, lastSets }: LiveSetProps) {
  const [isHowToOpen, setIsHowToOpen] = useState(false);
  const [isAddingSet, setIsAddingSet] = useState(false);
  const { exercises } = workout;
  const index = exercises.findIndex(({ id }) => id === exercise.id);
  const logged = exercise.loggedSets.length;
  const isOpen = isOpenExercise(exercise);
  const hasAllSets = logged >= exercise.targetSets;

  const step = (by: number) => {
    const next = exercises[(index + by + exercises.length) % exercises.length];
    workout.setExpandedExerciseId(next.id);
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="relative min-h-36 flex-1 overflow-hidden rounded-t-[1.75rem]">
        <ExercisePicture
          exercise={exercise}
          // The dark card below overlaps the rounded end of the picture.
          className="absolute inset-0 pb-7"
        />
        <button
          type="button"
          aria-label={`See how to do ${exercise.name}`}
          onClick={() => setIsHowToOpen(true)}
          className="absolute left-3 top-3 flex min-h-11 items-center gap-1.5 rounded-full bg-card px-4 text-[13px] font-semibold text-foreground"
        >
          <Play className="size-3.5 fill-current" aria-hidden />
          How to
        </button>
        {exercises.length > 1 ? (
          <div className="pointer-events-none absolute inset-x-3 top-[calc(50%-1.75rem)] flex justify-between *:pointer-events-auto">
            <RoundButton
              icon={ChevronLeft}
              label="Previous exercise"
              tone="card"
              debounce={false}
              onClick={() => step(-1)}
            />
            <RoundButton
              icon={ChevronRight}
              label="Following exercise"
              tone="card"
              debounce={false}
              onClick={() => step(1)}
            />
          </div>
        ) : null}
      </div>

      <section
        aria-label="Current exercise"
        className="relative -mt-7 flex shrink-0 flex-col gap-3 rounded-[1.75rem] bg-inverse p-4 text-inverse-foreground md:gap-5 md:p-7"
      >
        <div className="px-1">
          <p className={`opacity-70 ${SMALL_CLASS}`}>
            {exercise.completed
              ? 'Done'
              : exercise.skipped
                ? 'Skipped'
                : hasAllSets && !isAddingSet
                  ? 'All sets logged'
                  : hasAllSets
                    ? 'Extra set'
                    : `Set ${logged + 1} of ${exercise.targetSets}`}
          </p>
          <h2 className="line-clamp-2 text-[21px] font-bold leading-[26px] tracking-[-0.4px] md:text-[28px] md:leading-[34px]">
            {exercise.name}
          </h2>
        </div>

        <Sets workout={workout} exercise={exercise} lastSets={lastSets} />

        {!isOpen ? (
          <PhoneButton
            debounce={false}
            onClick={() => workout.setExpandedExerciseId(null)}
          >
            {workout.remainingRequired ? 'Next exercise' : 'Continue'}
          </PhoneButton>
        ) : workout.status !== 'active' ? (
          <PhoneButton
            icon={Play}
            disabled={workout.isResuming}
            onClick={workout.resume}
          >
            Resume workout
          </PhoneButton>
        ) : hasAllSets && !isAddingSet ? (
          <div className="flex gap-2.5">
            <PhoneButton
              tone="onInk"
              debounce={false}
              onClick={() => setIsAddingSet(true)}
            >
              Extra set
            </PhoneButton>
            <PhoneButton
              icon={Check}
              className="flex-1"
              disabled={workout.isLoggingSet || workout.isCompletingExercise}
              onClick={() => workout.markExerciseComplete(exercise, false)}
            >
              {workout.remainingRequired > 1 ? 'Next exercise' : 'Exercise done'}
            </PhoneButton>
          </div>
        ) : (
          <SetForm
            workout={workout}
            exercise={exercise}
            lastSets={lastSets}
            onLogged={() => setIsAddingSet(false)}
          />
        )}
      </section>

      {isHowToOpen ? (
        <HowToSheet exercise={exercise} onClose={() => setIsHowToOpen(false)} />
      ) : null}
    </div>
  );
}

function SetForm({
  workout,
  exercise,
  lastSets,
  onLogged,
}: LiveSetProps & { onLogged: () => void }) {
  const next = useNextSet(exercise, lastSets[0]);
  const isBusy = workout.isLoggingSet || workout.isCompletingExercise;
  const isLastSet = exercise.loggedSets.length + 1 >= exercise.targetSets;
  // Room above what is lifted now. A higher number can still be typed.
  const maxWeight = Math.max(200, Math.ceil((Number(next.weight) || 0) / 50) * 50);

  return (
    <form
      className="flex flex-col gap-3 md:gap-5"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!next.values || isBusy) return;
        // After the last set the rest starts with "Next exercise" instead.
        const ok = await workout.logExerciseSet(exercise, next.values, {
          rest: !isLastSet,
        });
        if (ok) onLogged();
      }}
    >
      <div
        className={`grid grid-cols-1 gap-2 md:gap-8 ${next.durationBased ? '' : 'md:grid-cols-2'}`}
      >
        {next.durationBased ? null : (
          <Dial
            label="Weight in kg"
            name="weight"
            unit="kg"
            step={2.5}
            max={maxWeight}
            major={4}
            value={next.weight}
            disabled={isBusy}
            onChange={next.setWeight}
          />
        )}
        <Dial
          label={next.durationBased ? 'Minutes' : 'Reps'}
          name={next.durationBased ? 'time' : 'reps'}
          unit={next.durationBased ? 'min' : 'reps'}
          step={next.durationBased ? 5 : 1}
          min={1}
          max={next.durationBased ? 180 : 50}
          major={next.durationBased ? 6 : 5}
          value={next.reps}
          disabled={isBusy}
          onChange={next.setReps}
        />
      </div>
      <PhoneButton
        type="submit"
        icon={Check}
        className="min-h-14 w-full !rounded-[1.25rem] !text-base"
        disabled={isBusy || !next.values}
      >
        {next.values
          ? `Log ${next.values.weight ? `${next.values.weight} kg × ` : ''}${next.values.reps}${
              next.durationBased ? ' min' : next.values.weight ? '' : ' reps'
            }`
          : 'Log set'}
      </PhoneButton>
    </form>
  );
}

/** What was logged, then the sets to come with their numbers of last time. */
function Sets({ workout, exercise, lastSets }: LiveSetProps) {
  const isDuration = isDurationPrescription(exercise.targetReps);
  const logged = exercise.loggedSets.length;
  const listRef = useRef<HTMLUListElement>(null);

  // With many sets the current one would be out of sight.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.children[logged];
    if (!list || !(current instanceof HTMLElement)) return;
    list.scrollLeft =
      current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
  }, [logged]);

  const open = isOpenExercise(exercise)
    ? Math.max(exercise.targetSets - logged, 0)
    : 0;
  if (!logged && !open) return null;

  return (
    <ul
      ref={listRef}
      aria-label="Sets"
      className="relative -mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-7 md:px-7 [&::-webkit-scrollbar]:hidden"
    >
      {exercise.loggedSets.map((set, index) => (
        <LoggedSetChip
          key={set.id}
          set={set}
          note={beatsLastSet(set, lastSets[index]) ? 'Beat last time' : 'Done'}
          exerciseId={exercise.id}
          durationBased={isDuration}
          disabled={workout.status !== 'active'}
        />
      ))}
      {Array.from({ length: open }, (_, index) => {
        const number = logged + index;
        const last = lastSets[number];
        return (
          <li
            key={`planned-${number}`}
            className={`flex min-h-[54px] min-w-[6.25rem] flex-1 flex-col items-center justify-center whitespace-nowrap rounded-2xl bg-inverse-foreground/10 px-2 ${
              index === 0 ? 'ring-2 ring-inset ring-accent' : ''
            }`}
          >
            <span className="text-sm font-semibold leading-[18px]">
              {index === 0 ? 'Now' : `Set ${number + 1}`}
            </span>
            <span className="text-xs leading-4 opacity-75">
              {last
                ? `Last ${describeSet(last, isDuration)}`
                : isDuration
                  ? exercise.targetReps
                  : exercise.targetReps
                    ? `Goal ${exercise.targetReps}`
                    : describeTarget(exercise)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
