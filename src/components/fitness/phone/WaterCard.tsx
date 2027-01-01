'use client';

import { Minus, Plus } from 'lucide-react';
import { Card, CARD_TITLE_CLASS, PhoneButton } from '@/components/phone/kit';
import { useHydration } from '@/hooks/useHydration';

const GLASS_ML = 250;

const litres = (ml: number) => String(Number((ml / 1000).toFixed(2)));

type WaterCardProps = {
  currentMl: number;
  goalMl: number;
  /** Runs after water was added or removed, so scores can refresh. */
  onChange?: () => void;
};

export default function WaterCard({
  currentMl,
  goalMl,
  onChange,
}: WaterCardProps) {
  const { add, isLogging, lastEntry, isUndoing, undoLast } = useHydration();
  const isBusy = isLogging || isUndoing;

  return (
    <Card className="flex items-center justify-between gap-3 py-2.5 pr-2.5">
      <div className="min-w-0">
        <h2 className={CARD_TITLE_CLASS}>Water</h2>
        <p className="text-[13px] leading-5 text-muted-foreground">
          <span className="text-[17px] font-bold text-foreground">
            {litres(currentMl)}
          </span>{' '}
          of {litres(goalMl)} L
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        {/* The server removes whole entries, so this takes back the last one. */}
        <PhoneButton
          tone="soft"
          icon={Minus}
          disabled={!lastEntry || isBusy}
          aria-label={
            lastEntry ? `Remove last ${lastEntry.amountMl} ml` : 'Remove water'
          }
          onClick={async () => {
            await undoLast();
            onChange?.();
          }}
        />
        <PhoneButton
          tone="soft"
          icon={Plus}
          disabled={isBusy}
          aria-label={`Add ${GLASS_ML} ml`}
          onClick={async () => {
            if (await add(GLASS_ML)) onChange?.();
          }}
        >
          {GLASS_ML} ml
        </PhoneButton>
      </div>
    </Card>
  );
}
