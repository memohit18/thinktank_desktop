'use client';
import Button from '@/components/ui/Button';

import { Droplets } from 'lucide-react';
import CompletionRing from '@/components/fitness/execution/CompletionRing';
import UndoWaterButton from '@/components/fitness/execution/UndoWaterButton';
import { formatLiters } from '@/lib/fitness/formatLiters';
import type { DashboardWaterProgress } from '@/lib/fitness/dashboard/types';

type WaterTrackerProps = {
  water: DashboardWaterProgress;
  isLogging?: boolean;
  onAdd: (amountMl: number) => void | Promise<boolean>;
};

const QUICK_ADDS = [250, 500, 750] as const;

export default function WaterTracker({
  water,
  isLogging = false,
  onAdd,
}: WaterTrackerProps) {
  const liters = formatLiters(water.currentMl);
  const goalLiters = formatLiters(water.goalMl);

  return (
    <section className="rounded-xl border border-border bg-card p-3">
      <div className="mb-2 flex items-center gap-2">
        <Droplets className="size-3.5 text-accent" />
        <h3 className="text-sm font-semibold text-foreground">
          Water Progress
        </h3>
      </div>
      <div className="flex items-center gap-3">
        <CompletionRing
          value={water.currentMl / 1000}
          displayValue={liters}
          max={Math.max(0.1, water.goalMl / 1000)}
          size={72}
          label="L"
          sublabel={`${liters} / ${goalLiters}L`}
        />
        <div className="flex-1 space-y-1.5">
          <p className="text-xs text-muted-foreground">
            {water.remainingMl > 0
              ? `${formatLiters(water.remainingMl)}L remaining`
              : 'Goal reached'}
          </p>
          <div className="flex flex-wrap gap-1">
            {QUICK_ADDS.map((amount) => (
              <Button variant="none"
                key={amount}
                type="button"
                disabled={isLogging}
                onClick={() => void onAdd(amount)}
                className="rounded-lg border border-border bg-muted/40 px-2.5 py-2 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-50"
              >
                +{amount}ml
              </Button>
            ))}
          </div>
        </div>
      </div>
      <UndoWaterButton disabled={isLogging} className="mt-1 w-full" />
    </section>
  );
}
