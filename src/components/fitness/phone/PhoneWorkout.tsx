'use client';

import { useState } from 'react';
import {
  ChevronLeft,
  Dumbbell,
  History,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { FitnessPage, PageHeader } from '@/components/fitness/phone/page';
import ExercisesSheet from '@/components/fitness/phone/train/ExercisesSheet';
import LastTimeCard from '@/components/fitness/phone/train/LastTimeCard';
import LiveSet from '@/components/fitness/phone/train/LiveSet';
import RestScreen, {
  RestLevel,
} from '@/components/fitness/phone/train/RestScreen';
import TrainScreen from '@/components/fitness/phone/train/TrainScreen';
import WorkoutOverview from '@/components/fitness/phone/train/WorkoutOverview';
import WorkoutSummary from '@/components/fitness/phone/train/WorkoutSummary';
import NewPlanSheet from '@/components/fitness/training/NewPlanSheet';
import RestDay from '@/components/fitness/training/RestDay';
import {
  EmptyCard,
  IconTile,
  PhoneButton,
  ROW_CLASS,
  RoundButton,
  RowText,
  SMALL_CLASS,
  Stats,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { useLastWorkout } from '@/hooks/useLastWorkout';
import type { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import type { useWorkoutHistory } from '@/hooks/useWorkoutHistory';
import {
  findLastSets,
  isOpenExercise,
  pickExercise,
} from '@/lib/fitness/workout/training';
import { formatClock, formatDay, formatVolume } from '@/lib/phoneFormat';

type Workout = ReturnType<typeof useWorkoutExecution>;

type PhoneWorkoutProps = {
  workout: Workout;
  history: ReturnType<typeof useWorkoutHistory>;
  onFinished: () => void;
};

/** Fitness, Train tab. WorkoutPage loads the data and has the desktop version. */
export default function PhoneWorkout({
  workout,
  history,
  onFinished,
}: PhoneWorkoutProps) {
  const [sheet, setSheet] = useState<
    'exercises' | 'finish' | 'history' | 'plan' | null
  >(null);
  /** The user left the full-screen workout to use the rest of the app. */
  const [isAway, setIsAway] = useState(false);
  const { today, exercises } = workout;
  const lastTime = useLastWorkout(history.items, today, workout.sessionId);

  const planSheet =
    sheet === 'plan' ? (
      <NewPlanSheet
        onClose={() => setSheet(null)}
        onGenerate={workout.generate}
      />
    ) : null;

  if (workout.restDay) {
    return (
      <FitnessPage>
        <RestDay
          schedule={workout.restDay}
          days={workout.active?.days ?? []}
          onPick={workout.pickDay}
        />
        <div className="grid grid-cols-2 gap-2.5">
          <PhoneButton
            tone="card"
            icon={RefreshCw}
            debounce={false}
            onClick={() => setSheet('plan')}
          >
            New plan
          </PhoneButton>
          <PhoneButton
            tone="card"
            icon={History}
            debounce={false}
            onClick={() => setSheet('history')}
          >
            History
          </PhoneButton>
        </div>
        {planSheet}
        {sheet === 'history' ? (
          <HistorySheet history={history} onClose={() => setSheet(null)} />
        ) : null}
      </FitnessPage>
    );
  }

  if (!today) {
    return (
      <FitnessPage>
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
              debounce={false}
              onClick={() => setSheet('plan')}
            >
              Generate workout plan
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
        {planSheet}
        {sheet === 'history' ? (
          <HistorySheet history={history} onClose={() => setSheet(null)} />
        ) : null}
      </FitnessPage>
    );
  }

  const { status } = workout;
  const isLive = status === 'active' || status === 'paused';
  const shown =
    status === 'finished'
      ? null
      : pickExercise(exercises, workout.expandedExerciseId);
  const totalSets = exercises.reduce((sum, item) => sum + item.targetSets, 0);

  const finishSheet =
    sheet === 'finish' ? (
      <FinishSheet
        workout={workout}
        onClose={() => setSheet(null)}
        onFinished={() => {
          setSheet(null);
          onFinished();
        }}
      />
    ) : null;

  if (isLive && shown && !isAway) {
    const lastSets = findLastSets(lastTime.session, shown);
    const isResting = workout.restSecondsLeft > 0 && isOpenExercise(shown);
    return (
      <TrainScreen
        workout={workout}
        shownId={shown.id}
        behind={isResting ? <RestLevel workout={workout} /> : null}
        onLeave={() => setIsAway(true)}
        onOpenExercises={() => setSheet('exercises')}
      >
        {isResting ? (
          <RestScreen workout={workout} exercise={shown} lastSets={lastSets} />
        ) : (
          <LiveSet
            key={shown.id}
            workout={workout}
            exercise={shown}
            lastSets={lastSets}
          />
        )}
        {sheet === 'exercises' ? (
          <ExercisesSheet
            workout={workout}
            exercise={shown}
            onClose={() => setSheet(null)}
            onFinish={() => setSheet('finish')}
          />
        ) : null}
        {finishSheet}
      </TrainScreen>
    );
  }

  return (
    <FitnessPage fill>
      <PageHeader
        title={
          today.label ||
          (today.dayNumber ? `Day ${today.dayNumber}` : "Today's workout")
        }
        hint={
          isLive
            ? `${workout.analytics.setsCompleted} of ${totalSets} sets, ${formatClock(workout.elapsedSeconds)}${
                status === 'paused' ? ', paused' : ''
              }`
            : [
                today.focus,
                today.estimatedMinutes
                  ? `about ${today.estimatedMinutes} min`
                  : null,
              ]
                .filter(Boolean)
                .join(', ')
        }
      >
        {status === 'idle' && workout.isPicked ? (
          <RoundButton
            icon={ChevronLeft}
            label="Back to rest day"
            tone="card"
            debounce={false}
            onClick={() => workout.pickDay(null)}
          />
        ) : null}
        {status === 'active' ? (
          <RoundButton
            icon={Pause}
            label="Pause workout"
            tone="card"
            disabled={workout.isPausing}
            onClick={workout.pause}
          />
        ) : status === 'paused' ? (
          <RoundButton
            icon={Play}
            label="Resume workout"
            tone="card"
            disabled={workout.isResuming}
            onClick={workout.resume}
          />
        ) : null}
        <RoundButton
          icon={History}
          label="Workout history"
          tone="card"
          debounce={false}
          onClick={() => setSheet('history')}
        />
      </PageHeader>

      {shown ? (
        <WorkoutOverview
          exercises={exercises}
          totalSets={totalSets}
          lastKg={lastTime.volumeKg}
          isLive={isLive}
          isStarting={workout.isStarting}
          onStart={async () => {
            if (isLive || (await workout.start())) setIsAway(false);
          }}
        >
          {isLive ? null : (
            <PhoneButton
              tone="card"
              icon={RefreshCw}
              debounce={false}
              onClick={() => setSheet('plan')}
            >
              New workout plan
            </PhoneButton>
          )}
        </WorkoutOverview>
      ) : (
        <>
          <WorkoutSummary
            workout={workout}
            onFinish={() => setSheet('finish')}
          />
          <LastTimeCard
            lastKg={lastTime.volumeKg}
            lastDate={lastTime.date}
            todayKg={workout.analytics.volumeKg}
          />
        </>
      )}

      {finishSheet}
      {planSheet}

      {sheet === 'history' ? (
        <HistorySheet history={history} onClose={() => setSheet(null)} />
      ) : null}
    </FitnessPage>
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
