'use client';

import { useState } from 'react';
import { Dumbbell } from 'lucide-react';
import MovementClip from '@/components/fitness/training/MovementClip';
import { movementOf } from '@/lib/fitness/movement';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

/**
 * The movement, always whole: our drawing, or else the clip from the server. The
 * sides of a clip fade into the frame, since the pictures
 * have backdrops of slightly different colors. Give it the exercise id as key,
 * so that one missing picture does not hide the next.
 */
export default function ExercisePicture({
  exercise,
  className = '',
  caption,
  iconClassName = 'size-10',
}: {
  exercise: WorkoutExercise;
  className?: string;
  /** Stands in for a missing picture, with the icon. */
  caption?: string | null;
  iconClassName?: string;
}) {
  const [hasFailed, setHasFailed] = useState(false);
  if (movementOf(exercise.name)) {
    return <MovementClip name={exercise.name} className={className} />;
  }
  if (!exercise.imageUrl || hasFailed) {
    return (
      <span
        aria-hidden
        className={`flex flex-col items-center justify-center gap-2 bg-[#EEDDC6] text-[#1A1C22] ${className}`}
      >
        <Dumbbell className={iconClassName} />
        {caption ? (
          <span className="text-lg font-bold leading-6">{caption}</span>
        ) : null}
      </span>
    );
  }
  return (
    <span className={`block overflow-hidden bg-[#EEDDC6] ${className}`}>
      {/* A plain image keeps the GIF moving. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={exercise.imageUrl}
        alt=""
        className="mx-auto aspect-square h-full max-w-full object-contain [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]"
        onError={() => setHasFailed(true)}
      />
    </span>
  );
}
