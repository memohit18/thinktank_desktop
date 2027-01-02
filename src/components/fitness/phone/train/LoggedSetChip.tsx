'use client';

import { Field, PhoneButton } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { useSetEditor } from '@/hooks/useSetEditor';
import {
  SET_UNIT_LABELS,
  type SetUnit,
} from '@/lib/fitness/workout/exercisePrescription';
import { describeSet } from '@/lib/fitness/workout/training';
import type { WorkoutSetLog } from '@/lib/fitness/workout/types';

/** A logged set. Tapping it opens a sheet to correct it. */
export default function LoggedSetChip({
  set,
  note,
  exerciseId,
  unit,
  disabled,
}: {
  set: WorkoutSetLog;
  /** How it went, e.g. "Done". */
  note: string;
  exerciseId: string;
  unit: SetUnit;
  disabled: boolean;
}) {
  const editor = useSetEditor({ set, exerciseId, unit, disabled });
  const text = describeSet(set, unit);

  return (
    <li className="flex min-w-[6.25rem] flex-1">
      <button
        type="button"
        disabled={!editor.canEdit}
        aria-label={`Edit ${editor.label.toLowerCase()}, ${text}, ${note}`}
        onClick={editor.startEditing}
        className="flex min-h-[54px] w-full flex-col items-center justify-center whitespace-nowrap rounded-2xl bg-accent px-2 text-accent-foreground disabled:cursor-default"
      >
        <span className="text-sm font-semibold leading-[18px]">{text}</span>
        <span className="text-xs leading-4">{note}</span>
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
            {unit === 'reps' ? (
              <Field
                label="Weight in kg"
                type="number"
                value={editor.weight}
                onChange={editor.setWeight}
              />
            ) : null}
            <Field
              label={SET_UNIT_LABELS[unit]}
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
