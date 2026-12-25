'use client';

import FitnessModuleShell from '@/components/fitness/FitnessModuleShell';
import PhonePlan from '@/components/fitness/phone/PhonePlan';
import PhonePlanStart from '@/components/fitness/phone/PhonePlanStart';
import FitnessApiErrorState from '@/components/fitness/FitnessApiErrorState';
import LoadingSkeleton from '@/components/fitness/transformation/LoadingSkeleton';
import TransformationDashboard from '@/components/fitness/transformation/TransformationDashboard';
import TransformationErrorState from '@/components/fitness/transformation/TransformationErrorState';
import TransformationGenerateView from '@/components/fitness/transformation/TransformationGenerateView';
import { LoadingCards } from '@/components/phone/kit';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { useTransformation } from '@/hooks/useTransformation';
import { useGetFitnessProfileQuery } from '@/lib/services/fitnessApi';

export default function TransformationPage() {
  const isPhone = useIsMobileNav();
  const {
    transformation,
    history,
    historyMeta,
    isLoading,
    isFetching,
    isHistoryLoading,
    isError,
    hasTransformation,
    isGenerating,
    generate,
    regenerate,
    refetch,
  } = useTransformation();

  const { data: profile, isError: isProfileError } = useGetFitnessProfileQuery();

  if (isLoading) {
    return (
      <FitnessModuleShell activeNav="transformation">
        {isPhone ? (
          <LoadingCards label="Loading your plan" />
        ) : (
          <LoadingSkeleton />
        )}
      </FitnessModuleShell>
    );
  }

  if (isError) {
    return (
      <FitnessModuleShell activeNav="transformation">
        {isPhone ? (
          <FitnessApiErrorState
            title="Your plan did not load"
            message="Check your connection and try again."
            isRetrying={isFetching}
            onRetry={() => void refetch()}
          />
        ) : (
          <TransformationErrorState
            isFetching={isFetching}
            onRetry={() => void refetch()}
          />
        )}
      </FitnessModuleShell>
    );
  }

  if (!hasTransformation || !transformation) {
    const GenerateView = isPhone ? PhonePlanStart : TransformationGenerateView;
    return (
      <FitnessModuleShell activeNav="transformation">
        <GenerateView
          profile={isProfileError ? null : profile}
          isGenerating={isGenerating}
          onGenerate={() => void generate()}
        />
      </FitnessModuleShell>
    );
  }

  const Dashboard = isPhone ? PhonePlan : TransformationDashboard;

  return (
    <FitnessModuleShell activeNav="transformation">
      <Dashboard
        transformation={transformation}
        history={history}
        historyMeta={historyMeta}
        isHistoryLoading={isHistoryLoading}
        workoutDaysPerWeek={
          profile?.workoutDaysPerWeek && profile.workoutDaysPerWeek > 0
            ? profile.workoutDaysPerWeek
            : undefined
        }
        isRegenerating={isGenerating}
        onRegenerate={() => void regenerate()}
      />
    </FitnessModuleShell>
  );
}
