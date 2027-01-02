'use client';

import { useState, type ReactNode } from 'react';
import { Dumbbell, Play } from 'lucide-react';
import HowToSheet from '@/components/fitness/phone/train/HowToSheet';
import { Hero, PhoneButton, SMALL_CLASS } from '@/components/phone/kit';
import { describeTarget } from '@/lib/fitness/workout/training';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';
import { formatVolume } from '@/lib/phoneFormat';

/** Every exercise as a moving tile, and one button to start or go back to them. */
export default function WorkoutOverview({
  exercises,
  totalSets,
  lastKg,
  isLive,
  isStarting,
  onStart,
  children,
}: {
  exercises: WorkoutExercise[];
  totalSets: number;
  lastKg: number | null;
  /** The workout runs, and the user left its screen for a moment. */
  isLive: boolean;
  isStarting: boolean;
  onStart: () => unknown;
  /** Under the exercises. */
  children?: ReactNode;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = exercises.find(({ id }) => id === openId);
  const isWide = exercises.length > 4;

  return (
    <>
      <ul
        aria-label="Exercises"
        className={`grid grid-cols-2 gap-2.5 md:gap-4 ${isWide ? 'md:grid-cols-3' : ''}`}
      >
        {exercises.map((exercise, index) => {
          // An odd one at the end takes the full width.
          const isLast =
            exercises.length % 2 === 1 && index === exercises.length - 1;
          return (
            <li
              key={exercise.id}
              className={isLast ? `col-span-2 ${isWide ? 'md:col-span-1' : ''}` : ''}
            >
              <ExerciseTile
                exercise={exercise}
                layout={!isLast ? 'tall' : isWide ? 'wide-phone' : 'wide'}
                onOpen={() => setOpenId(exercise.id)}
              />
            </li>
          );
        })}
      </ul>

      {children}

      {/* Stays in reach of the thumb while the tiles scroll. */}
      <div className="sticky bottom-0 mt-auto">
        <Hero tone="ink" label="Start" className="!p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 pl-2">
              <p className="text-[15px] font-bold leading-5">
                {exercises.length}{' '}
                {exercises.length === 1 ? 'exercise' : 'exercises'}
              </p>
              <p className={`opacity-70 ${SMALL_CLASS}`}>
                {totalSets} sets
                {lastKg ? `, ${formatVolume(lastKg)} last time` : ''}
              </p>
            </div>
            <PhoneButton
              icon={Play}
              className="shrink-0"
              disabled={isStarting}
              onClick={async () => {
                await onStart();
              }}
            >
              {isLive ? 'Back to it' : 'Start workout'}
            </PhoneButton>
          </div>
        </Hero>
      </div>

      {open ? (
        <HowToSheet exercise={open} onClose={() => setOpenId(null)} />
      ) : null}
    </>
  );
}

const LAYOUT = {
  tall: { tile: 'flex-col', picture: 'w-full' },
  wide: { tile: 'flex-row items-center', picture: 'w-32 md:w-48' },
  'wide-phone': {
    tile: 'max-md:items-center md:flex-col',
    picture: 'w-32 md:w-full',
  },
};

function ExerciseTile({
  exercise,
  layout,
  onOpen,
}: {
  exercise: WorkoutExercise;
  layout: keyof typeof LAYOUT;
  onOpen: () => void;
}) {
  const [hasFailed, setHasFailed] = useState(false);
  const { tile, picture } = LAYOUT[layout];
  const pictureClass = `aspect-square shrink-0 rounded-2xl ${picture}`;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex h-full w-full gap-2.5 rounded-[1.375rem] bg-card p-2 text-left ${tile}`}
    >
      {exercise.imageUrl && !hasFailed ? (
        // A plain image keeps the GIF moving.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={exercise.imageUrl}
          alt=""
          className={`bg-[#F4E7D4] object-cover ${pictureClass}`}
          onError={() => setHasFailed(true)}
        />
      ) : (
        <span
          className={`grid place-items-center bg-pastel-lavender ${pictureClass}`}
        >
          <Dumbbell className="size-9" aria-hidden />
        </span>
      )}
      <span className="min-w-0 px-1.5 pb-1.5">
        <span className="line-clamp-2 text-[15px] font-semibold leading-5">
          {exercise.name}
        </span>
        <span className={`mt-0.5 block text-muted-foreground ${SMALL_CLASS}`}>
          {/* Keeps the number and its unit on one line. */}
          {describeTarget(exercise).replace(/ kg$/, '\u00a0kg')}
        </span>
      </span>
    </button>
  );
}
