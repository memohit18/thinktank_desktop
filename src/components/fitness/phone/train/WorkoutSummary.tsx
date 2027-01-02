import { Check, Dumbbell, Play } from 'lucide-react';
import { Hero, PhoneButton, Stats } from '@/components/phone/kit';
import type { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import { formatClock, formatVolume } from '@/lib/phoneFormat';

/** Nothing left to do: finish the session, or see what a finished one held. */
export default function WorkoutSummary({
  workout,
  onFinish,
}: {
  workout: ReturnType<typeof useWorkoutExecution>;
  onFinish: () => void;
}) {
  const { status, analytics, exercises } = workout;
  const isLive = status === 'active' || status === 'paused';
  const isEmpty = exercises.length === 0;
  return (
    <Hero tone="ink" label="Current exercise" className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-between gap-5">
        <div className="my-auto flex flex-col items-center gap-3 py-4 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-accent text-accent-foreground">
            {isEmpty ? (
              <Dumbbell className="size-9" aria-hidden />
            ) : (
              <Check className="size-10" strokeWidth={3} aria-hidden />
            )}
          </span>
          <h2 className="text-2xl font-bold leading-8 tracking-[-0.5px]">
            {isEmpty
              ? 'No exercises planned for today'
              : status === 'finished'
                ? 'Workout saved'
                : 'Every exercise is done or skipped'}
          </h2>
        </div>
        {analytics.setsCompleted ? (
          <Stats
            on="ink"
            items={[
              { label: 'Sets', value: analytics.setsCompleted },
              { label: 'Lifted', value: formatVolume(analytics.volumeKg) },
              { label: 'Time', value: formatClock(workout.elapsedSeconds) },
            ]}
          />
        ) : null}
        {isLive ? (
          <PhoneButton
            icon={Check}
            debounce={false}
            disabled={workout.isEnding}
            onClick={onFinish}
          >
            Finish workout
          </PhoneButton>
        ) : isEmpty ? null : (
          <PhoneButton
            icon={Play}
            disabled={workout.isStarting}
            onClick={workout.start}
          >
            Start again
          </PhoneButton>
        )}
      </div>
    </Hero>
  );
}
