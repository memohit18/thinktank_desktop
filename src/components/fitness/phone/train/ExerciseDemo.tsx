'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import { Stats } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { describeTarget } from '@/lib/fitness/workout/training';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

/**
 * The movement as a small moving picture that opens large, with the coach's
 * notes. Takes no space for an exercise without one. Give it the exercise id as
 * key, so that one missing picture does not hide the next.
 */
export default function ExerciseDemo({
  exercise,
}: {
  exercise: WorkoutExercise;
}) {
  const [hasFailed, setHasFailed] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  if (!exercise.imageUrl || hasFailed) return null;

  return (
    <>
      {/* The GIFs have a cream backdrop of their own. */}
      <button
        type="button"
        aria-label={`See how to do ${exercise.name}`}
        onClick={() => setIsOpen(true)}
        className="relative block h-32 w-full shrink-0 overflow-hidden rounded-[1.25rem] bg-[#F4E7D4] md:h-48"
      >
        {/* A plain image keeps the GIF moving. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={exercise.imageUrl}
          alt=""
          className="mx-auto h-full object-contain [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]"
          onError={() => setHasFailed(true)}
        />
        <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-[13px] font-semibold leading-4 text-accent-foreground">
          <Play className="size-3.5 fill-current" aria-hidden />
          How to
        </span>
      </button>

      {isOpen ? (
        <PhoneSheet title={exercise.name} onClose={() => setIsOpen(false)}>
          <div className="shrink-0 overflow-hidden rounded-[1.25rem] bg-[#F4E7D4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={exercise.imageUrl}
              alt={`${exercise.name} movement`}
              className="mx-auto aspect-square w-full max-w-80 object-cover"
            />
          </div>
          <Stats
            on="soft"
            columns={2}
            items={[
              { label: 'Target', value: describeTarget(exercise) },
              {
                label: 'Rest',
                value: exercise.restSeconds ? `${exercise.restSeconds} s` : '–',
              },
            ]}
          />
          {exercise.notes ? (
            <p className="text-sm leading-[21px]">{exercise.notes}</p>
          ) : null}
        </PhoneSheet>
      ) : null}
    </>
  );
}
