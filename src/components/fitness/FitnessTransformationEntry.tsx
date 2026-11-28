'use client';

import FitnessOnboardingGate from '@/components/fitness/FitnessOnboardingGate';
import TransformationPage from '@/components/fitness/TransformationPage';
import FitForgeShell from '@/components/fitforge/FitForgeShell';

/** Keep-alive entry for Personal → Fitness. */
export default function FitnessTransformationEntry() {
  return (
    <FitForgeShell>
      <FitnessOnboardingGate>
        <TransformationPage />
      </FitnessOnboardingGate>
    </FitForgeShell>
  );
}
