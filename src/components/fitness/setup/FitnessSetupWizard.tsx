'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import FitnessApiErrorState from '@/components/fitness/FitnessApiErrorState';
import FitnessSetupShell, {
  SetupMobileHeader,
} from '@/components/fitness/setup/FitnessSetupShell';
import FitnessProfileView from '@/components/fitness/FitnessProfileView';
import FitnessModuleShell from '@/components/fitness/FitnessModuleShell';
import NewPlanChoice from '@/components/fitness/setup/NewPlanChoice';
import ProgressHeader from '@/components/fitness/setup/ProgressHeader';
import StepNavigation from '@/components/fitness/setup/StepNavigation';
import ActivityStep from '@/components/fitness/setup/steps/ActivityStep';
import AllergyStep from '@/components/fitness/setup/steps/AllergyStep';
import BasicInfoStep from '@/components/fitness/setup/steps/BasicInfoStep';
import DietStep from '@/components/fitness/setup/steps/DietStep';
import GoalStep from '@/components/fitness/setup/steps/GoalStep';
import ProcessingStep from '@/components/fitness/setup/steps/ProcessingStep';
import ReviewStep from '@/components/fitness/setup/steps/ReviewStep';
import SuccessStep from '@/components/fitness/setup/steps/SuccessStep';
import WelcomeStep from '@/components/fitness/setup/steps/WelcomeStep';
import PhoneProfile from '@/components/fitness/phone/PhoneProfile';
import PhoneSetup, { SkipHeader } from '@/components/fitness/phone/PhoneSetup';
import { LoadingCards } from '@/components/phone/kit';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import { useToast } from '@/components/ui/Toast';
import { useFitnessSetup } from '@/hooks/useFitnessSetup';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { FITNESS_SETUP_STEPS } from '@/lib/fitness/constants';
import { isMissingFitnessProfileError } from '@/lib/fitness/fitnessResponse';
import { getInitialFitnessSetupValues, hasCompletedFitnessOnboarding } from '@/lib/fitness/profileMapper';
import { toFitnessProfilePayload } from '@/lib/fitness/schemas/fitness.schema';
import { clearFoodPreferencesDraft } from '@/lib/fitness/food/foodPreferencesStorage';
import {
  EMPTY_FITNESS_SETUP_VALUES,
  readFitnessSetupDraft,
} from '@/lib/fitness/setupStorage';
import type { FitnessSetupStepId } from '@/lib/fitness/types';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useCreateFitnessProfileMutation,
  useDeleteFitnessProfileMutation,
  useGetFitnessProfileQuery,
  useGetFitnessGoalsQuery,
  useUpdateFitnessProfileMutation,
} from '@/lib/services/fitnessApi';
import { useGenerateWorkoutPlanMutation } from '@/lib/services/workoutApi';

