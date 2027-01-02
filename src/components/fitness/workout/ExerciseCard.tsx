'use client';
import Button from '@/components/ui/Button';

import { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, ChevronDown, SkipForward } from 'lucide-react';
import LoggedSetRow from '@/components/fitness/workout/LoggedSetRow';
import SetLogger from '@/components/fitness/workout/SetLogger';
import MovementClip from '@/components/fitness/training/MovementClip';
import ExerciseSteps from '@/components/fitness/training/ExerciseSteps';
import SwapSheet from '@/components/fitness/training/SwapSheet';
import { movementOf } from '@/lib/fitness/movement';
import { canSwap } from '@/lib/fitness/workout/training';
import {
  formatExerciseTarget,
  setUnit,
} from '@/lib/fitness/workout/exercisePrescription';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

type ExerciseCardProps = {
  exercise: WorkoutExercise;
  expanded?: boolean;
  isActive?: boolean;
  disabled?: boolean;
  isLoggingSet?: boolean;
  isCompleting?: boolean;
  onToggle?: () => void;
  onLogSet: (values: { reps: number; weight: number }) => void | Promise<boolean>;
  onComplete: () => void | Promise<boolean>;
  onSkip: () => void | Promise<boolean>;
};

export default function ExerciseCard({
  exercise,
  expanded = false,
  isActive = false,
  disabled = false,
  isLoggingSet = false,
  isCompleting = false,
  onToggle,
  onLogSet,
  onComplete,
  onSkip,
}: ExerciseCardProps) {
  const setsDone = exercise.loggedSets.filter((set) => set.completed).length;
  const [mediaFailed, setMediaFailed] = useState(false);
  const [isSwapOpen, setIsSwapOpen] = useState(false);

  useEffect(() => {
    setMediaFailed(false);
  }, [exercise.imageUrl]);

  return (
    <article
      className={`overflow-hidden rounded-2xl border ${
        exercise.completed
          ? 'border-emerald-500/30 bg-emerald-500/5'
          : exercise.skipped
            ? 'border-amber-500/30 bg-amber-500/5'
            : isActive
              ? 'border-accent/40 bg-accent/5'
              : 'border-border bg-card'
      }`}
    >
      {movementOf(exercise.name) ? (
        <MovementClip
          name={exercise.name}
          label={`${exercise.name} movement`}
          className={`h-72 w-full ${
            expanded ? '' : 'hidden sm:block'
          }`}
        />
      ) : exercise.imageUrl && !mediaFailed ? (
        <div
          className={`bg-[#F4E7D4] ${expanded ? '' : 'hidden sm:block'}`}
        >
          {/* GIFs must stay as a plain image so the movement loop plays. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={exercise.imageUrl}
            alt={`${exercise.name} movement`}
            className="mx-auto aspect-square w-full max-w-72 object-cover sm:max-w-none"
            onError={() => setMediaFailed(true)}
          />
        </div>
      ) : null}
      <Button variant="none"
        type="button"
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left"
      >
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {exercise.name}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {setsDone}/{exercise.targetSets} logged · Target{' '}
            {formatExerciseTarget(exercise)}
            {exercise.muscleGroup ? ` · ${exercise.muscleGroup}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {exercise.completed ? (
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">
              Done
            </span>
          ) : null}
          {exercise.skipped ? (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-700 dark:text-amber-300">
              Skipped
            </span>
          ) : null}
          <ChevronDown
            className={`size-4 text-muted-foreground transition-transform ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </div>
      </Button>

      {expanded ? (
        <div className="space-y-3 border-t border-border px-4 py-3">
          <ExerciseSteps name={exercise.name} />
          {!exercise.completed && !exercise.skipped ? (
            <>
              <SetLogger
                exercise={exercise}
                disabled={disabled}
                isSubmitting={isLoggingSet}
                onLogSet={onLogSet}
              />
              <div className="grid grid-cols-2 gap-2">
                <Button variant="none"
                  type="button"
                  disabled={disabled || isCompleting}
                  onClick={() => void onComplete()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2.5 text-xs font-semibold text-accent-foreground disabled:opacity-50 dark:text-black"
                >
                  <Check className="size-3.5" />
                  Complete Exercise
                </Button>
                <Button variant="none"
                  type="button"
                  disabled={disabled || isCompleting}
                  onClick={() => void onSkip()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                >
                  <SkipForward className="size-3.5" />
                  Skip
                </Button>
              </div>
              {canSwap(exercise) ? (
                <Button variant="none"
                  type="button"
                  debounce={false}
                  aria-label={`Swap ${exercise.name}`}
                  onClick={() => setIsSwapOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  <ArrowLeftRight className="size-3.5" />
                  Swap exercise
                </Button>
              ) : null}
            </>
          ) : (
            <>
              <p className="text-xs text-muted-foreground">
                {exercise.completed
                  ? 'Exercise completed for this session.'
                  : 'Exercise skipped for this session.'}
              </p>
              {exercise.loggedSets.map((set) => (
                <LoggedSetRow
                  key={set.id}
                  set={set}
                  exerciseId={exercise.id}
                  unit={setUnit(exercise.targetReps)}
                  disabled={disabled}
                />
              ))}
            </>
          )}
        </div>
      ) : null}
      {isSwapOpen ? (
        <SwapSheet exercise={exercise} onClose={() => setIsSwapOpen(false)} />
      ) : null}
    </article>
  );
}
