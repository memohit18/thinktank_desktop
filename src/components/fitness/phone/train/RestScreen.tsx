import { Play } from 'lucide-react';
import ExercisePicture from '@/components/fitness/phone/train/ExercisePicture';
import { PhoneButton, SMALL_CLASS } from '@/components/phone/kit';
import type { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import { isDurationPrescription } from '@/lib/fitness/workout/exercisePrescription';
import { describeSet, describeTarget } from '@/lib/fitness/workout/training';
import type {
  WorkoutExercise,
  WorkoutSetLog,
} from '@/lib/fitness/workout/types';
import { formatClock } from '@/lib/phoneFormat';

type Workout = ReturnType<typeof useWorkoutExecution>;

/** Color that fills the screen and sinks as the rest runs out. */
export function RestLevel({ workout }: { workout: Workout }) {
  const level = workout.restTotalSeconds
    ? Math.min(workout.restSecondsLeft / workout.restTotalSeconds, 1)
    : 0;
  return (
    <div
      aria-hidden
      className="absolute inset-0 bg-(--rest-level) transition-transform duration-1000 ease-linear motion-reduce:transition-none"
      style={{ transform: `translateY(${(1 - level) * 100}%)` }}
    >
      <div className="absolute inset-x-0 -top-3 h-[13px] bg-[radial-gradient(ellipse_32px_13px_at_32px_13px,var(--rest-level)_98%,transparent)] bg-[length:64px_13px] bg-repeat-x" />
    </div>
  );
}

/** The time left, and what comes after it. */
export default function RestScreen({
  workout,
  exercise,
  lastSets,
}: {
  workout: Workout;
  exercise: WorkoutExercise;
  lastSets: WorkoutSetLog[];
}) {
  const logged = exercise.loggedSets.length;
  const last = lastSets[logged];
  const number = logged + 1;
  return (
    <section
      aria-label="Rest"
      className="flex flex-1 flex-col gap-3 md:gap-5"
    >
      <div className="my-auto py-3 text-center">
        <p className="text-base font-semibold leading-6">Rest</p>
        <p className="text-[104px] font-bold tabular-nums leading-[104px] tracking-[-5px] md:text-[176px] md:leading-[176px] [@media(max-height:700px)]:text-[72px] [@media(max-height:700px)]:leading-[76px]">
          {formatClock(workout.restSecondsLeft)}
        </p>
      </div>

      <div className="flex min-h-0 flex-col rounded-[1.75rem] bg-card p-2.5 text-card-foreground">
        <ExercisePicture
          key={exercise.id}
          exercise={exercise}
          className="h-[min(32vh,26rem)] rounded-[1.25rem]"
        />
        <div className="px-2 pb-1.5 pt-3">
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            Next: set {number} of {Math.max(exercise.targetSets, number)}
          </p>
          <h2 className="line-clamp-2 text-lg font-bold leading-6 tracking-[-0.3px]">
            {exercise.name}
          </h2>
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            {last
              ? `Last time ${describeSet(last, isDurationPrescription(exercise.targetReps))}`
              : describeTarget(exercise)}
          </p>
        </div>
      </div>

      <div className="flex gap-2.5">
        <PhoneButton
          tone="inkCard"
          className="min-h-14 flex-1 !rounded-[1.25rem]"
          debounce={false}
          onClick={() => workout.extendRest(15)}
        >
          Add 15 s
        </PhoneButton>
        <PhoneButton
          tone="inkCard"
          icon={Play}
          className="min-h-14 flex-[1.5] !rounded-[1.25rem]"
          debounce={false}
          onClick={workout.clearRest}
        >
          Start set {number}
        </PhoneButton>
      </div>
    </section>
  );
}
