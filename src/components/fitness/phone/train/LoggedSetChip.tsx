'use client';

import { Field, PhoneButton } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { useSetEditor } from '@/hooks/useSetEditor';
import type { WorkoutSetLog } from '@/lib/fitness/workout/types';

/** A logged set. Tapping it opens a sheet to correct it. */
export default function LoggedSetChip({
  set,
  exerciseId,
  durationBased,
  disabled,
}: {
  set: WorkoutSetLog;
  exerciseId: string;
  durationBased: boolean;
  disabled: boolean;
}) {
  const editor = useSetEditor({ set, exerciseId, durationBased, disabled });
  const reps = set.reps ?? '–';
  const text = durationBased
    ? `${reps} min`
    : set.weightKg
      ? `${set.weightKg} kg × ${reps}`
      : `${reps} reps`;

  return (
    <li className="flex flex-1">
      <button
        type="button"
        disabled={!editor.canEdit}
        aria-label={`Edit ${editor.label.toLowerCase()}, ${text}`}
        onClick={editor.startEditing}
        className="min-h-10 w-full whitespace-nowrap rounded-xl bg-accent px-2.5 text-[13px] font-semibold text-accent-foreground disabled:cursor-default"
      >
        {text}
      </button>

      {editor.editing ? (
        <PhoneSheet
          title={`Edit ${editor.label.toLowerCase()}`}
          onClose={editor.stopEditing}
        >
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (editor.isValid && !editor.isLoading) void editor.save();
            }}
          >
            {durationBased ? null : (
              <Field
                label="Weight in kg"
                type="number"
                value={editor.weight}
                onChange={editor.setWeight}
              />
            )}
            <Field
              label={durationBased ? 'Minutes' : 'Reps'}
              type="number"
              value={editor.reps}
              onChange={editor.setReps}
            />
            <PhoneButton
              type="submit"
              disabled={!editor.isValid || editor.isLoading}
            >
              Save
            </PhoneButton>
          </form>
        </PhoneSheet>
      ) : null}
    </li>
  );
}
