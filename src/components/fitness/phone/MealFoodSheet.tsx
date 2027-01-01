'use client';

import { useState } from 'react';
import { ArrowLeftRight, Ban, Undo2 } from 'lucide-react';
import { Field, PhoneButton, Segments, Stats, Tag } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { formatMealAmount } from '@/lib/fitness/meals/mealAmount';
import type { MealItem } from '@/lib/fitness/meals/types';

const PORTIONS = [
  { value: 0.25, label: '¼' },
  { value: 0.5, label: '½' },
  { value: 0.75, label: '¾' },
  { value: 1, label: 'All of it' },
];

const DONE_LABELS: Record<string, string> = {
  completed: 'Eaten',
  partial: 'Partly eaten',
  skipped: 'Skipped',
  replaced: 'Ate something else',
};

/** One food of a meal: what is in it, and every way to log it. */
export default function MealFoodSheet({
  food,
  isActing,
  onClose,
  onSave,
  onSkip,
  onUndo,
  onSomethingElse,
}: {
  food: MealItem;
  isActing: boolean;
  onClose: () => void;
  onSave: (portion: number, notes?: string) => Promise<void>;
  onSkip: () => Promise<void>;
  onUndo: () => Promise<void>;
  onSomethingElse: () => void;
}) {
  const [portion, setPortion] = useState(1);
  const [notes, setNotes] = useState('');
  const doneLabel = DONE_LABELS[food.status];

  return (
    <PhoneSheet
      title={food.name}
      onClose={onClose}
      footer={
        doneLabel ? (
          <PhoneButton
            tone="soft"
            icon={Undo2}
            disabled={isActing}
            onClick={onUndo}
          >
            {food.isExtra ? 'Remove' : 'Undo'}
          </PhoneButton>
        ) : (
          <PhoneButton
            disabled={isActing}
            onClick={() =>
              onSave(
                portion,
                portion === 1 ? notes.trim() || undefined : undefined,
              )
            }
          >
            {isActing ? 'Saving' : 'Save as eaten'}
          </PhoneButton>
        )
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {doneLabel ? (
          <Tag tone={food.status === 'skipped' ? 'soft' : 'good'}>
            {doneLabel}
          </Tag>
        ) : null}
        <Tag>{formatMealAmount(food.quantity ?? 1, food.servingSize)}</Tag>
        {food.insteadOf ? <Tag>Instead of {food.insteadOf}</Tag> : null}
      </div>
      <Stats
        on="soft"
        columns={2}
        items={[
          { label: 'Calories', value: `${Math.round(food.calories)} kcal` },
          { label: 'Protein', value: `${Math.round(food.protein)} g` },
          { label: 'Carbs', value: `${Math.round(food.carbs)} g` },
          { label: 'Fats', value: `${Math.round(food.fats)} g` },
        ]}
      />
      {doneLabel ? null : (
        <>
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-semibold">How much did you eat?</p>
            <Segments
              label="Portion"
              options={PORTIONS}
              value={portion}
              onChange={setPortion}
            />
          </div>
          {/* The server only keeps a note on a meal that was eaten in full. */}
          {portion === 1 ? (
            <Field
              label="Note"
              placeholder="Feeling full, swapped sides"
              value={notes}
              onChange={setNotes}
            />
          ) : null}
          <div className="flex gap-2">
            <PhoneButton
              tone="soft"
              size="sm"
              icon={Ban}
              className="min-h-11 flex-1"
              disabled={isActing}
              onClick={onSkip}
            >
              Skip it
            </PhoneButton>
            {food.canSwap !== false ? (
              <PhoneButton
                tone="soft"
                size="sm"
                icon={ArrowLeftRight}
                className="min-h-11 flex-[1.6]"
                debounce={false}
                disabled={isActing}
                onClick={onSomethingElse}
              >
                Ate something else
              </PhoneButton>
            ) : null}
          </div>
        </>
      )}
    </PhoneSheet>
  );
}
