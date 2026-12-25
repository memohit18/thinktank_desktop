'use client';
import Button from '@/components/ui/Button';

import { Droplets } from 'lucide-react';
import CompletionRing from '@/components/fitness/execution/CompletionRing';
import UndoWaterButton from '@/components/fitness/execution/UndoWaterButton';
import { formatLiters } from '@/lib/fitness/formatLiters';

type HydrationWidgetProps = {
  amountMl: number;
  goalMl: number;
  isLogging?: boolean;
  onAdd: (amountMl: number) => void | Promise<boolean>;
  compact?: boolean;
};

const QUICK_ADDS = [250, 500, 750] as const;

export default function HydrationWidget({
  amountMl,
  goalMl,
  isLogging = false,
  onAdd,
  compact = false,
}: HydrationWidgetProps) {
  const liters = formatLiters(amountMl);
  const goalLiters = formatLiters(goalMl);

  if (compact) {
    return (
      <section
        aria-label="Water"
        className="rounded-2xl border border-border bg-card p-3 lg:hidden"
      >
        <div className="mb-2 flex items-center gap-2">
          <Droplets className="size-4 text-accent" />
          <p className="text-xs font-semibold text-foreground">
            {liters} / {goalLiters}L
          </p>
          <UndoWaterButton disabled={isLogging} className="-my-2 ml-auto" />
        </div>
        <div className="flex gap-1.5">
          {QUICK_ADDS.map((amount) => (
            <Button variant="none"
              key={amount}
              type="button"
              disabled={isLogging}
              onClick={() => void onAdd(amount)}
              className="flex-1 rounded-lg border border-border bg-muted/40 px-2 py-2.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
            >
              +{amount}ml
            </Button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <Droplets className="size-4 text-accent" />
        <h3 className="text-sm font-semibold text-foreground">Water Tracker</h3>
      </div>
      <div className="flex items-center gap-4">
        <CompletionRing
          value={amountMl / 1000}
          displayValue={liters}
          max={goalMl / 1000 || 3.5}
          size={88}
          label="L"
          sublabel={`${liters} / ${goalLiters}L`}
        />
        <div className="flex flex-1 flex-col gap-2">
          {QUICK_ADDS.map((amount) => (
            <Button variant="none"
              key={amount}
              type="button"
              disabled={isLogging}
              onClick={() => void onAdd(amount)}
              className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              +{amount}ml
            </Button>
          ))}
          <UndoWaterButton disabled={isLogging} />
        </div>
      </div>
    </section>
  );
}
