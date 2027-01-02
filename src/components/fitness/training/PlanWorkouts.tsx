'use client';

import { useState } from 'react';
import { ArrowLeftRight, ChevronRight } from 'lucide-react';
import SwapSheet from '@/components/fitness/training/SwapSheet';
import { RoundButton, SMALL_CLASS, TITLE_CLASS } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { canSwap, describeTarget } from '@/lib/fitness/workout/training';
import { useGetActiveWorkoutQuery } from '@/lib/services/workoutApi';

/** The workouts of the current plan, from the same data as the Train tab. */
export default function PlanWorkouts() {
  const { data: plan } = useGetActiveWorkoutQuery();
  const [dayId, setDayId] = useState<string | null>(null);
  const [swapId, setSwapId] = useState<string | null>(null);
  const day = plan?.days.find(({ id }) => id === dayId);
  const swapping = day?.exercises.find(({ id }) => id === swapId);

  if (!plan?.days.length) return null;
  return (
    <section aria-label="Your workouts" className="flex flex-col gap-2.5">
      <h2 className={TITLE_CLASS}>Your workouts</h2>
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
        {plan.days.map((item) => (
          <li key={item.id} className="max-md:last:odd:col-span-2">
            <button
              type="button"
              onClick={() => setDayId(item.id)}
              className="flex h-full min-h-28 w-full flex-col justify-between gap-2 rounded-[1.375rem] bg-card p-3.5 text-left"
            >
              <span
                className={`flex w-full items-center justify-between gap-2 text-muted-foreground ${SMALL_CLASS}`}
              >
                Day {item.dayNumber}
                <ChevronRight className="size-4" aria-hidden />
              </span>
              <span>
                <span className="block break-words text-[15px] font-semibold leading-5">
                  {item.label || 'Workout'}
                </span>
                <span className={`block text-muted-foreground ${SMALL_CLASS}`}>
                  {item.exercises.length} exercises
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {swapping ? (
        <SwapSheet exercise={swapping} onClose={() => setSwapId(null)} />
      ) : day ? (
        <PhoneSheet
          title={day.label || `Day ${day.dayNumber}`}
          onClose={() => setDayId(null)}
        >
          <ul aria-label="Exercises" className="grid gap-2.5">
            {day.exercises.map((exercise) => (
              <li
                key={exercise.id}
                className="flex items-center justify-between gap-3 rounded-[1.25rem] bg-muted p-3.5"
              >
                <span className="min-w-0">
                  <span className="block break-words text-[15px] font-semibold leading-5">
                    {exercise.name}
                  </span>
                  <span
                    className={`block text-muted-foreground ${SMALL_CLASS}`}
                  >
                    {describeTarget(exercise)}
                  </span>
                </span>
                {canSwap(exercise) ? (
                  <RoundButton
                    icon={ArrowLeftRight}
                    label={`Swap ${exercise.name}`}
                    tone="card"
                    debounce={false}
                    onClick={() => setSwapId(exercise.id)}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        </PhoneSheet>
      ) : null}
    </section>
  );
}
