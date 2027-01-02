import type { ReactNode } from 'react';
import {
  ChevronDown,
  LayoutGrid,
  Pause,
  Play,
} from 'lucide-react';
import FitnessBackdrop from '@/components/fitness/phone/FitnessBackdrop';
import { RoundButton, SMALL_CLASS } from '@/components/phone/kit';
import type { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';
import { formatClock } from '@/lib/phoneFormat';

/**
 * A running workout takes the whole screen. `data-phone-fullscreen` hides the
 * app's own bars meanwhile, see globals.css.
 */
export default function TrainScreen({
  workout,
  shownId,
  behind,
  onLeave,
  onOpenExercises,
  children,
}: {
  workout: ReturnType<typeof useWorkoutExecution>;
  shownId: string;
  /** Drawn over the backdrop, under everything else. */
  behind?: ReactNode;
  onLeave: () => void;
  onOpenExercises: () => void;
  children: ReactNode;
}) {
  const { exercises, status, analytics } = workout;
  const totalSets = exercises.reduce((sum, item) => sum + item.targetSets, 0);
  const isPaused = status === 'paused';

  return (
    <div
      data-phone-fullscreen
      className="fixed inset-0 z-40 overflow-hidden bg-background text-foreground"
    >
      <FitnessBackdrop field="train" />
      {behind}
      <div className="relative mx-auto flex h-full w-full max-w-3xl flex-col gap-3 overflow-y-auto px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[calc(0.75rem+env(safe-area-inset-top))] md:gap-5 md:px-8">
        <header className="flex shrink-0 items-center gap-2">
          <RoundButton
            icon={ChevronDown}
            label="Leave this screen"
            tone="card"
            debounce={false}
            onClick={onLeave}
          />
          {/* As wide as the second button opposite, which keeps the time centered. */}
          <span aria-hidden className="w-11 shrink-0" />
          <div className="min-w-0 flex-1 text-center">
            <p className="text-[17px] font-bold tabular-nums leading-[22px]">
              {formatClock(workout.elapsedSeconds)}
            </p>
            <p className={SMALL_CLASS}>
              {isPaused
                ? 'Paused'
                : `${analytics.setsCompleted} of ${totalSets} sets`}
            </p>
          </div>
          <RoundButton
            icon={LayoutGrid}
            label="All exercises"
            tone="card"
            debounce={false}
            onClick={onOpenExercises}
          />
          {isPaused ? (
            <RoundButton
              icon={Play}
              label="Resume workout"
              tone="card"
              disabled={workout.isResuming}
              onClick={workout.resume}
            />
          ) : (
            <RoundButton
              icon={Pause}
              label="Pause workout"
              tone="card"
              disabled={workout.isPausing}
              onClick={workout.pause}
            />
          )}
        </header>
        <Segments exercises={exercises} shownId={shownId} />
        {children}
      </div>
    </div>
  );
}

/** One bar for each exercise, filled by its sets. "All exercises" says it in words. */
function Segments({
  exercises,
  shownId,
}: {
  exercises: WorkoutExercise[];
  shownId: string;
}) {
  return (
    <div aria-hidden className="flex h-3 shrink-0 items-center gap-1.5">
      {exercises.map((exercise) => {
        const done = exercise.completed
          ? 1
          : Math.min(
              exercise.loggedSets.length / Math.max(exercise.targetSets, 1),
              1,
            );
        return (
          <span
            key={exercise.id}
            className={`flex-1 overflow-hidden rounded-full bg-foreground/20 ${
              exercise.id === shownId ? 'h-3' : 'h-2'
            } ${exercise.skipped ? 'opacity-50' : ''}`}
          >
            <span
              className="block h-full rounded-full bg-foreground transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${done * 100}%` }}
            />
          </span>
        );
      })}
    </div>
  );
}
