'use client';

import Link from 'next/link';
import { ChevronRight, Utensils } from 'lucide-react';
import FitnessApiErrorState from '@/components/fitness/FitnessApiErrorState';
import WaterCard from '@/components/fitness/phone/WaterCard';
import {
  Bar,
  Card,
  Hero,
  LIST_CLASS,
  LoadingCards,
  MetricBar,
  PhoneLink,
  PhonePage,
  ROW_CLASS,
  RowText,
  ScoreRing,
  SectionTitle,
  SMALL_CLASS,
  TITLE_CLASS,
} from '@/components/phone/kit';
import { useCompliance } from '@/hooks/useCompliance';
import { useDashboard } from '@/hooks/useDashboard';
import { useHydration } from '@/hooks/useHydration';
import { useTodayMeals } from '@/hooks/useTodayMeals';
import type {
  DashboardComplianceDetail,
  DashboardTask,
} from '@/lib/fitness/dashboard/types';
import { MEAL_TYPE_LABELS } from '@/lib/fitness/meals/constants';

function headline(score: number | null) {
  if (score == null) return 'No score yet';
  if (score >= 90) return 'Great day';
  if (score >= 60) return 'On track today';
  if (score > 0) return 'Off to a start';
  return 'A fresh day';
}

/** Fitness, Today tab. The desktop version is HomeFitnessDashboard. */
export default function PhoneToday() {
  const { dashboard, isLoading, isError, refetch } = useDashboard();
  const compliance = useCompliance();
  const { hydration } = useHydration();
  const { meals } = useTodayMeals();

  if (isLoading && !dashboard) return <LoadingCards label="Loading your day" />;
  if (!dashboard) {
    return (
      <FitnessApiErrorState
        title={isError ? 'Today did not load' : 'Nothing for today yet'}
        message="Check your connection, then try again."
        onRetry={() => void refetch()}
      />
    );
  }

  const nextMeal = meals.find((meal) => meal.status === 'pending');
  const nextMealName = nextMeal
    ? MEAL_TYPE_LABELS[nextMeal.type].toLowerCase()
    : null;
  const followed = compliance.percent ?? dashboard.compliance;
  const streak = compliance.currentStreak ?? dashboard.currentStreak;
  const openTasks = dashboard.tasks.filter((task) => !task.done);
  const waterGoal =
    hydration?.goalMl ?? (dashboard.water.targetMl || dashboard.water.goalMl);

  const hints: Record<DashboardTask['category'], string | undefined> = {
    meals: nextMeal?.name,
    workout: undefined,
    water: undefined,
    macros: undefined,
  };

  return (
    <PhonePage>
      <Hero label="Today's score">
        <div className="flex items-center gap-4">
          <ScoreRing score={dashboard.todayScore} on="accent" />
          <div className="min-w-0 flex-1">
            <h1 className={TITLE_CLASS}>{headline(dashboard.todayScore)}</h1>
            {followed != null ? (
              <p className={`mt-1 ${SMALL_CLASS}`}>
                {Math.round(followed)}% of your plan followed.
              </p>
            ) : null}
            {streak ? (
              <p className="mt-1.5 text-sm font-semibold">{streak} day streak</p>
            ) : null}
          </div>
        </div>
        <PhoneLink href="/fitness/meals" tone="ink" className="mt-4 w-full">
          <Utensils className="size-[18px]" aria-hidden />
          {nextMealName ? `Log ${nextMealName}` : 'Open meals'}
        </PhoneLink>
      </Hero>

      <div className="grid grid-cols-2 gap-3">
        <HalfCard
          href="/fitness/meals"
          title="Meals"
          note={`${dashboard.meals.completed} of ${dashboard.meals.assigned}`}
          value={dashboard.meals.completed}
          max={dashboard.meals.assigned}
          hint={
            nextMeal
              ? `${MEAL_TYPE_LABELS[nextMeal.type]} is next`
              : 'All logged'
          }
        />
        <HalfCard
          href="/fitness/workout"
          title="Workout"
          note={dashboard.workout.completed ? 'Done' : 'To do'}
          value={dashboard.workout.completed ? 1 : 0}
          max={1}
          hint={dashboard.workout.completed ? 'Well done' : 'Tap to start'}
        />
      </div>

      <WaterCard
        currentMl={hydration?.amountMl ?? dashboard.water.currentMl}
        goalMl={waterGoal || 3500}
        onChange={() => void refetch()}
      />

      <Card className="flex flex-col gap-3.5">
        <h2 className="text-base font-semibold leading-[22px]">
          Calories and protein
        </h2>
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
      </Card>

      {openTasks.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Left to do" />
          <ul className={LIST_CLASS}>
            {openTasks.map((task) => (
              <li key={task.id}>
                <Link href={task.href} className={ROW_CLASS}>
                  <span className="size-[26px] shrink-0 rounded-full border-2 border-muted-foreground/45" />
                  <RowText title={task.label} hint={hints[task.category]} />
                  <ChevronRight
                    className="size-[18px] shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {compliance.detail ? <PlanFollowed detail={compliance.detail} /> : null}
    </PhonePage>
  );
}

function HalfCard({
  href,
  title,
  note,
  value,
  max,
  hint,
}: {
  href: string;
  title: string;
  note: string;
  value: number;
  max: number;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-2.5 rounded-[1.375rem] bg-card p-4"
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-base font-semibold leading-[22px]">{title}</span>
        <span className={`text-muted-foreground ${SMALL_CLASS}`}>{note}</span>
      </span>
      <Bar label={title} value={value} max={max} />
      <span className={`text-muted-foreground ${SMALL_CLASS}`}>{hint}</span>
    </Link>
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
    <Card>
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
