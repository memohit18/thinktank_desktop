'use client';
import { useState } from 'react';
import Button from '@/components/ui/Button';

import FoodIllustration from '@/components/fitness/shared/FoodIllustration';
import { getFoodIllustrationKind } from '@/lib/fitness/foodIllustration';
import { DIET_MEAL_LABELS } from '@/lib/fitness/diet/constants';
import type { DietMeal } from '@/lib/fitness/diet/types';

type MealCardProps = {
  meal: DietMeal;
  onReplace?: (mealId: string) => void;
};

function MacroChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 text-xs font-semibold text-foreground">{value}</p>
    </div>
  );
}

function statusStyles(status?: string | null) {
  const normalized = (status ?? '').toLowerCase();
  if (normalized === 'completed') {
    return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
  }
  if (normalized === 'skipped') {
    return 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400';
  }
  return 'border-border bg-muted text-muted-foreground';
}

export default function MealCard({ meal, onReplace }: MealCardProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const illustrationCategory =
    typeof meal.tag === 'string' &&
    meal.tag &&
    getFoodIllustrationKind(null, meal.tag) !== 'generic'
      ? meal.tag
      : meal.type;

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            {DIET_MEAL_LABELS[meal.type]}
          </p>
          {meal.tag ? (
            <span className="rounded-md border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {meal.tag}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          {meal.status ? (
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusStyles(meal.status)}`}
            >
              {meal.status}
            </span>
          ) : null}
          {onReplace ? (
            <Button variant="none"
              type="button"
              onClick={() => onReplace(meal.id)}
              className="text-xs font-semibold text-accent transition-opacity hover:opacity-80"
            >
              Replace
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4 sm:flex-row">
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted/30 sm:h-28 sm:w-36">
          {meal.imageUrl && failedUrl !== meal.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={meal.imageUrl}
              alt={meal.name}
              className="size-full object-cover"
              onError={() => setFailedUrl(meal.imageUrl ?? null)}
            />
          ) : (
            <div className="flex size-full items-center justify-center p-2 text-muted-foreground">
              <FoodIllustration name={meal.name} category={illustrationCategory} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">{meal.name}</h3>
              {meal.scheduledTime ? (
                <span className="rounded-md border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {meal.scheduledTime}
                </span>
              ) : null}
            </div>
            {meal.servingSize ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Serving: {meal.servingSize}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-4 gap-2">
            <MacroChip label="Cals" value={`${Math.round(meal.calories)}`} />
            <MacroChip label="P" value={`${Math.round(meal.protein)}g`} />
            <MacroChip label="C" value={`${Math.round(meal.carbs)}g`} />
            <MacroChip label="F" value={`${Math.round(meal.fats)}g`} />
          </div>
        </div>
      </div>
    </article>
  );
}
