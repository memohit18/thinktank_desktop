'use client';

import { useState } from 'react';
import { Flame } from 'lucide-react';
import FitnessApiErrorState from '@/components/fitness/FitnessApiErrorState';
import { AteSomethingElseSheet } from '@/components/fitness/meals/EatenFoodSheet';
import DayCard from '@/components/fitness/phone/today/DayCard';
import ScoreTiles from '@/components/fitness/phone/today/ScoreTiles';
import WaterCard from '@/components/fitness/phone/WaterCard';
import { Card, LoadingCards, MetricBar } from '@/components/phone/kit';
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
  // Not useWorkout: on a rest day that falls back to the first day of the plan.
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
    workout.data ?? null,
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
    <div className="mx-auto grid w-full max-w-3xl gap-4 md:grid-cols-2">
      <header className="flex items-start justify-between gap-3 md:col-span-2">
        <div>
          <h1 className="text-[22px] font-bold leading-8 tracking-[-0.5px] md:text-[30px] md:leading-9">
            {dayHeadline(stops)}
          </h1>
          {stops.length ? (
            <p className="hidden text-sm text-foreground/75 md:block">
              {settled} of {stops.length} done today
            </p>
          ) : null}
        </div>
        {streak ? (
          <p className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-card px-3 text-sm font-semibold text-difficulty-easy-text">
            <Flame className="size-[18px]" aria-hidden />
            {streak}
            <span className="max-md:sr-only"> day streak</span>
          </p>
        ) : null}
      </header>

      <ScoreTiles
        dashboard={dashboard}
        hasWorkout={stops.some((stop) => stop.kind === 'workout')}
      />

      {/* Last on phones, next to the score on tablets. Nothing in it takes focus. */}
      <Card className="flex flex-col justify-between gap-3 max-md:order-1">
        <h2 className="text-base font-semibold leading-[22px]">Fuel</h2>
        <MetricBar
          label="Calories"
          current={dashboard.calories.current}
          goal={dashboard.calories.goal}
          unit="kcal"
        />
        <MetricBar
          label="Protein"
          current={dashboard.protein.current}
          goal={dashboard.protein.goal}
          unit="g"
        />
        {today?.nutrition ? (
          <>
            <MetricBar
              label="Carbs"
              current={today.nutrition.carbs.current}
              goal={today.nutrition.carbs.goal}
              unit="g"
            />
            <MetricBar
              label="Fats"
              current={today.nutrition.fats.current}
              goal={today.nutrition.fats.goal}
              unit="g"
            />
          </>
        ) : null}
      </Card>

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

      {compliance.detail ? <PlanFollowed detail={compliance.detail} /> : null}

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
