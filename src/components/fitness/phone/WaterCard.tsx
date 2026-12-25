'use client';

import { Undo2 } from 'lucide-react';
import { Bar, Card, PhoneButton, SMALL_CLASS, TITLE_CLASS } from '@/components/phone/kit';
import { useHydration } from '@/hooks/useHydration';

const QUICK_ADDS = [250, 500];

const litres = (ml: number) => String(Number((ml / 1000).toFixed(1)));

type WaterCardProps = {
  currentMl: number;
  goalMl: number;
  /** Runs after water was added, so scores can refresh. */
  onChange?: () => void;
};

export default function WaterCard({
  currentMl,
  goalMl,
  onChange,
}: WaterCardProps) {
  const { add, isLogging, lastEntry, isUndoing, undoLast } = useHydration();
  const left = Math.max(goalMl - currentMl, 0);

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold leading-[22px]">Water</h2>
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            {left ? `${litres(left)} L to go` : 'Goal reached'}
          </p>
        </div>
        <p className={TITLE_CLASS}>
          {litres(currentMl)} of {litres(goalMl)} L
        </p>
      </div>
      <Bar label="Water" value={currentMl} max={goalMl} />
      <div className="flex gap-2">
        {QUICK_ADDS.map((amount) => (
          <PhoneButton
            key={amount}
            tone="soft"
            size="sm"
            className="flex-1"
            disabled={isLogging}
            onClick={async () => {
              if (await add(amount)) onChange?.();
            }}
          >
            +{amount} ml
          </PhoneButton>
        ))}
        {lastEntry ? (
          <PhoneButton
            tone="soft"
            size="sm"
            icon={Undo2}
            className="flex-1"
            disabled={isLogging || isUndoing}
            aria-label={`Undo last ${lastEntry.amountMl} ml`}
            onClick={async () => {
              await undoLast();
              onChange?.();
            }}
          >
            Undo
          </PhoneButton>
        ) : null}
      </div>
    </Card>
  );
}
