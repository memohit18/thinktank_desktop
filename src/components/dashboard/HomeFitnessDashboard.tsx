'use client';

import type { ReactNode } from 'react';
import AchievementCard from '@/components/fitness/dashboard/AchievementCard';
import ComplianceCard from '@/components/fitness/dashboard/ComplianceCard';
import DashboardHero from '@/components/fitness/dashboard/DashboardHero';
import DashboardSkeleton from '@/components/fitness/dashboard/DashboardSkeleton';
import MacroSummary from '@/components/fitness/dashboard/MacroSummary';
import MealProgress from '@/components/fitness/dashboard/MealProgress';
import QuickActions from '@/components/fitness/dashboard/QuickActions';
import TodaysTasks from '@/components/fitness/dashboard/TodaysTasks';
import WaterTracker from '@/components/fitness/dashboard/WaterTracker';
import WorkoutProgress from '@/components/fitness/dashboard/WorkoutProgress';
import FitnessApiErrorState from '@/components/fitness/FitnessApiErrorState';
import { useCompliance } from '@/hooks/useCompliance';
import { useDashboard } from '@/hooks/useDashboard';
import { useHydration } from '@/hooks/useHydration';

type HomeFitnessDashboardProps = {
  /** Home embeds the coding calendar in the lower-left grid cell. */
  calendar?: ReactNode;
};

export default function HomeFitnessDashboard({
  calendar,
}: HomeFitnessDashboardProps) {
  const dashboard = useDashboard();
  const compliance = useCompliance();
  const hydration = useHydration();

  if (dashboard.isLoading && !dashboard.dashboard) {
    return <DashboardSkeleton />;
  }

  if (dashboard.isError && !dashboard.dashboard) {
    return (
      <FitnessApiErrorState
        title="Could not load fitness dashboard"
        message="Today's execution data could not be loaded. Retry when your connection is available."
        onRetry={() => void dashboard.refetch()}
      />
    );
  }

  const data = dashboard.dashboard;
  const water = {
    currentMl: hydration.hydration
      ? hydration.amountMl
      : (data?.water.currentMl ?? 0),
    goalMl: hydration.hydration
      ? hydration.goalMl
      : (data?.water.targetMl ?? data?.water.goalMl ?? 3500),
    targetMl: hydration.hydration
      ? hydration.goalMl
      : (data?.water.targetMl ?? data?.water.goalMl ?? 3500),
    remainingMl: hydration.hydration
      ? hydration.remainingMl
      : (data?.water.remainingMl ?? 3500),
    percent: hydration.hydration
      ? hydration.percent
      : (data?.water.percent ?? 0),
  };

  return (
    <div className="space-y-3 sm:space-y-3.5">
      {/* Top: Today's Score + Quick Actions */}
      <div className="grid gap-3 lg:grid-cols-[1.35fr_0.85fr]">
        <DashboardHero
          score={dashboard.todayScore}
          compliancePercent={
            compliance.percent ?? dashboard.compliancePercent
          }
          streakDays={compliance.currentStreak ?? dashboard.currentStreak}
          dateLabel={data?.date}
          isRefreshing={dashboard.isRefreshing || dashboard.isFetching}
          onRefresh={() => void dashboard.refresh()}
        />
        <QuickActions variant="home" />
      </div>

      {/* Metrics: Meals · Workout · Water */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {data?.meals ? <MealProgress meals={data.meals} /> : null}
        {data?.workout ? <WorkoutProgress workout={data.workout} /> : null}
        <WaterTracker
          water={water}
          isLogging={hydration.isLogging}
          onAdd={hydration.add}
        />
      </div>

      {/* Lower: Calendar (home) + macros / tasks / compliance */}
      <div
        className={`grid gap-3 ${
          calendar ? 'lg:grid-cols-[1.2fr_0.8fr]' : 'lg:grid-cols-2'
        }`}
      >
        {calendar ? (
          <div className="ui-card min-w-0 overflow-hidden p-1 sm:p-1.5">
            {calendar}
          </div>
        ) : null}

        <div className="flex min-w-0 flex-col gap-3">
          {data?.calories && data?.protein ? (
            <MacroSummary calories={data.calories} protein={data.protein} />
          ) : null}
          <TodaysTasks tasks={dashboard.tasks} />
          <ComplianceCard
            compliancePercent={
              compliance.percent ?? dashboard.compliancePercent
            }
            streakDays={compliance.currentStreak ?? dashboard.currentStreak}
            longestStreak={
              compliance.longestStreak ?? dashboard.longestStreak
            }
            detail={compliance.detail}
            tone={compliance.tone}
          />
        </div>
      </div>

      {/* Achievements — horizontal strip */}
      <section className="rounded-xl border border-border bg-card p-3">
        <div className="mb-2">
          <h3 className="text-sm font-semibold text-foreground">Achievements</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Unlocks as you execute today&apos;s plan.
          </p>
        </div>
        {dashboard.achievements.length ? (
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {dashboard.achievements.map((achievement) => (
              <div key={achievement.id} className="min-w-[168px] flex-1">
                <AchievementCard achievement={achievement} />
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
            Achievements will appear as you build consistency.
          </p>
        )}
      </section>
    </div>
  );
}
