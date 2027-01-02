'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import TrainingPlace from '@/components/fitness/training/TrainingPlace';
import { Chips, PhoneButton, SMALL_CLASS } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { useToast } from '@/components/ui/Toast';
import { WORKOUT_DAYS_OPTIONS } from '@/lib/fitness/constants';
import type { FitnessProfile } from '@/lib/fitness/types';
import {
  useGetFitnessProfileQuery,
  useUpdateFitnessProfileMutation,
} from '@/lib/services/fitnessApi';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';

type NewPlanSheetProps = {
  onClose: () => void;
  /** Makes the plan from the saved profile. */
  onGenerate: () => Promise<boolean>;
};

/** Check the training choices, then replace the workout plan. */
export default function NewPlanSheet(props: NewPlanSheetProps) {
  const { data: profile, isLoading } = useGetFitnessProfileQuery();
  if (profile) return <PlanForm profile={profile} {...props} />;
  return (
    <PhoneSheet title="New workout plan" onClose={props.onClose}>
      <p role="status" className="py-3 text-sm text-muted-foreground">
        {isLoading ? 'Loading' : 'Your profile did not load. Please try again.'}
      </p>
    </PhoneSheet>
  );
}

function PlanForm({
  profile,
  onClose,
  onGenerate,
}: NewPlanSheetProps & { profile: FitnessProfile }) {
  const { showToast } = useToast();
  const [updateProfile] = useUpdateFitnessProfileMutation();
  const [days, setDays] = useState(profile.workoutDaysPerWeek);
  const [mode, setMode] = useState(profile.workoutMode ?? 'gym');
  const [equipment, setEquipment] = useState(profile.equipmentAvailable ?? []);
  const [isMaking, setIsMaking] = useState(false);

  const makePlan = async () => {
    setIsMaking(true);
    try {
      // Without `onboardingCompleted`, so the meal plan stays as it is.
      await updateProfile({
        workoutDaysPerWeek: days,
        workoutMode: mode,
        equipmentAvailable: equipment,
      }).unwrap();
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Could not save your choices.'),
        'error',
      );
      setIsMaking(false);
      return;
    }
    const ok = await onGenerate();
    setIsMaking(false);
    if (ok) onClose();
  };

  return (
    <PhoneSheet
      title="New workout plan"
      onClose={onClose}
      footer={
        <PhoneButton icon={Sparkles} disabled={isMaking} onClick={makePlan}>
          {isMaking ? 'Making your plan' : 'Replace my plan'}
        </PhoneButton>
      }
    >
      <p className="text-sm leading-[21px] text-muted-foreground">
        This replaces your current workouts. Your workout history and your meals
        stay.
      </p>
      <fieldset disabled={isMaking} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className={`font-semibold ${SMALL_CLASS}`}>Workout days a week</p>
          <Chips
            label="Workout days a week"
            options={WORKOUT_DAYS_OPTIONS.map((value) => ({
              value,
              label: String(value),
            }))}
            value={days}
            onChange={setDays}
          />
        </div>
        <TrainingPlace
          on="card"
          mode={mode}
          equipment={equipment}
          onModeChange={setMode}
          onEquipmentChange={setEquipment}
        />
      </fieldset>
    </PhoneSheet>
  );
}
