import { ArrowLeftRight } from 'lucide-react';
import ExercisePicture from '@/components/fitness/phone/train/ExercisePicture';
import { PhoneButton, SMALL_CLASS } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import type { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import { canSwap, isOpenExercise } from '@/lib/fitness/workout/training';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

/** Jump to another exercise, close the shown one early, or finish. */
export default function ExercisesSheet({
  workout,
  exercise,
  onClose,
  onSwap,
  onFinish,
}: {
  workout: ReturnType<typeof useWorkoutExecution>;
  /** The one on screen. */
  exercise: WorkoutExercise;
  onClose: () => void;
  onSwap: () => void;
  onFinish: () => void;
}) {
  const canClose = workout.status === 'active' && isOpenExercise(exercise);
  const isBusy = workout.isLoggingSet || workout.isCompletingExercise;
  const closeExercise = async (skipped: boolean) => {
    if (await workout.markExerciseComplete(exercise, skipped)) onClose();
  };

  return (
    <PhoneSheet
      title="Exercises"
      onClose={onClose}
      footer={
        <>
          {canClose ? (
            <div className="flex gap-2">
              <PhoneButton
                tone="soft"
                className="flex-1"
                disabled={isBusy}
                onClick={() => closeExercise(true)}
              >
                Skip this one
              </PhoneButton>
              {/* Without a set there is nothing to call done. */}
              {canSwap(exercise) ? (
                <PhoneButton
                  tone="soft"
                  icon={ArrowLeftRight}
                  className="flex-1"
                  disabled={isBusy}
                  debounce={false}
                  onClick={onSwap}
                >
                  Swap
                </PhoneButton>
              ) : (
                <PhoneButton
                  tone="soft"
                  className="flex-1"
                  disabled={isBusy}
                  onClick={() => closeExercise(false)}
                >
                  Exercise done
                </PhoneButton>
              )}
            </div>
          ) : null}
          <PhoneButton
            tone="ink"
            debounce={false}
            disabled={workout.isEnding}
            onClick={onFinish}
          >
            Finish workout
          </PhoneButton>
        </>
      }
    >
      <ul aria-label="Exercises" className="grid grid-cols-2 gap-2.5 p-1">
        {workout.exercises.map((item) => {
          const state = item.completed
            ? 'Done'
            : item.skipped
              ? 'Skipped'
              : `${item.loggedSets.length} of ${item.targetSets} sets`;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={item.id === exercise.id}
                onClick={() => {
                  workout.setExpandedExerciseId(item.id);
                  // Picking another exercise means the rest is over.
                  workout.clearRest();
                  onClose();
                }}
                className="flex h-full w-full flex-col gap-2 rounded-[1.25rem] bg-muted p-2 text-left aria-pressed:ring-[3px] aria-pressed:ring-foreground"
              >
                <ExercisePicture
                  exercise={item}
                  className="h-24 w-full rounded-2xl"
                />
                <span className="px-1.5 pb-1">
                  <span className="line-clamp-2 text-sm font-semibold leading-[18px]">
                    {item.name}
                  </span>
                  <span
                    className={`block text-muted-foreground ${SMALL_CLASS}`}
                  >
                    {state}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </PhoneSheet>
  );
}
