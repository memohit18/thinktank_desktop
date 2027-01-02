'use client';

import { useState } from 'react';
import { ArrowLeftRight, PersonStanding } from 'lucide-react';
import EquipmentIcon from '@/components/fitness/training/EquipmentIcon';
import { PhoneButton, SMALL_CLASS } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { useToast } from '@/components/ui/Toast';
import { HOME_EQUIPMENT_OPTIONS } from '@/lib/fitness/constants';
import type {
  ExerciseSwap,
  WorkoutExercise,
} from '@/lib/fitness/workout/types';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useGetExerciseSwapsQuery,
  useSwapExerciseMutation,
} from '@/lib/services/workoutApi';

const describeEquipment = (equipment: ExerciseSwap['equipment']) =>
  equipment
    .map(
      (item) =>
        HOME_EQUIPMENT_OPTIONS.find(({ value }) => value === item)?.label ??
        item,
    )
    .join(', ') || 'Body weight';

/** Pick another exercise for the same muscles. It stays in the plan. */
export default function SwapSheet({
  exercise,
  onClose,
  onSwapped,
}: {
  exercise: WorkoutExercise;
  onClose: () => void;
  onSwapped?: (exercise: WorkoutExercise) => void;
}) {
  const { showToast } = useToast();
  const swaps = useGetExerciseSwapsQuery(exercise.id);
  const [swapExercise, { isLoading: isSwapping }] = useSwapExerciseMutation();
  const [picked, setPicked] = useState<string | null>(null);

  const swap = async () => {
    if (!picked) return;
    try {
      const next = await swapExercise({
        itemId: exercise.id,
        exerciseName: picked,
      }).unwrap();
      showToast(`${exercise.name} swapped for ${picked}.`);
      if (next) onSwapped?.(next);
      onClose();
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Could not swap the exercise.'),
        'error',
      );
    }
  };

  return (
    <PhoneSheet
      title="Swap exercise"
      onClose={onClose}
      footer={
        swaps.isError ? (
          <PhoneButton onClick={() => void swaps.refetch()}>
            Try again
          </PhoneButton>
        ) : (
          <PhoneButton
            icon={ArrowLeftRight}
            disabled={!picked || isSwapping}
            onClick={swap}
          >
            {isSwapping ? 'Swapping' : 'Swap'}
          </PhoneButton>
        )
      }
    >
      <p className="text-sm leading-[21px] text-muted-foreground">
        Instead of {exercise.name}, every week of this plan. Sets you already
        logged stay in your history.
      </p>
      {swaps.data?.length ? (
        <div
          role="group"
          aria-label="Other exercises"
          className="grid grid-cols-2 gap-2.5 p-1"
        >
          {swaps.data.map(({ name, equipment }) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === picked}
              disabled={isSwapping}
              onClick={() => setPicked(name)}
              className="flex min-h-32 min-w-0 flex-col justify-between gap-2 rounded-[1.25rem] bg-muted p-3.5 text-left transition-colors aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {equipment[0] ? (
                <EquipmentIcon item={equipment[0]} />
              ) : (
                <PersonStanding
                  className="size-11"
                  strokeWidth={1.4}
                  aria-hidden
                />
              )}
              <span className="min-w-0">
                <span className="block break-words text-[15px] font-semibold leading-5">
                  {name}
                </span>
                <span className={`block opacity-75 ${SMALL_CLASS}`}>
                  {describeEquipment(equipment)}
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p role="status" className="py-3 text-sm">
          {swaps.isError
            ? 'The exercises did not load. Your plan is safe.'
            : swaps.isLoading
              ? 'Loading'
              : 'Nothing else fits your equipment.'}
        </p>
      )}
    </PhoneSheet>
  );
}
