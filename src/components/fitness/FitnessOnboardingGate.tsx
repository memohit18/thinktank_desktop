'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useOnceLoader } from '@/hooks/useOnceLoader';
import { hasCompletedFitnessOnboarding } from '@/lib/fitness/profileMapper';
import { RTK_QUERY_STABLE_CACHE } from '@/lib/services/rtkQueryDefaults';
import { useGetFitnessProfileQuery } from '@/lib/services/fitnessApi';

type FitnessOnboardingGateProps = {
  children: React.ReactNode;
  /** Setup/edit flows set this so incomplete profiles can stay on /fitness/setup. */
  allowIncomplete?: boolean;
};

/**
 * Fitness-only gate for new users.
 * Incomplete profiles are sent to /fitness/setup; completed users pass through.
 * Career and the rest of the app are not gated.
 */
export default function FitnessOnboardingGate({
  children,
  allowIncomplete = false,
}: FitnessOnboardingGateProps) {
  const router = useRouter();
  const {
    data: profile,
    isLoading,
    isUninitialized,
    isFetching,
    isError,
  } = useGetFitnessProfileQuery(undefined, RTK_QUERY_STABLE_CACHE);

  const profileIsComplete = hasCompletedFitnessOnboarding(profile);
  const isCheckingProfile =
    isUninitialized ||
    isLoading ||
    (isFetching && profile === undefined && !isError);

  const showLoader = useOnceLoader(
    'fitness-onboarding-gate',
    isCheckingProfile,
    profile !== undefined || isError,
  );

  useEffect(() => {
    if (isCheckingProfile || allowIncomplete) return;

    if (!profileIsComplete) {
      router.replace('/fitness/setup');
    }
  }, [allowIncomplete, isCheckingProfile, profileIsComplete, router]);

  if (showLoader) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!allowIncomplete && !profileIsComplete && !isCheckingProfile) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return <>{children}</>;
}
