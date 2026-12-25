'use client';

import { Flame } from 'lucide-react';
import { ScoreRing, Stats } from '@/components/phone/kit';
import Button from '@/components/ui/Button';
import type { DailyDashboard } from '@/lib/fitness/dashboard/types';

const CARD_CLASS =
  'min-h-[234px] rounded-[1.75rem] bg-inverse p-5 text-inverse-foreground';

function headline(score: number | null) {
  if (score == null) return 'No score yet';
  if (score >= 90) return 'Great day';
  if (score >= 60) return 'Good day so far';
  if (score > 0) return 'Off to a start';
  return 'A fresh day';
}

const litres = (ml: number) => `${Number((ml / 1000).toFixed(1))} L`;

function whatIsLeft({ meals, workout, water }: DailyDashboard) {
  const mealsLeft = meals.assigned - meals.completed - meals.skipped;
  const left = [
    mealsLeft > 0 ? `${mealsLeft} ${mealsLeft === 1 ? 'meal' : 'meals'}` : '',
    workout.completed ? '' : 'your workout',
    water.remainingMl > 0 ? `${litres(water.remainingMl)} of water` : '',
  ].filter(Boolean);
  if (!left.length) return 'Everything for today is done.';
  const last = left.pop();
  const text = left.length ? `${left.join(', ')} and ${last}` : `${last}`;
  return `${text[0].toUpperCase()}${text.slice(1)} left today.`;
}

type PhoneScoreCardProps = {
  dashboard: DailyDashboard | null;
  /** Set when the day could not be loaded. */
  onRetry?: () => void;
};

export default function PhoneScoreCard({
  dashboard,
  onRetry,
}: PhoneScoreCardProps) {
  if (!dashboard) {
    return (
      <section className={`${CARD_CLASS} flex flex-col justify-center gap-2`}>
        <h2 className="text-xl font-bold tracking-[-0.3px]">
          {onRetry ? 'Today did not load' : 'No score yet'}
        </h2>
        <p className="text-sm opacity-70">
          {onRetry
            ? 'Check your connection, then try again.'
            : 'Log a meal, a workout or water to start your day.'}
        </p>
        {onRetry ? (
          <Button
            variant="primary"
            size="lg"
            onClick={onRetry}
            className="mt-2"
          >
            Try again
          </Button>
        ) : null}
      </section>
    );
  }

  const { todayScore: score, currentStreak: streak, meals, workout } = dashboard;

  return (
    <section aria-label="Today's score" className={CARD_CLASS}>
      <div className="flex items-center gap-4">
        <ScoreRing score={score} on="ink" />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold leading-[26px] tracking-[-0.3px]">
            {headline(score)}
          </h2>
          <p className="mt-2 text-[13px] leading-[18px] opacity-70">
            {whatIsLeft(dashboard)}
          </p>
          {streak ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
              <Flame className="size-4" aria-hidden />
              {streak} day streak
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-4">
        <Stats
          on="ink"
          items={[
            { label: 'Meals', value: `${meals.completed} of ${meals.assigned}` },
            { label: 'Workout', value: workout.completed ? 'Done' : 'To do' },
            { label: 'Water', value: litres(dashboard.water.currentMl) },
          ]}
        />
      </div>
    </section>
  );
}

export function PhoneScoreCardSkeleton() {
  return (
    <div role="status" className={`${CARD_CLASS} flex flex-col gap-4`}>
      <span className="sr-only">Loading your day</span>
      <div className="flex animate-pulse items-center gap-4 opacity-10 motion-reduce:animate-none">
        <div className="size-28 rounded-full border-[11px] border-current" />
        <div className="flex-1 space-y-3">
          <div className="h-5 rounded-full bg-current" />
          <div className="h-3 w-4/5 rounded-full bg-current" />
        </div>
      </div>
    </div>
  );
}
