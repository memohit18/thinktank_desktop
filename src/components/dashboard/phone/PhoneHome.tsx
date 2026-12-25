'use client';

import Link from 'next/link';
import {
  Award,
  Box,
  Briefcase,
  Check,
  ChevronRight,
  Code2,
  Dumbbell,
  type LucideIcon,
} from 'lucide-react';
import PhoneActivityCalendar from '@/components/dashboard/phone/PhoneActivityCalendar';
import PhoneScoreCard, {
  PhoneScoreCardSkeleton,
} from '@/components/dashboard/phone/PhoneScoreCard';
import QuickAccess from '@/components/dashboard/phone/QuickAccess';
import UserAvatar from '@/components/layout/UserAvatar';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useDashboard } from '@/hooks/useDashboard';
import type {
  DashboardAchievement,
  DashboardTask,
} from '@/lib/fitness/dashboard/types';

const GET_STARTED: {
  href: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  color: string;
}[] = [
  {
    href: '/code',
    label: 'Solve a coding challenge',
    hint: 'Start with an easy one',
    icon: Code2,
    color: 'bg-pastel-lavender',
  },
  {
    href: '/design',
    label: 'Open a design board',
    hint: 'Sketch a system on a canvas',
    icon: Box,
    color: 'bg-pastel-peach',
  },
  {
    href: '/career/dashboard',
    label: 'Review career status',
    hint: 'Add your profile and CV',
    icon: Briefcase,
    color: 'bg-pastel-sky',
  },
];

type PhoneHomeProps = {
  firstName: string;
  fitness: 'checking' | 'ready' | 'setup';
};

/**
 * Home on phones and tablets. The sign-in tiles land on Quick access, so the
 * header and score card heights are matched in phoneAuth.module.css.
 */
export default function PhoneHome({ firstName, fitness }: PhoneHomeProps) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 pb-4 pt-2">
      <Greeting firstName={firstName} />
      {fitness === 'ready' ? <DailyScore /> : null}
      {fitness === 'checking' ? <PhoneScoreCardSkeleton /> : null}
      {fitness === 'setup' ? <SetUpFitness /> : null}
      <QuickAccess />
      {fitness === 'ready' ? <Today /> : null}
      {fitness === 'setup' ? <GetStarted /> : null}
      <PhoneActivityCalendar />
      {fitness === 'ready' ? <Achievements /> : null}
    </main>
  );
}

function Greeting({ firstName }: { firstName: string }) {
  const user = useCurrentUser();
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <header className="flex h-[46px] items-center gap-3">
      <Link href="/settings" aria-label="Open settings" className="rounded-full">
        <UserAvatar
          name={user.name}
          email={user.email}
          avatar={user.avatar}
          size={44}
        />
      </Link>
      <div className="min-w-0">
        <p className="text-[13px] leading-[18px] text-muted-foreground">
          {today.replace(/^(\w+) /, '$1, ')}
        </p>
        <h1 className="truncate text-xl font-bold leading-[26px] tracking-[-0.3px]">
          Hi {firstName}
        </h1>
      </div>
    </header>
  );
}

function DailyScore() {
  const { dashboard, isLoading, isError, refetch } = useDashboard();
  if (isLoading) return <PhoneScoreCardSkeleton />;
  return (
    <PhoneScoreCard
      dashboard={dashboard}
      onRetry={isError && !dashboard ? () => void refetch() : undefined}
    />
  );
}

function SetUpFitness() {
  return (
    <section className="rounded-[1.75rem] bg-accent p-5 text-accent-foreground">
      <Dumbbell className="size-8" aria-hidden />
      <h2 className="mt-4 text-xl font-bold leading-[26px] tracking-[-0.3px]">
        Set up fitness to unlock your daily score
      </h2>
      <p className="mt-1.5 text-sm leading-[21px]">
        Six short steps. You get meals, workouts and water targets matched to
        your body.
      </p>
      <Link
        href="/fitness/setup"
        className="mt-4 flex h-[50px] items-center justify-center rounded-2xl bg-foreground text-[15px] font-semibold text-background"
      >
        Set up fitness
      </Link>
    </section>
  );
}

function SectionTitle({ title, note }: { title: string; note?: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <h2 className="text-xl font-bold leading-[26px] tracking-[-0.3px]">
        {title}
      </h2>
      {note ? (
        <p className="text-[13px] leading-[18px] text-muted-foreground">
          {note}
        </p>
      ) : null}
    </div>
  );
}

const ROW_CLASS = 'flex min-h-16 items-center gap-3 py-3';
const LIST_CLASS = 'divide-y divide-border rounded-[1.375rem] bg-card px-4';

function Today() {
  const { tasks } = useDashboard();
  if (!tasks.length) return null;
  const left = tasks.filter((task) => !task.done).length;
  const ordered = [...tasks].sort((a, b) => Number(a.done) - Number(b.done));

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle title="Today" note={left ? `${left} left` : 'All done'} />
      <ul className={LIST_CLASS}>
        {ordered.map((task) => (
          <li key={task.id}>
            <TaskRow task={task} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function TaskRow({ task }: { task: DashboardTask }) {
  return (
    <Link href={task.href} className={ROW_CLASS}>
      <span
        className={`grid size-[26px] shrink-0 place-items-center rounded-full ${
          task.done
            ? 'bg-accent text-accent-foreground'
            : 'border-2 border-muted-foreground/45'
        }`}
      >
        {task.done ? <Check className="size-[15px]" aria-label="Done" /> : null}
      </span>
      <span
        className={`min-w-0 flex-1 text-sm font-semibold ${
          task.done ? 'text-muted-foreground' : ''
        }`}
      >
        {task.label}
      </span>
      <ChevronRight
        className="size-[18px] shrink-0 text-muted-foreground"
        aria-hidden
      />
    </Link>
  );
}

function GetStarted() {
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle title="Get started" />
      <ul className={LIST_CLASS}>
        {GET_STARTED.map(({ href, label, hint, icon: Icon, color }) => (
          <li key={href}>
            <Link href={href} className={ROW_CLASS}>
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-[0.875rem] ${color}`}
              >
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="mt-0.5 block text-[13px] leading-[18px] text-muted-foreground">
                  {hint}
                </span>
              </span>
              <ChevronRight
                className="size-[18px] shrink-0 text-muted-foreground"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Achievements() {
  const { achievements } = useDashboard();
  if (!achievements.length) return null;

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle title="Achievements" />
      <ul className="grid grid-cols-2 gap-2.5">
        {achievements.map((achievement, index) => (
          <AchievementTile
            key={achievement.id}
            achievement={achievement}
            color={index % 2 ? 'bg-pastel-sky' : 'bg-accent text-accent-foreground'}
          />
        ))}
      </ul>
    </section>
  );
}

function AchievementTile({
  achievement,
  color,
}: {
  achievement: DashboardAchievement;
  color: string;
}) {
  return (
    <li className="rounded-[1.375rem] bg-card p-4">
      <span
        className={`grid size-11 place-items-center rounded-[0.875rem] ${
          achievement.unlocked ? color : 'bg-muted text-muted-foreground'
        }`}
      >
        <Award className="size-5" aria-hidden />
      </span>
      <h3 className="mt-4 text-sm font-semibold">
        {achievement.title}
        {achievement.unlocked ? null : <span className="sr-only"> (locked)</span>}
      </h3>
      <p className="mt-1.5 text-[13px] leading-[18px] text-muted-foreground">
        {achievement.description}
      </p>
    </li>
  );
}
