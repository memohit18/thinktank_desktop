'use client';

import { useState } from 'react';
import { Flame } from 'lucide-react';
import FitnessApiErrorState from '@/components/fitness/FitnessApiErrorState';
import { AteSomethingElseSheet } from '@/components/fitness/meals/EatenFoodSheet';
import DayCard from '@/components/fitness/phone/today/DayCard';
import ScoreTiles from '@/components/fitness/phone/today/ScoreTiles';
import FuelCard from '@/components/fitness/phone/FuelCard';
import { PageHeader } from '@/components/fitness/phone/page';
import WaterCard from '@/components/fitness/phone/WaterCard';
import { Card, LoadingCards } from '@/components/phone/kit';
import { useCompliance } from '@/hooks/useCompliance';
import { useDailyCheckin } from '@/hooks/useDailyCheckin';
import { useDashboard } from '@/hooks/useDashboard';
import { useHydration } from '@/hooks/useHydration';
import { useMealExecution } from '@/hooks/useMealExecution';
import { useTodayMeals } from '@/hooks/useTodayMeals';
import { buildDayStops, dayHeadline } from '@/lib/fitness/dashboard/dayStops';
import type { DashboardComplianceDetail } from '@/lib/fitness/dashboard/types';
import { useGetTodayWorkoutQuery } from '@/lib/services/workoutApi';

/** Fitness, Today tab. The desktop version is HomeFitnessDashboard. */
export default function PhoneToday() {
  const { dashboard, isLoading, isError, refetch } = useDashboard();
  const compliance = useCompliance();
  const { hydration } = useHydration();
  const todayMeals = useTodayMeals();
  const workout = useGetTodayWorkoutQuery();
  const execution = useMealExecution();
  const checkin = useDailyCheckin();
  const [swapId, setSwapId] = useState<string | null>(null);

  if (
    (isLoading && !dashboard) ||
    todayMeals.isLoading ||
    workout.isLoading
  ) {
    return <LoadingCards label="Loading your day" />;
  }
  if (!dashboard || (todayMeals.isError && !todayMeals.today)) {
    return (
      <FitnessApiErrorState
        title={
          isError || todayMeals.isError
            ? 'Today did not load'
            : 'Nothing for today yet'
        }
        message="Check your connection, then try again."
        onRetry={() => {
          void refetch();
          void todayMeals.refetch();
        }}
      />
    );
  }

  const { meals, today } = todayMeals;
  const stops = buildDayStops(
    meals,
    workout.data?.day ?? null,
    dashboard.workout.completed,
  );
  const settled = stops.filter((stop) => stop.status !== 'todo').length;
  const streak = compliance.currentStreak ?? dashboard.currentStreak;
  const waterGoal =
    hydration?.goalMl ?? (dashboard.water.targetMl || dashboard.water.goalMl);
  const swapMeal = meals.find((meal) => meal.id === swapId);

  /** Runs a change, then updates the score. */
  const run = async (change: Promise<boolean>) => {
    const ok = await change;
    if (ok) void checkin.refresh();
    return ok;
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-3.5 md:grid-cols-2 md:gap-4">
      <div className="md:col-span-2">
        <PageHeader
          title={dayHeadline(stops)}
          hint={
            stops.length ? (
              <span className="max-md:hidden">
                {settled} of {stops.length} done today
              </span>
            ) : null
          }
        >
          {streak ? (
            <p className="flex h-9 items-center gap-1.5 rounded-full bg-card px-3 text-sm font-semibold text-difficulty-easy-text">
              <Flame className="size-[18px]" aria-hidden />
              {streak}
              <span className="max-md:sr-only"> day streak</span>
            </p>
          ) : null}
        </PageHeader>
      </div>

      <ScoreTiles
        dashboard={dashboard}
        hasWorkout={stops.some((stop) => stop.kind === 'workout')}
        isRestDay={Boolean(workout.data?.isRestDay)}
      />

      {/* Last on phones, next to the score on tablets. Nothing in it takes focus. */}
      <FuelCard
        className="max-md:order-1"
        calories={dashboard.calories}
        protein={dashboard.protein}
        carbs={today?.nutrition?.carbs}
        fats={today?.nutrition?.fats}
      />

      <div className="md:col-span-2">
        <WaterCard
          currentMl={hydration?.amountMl ?? dashboard.water.currentMl}
          goalMl={waterGoal || 3500}
          onChange={() => void refetch()}
        />
      </div>

      <div className="md:col-span-2">
        <DayCard
          stops={stops}
          isActing={execution.isActing}
          onAte={(foods) =>
            run(execution.ateWholeMeal(foods.map(({ id }) => id)))
          }
          onUndo={(foods) =>
            run(execution.undoWholeMeal(foods.map(({ id }) => id)))
          }
          onSwap={(food) => setSwapId(food.id)}
        />
      </div>

      {compliance.detail ? (
        <PlanFollowed
          detail={
            workout.data?.isRestDay && !dashboard.workout.completed
              ? { ...compliance.detail, workout: null }
              : compliance.detail
          }
        />
      ) : null}

      {swapMeal ? (
        <AteSomethingElseSheet
          key={swapMeal.id}
          meal={swapMeal}
          meals={meals}
          isSubmitting={execution.isReplacing}
          onClose={() => setSwapId(null)}
          onConfirm={async (input) => {
            const ok = await run(execution.replace(swapMeal.id, input));
            if (ok) setSwapId(null);
            return ok;
          }}
        />
      ) : null}
    </div>
  );
}

function PlanFollowed({ detail }: { detail: DashboardComplianceDetail }) {
  const items = [
    { label: 'Meals', value: detail.meals },
    { label: 'Workout', value: detail.workout },
    { label: 'Protein', value: detail.protein },
    { label: 'Water', value: detail.water },
  ];
  if (items.every((item) => item.value == null)) return null;
  return (
    <Card className="max-md:order-1 md:col-span-2">
      <h2 className="text-base font-semibold leading-[22px]">Plan followed</h2>
      <dl className="mt-3 grid grid-cols-4 gap-2">
        {items.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-xs leading-4 text-muted-foreground">{label}</dt>
            <dd className="text-xl font-bold leading-6 tracking-[-0.3px]">
              {value == null ? '–' : `${Math.round(value)}%`}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
