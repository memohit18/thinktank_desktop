'use client';
import Button from '@/components/ui/Button';

import { useState } from 'react';
import {
  Check,
  NotebookPen,
  Replace,
  SkipForward,
  Undo2,
} from 'lucide-react';
import MealNotesDialog from '@/components/fitness/execution/MealNotesDialog';
import PortionSelector from '@/components/fitness/execution/PortionSelector';
import FoodIllustration from '@/components/fitness/shared/FoodIllustration';
import { MEAL_TYPE_LABELS } from '@/lib/fitness/meals/constants';
import { formatMealAmount } from '@/lib/fitness/meals/mealAmount';
import type { MealItem } from '@/lib/fitness/meals/types';

type MealExecutionCardProps = {
  meal: MealItem;
  isActing?: boolean;
  onLogPortion?: (
    mealId: string,
    consumedQuantity: number,
    notes?: string,
  ) => void | Promise<boolean>;
  onHalf?: (mealId: string) => void | Promise<boolean>;
  onSkip?: (mealId: string) => void | Promise<boolean>;
  onUndo?: (mealId: string) => void | Promise<boolean>;
  onReplace?: (mealId: string) => void;
  onCustomFood?: (mealId: string) => void;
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

function statusStyles(status: string) {
  const normalized = status.toLowerCase();
  if (normalized === 'completed' || normalized === 'partial') {
    return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
  }
  if (normalized === 'skipped') {
    return 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400';
  }
  return 'border-border bg-muted text-muted-foreground';
}

export default function MealExecutionCard({
  meal,
  isActing = false,
  onLogPortion,
  onHalf,
  onSkip,
  onUndo,
  onReplace,
  onCustomFood,
}: MealExecutionCardProps) {
  const [portion, setPortion] = useState(1);
  const [notesOpen, setNotesOpen] = useState(false);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const isDone =
    meal.status === 'completed' ||
    meal.status === 'skipped' ||
    meal.status === 'replaced' ||
    meal.status === 'partial';

  const scaled = (value: number) => Math.round(value * portion);

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            {MEAL_TYPE_LABELS[meal.type]}
          </p>
          {meal.scheduledTime ? (
            <span className="rounded-md border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {meal.scheduledTime}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${statusStyles(meal.status)}`}
          >
            {meal.status}
          </span>
          {isDone && onUndo ? (
            <Button variant="none"
              type="button"
              disabled={isActing}
              onClick={() => void onUndo(meal.id)}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-3 py-1.5 text-[11px] font-semibold uppercase text-foreground hover:bg-muted disabled:opacity-50"
            >
              <Undo2 className="size-3" />
              Undo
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
              <FoodIllustration name={meal.name} category={meal.type} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">{meal.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Amount:{' '}
              {formatMealAmount(
                (meal.quantity ?? 1) * (isDone ? 1 : portion),
                meal.servingSize,
              )}
            </p>
          </div>

          {!isDone ? (
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Portion
              </p>
              <PortionSelector
                value={portion}
                onChange={setPortion}
                disabled={isActing}
              />
            </div>
          ) : null}

          <div className="grid grid-cols-4 gap-2">
            <MacroChip label="Cals" value={`${scaled(meal.calories)}`} />
            <MacroChip label="P" value={`${scaled(meal.protein)}g`} />
            <MacroChip label="C" value={`${scaled(meal.carbs)}g`} />
            <MacroChip label="F" value={`${scaled(meal.fats)}g`} />
          </div>

          {!isDone ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {onLogPortion ? (
                <Button variant="none"
                  type="button"
                  disabled={isActing}
                  onClick={() => void onLogPortion(meal.id, portion)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2.5 text-xs font-semibold text-accent-foreground disabled:opacity-50 dark:text-black"
                >
                  <Check className="size-3.5" />
                  {portion === 1
                    ? 'Ate'
                    : portion === 0.5
                      ? 'Half'
                      : `Ate ${Math.round(portion * 100)}%`}
                </Button>
              ) : null}
              {onHalf ? (
                <Button variant="none"
                  type="button"
                  disabled={isActing}
                  onClick={() => void onHalf(meal.id)}
                  className="inline-flex items-center justify-center rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                >
                  Half Portion
                </Button>
              ) : null}
              {onSkip ? (
                <Button variant="none"
                  type="button"
                  disabled={isActing}
                  onClick={() => void onSkip(meal.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                >
                  <SkipForward className="size-3.5" />
                  Skipped
                </Button>
              ) : null}
              {onReplace && meal.canSwap !== false ? (
                <Button variant="none"
                  type="button"
                  disabled={isActing}
                  onClick={() => onReplace(meal.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-xs font-semibold text-accent hover:bg-muted disabled:opacity-50"
                >
                  <Replace className="size-3.5" />
                  Replace
                </Button>
              ) : null}
              {onCustomFood && meal.canSwap !== false ? (
                <Button variant="none"
                  type="button"
                  disabled={isActing}
                  onClick={() => onCustomFood(meal.id)}
                  className="inline-flex items-center justify-center rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
                >
                  Custom Food
                </Button>
              ) : null}
              <Button variant="none"
                type="button"
                disabled={isActing}
                onClick={() => setNotesOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
              >
                <NotebookPen className="size-3.5" />
                Add Note
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <MealNotesDialog
        open={notesOpen}
        mealName={meal.name}
        isSubmitting={isActing}
        onClose={() => setNotesOpen(false)}
        onSave={(notes) => {
          setNotesOpen(false);
          if (onLogPortion) void onLogPortion(meal.id, portion, notes || undefined);
        }}
      />
    </article>
  );
}
