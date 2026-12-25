'use client';

import Link from 'next/link';
import { Dumbbell, Loader2 } from 'lucide-react';
import DailyActivityCalendar from '@/components/code/DailyActivityCalendar';
import HomeFitnessDashboard from '@/components/dashboard/HomeFitnessDashboard';
import PhoneHome from '@/components/dashboard/phone/PhoneHome';
import TodaysTasks from '@/components/fitness/dashboard/TodaysTasks';
import type { DashboardTask } from '@/lib/fitness/dashboard/types';
import { hasCompletedFitnessOnboarding } from '@/lib/fitness/profileMapper';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { useGetFitnessProfileQuery } from '@/lib/services/fitnessApi';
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
    label: 'Set up your fitness profile',
    done: false,
    href: '/fitness/setup',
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
  const {
    data: fitnessProfile,
    isLoading: isFitnessProfileLoading,
    isUninitialized: isFitnessProfileUninitialized,
    isFetching: isFitnessProfileFetching,
    isError: isFitnessProfileError,
  } = useGetFitnessProfileQuery(undefined, RTK_QUERY_STABLE_CACHE);

  const isPhone = useIsMobileNav();
  const firstName = (profile?.name ?? 'there').split(' ')[0];
  const hasFitnessProfile = hasCompletedFitnessOnboarding(fitnessProfile);
  const isCheckingFitnessProfile =
    isFitnessProfileUninitialized ||
    isFitnessProfileLoading ||
    (isFitnessProfileFetching &&
      fitnessProfile === undefined &&
      !isFitnessProfileError);

  if (isPhone) {
    return (
      <PhoneHome
        firstName={firstName}
        fitness={
          isCheckingFitnessProfile
            ? 'checking'
            : hasFitnessProfile
              ? 'ready'
              : 'setup'
        }
      />
    );
  }

  return (
    <main className="flex-1 overflow-y-auto pb-4">
      <div className="flex flex-col gap-3.5 sm:gap-4">
        <header className="pt-0.5 sm:pt-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground max-sm:text-xl sm:text-3xl">
            Welcome back {firstName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your portal overview — coding streak, fitness execution, and quick
            jumps.
          </p>
        </header>

        {isCheckingFitnessProfile ? (
          <div className="flex min-h-40 items-center justify-center rounded-2xl border border-border bg-card">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : hasFitnessProfile ? (
          <HomeFitnessDashboard
            calendar={<DailyActivityCalendar variant="dashboard" />}
          />
        ) : (
          <HomeFitnessFallback />
        )}
      </div>
    </main>
  );
}

function HomeFitnessFallback() {
  return (
    <div className="space-y-4">
      <div className="ui-card min-w-0 overflow-hidden p-1.5 sm:p-2">
        <DailyActivityCalendar variant="dashboard" />
      </div>

      <section className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-8 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="inline-flex size-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Dumbbell className="size-5" />
            </div>
            <h2 className="mt-3 text-lg font-semibold text-foreground">
              Fitness dashboard unlocks after setup
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Create your fitness profile to mirror meals, workouts, water,
              macros, compliance, and achievements here on Home.
            </p>
          </div>
          <Link
            href="/fitness/setup"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground shadow-[0_0_20px_var(--neon-glow)] transition-opacity hover:opacity-90 dark:text-black"
          >
            Set up fitness
          </Link>
        </div>
      </section>

      <TodaysTasks tasks={PORTAL_TASKS} />
    </div>
  );
}
