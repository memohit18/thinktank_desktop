'use client';

import { Switch } from '@/components/phone/kit';
import { useGetActiveWorkoutQuery } from '@/lib/services/workoutApi';

type NewPlanChoiceProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** Asks before the saved answers replace the current workouts. */
export default function NewPlanChoice({
  checked,
  onChange,
}: NewPlanChoiceProps) {
  const { data: plan } = useGetActiveWorkoutQuery();
  // The server makes the first plan by itself when the profile is saved.
  if (!plan?.id) return null;

  return (
    <div className="rounded-[1.375rem] bg-card p-4">
      <Switch
        label="Make a new workout plan"
        hint="Uses these answers and replaces your current workouts. Your workout history stays."
        checked={checked}
        onChange={onChange}
      />
    </div>
  );
}
