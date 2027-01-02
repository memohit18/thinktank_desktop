import Link from 'next/link';
import { Dumbbell, Egg, Flame, Salad, type LucideIcon } from 'lucide-react';
import { ScoreRing } from '@/components/phone/kit';
import type { DailyDashboard } from '@/lib/fitness/dashboard/types';

const share = (value: number, goal: number) =>
  goal > 0 ? (value / goal) * 100 : null;

/** Today's score, with what it is made of around it. */
export default function ScoreTiles({
  dashboard,
  hasWorkout,
  isRestDay,
}: {
  dashboard: DailyDashboard;
  hasWorkout: boolean;
  isRestDay: boolean;
}) {
  const { meals, calories, protein, workout } = dashboard;
  return (
    <section
      aria-label="Today's score"
      className="grid grid-cols-[5.25rem_minmax(0,1fr)_5.25rem] grid-rows-2 gap-2.5"
    >
      <div className="col-start-2 row-span-2 row-start-1 grid place-items-center">
        <ScoreRing score={dashboard.todayScore} on="field" />
      </div>
      <Tile
        className="col-start-1 row-start-1"
        href="/fitness/meals"
        icon={Salad}
        label="Meals"
        percent={share(meals.completed, meals.assigned)}
        fill="bg-pastel-peach"
      />
      <Tile
        className="col-start-1 row-start-2"
        href="/fitness/workout"
        icon={Dumbbell}
        label="Workout"
        percent={workout.completed ? 100 : 0}
        value={workout.completed ? 'Done' : hasWorkout ? 'To do' : isRestDay ? 'Rest' : 'None'}
        fill="bg-pastel-sky"
      />
      <Tile
        className="col-start-3 row-start-1"
        href="/fitness/meals"
        icon={Flame}
        label="Calories"
        percent={share(calories.current, calories.goal)}
        fill="bg-pastel-lavender"
      />
      <Tile
        className="col-start-3 row-start-2"
        href="/fitness/meals"
        icon={Egg}
        label="Protein"
        percent={share(protein.current, protein.goal)}
        fill="bg-accent dark:opacity-35"
      />
    </section>
  );
}

/** Fills up from the bottom. */
function Tile({
  href,
  icon: Icon,
  label,
  percent,
  value = percent == null ? '–' : `${Math.round(percent)}%`,
  fill,
  className,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  percent: number | null;
  value?: string;
  fill: string;
  className: string;
}) {
  return (
    <Link
      href={href}
      className={`relative flex min-h-[5.75rem] md:min-h-[6.25rem] flex-col justify-between overflow-hidden rounded-[1.125rem] bg-card px-3 py-2.5 text-foreground ${className}`}
    >
      <span
        aria-hidden
        className={`absolute inset-x-0 bottom-0 transition-[height] duration-700 motion-reduce:transition-none ${fill}`}
        style={{ height: `${Math.min(Math.max(percent ?? 0, 0), 100)}%` }}
      />
      <Icon className="relative size-[18px]" aria-hidden />
      <span className="relative">
        <span className="block text-[17px] font-bold leading-5 tracking-[-0.3px]">
          {value}
        </span>
        <span className="block text-[13px] leading-4">{label}</span>
      </span>
    </Link>
  );
}
