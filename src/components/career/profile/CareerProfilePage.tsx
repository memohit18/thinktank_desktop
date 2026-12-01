'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import CareerProfileCvSection from '@/components/career/profile/CareerProfileCvSection';
import CareerProfileForm from '@/components/career/profile/CareerProfileForm';
import CareerProfileFoundationSection from '@/components/career/profile/CareerProfileFoundationSection';
import CareerProfileView from '@/components/career/profile/CareerProfileView';
import { useCareerProfile } from '@/hooks/useCareerProfile';
import {
  getInitialCareerProfileFormValues,
  hasCompletedCareerOnboarding,
} from '@/lib/career/profileMapper';

export default function CareerProfilePage() {
  const {
    profile,
    form,
    isLoading,
    isError,
    isSaving,
    refetch,
    submitProfile,
  } = useCareerProfile();
  const [editing, setEditing] = useState(false);

  if (isLoading && profile === null) {
    return (
      <CareerModuleShell activeNav="profile">
        <div className="flex min-h-[360px] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      </CareerModuleShell>
    );
  }

  if (isError && profile === null) {
    return (
      <CareerModuleShell activeNav="profile">
        <CareerApiErrorState
          title="Could not load career profile"
          message="Your career profile could not be loaded. Retry when your connection is available."
          onRetry={() => void refetch()}
        />
      </CareerModuleShell>
    );
  }

  const showForm = !hasCompletedCareerOnboarding(profile) || editing;

  return (
    <CareerModuleShell activeNav="profile">
      <div className="space-y-10">
        {showForm ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submitProfile().then((ok) => {
                if (ok) setEditing(false);
              });
            }}
          >
            <CareerProfileForm
              form={form}
              isSaving={isSaving}
              onCancel={
                hasCompletedCareerOnboarding(profile)
                  ? () => {
                      setEditing(false);
                      if (profile) {
                        form.reset(getInitialCareerProfileFormValues(profile));
                      }
                    }
                  : undefined
              }
              submitLabel={profile ? 'Save changes' : 'Create profile'}
            />
          </form>
        ) : profile ? (
          <CareerProfileView
            profile={profile}
            onEdit={() => setEditing(true)}
          />
        ) : null}

        <CareerProfileFoundationSection />
        <CareerProfileCvSection />
      </div>
    </CareerModuleShell>
  );
}
