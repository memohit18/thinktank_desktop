'use client';

import { useState } from 'react';
import {
  Check,
  ChevronDown,
  Dumbbell,
  History,
  Minus,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import PhoneExerciseCard, {
  describeTarget,
} from '@/components/fitness/phone/PhoneExerciseCard';
import {
  Bar,
  Card,
  EmptyCard,
  Hero,
  IconTile,
  LIST_CLASS,
  PhoneButton,
  PhonePage,
  ROW_CLASS,
  RoundButton,
  RowText,
  SMALL_CLASS,
  Stats,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import Button from '@/components/ui/Button';
import type { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import type { useWorkoutHistory } from '@/hooks/useWorkoutHistory';
import { formatDay } from '@/lib/phoneFormat';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

type Workout = ReturnType<typeof useWorkoutExecution>;

type PhoneWorkoutProps = {
  workout: Workout;
  history: ReturnType<typeof useWorkoutHistory>;
  onFinished: () => void;
};

function formatClock(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return hours
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}

const formatVolume = (kg: number) =>
  kg >= 1000 ? `${(kg / 1000).toFixed(1)} t` : `${Math.round(kg)} kg`;

/** Fitness, Workout tab. WorkoutPage loads the data and has the desktop version. */
export default function PhoneWorkout({
  workout,
  history,
  onFinished,
}: PhoneWorkoutProps) {
  const [sheet, setSheet] = useState<'finish' | 'history' | null>(null);
  const { today, exercises, expandedExerciseId } = workout;
  const open = exercises.find((exercise) => exercise.id === expandedExerciseId);
  const others = exercises.filter((exercise) => exercise !== open);

  if (!today) {
    return (
      <PhonePage>
        {workout.isError ? (
          <EmptyCard
            icon={Dumbbell}
            title="Your workout did not load"
            message="Your plan is safe. Check your connection, then try again."
          >
            <PhoneButton onClick={() => void workout.refetch()}>
              Try again
            </PhoneButton>
          </EmptyCard>
        ) : (
          <EmptyCard
            icon={Dumbbell}
            title="No workout plan yet"
            message="Generate a weekly split from your profile and goal."
          >
            <PhoneButton
              icon={Sparkles}
              disabled={workout.isGenerating}
              onClick={async () => {
                await workout.generate();
              }}
            >
              {workout.isGenerating ? 'Generating' : 'Generate workout plan'}
            </PhoneButton>
          </EmptyCard>
        )}
        <PhoneButton
          tone="outline"
          icon={History}
          debounce={false}
          onClick={() => setSheet('history')}
        >
          Workout history
        </PhoneButton>
        {sheet === 'history' ? (
          <HistorySheet history={history} onClose={() => setSheet(null)} />
        ) : null}
      </PhonePage>
    );
  }

  return (
    <PhonePage>
      <WorkoutHero
        workout={workout}
        onFinish={() => setSheet('finish')}
        onOpenHistory={() => setSheet('history')}
      />

      {workout.restSecondsLeft > 0 ? (
        <section
          aria-label="Rest"
          className="flex items-center justify-between rounded-[1.75rem] bg-accent p-5 text-accent-foreground"
        >
          <p>
            <span className={`block ${SMALL_CLASS}`}>Rest</span>
            <span className="block text-3xl font-bold tabular-nums leading-[34px] tracking-[-0.8px]">
              {formatClock(workout.restSecondsLeft)}
            </span>
          </p>
          <PhoneButton tone="ink" size="sm" onClick={workout.clearRest}>
            Skip rest
          </PhoneButton>
        </section>
      ) : null}

      {open ? (
        <PhoneExerciseCard
          key={open.id}
          exercise={open}
          canLog={workout.status === 'active'}
          isLogging={workout.isLoggingSet}
          isCompleting={workout.isCompletingExercise}
          onCollapse={() => workout.setExpandedExerciseId(null)}
          onLogSet={(values) => workout.logExerciseSet(open, values)}
          onComplete={() => workout.markExerciseComplete(open, false)}
          onSkip={() => workout.markExerciseComplete(open, true)}
        />
      ) : null}

      {others.length ? (
        <ul className={LIST_CLASS}>
          {others.map((exercise) => (
            <li key={exercise.id}>
              <ExerciseRow
                exercise={exercise}
                onOpen={() => workout.setExpandedExerciseId(exercise.id)}
              />
            </li>
          ))}
        </ul>
      ) : null}

      {exercises.length === 0 ? (
        <Card>
          <p className="text-sm text-muted-foreground">
            No exercises planned for today.
          </p>
        </Card>
      ) : null}

      {sheet === 'finish' ? (
        <FinishSheet
          workout={workout}
          onClose={() => setSheet(null)}
          onFinished={() => {
            setSheet(null);
            onFinished();
          }}
        />
      ) : null}

      {sheet === 'history' ? (
        <HistorySheet history={history} onClose={() => setSheet(null)} />
      ) : null}
    </PhonePage>
  );
}

function WorkoutHero({
  workout,
  onFinish,
  onOpenHistory,
}: {
  workout: Workout;
  onFinish: () => void;
  onOpenHistory: () => void;
}) {
  const { today, status, analytics, exercises } = workout;
  if (!today) return null;
  const isLive = status === 'active' || status === 'paused';
  const totalSets = exercises.reduce((sum, item) => sum + item.targetSets, 0);
  const stats = isLive
    ? [
        { label: 'Time', value: formatClock(workout.elapsedSeconds) },
        { label: 'Sets', value: `${analytics.setsCompleted} of ${totalSets}` },
        { label: 'Volume', value: formatVolume(analytics.volumeKg) },
      ]
    : [
        {
          label: 'Time',
          value: today.estimatedMinutes ? `${today.estimatedMinutes} min` : '–',
        },
        { label: 'Exercises', value: exercises.length },
        { label: 'Sets', value: totalSets },
      ];

  return (
    <Hero tone="ink" label="Today's workout">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
            {today.label ||
              (today.dayNumber ? `Day ${today.dayNumber}` : "Today's workout")}
          </h1>
          {today.focus ? (
            <p className={`mt-0.5 opacity-70 ${SMALL_CLASS}`}>{today.focus}</p>
          ) : null}
        </div>
        <RoundButton
          icon={History}
          label="Workout history"
          tone="onInk"
          debounce={false}
          onClick={onOpenHistory}
        />
      </div>
      <div className="mt-4">
        <Stats on="ink" items={stats} />
      </div>
      <div className="mt-4">
        <Bar
          on="ink"
          label="Workout progress"
          value={analytics.completionPercent}
        />
      </div>
      <div className="mt-4 flex gap-2">
        {isLive ? (
          <>
            {status === 'active' ? (
              <PhoneButton
                tone="onInk"
                icon={Pause}
                className="flex-1"
                disabled={workout.isPausing}
                onClick={() => void workout.pause()}
              >
                Pause
              </PhoneButton>
            ) : (
              <PhoneButton
                tone="onInk"
                icon={Play}
                className="flex-1"
                disabled={workout.isResuming}
                onClick={() => void workout.resume()}
              >
                Resume
              </PhoneButton>
            )}
            <PhoneButton
              className="flex-1"
              debounce={false}
              disabled={workout.isEnding}
              onClick={onFinish}
            >
              Finish
            </PhoneButton>
          </>
        ) : (
          <PhoneButton
            icon={Play}
            className="flex-1"
            disabled={workout.isStarting}
            onClick={() => void workout.start()}
          >
            {status === 'finished' ? 'Start again' : 'Start workout'}
          </PhoneButton>
        )}
      </div>
    </Hero>
  );
}

function ExerciseRow({
  exercise,
  onOpen,
}: {
  exercise: WorkoutExercise;
  onOpen: () => void;
}) {
  const logged = exercise.loggedSets.length;
  let hint = describeTarget(exercise);
  if (exercise.completed) {
    hint = logged ? `Done, ${logged} ${logged === 1 ? 'set' : 'sets'}` : 'Done';
  } else if (exercise.skipped) {
    hint = 'Skipped';
  } else if (logged) {
    hint = `${logged} of ${exercise.targetSets} sets logged`;
  }

  return (
    <Button
      variant="none"
      debounce={false}
      aria-expanded={false}
      onClick={onOpen}
      className={ROW_CLASS}
    >
      <IconTile
        icon={exercise.completed ? Check : exercise.skipped ? Minus : Dumbbell}
        tone={exercise.completed ? 'accent' : 'soft'}
      />
      <RowText title={exercise.name} hint={hint} />
      <ChevronDown
        className="size-5 shrink-0 text-muted-foreground"
        aria-hidden
      />
    </Button>
  );
}

function FinishSheet({
  workout,
  onClose,
  onFinished,
}: {
  workout: Workout;
  onClose: () => void;
  onFinished: () => void;
}) {
  const open = workout.remainingRequired;
  const [force, setForce] = useState(open === 0);
  const { analytics } = workout;

  return (
    <PhoneSheet
      title="Finish workout?"
      onClose={onClose}
      footer={
        <>
          <PhoneButton
            disabled={workout.isEnding || (open > 0 && !force)}
            onClick={async () => {
              if (await workout.finish({ force })) onFinished();
            }}
          >
            {workout.isEnding ? 'Finishing' : 'Finish workout'}
          </PhoneButton>
          <PhoneButton tone="plain" debounce={false} onClick={onClose}>
            Keep going
          </PhoneButton>
        </>
      }
    >
      <p className="text-sm leading-[21px] text-muted-foreground">
        {open === 0
          ? 'Every exercise is done or skipped.'
          : open === 1
            ? 'One exercise is still open.'
            : `${open} exercises are still open.`}
      </p>
      <Stats
        on="soft"
        items={[
          {
            label: 'Time',
            value: `${Math.max(1, Math.round(workout.elapsedSeconds / 60))} min`,
          },
          { label: 'Volume', value: formatVolume(analytics.volumeKg) },
          {
            label: 'kcal',
            value: analytics.caloriesBurned
              ? Math.round(analytics.caloriesBurned)
              : '–',
          },
        ]}
      />
      {open > 0 ? (
        <label className="flex min-h-11 items-center justify-between gap-3 text-sm font-semibold">
          Finish with open exercises
          <input
            type="checkbox"
            role="switch"
            checked={force}
            onChange={(event) => setForce(event.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden
            className="h-7 w-12 shrink-0 rounded-full bg-input p-[3px] transition-colors after:block after:size-[22px] after:rounded-full after:bg-card after:transition-transform peer-checked:bg-foreground peer-checked:after:translate-x-5 peer-checked:after:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-foreground/40"
          />
        </label>
      ) : null}
    </PhoneSheet>
  );
}

function HistorySheet({
  history,
  onClose,
}: {
  history: PhoneWorkoutProps['history'];
  onClose: () => void;
}) {
  return (
    <PhoneSheet title="Workout history" onClose={onClose}>
      {history.items.length ? (
        <ul className="divide-y divide-border">
          {history.items.map((item) => (
            <li key={item.id} className={ROW_CLASS}>
              <IconTile icon={Dumbbell} tone="accent" />
              <RowText
                title={item.label || item.focus || 'Workout'}
                hint={[
                  formatDay(item.date),
                  item.durationMinutes ? `${item.durationMinutes} min` : null,
                  item.volumeKg ? formatVolume(item.volumeKg) : null,
                  item.caloriesBurned
                    ? `${Math.round(item.caloriesBurned)} kcal`
                    : null,
                ]
                  .filter(Boolean)
                  .join(', ')}
              />
              {item.completionPercent != null ? (
                <span className={`text-muted-foreground ${SMALL_CLASS}`}>
                  {Math.round(item.completionPercent)}%
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="py-3 text-sm text-muted-foreground">
          {history.isLoading ? 'Loading' : 'No finished workouts yet.'}
        </p>
      )}
    </PhoneSheet>
  );
}
