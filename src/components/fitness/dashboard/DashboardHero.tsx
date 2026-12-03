'use client';
import Button from '@/components/ui/Button';

import { RefreshCw } from 'lucide-react';
import ScoreRing from '@/components/fitness/dashboard/ScoreRing';

type DashboardHeroProps = {
  score: number | null;
  compliancePercent?: number | null;
  streakDays?: number | null;
  dateLabel?: string | null;
  isRefreshing?: boolean;
  onRefresh?: () => void;
};

export default function DashboardHero({
  score,
  compliancePercent,
  streakDays,
  dateLabel,
  isRefreshing = false,
  onRefresh,
}: DashboardHeroProps) {
  return (
    <section className="relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-3.5 sm:p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-accent/5" />
      <div className="relative flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
            Daily Dashboard
          </p>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Today&apos;s Score
          </h2>
          <p className="max-w-md text-xs text-muted-foreground sm:text-sm">
            {dateLabel
              ? `Live execution for ${dateLabel}.`
              : 'Live view of meals, workout, water, and macros.'}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            <span className="rounded-md border border-border bg-muted/30 px-2 py-0.5 text-[11px] font-medium text-foreground">
              {compliancePercent != null
                ? `${Math.round(compliancePercent)}% compliance`
                : 'Compliance pending'}
            </span>
            <span className="rounded-md border border-border bg-muted/30 px-2 py-0.5 text-[11px] font-medium text-foreground">
              {streakDays != null
                ? `${streakDays}-day streak`
                : 'Streak building'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ScoreRing
            score={score}
            size={96}
            sublabel={score != null ? 'Daily execution' : 'No score yet'}
          />
          {onRefresh ? (
            <Button variant="none"
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
              aria-label="Refresh dashboard"
            >
              <RefreshCw
                className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              />
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
