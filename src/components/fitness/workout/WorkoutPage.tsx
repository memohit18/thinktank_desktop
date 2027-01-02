'use client';
import Button from '@/components/ui/Button';

import { useState } from 'react';
import FitnessModuleShell from '@/components/fitness/FitnessModuleShell';
import DailyScore from '@/components/fitness/execution/DailyScore';
import HydrationWidget from '@/components/fitness/execution/HydrationWidget';
import FinishWorkoutDialog from '@/components/fitness/workout/FinishWorkoutDialog';
import NewPlanSheet from '@/components/fitness/training/NewPlanSheet';
import RestDay from '@/components/fitness/training/RestDay';
import WorkoutHero from '@/components/fitness/workout/WorkoutHero';
import WorkoutHistoryDrawer from '@/components/fitness/workout/WorkoutHistoryDrawer';
import WorkoutPlayer from '@/components/fitness/workout/WorkoutPlayer';
import WorkoutProgress from '@/components/fitness/workout/WorkoutProgress';
import PhoneWorkout from '@/components/fitness/phone/PhoneWorkout';
import { LoadingCards } from '@/components/phone/kit';
import { useDailyCheckin } from '@/hooks/useDailyCheckin';
import { useHydration } from '@/hooks/useHydration';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { useOnceLoader } from '@/hooks/useOnceLoader';
import { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import { useWorkoutHistory } from '@/hooks/useWorkoutHistory';

const OUTLINE_BUTTON =
  'inline-flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted';

export default function WorkoutPage() {
  const isPhone = useIsMobileNav();
  const workout = useWorkoutExecution();
  const history = useWorkoutHistory();
  const checkin = useDailyCheckin();
  const hydration = useHydration();

  const [historyOpen, setHistoryOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);

  const showLoader = useOnceLoader(
    'fitness-workout',
    workout.isLoading,
    Boolean(workout.today),
  );

  if (showLoader) {
    return (
      <FitnessModuleShell activeNav="workout">
        {isPhone ? (
          <LoadingCards label="Loading your workout" />
        ) : (
          <div className="animate-pulse space-y-4">
            <div className="h-40 rounded-2xl bg-muted" />
            <div className="h-56 rounded-2xl bg-muted" />
            <div className="h-40 rounded-2xl bg-muted" />
          </div>
        )}
      </FitnessModuleShell>
    );
  }

  if (isPhone) {
    return (
      <FitnessModuleShell activeNav="workout">
        <PhoneWorkout
          workout={workout}
          history={history}
          onFinished={() => void checkin.refresh()}
        />
      </FitnessModuleShell>
    );
  }

  return (
    <FitnessModuleShell activeNav="workout">
      <div className="space-y-6">
        <DailyScore checkin={checkin.checkin} isLoading={checkin.isLoading} />

        {workout.status === 'idle' &&
        (workout.restDay || workout.today) ? (
          <div className="flex justify-end gap-2">
            {workout.isPicked ? (
              <Button
                variant="none"
                type="button"
                debounce={false}
                onClick={() => workout.pickDay(null)}
                className={OUTLINE_BUTTON}
              >
                Back to rest day
              </Button>
            ) : null}
            {workout.restDay ? (
              <Button
                variant="none"
                type="button"
                debounce={false}
                onClick={() => setHistoryOpen(true)}
                className={OUTLINE_BUTTON}
              >
                History
              </Button>
            ) : null}
            <Button
              variant="none"
              type="button"
              debounce={false}
              onClick={() => setPlanOpen(true)}
              className={OUTLINE_BUTTON}
            >
              New workout plan
            </Button>
          </div>
        ) : null}

        {workout.restDay ? (
          <RestDay
            schedule={workout.restDay}
            days={workout.active?.days ?? []}
            onPick={workout.pickDay}
          />
        ) : (
          <WorkoutHero
            day={workout.today}
            isMoved={workout.isMoved}
            status={workout.status}
            elapsedSeconds={workout.elapsedSeconds}
            analytics={workout.analytics}
            isStarting={workout.isStarting}
            isPausing={workout.isPausing}
            isResuming={workout.isResuming}
            isEnding={workout.isEnding}
            onStart={() => void workout.start()}
            onPause={() => void workout.pause()}
            onResume={() => void workout.resume()}
            onFinish={() => setFinishOpen(true)}
            onOpenHistory={() => setHistoryOpen(true)}
          />
        )}

        <HydrationWidget
          compact
          amountMl={hydration.amountMl}
          goalMl={hydration.goalMl}
          isLogging={hydration.isLogging}
          onAdd={async (amount) => {
            const ok = await hydration.add(amount);
            if (ok) void checkin.refresh();
            return ok;
          }}
        />

        {workout.restDay ? null : !workout.today ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-foreground">
              {workout.isError
                ? 'Could not load your workout'
                : 'No workout plan yet'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {workout.isError
                ? 'Your plan is safe. Check your connection and try again.'
                : "Generate an AI workout plan, then start today's session to log sets, reps, and rest."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {workout.isError ? null : <Button variant="none"
                type="button"
                onClick={() => setPlanOpen(true)}
                className="inline-flex items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-[0_0_24px_var(--neon-glow)] transition-opacity hover:opacity-90 disabled:opacity-60 dark:text-black"
              >
                Generate Workout Plan
              </Button>}
              {workout.isError ? (
                <Button variant="none"
                  type="button"
                  onClick={() => void workout.refetch()}
                  className="inline-flex items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted"
                >
                  Retry
                </Button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
            <WorkoutPlayer
              exercises={workout.exercises}
              status={workout.status}
              restSecondsLeft={workout.restSecondsLeft}
              activeExerciseId={workout.activeExerciseId}
              expandedExerciseId={workout.expandedExerciseId}
              isLoggingSet={workout.isLoggingSet}
              isCompletingExercise={workout.isCompletingExercise}
              onExpand={workout.setExpandedExerciseId}
              onClearRest={workout.clearRest}
              onLogSet={(exercise, values) =>
                workout.logExerciseSet(exercise, values)
              }
              onComplete={(exercise) =>
                workout.markExerciseComplete(exercise, false)
              }
              onSkip={(exercise) =>
                workout.markExerciseComplete(exercise, true)
              }
            />
            <aside className="space-y-4">
              <WorkoutProgress analytics={workout.analytics} />
              <div className="hidden lg:block">
                <HydrationWidget
                  amountMl={hydration.amountMl}
                  goalMl={hydration.goalMl}
                  isLogging={hydration.isLogging}
                  onAdd={async (amount) => {
                    const ok = await hydration.add(amount);
                    if (ok) void checkin.refresh();
                    return ok;
                  }}
                />
              </div>
            </aside>
          </div>
        )}
      </div>

      <FinishWorkoutDialog
        open={finishOpen}
        remainingRequired={workout.remainingRequired}
        durationMinutes={Math.max(1, Math.round(workout.elapsedSeconds / 60))}
        isSubmitting={workout.isEnding}
        onClose={() => setFinishOpen(false)}
        onConfirm={async (force) => {
          const ok = await workout.finish({ force });
          if (ok) {
            setFinishOpen(false);
            void checkin.refresh();
          }
          return ok;
        }}
      />

      {planOpen ? (
        <NewPlanSheet
          onClose={() => setPlanOpen(false)}
          onGenerate={workout.generate}
        />
      ) : null}

      <WorkoutHistoryDrawer
        open={historyOpen}
        items={history.items}
        isLoading={history.isLoading}
        onClose={() => setHistoryOpen(false)}
      />
    </FitnessModuleShell>
  );
}
