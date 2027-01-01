'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import HowToSheet from '@/components/fitness/phone/train/HowToSheet';
import { SMALL_CLASS } from '@/components/phone/kit';
import { describeTarget } from '@/lib/fitness/workout/training';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

/**
 * The movement as a small moving picture next to the target. "How to" opens it
 * large, with the coach's notes. The pictures have backdrops of different
 * colors, so each keeps to its own square. Give it the exercise id as key, so
 * that one missing picture does not hide the next.
 */
export default function ExerciseDemo({
  exercise,
}: {
  exercise: WorkoutExercise;
}) {
  const [hasFailed, setHasFailed] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const target = (
    <span className="min-w-0 text-left">
      <span className="block text-[15px] font-semibold leading-5">
        {describeTarget(exercise)}
      </span>
      {exercise.restSeconds > 0 ? (
        <span className={`mt-0.5 block opacity-70 ${SMALL_CLASS}`}>
          Rest {exercise.restSeconds} s
        </span>
      ) : null}
    </span>
  );
  if (!exercise.imageUrl || hasFailed) return target;

  return (
    <>
      <button
        type="button"
        aria-label={`See how to do ${exercise.name}`}
        onClick={() => setIsOpen(true)}
        className="flex w-full shrink-0 items-stretch gap-3.5 rounded-[1.25rem] bg-inverse-foreground/10 p-2"
      >
        {/* A plain image keeps the GIF moving. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={exercise.imageUrl}
          alt=""
          className="size-28 shrink-0 rounded-[0.875rem] bg-[#F4E7D4] object-cover md:size-44"
          onError={() => setHasFailed(true)}
        />
        <span className="flex min-w-0 flex-1 flex-col items-start justify-between py-1.5">
          {target}
          <span className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-[13px] font-semibold leading-4 text-accent-foreground">
            <Play className="size-3.5 fill-current" aria-hidden />
            How to
          </span>
        </span>
      </button>

      {isOpen ? (
        <HowToSheet exercise={exercise} onClose={() => setIsOpen(false)} />
      ) : null}
    </>
  );
}
