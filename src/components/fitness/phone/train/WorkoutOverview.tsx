'use client';

import { useRef, useState, type ReactNode } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import ExercisePicture from '@/components/fitness/phone/train/ExercisePicture';
import HowToSheet from '@/components/fitness/phone/train/HowToSheet';
import SwapSheet from '@/components/fitness/training/SwapSheet';
import { PhoneButton, SMALL_CLASS } from '@/components/phone/kit';
import { setUnit } from '@/lib/fitness/workout/exercisePrescription';
import {
  canSwap,
  describeSet,
  describeTarget,
  findLastSets,
} from '@/lib/fitness/workout/training';
import type {
  WorkoutExercise,
  WorkoutSession,
  WorkoutSetLog,
} from '@/lib/fitness/workout/types';

/** More sets than this do not fit next to each other. */
const MAX_SETS = 4;

/** The exercises as large cards to swipe through, and the buttons below them. */
export default function WorkoutOverview({
  exercises,
  lastSession,
  isLive,
  children,
}: {
  exercises: WorkoutExercise[];
  lastSession: WorkoutSession | null;
  /** The workout runs, and the user left its screen for a moment. */
  isLive: boolean;
  /** The buttons, always in reach of the thumb. */
  children: ReactNode;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [shown, setShown] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const [swapId, setSwapId] = useState<string | null>(null);
  const open = exercises.find(({ id }) => id === openId);
  const swapping = exercises.find(({ id }) => id === swapId);

  const followScroll = () => {
    const list = listRef.current;
    if (!list) return;
    const middle = list.scrollLeft + list.clientWidth / 2;
    const distances = Array.from(list.children, (card) =>
      card instanceof HTMLElement
        ? Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle)
        : Infinity,
    );
    setShown(distances.indexOf(Math.min(...distances)));
  };

  return (
    <>
      <ul
        ref={listRef}
        aria-label="Exercises"
        onScroll={followScroll}
        className="relative -mx-5 flex min-h-[15rem] flex-1 snap-x snap-mandatory gap-2.5 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:-mx-10 md:gap-4 md:px-10 [&::-webkit-scrollbar]:hidden"
      >
        {exercises.map((exercise, index) => (
          <li
            key={exercise.id}
            className={`relative flex shrink-0 snap-center ${
              exercises.length > 1 ? 'w-[86%] md:w-[72%]' : 'w-full'
            }`}
          >
            <ExerciseCard
              exercise={exercise}
              position={`${index + 1} of ${exercises.length}`}
              lastSets={findLastSets(lastSession, exercise)}
              isLive={isLive}
              onOpen={() => setOpenId(exercise.id)}
            />
            {canSwap(exercise) ? (
              <PhoneButton
                tone="inkCard"
                size="sm"
                icon={ArrowLeftRight}
                debounce={false}
                aria-label={`Swap ${exercise.name}`}
                className="absolute right-4 top-4 !min-h-11 !rounded-full"
                onClick={() => setSwapId(exercise.id)}
              >
                Swap
              </PhoneButton>
            ) : null}
          </li>
        ))}
      </ul>

      {exercises.length > 1 ? (
        <div aria-hidden className="flex justify-center gap-1.5 [@media(max-height:700px)]:hidden">
          {exercises.map(({ id }, index) => (
            <span
              key={id}
              className={`h-2 rounded-full bg-foreground transition-[width] motion-reduce:transition-none ${
                index === shown ? 'w-6' : 'w-2 opacity-25'
              }`}
            />
          ))}
        </div>
      ) : null}

      <section
        aria-label="Start"
        className="sticky bottom-0 flex gap-2.5 *:min-h-14 *:!rounded-[1.25rem]"
      >
        {children}
      </section>

      {open ? (
        <HowToSheet exercise={open} onClose={() => setOpenId(null)} />
      ) : null}
      {swapping ? (
        <SwapSheet exercise={swapping} onClose={() => setSwapId(null)} />
      ) : null}
    </>
  );
}

function ExerciseCard({
  exercise,
  position,
  lastSets,
  isLive,
  onOpen,
}: {
  exercise: WorkoutExercise;
  position: string;
  lastSets: WorkoutSetLog[];
  isLive: boolean;
  onOpen: () => void;
}) {
  const unit = setUnit(exercise.targetReps);
  const sets = isLive ? exercise.loggedSets : lastSets;
  const hidden = sets.length - MAX_SETS;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full min-w-0 flex-col rounded-[1.75rem] bg-card p-2.5 text-left"
    >
      <span className="relative block min-h-20 w-full flex-1">
        <ExercisePicture
          exercise={exercise}
          caption={exercise.muscleGroup}
          className="absolute inset-0 rounded-[1.25rem]"
        />
        <span
          className={`absolute left-2.5 top-2.5 rounded-full bg-inverse px-3 py-1 font-semibold text-inverse-foreground ${SMALL_CLASS}`}
        >
          {position}
        </span>
      </span>
      <span className="block w-full px-1.5 pb-1 pt-3">
        <span className="line-clamp-2 text-lg font-bold leading-6 tracking-[-0.3px] md:text-2xl md:leading-8">
          {exercise.name}
        </span>
        <span className={`block text-muted-foreground ${SMALL_CLASS}`}>
          {/* Keeps the number and its unit on one line. */}
          {describeTarget(exercise).replace(/ kg$/, '\u00a0kg')}
        </span>
        <span
          className={`mt-2 block text-xs font-semibold leading-4 ${
            sets.length ? '' : 'text-muted-foreground'
          }`}
        >
          {isLive
            ? exercise.skipped
              ? 'Skipped'
              : exercise.completed
                ? 'Done'
                : sets.length
                  ? 'So far'
                  : 'Not started'
            : sets.length
              ? 'Last time'
              : 'No sets from last time'}
        </span>
        {sets.length ? (
          <span className="mt-1.5 flex gap-1.5">
            {sets.slice(0, MAX_SETS).map((set, index) => (
              <span
                key={set.id}
                className="min-w-0 flex-1 whitespace-nowrap rounded-xl bg-muted py-1.5 text-center text-[13px] font-semibold leading-[18px]"
              >
                {index === MAX_SETS - 1 && hidden > 0
                  ? `+${hidden + 1} more`
                  : describeSet(set, unit)}
              </span>
            ))}
          </span>
        ) : null}
      </span>
    </button>
  );
}
