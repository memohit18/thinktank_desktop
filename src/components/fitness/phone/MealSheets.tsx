'use client';

import { useState } from 'react';
import { Field, PhoneButton, Segments } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import type { MealItem } from '@/lib/fitness/meals/types';

const PORTIONS = [
  { value: 0.25, label: '¼' },
  { value: 0.5, label: '½' },
  { value: 0.75, label: '¾' },
  { value: 1, label: 'All of it' },
];

/** The "…" of a meal: other portions and a note. */
export function PortionSheet({
  meal,
  isSubmitting,
  onClose,
  onSave,
}: {
  meal: MealItem;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (portion: number, notes?: string) => void | Promise<void>;
}) {
  const [portion, setPortion] = useState(1);
  const [notes, setNotes] = useState('');
  return (
    <PhoneSheet
      title={meal.name}
      onClose={onClose}
      footer={
        <PhoneButton
          disabled={isSubmitting}
          onClick={() =>
            onSave(portion, portion === 1 ? notes.trim() || undefined : undefined)
          }
        >
          {isSubmitting ? 'Saving' : 'Save as eaten'}
        </PhoneButton>
      }
    >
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
          rows={3}
          placeholder="Feeling full, swapped sides"
          value={notes}
          onChange={setNotes}
        />
      ) : null}
    </PhoneSheet>
  );
}
