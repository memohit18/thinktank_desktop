'use client';

import DailyActivityCalendar from '@/components/code/DailyActivityCalendar';
import AchievementCard from '@/components/fitness/dashboard/AchievementCard';
import DashboardHero from '@/components/fitness/dashboard/DashboardHero';
import QuickActions from '@/components/fitness/dashboard/QuickActions';
import TodaysTasks from '@/components/fitness/dashboard/TodaysTasks';
import { useDashboard } from '@/hooks/useDashboard';
import type { DashboardTask } from '@/lib/fitness/dashboard/types';
import { useGetProfileQuery } from '@/lib/services/profileApi';
import { RTK_QUERY_STABLE_CACHE } from '@/lib/services/rtkQueryDefaults';

const PORTAL_TASKS: DashboardTask[] = [
  {
    id: 'portal-code',
    label: 'Solve a coding challenge',
    done: false,
    href: '/code',
    category: 'workout',
  },
  {
    id: 'portal-design',
    label: 'Open a design board',
    done: false,
    href: '/design',
    category: 'macros',
  },
  {
    id: 'portal-fitness',
    label: "Check today's fitness plan",
    done: false,
    href: '/fitness/dashboard',
    category: 'meals',
  },
  {
    id: 'portal-career',
    label: 'Review career status',
    done: false,
    href: '/career/dashboard',
    category: 'water',
  },
];

export default function DashboardHomePage() {
  const { data: profile } = useGetProfileQuery(undefined, RTK_QUERY_STABLE_CACHE);
  const fitness = useDashboard();
  const firstName = (profile?.name ?? 'there').split(' ')[0];

  const tasks =
    fitness.tasks.length > 0 ? fitness.tasks : PORTAL_TASKS;
  const achievements = fitness.achievements ?? [];

  return (
    <main className="flex-1 overflow-y-auto pb-4">
      <div className="flex flex-col gap-5 sm:gap-6">
        <header className="pt-1 sm:pt-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground max-sm:text-2xl sm:text-4xl">
            Welcome back {firstName} 👋
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your portal overview — coding streak, fitness execution, and quick
            jumps.
          </p>
        </header>

        <DashboardHero
          score={fitness.todayScore}
          compliancePercent={fitness.compliancePercent}
          streakDays={fitness.currentStreak}
          dateLabel={fitness.dashboard?.date}
          isRefreshing={fitness.isRefreshing || fitness.isFetching}
          onRefresh={() => void fitness.refresh()}
        />

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
          <div className="ui-card min-w-0 overflow-hidden p-2">
            <DailyActivityCalendar variant="dashboard" />
          </div>

          <QuickActions />
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <TodaysTasks tasks={tasks} />

          <section className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3">
              <h3 className="text-sm font-semibold text-foreground">
                Achievements
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Unlocks as you execute today&apos;s fitness plan.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {achievements.length ? (
                achievements.map((achievement) => (
                  <AchievementCard
                    key={achievement.id}
                    achievement={achievement}
                  />
                ))
              ) : (
                <p className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                  Complete fitness tasks to unlock achievements here.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
