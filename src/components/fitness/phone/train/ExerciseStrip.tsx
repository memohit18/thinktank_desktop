'use client';

import { useEffect, useRef } from 'react';
import { Check, Minus } from 'lucide-react';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

/** Today's exercises side by side. They can be done in any order. */
export default function ExerciseStrip({
  exercises,
  shownId,
  onPick,
}: {
  exercises: WorkoutExercise[];
  shownId: string | null;
  onPick: (id: string) => void;
}) {
  const stripRef = useRef<HTMLUListElement>(null);

  // Keep the shown exercise in view when the workout moves on by itself.
  useEffect(() => {
    const strip = stripRef.current;
    const tile = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !tile) return;
    strip.scrollLeft =
      tile.offsetLeft - (strip.clientWidth - tile.offsetWidth) / 2;
  }, [shownId]);

  return (
    <ul
      ref={stripRef}
      aria-label="Exercises"
      className="relative -mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
    >
      {exercises.map((exercise) => {
        const isShown = exercise.id === shownId;
        const logged = exercise.loggedSets.length;
        const state = exercise.completed
          ? 'Done'
          : exercise.skipped
            ? 'Skipped'
            : `${logged} of ${exercise.targetSets} sets`;
        return (
          <li key={exercise.id} className="flex min-w-[7rem] max-w-[11rem] flex-1">
            <button
              type="button"
              aria-pressed={isShown}
              onClick={() => onPick(exercise.id)}
              className={`flex w-full flex-col justify-between gap-2 rounded-[1.125rem] p-3 text-left text-sm font-semibold leading-[17px] transition-colors ${
                isShown
                  ? 'bg-inverse text-inverse-foreground dark:ring-2 dark:ring-inset dark:ring-accent'
                  : 'bg-card text-foreground'
              }`}
            >
              <span className="line-clamp-2">{exercise.name}</span>
              <span className="sr-only">, {state}</span>
              <span aria-hidden className="flex h-4 items-center gap-1">
                {exercise.completed ? (
                  <span className="grid size-4 place-items-center rounded-full bg-accent text-accent-foreground">
                    <Check className="size-3" strokeWidth={3.5} />
                  </span>
                ) : exercise.skipped ? (
                  <Minus className="size-4 opacity-70" />
                ) : exercise.targetSets > 6 ? (
                  <span className="text-xs font-medium opacity-70">{state}</span>
                ) : (
                  Array.from({ length: exercise.targetSets }, (_, index) => (
                    <span
                      key={index}
                      className={`size-2.5 rounded-full border-2 border-current ${
                        index < logged ? 'bg-current' : 'opacity-50'
                      }`}
                    />
                  ))
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