export default function FitnessSetupWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEditMode = searchParams.get('mode') === 'edit';
  const { showToast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasHydratedProfile, setHasHydratedProfile] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isEditingWizard, setIsEditingWizard] = useState(false);
  // Phones: a step opened from the review goes straight back to it.
  const [cameFromReview, setCameFromReview] = useState(false);
  const [wantsNewPlan, setWantsNewPlan] = useState(false);
  const isPhone = useIsMobileNav();

  const [savedProfileId, setSavedProfileId] = useState<string | null>(null);

  const {
    data: profile,
    isLoading: isProfileLoading,
    isFetching: isProfileFetching,
    isError: isProfileError,
    error: profileError,
    refetch: refetchProfile,
  } = useGetFitnessProfileQuery();

  const profileIsMissing = isMissingFitnessProfileError(profileError);
  const profileIsComplete = hasCompletedFitnessOnboarding(profile);

  const {
    data: fitnessGoals = [],
    isLoading: isGoalsLoading,
    isError: isGoalsError,
    refetch: refetchGoals,
  } = useGetFitnessGoalsQuery();

  const [createProfile, { isLoading: isCreating }] =
    useCreateFitnessProfileMutation();
  const [updateProfile, { isLoading: isUpdating }] =
    useUpdateFitnessProfileMutation();
  const [deleteProfile, { isLoading: isDeleting }] =
    useDeleteFitnessProfileMutation();

  const [generateWorkoutPlan] = useGenerateWorkoutPlanMutation();

  const setup = useFitnessSetup();

  const {
    form,
    currentStep,
    currentStepIndex,
    progressPercent,
    stepErrors,
    goNext,
    goPrevious,
    goToStep,
    clearDraft,
    isFirstStep,
    isLastStep,
  } = setup;

  const isFirstEditStep = Boolean(
    isEditingWizard && profileIsComplete && currentStep === 'basic-info',
  );

  useEffect(() => {
    if (isProfileLoading || isProfileFetching || hasHydratedProfile) return;

    if (isProfileError && !profileIsMissing) {
      setHasHydratedProfile(true);
      return;
    }

    if (profileIsComplete && !isEditMode) {
      setIsRedirecting(true);
      router.replace('/fitness/transformation');
      return;
    }

    if (profile?.id) {
      setSavedProfileId(profile.id);
    }

    const draft = readFitnessSetupDraft();

    if (profile) {
      form.reset(getInitialFitnessSetupValues(profile));
    } else if (draft) {
      form.reset({
        ...EMPTY_FITNESS_SETUP_VALUES,
        ...draft.values,
      });
      goToStep(draft.step);
    }

    setHasHydratedProfile(true);
  }, [
    form,
    goToStep,
    hasHydratedProfile,
    isProfileFetching,
    isProfileLoading,
    isEditMode,
    profile,
    profileIsComplete,
    router,
    isProfileError,
    profileIsMissing,
  ]);

  async function handleSubmit() {
    const isValid = setup.validateCurrentStep();
    if (!isValid) return;

    const payload = toFitnessProfilePayload(form.getValues(), true);
    // Saving the profile keeps the current workouts.
    const changesTraining =
      payload.workoutDaysPerWeek !== profile?.workoutDaysPerWeek ||
      payload.workoutExperience !== profile?.workoutExperience ||
      payload.workoutMode !== (profile?.workoutMode ?? 'gym') ||
      [...payload.equipmentAvailable].sort().join() !==
        [...(profile?.equipmentAvailable ?? [])].sort().join();
    setIsProcessing(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 3500));

      if (savedProfileId || profile?.id) {
        await updateProfile(payload).unwrap();
      } else {
        const created = await createProfile(payload).unwrap();
        setSavedProfileId(created.id);
      }

      let newPlanError: unknown = null;
      if (wantsNewPlan) {
        try {
          await generateWorkoutPlan().unwrap();
        } catch (error) {
          newPlanError = error;
        }
      }

      clearDraft();
      setWantsNewPlan(false);
      setIsProcessing(false);
      setIsSuccess(true);
      if (newPlanError) {
        const reason = getApiErrorMessage(newPlanError, 'Please try again.');
        showToast(
          `Profile saved, but your workouts did not change. ${reason} You can make a new plan in Train.`,
          'error',
        );
        return;
      }
      if (wantsNewPlan) {
        showToast('Profile saved and new workout plan made.');
        return;
      }
      showToast(
        isEditMode
          ? changesTraining
            ? 'Profile updated. For workouts that match, make a new workout plan in Train.'
            : 'Fitness profile updated successfully.'
          : 'Fitness profile saved successfully.',
      );
    } catch (error) {
      setIsProcessing(false);
      showToast(
        getApiErrorMessage(error, 'Failed to save your fitness profile.'),
        'error',
      );
    }
  }

  async function handleDeleteProfile() {
    try {
      await deleteProfile().unwrap();
      setSavedProfileId(null);
      setIsEditingWizard(false);
      form.reset(EMPTY_FITNESS_SETUP_VALUES);
      clearDraft();
      clearFoodPreferencesDraft();
      showToast('Fitness profile and related data deleted.');
      router.replace('/fitness/setup');
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Unable to delete fitness profile.'),
        'error',
      );
    }
  }

  function handleNext() {
    if (currentStep === 'welcome') {
      goNext();
      return;
    }

    if (isLastStep) {
      void handleSubmit();
      return;
    }

    goNext();
  }

  function handleStartEdit(step: FitnessSetupStepId = 'basic-info') {
    setIsEditingWizard(true);
    setCameFromReview(false);
    goToStep(step);
  }

  function handleExitEditWizard() {
    if (profile) {
      form.reset(getInitialFitnessSetupValues(profile));
    }
    setWantsNewPlan(false);
    setIsEditingWizard(false);
  }

  function handlePrevious() {
    if (!isEditingWizard || !profileIsComplete) {
      goPrevious();
      return;
    }

    const previousStep = FITNESS_SETUP_STEPS[currentStepIndex - 1];

    if (!previousStep || previousStep.id === 'welcome') {
      handleExitEditWizard();
      return;
    }

    goPrevious();
  }

  // Editing one answer on a phone skips the other steps.
  const isSingleStep =
    (isEditingWizard || cameFromReview) && currentStep !== 'review';

  function handlePhoneNext() {
    if (isSingleStep) {
      if (setup.validateCurrentStep()) {
        setCameFromReview(false);
        goToStep('review');
      }
      return;
    }
    handleNext();
  }

  function handlePhoneBack() {
    if (cameFromReview) {
      setCameFromReview(false);
      goToStep('review');
    } else if (isEditingWizard) {
      handleExitEditWizard();
    } else {
      goPrevious();
    }
  }

  // Saving reloads the profile. The progress screen stays up meanwhile.
  if (
    !isProcessing &&
    (isProfileLoading ||
      isProfileFetching ||
      !hasHydratedProfile ||
      isRedirecting)
  ) {
    if (isPhone) {
      const loading = <LoadingCards label="Loading your profile" />;
      return isEditMode ? (
        <FitnessModuleShell activeNav="setup">{loading}</FitnessModuleShell>
      ) : (
        <PhoneFullScreen header={<SkipHeader />}>{loading}</PhoneFullScreen>
      );
    }
    return (
      <FitnessSetupSkeleton
        message={
          isRedirecting
            ? 'Opening your transformation dashboard...'
            : 'Checking for existing profile...'
        }
      />
    );
  }

  if (isProfileError && !profileIsMissing) {
    if (isPhone) {
      return (
        <PhoneFullScreen header={<SkipHeader />}>
          <FitnessApiErrorState
            title="Your profile did not load"
            message="Check your connection and try again."
            onRetry={() => void refetchProfile()}
          />
        </PhoneFullScreen>
      );
    }
    return (
      <FitnessSetupShell
        currentStep={currentStep}
        progressPercent={progressPercent}
        footer={<div />}
      >
        <FitnessApiErrorState
          title="Could not load fitness profile"
          message="Your fitness profile could not be loaded. Retry when your connection is available."
          onRetry={() => void refetchProfile()}
        />
      </FitnessSetupShell>
    );
  }

  if (profileIsComplete && isEditMode && !isEditingWizard && profile) {
    const ProfileView = isPhone ? PhoneProfile : FitnessProfileView;
    return (
      <FitnessModuleShell activeNav="setup">
        <ProfileView
          profile={profile}
          isDeleting={isDeleting}
          onEdit={handleStartEdit}
          onDelete={handleDeleteProfile}
        />
      </FitnessModuleShell>
    );
  }

  if (isProcessing) {
    if (isPhone) return <ProcessingStep isSlow={wantsNewPlan} />;
    return (
      <FitnessSetupShell
        currentStep={currentStep}
        progressPercent={100}
        footer={<div />}
      >
        <ProcessingStep isSlow={wantsNewPlan} />
      </FitnessSetupShell>
    );
  }

  if (isSuccess) {
    const success = (
      <SuccessStep
        onContinue={() => {
          if (isEditMode) {
            setIsSuccess(false);
            setIsEditingWizard(false);
            void refetchProfile();
            return;
          }

          router.replace(
            isPhone ? '/fitness/dashboard' : '/fitness/transformation',
          );
        }}
      />
    );
    if (isPhone) return success;
    return (
      <FitnessSetupShell
        currentStep={currentStep}
        progressPercent={100}
        footer={<div />}
      >
        {success}
      </FitnessSetupShell>
    );
  }

  const newPlanChoice = (
    <NewPlanChoice checked={wantsNewPlan} onChange={setWantsNewPlan} />
  );

  if (isPhone) {
    let nextLabel = 'Next';
    if (currentStep === 'welcome') nextLabel = 'Get started';
    else if (isLastStep) nextLabel = 'Generate my plan';
    else if (isSingleStep) nextLabel = 'Review and save';
    return (
      <PhoneSetup
        form={form}
        step={currentStep}
        errors={stepErrors}
        goals={fitnessGoals}
        isGoalsLoading={isGoalsLoading}
        isGoalsError={isGoalsError}
        onRetryGoals={() => void refetchGoals()}
        nextLabel={nextLabel}
        newPlanChoice={newPlanChoice}
        isSubmitting={isCreating || isUpdating}
        onBack={handlePhoneBack}
        onNext={handlePhoneNext}
        onEditStep={(step) => {
          setCameFromReview(true);
          goToStep(step);
        }}
      />
    );
  }

  return (
    <FitnessSetupShell
      currentStep={currentStep}
      progressPercent={progressPercent}
      footer={
        <StepNavigation
          showPrevious={!isFirstStep || isFirstEditStep}
          showNext
          previousLabel={isFirstEditStep ? 'Back to profile' : 'Previous'}
          nextLabel={
            currentStep === 'welcome'
              ? 'Get Started'
              : isLastStep
                ? 'Generate AI Plan'
                : 'Next'
          }
          isSubmitting={isCreating || isUpdating}
          onPrevious={handlePrevious}
          onNext={handleNext}
        />
      }
    >
      <SetupMobileHeader />
      <ProgressHeader currentStep={currentStep} />

      {isEditingWizard && profile ? (
        <div className="mb-4 rounded-xl border border-accent/20 bg-accent/5 px-4 py-3 text-sm text-foreground">
          Editing your saved fitness profile.
        </div>
      ) : null}

      <div className="rounded-2xl border border-border/70 bg-card/50 p-4 sm:p-6">
        {currentStep === 'welcome' ? <WelcomeStep /> : null}
        {currentStep === 'basic-info' ? (
          <BasicInfoStep form={form} errors={stepErrors} />
        ) : null}
        {currentStep === 'activity' ? (
          <ActivityStep form={form} error={stepErrors.activityLevel} />
        ) : null}
        {currentStep === 'goal' ? (
          <GoalStep
            form={form}
            goals={fitnessGoals}
            isLoading={isGoalsLoading}
            isError={isGoalsError}
            onRetry={() => void refetchGoals()}
            error={stepErrors.physiqueGoalId ?? stepErrors.fitnessGoal}
          />
        ) : null}
        {currentStep === 'diet' ? (
          <DietStep form={form} errors={stepErrors} />
        ) : null}
        {currentStep === 'allergy' ? (
          <AllergyStep form={form} error={stepErrors.allergies} />
        ) : null}
        {currentStep === 'review' ? (
          <ReviewStep
            values={form.getValues()}
            physiqueGoals={fitnessGoals}
            onEdit={goToStep}
            newPlanChoice={newPlanChoice}
          />
        ) : null}
      </div>
    </FitnessSetupShell>
  );
}

function FitnessSetupSkeleton({ message = 'Loading setup...' }: { message?: string }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] animate-pulse">
      <div className="hidden w-56 border-r border-border bg-card/50 lg:block" />
      <div className="flex-1 space-y-6 p-8">
        <p className="text-sm text-muted-foreground">{message}</p>
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-3 w-full rounded-full bg-muted" />
        <div className="h-64 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
