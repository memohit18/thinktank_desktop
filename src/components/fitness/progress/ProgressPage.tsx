'use client';

import { useMemo, useState } from 'react';
import FitnessApiErrorState from '@/components/fitness/FitnessApiErrorState';
import FitnessModuleShell from '@/components/fitness/FitnessModuleShell';
import PhoneProgress from '@/components/fitness/phone/PhoneProgress';
import type { PhotoActions } from '@/components/fitness/phone/PhoneProgressPhotos';
import AnalyticsCards from '@/components/fitness/progress/AnalyticsCards';
import BodyFatChart from '@/components/fitness/progress/BodyFatChart';
import LoadingSkeleton from '@/components/fitness/progress/LoadingSkeleton';
import MeasurementChart from '@/components/fitness/progress/MeasurementChart';
import PhotoCheck from '@/components/fitness/progress/PhotoCheck';
import PhotoComparison from '@/components/fitness/progress/PhotoComparison';
import PhotoTimeline from '@/components/fitness/progress/PhotoTimeline';
import ProgressEntryDialog from '@/components/fitness/progress/ProgressEntryDialog';
import ProgressHero from '@/components/fitness/progress/ProgressHero';
import UploadPhotos from '@/components/fitness/progress/UploadPhotos';
import WeightChart from '@/components/fitness/progress/WeightChart';
import { LoadingCards } from '@/components/phone/kit';
import { useAddProgress } from '@/hooks/useAddProgress';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { useProgress } from '@/hooks/useProgress';
import { useProgressPhotos } from '@/hooks/useProgressPhotos';
import { toChartPoints } from '@/lib/fitness/progress/progressResponse';
import type {
  AddProgressPayload,
  ProgressPhotoSet,
} from '@/lib/fitness/progress/types';

export default function ProgressPage() {
  const isPhone = useIsMobileNav();
  const progress = useProgress();
  const analyticsState = useAnalytics();
  const photos = useProgressPhotos();
  const {
    save,
    uploadPhotoSet,
    checkPhotoSet,
    removePhotoSet,
    isSaving,
    isUploading,
    checkingPhotosId,
    isDeletingPhotos,
  } = useAddProgress();

  const [entryOpen, setEntryOpen] = useState(false);
  const [selectedSet, setSelectedSet] = useState<ProgressPhotoSet | null>(null);

  const analytics = analyticsState.analytics;
  const insights = analyticsState.insights;

  const weightPoints = useMemo(() => {
    if (analytics?.weightTrend?.length) return analytics.weightTrend;
    return toChartPoints(progress.entries, 'weightKg');
  }, [analytics?.weightTrend, progress.entries]);

  const bodyFatPoints = useMemo(() => {
    if (analytics?.bodyFatTrend?.length) return analytics.bodyFatTrend;
    return toChartPoints(progress.entries, 'bodyFatPercentage');
  }, [analytics?.bodyFatTrend, progress.entries]);

  const loggedWeightKg =
    analytics?.currentWeightKg ?? progress.latest?.weightKg ?? null;

  const resolvedAnalytics = useMemo(() => {
    const latest = progress.latest;
    if (!analytics && !latest) return null;
    // Until the first weigh-in, the starting weight is the best number we have.
    const currentWeightKg = loggedWeightKg ?? analytics?.startWeightKg ?? null;
    return {
      ...(analytics ?? {
        currentWeightKg: null,
        targetWeightKg: null,
        remainingWeightKg: null,
        startWeightKg: null,
        weightChangeKg: null,
        bodyFatChange: null,
        waistChangeCm: null,
        goalCompletionPercent: null,
        transformationPercent: null,
        weeklyAverageWeightChangeKg: null,
        consistencyPercent: null,
        compliancePercent: null,
        currentStreakDays: null,
        estimatedWeeksRemaining: null,
        etaWeeksDelta: null,
        weeksElapsed: null,
        plannedEtaWeeks: null,
        weightTrend: [],
        bodyFatTrend: [],
        measurementTrends: { waist: [], chest: [], arm: [], thigh: [] },
        insights: null,
        insightMessage: null,
      }),
      currentWeightKg,
      remainingWeightKg:
        analytics?.remainingWeightKg ??
        (analytics?.targetWeightKg != null && currentWeightKg != null
          ? analytics.targetWeightKg - currentWeightKg
          : null),
      insightMessage:
        insights?.summary || analytics?.insightMessage || null,
      insights: insights ?? analytics?.insights ?? null,
    };
  }, [analytics, insights, loggedWeightKg, progress.latest]);

  const lastWeighIn = weightPoints[weightPoints.length - 1]?.label;
  let currentWeightHint: string | undefined;
  if (loggedWeightKg != null) {
    currentWeightHint = lastWeighIn ? `Weighed ${lastWeighIn}` : undefined;
  } else if (resolvedAnalytics?.currentWeightKg != null) {
    currentWeightHint = 'Starting weight, no weigh-in yet';
  }

  const isLoading =
    progress.isLoading && analyticsState.isLoading && !resolvedAnalytics;

  const isError =
    progress.isError &&
    analyticsState.isError &&
    progress.entries.length === 0 &&
    !resolvedAnalytics;

  const refetchAll = async () => {
    await Promise.all([
      progress.refetch(),
      analyticsState.refetch(),
      photos.refetch(),
    ]);
  };

  if (isLoading) {
    return (
      <FitnessModuleShell activeNav="progress">
        {isPhone ? (
          <LoadingCards label="Loading your progress" />
        ) : (
          <LoadingSkeleton />
        )}
      </FitnessModuleShell>
    );
  }

  if (isError) {
    return (
      <FitnessModuleShell activeNav="progress">
        <FitnessApiErrorState
          title="Could not load progress"
          message="Progress analytics could not be loaded from the server. Retry when your connection is available."
          onRetry={() => void refetchAll()}
        />
      </FitnessModuleShell>
    );
  }

  const saveEntry = async (payload: AddProgressPayload) => {
    const result = await save(payload);
    if (result) await refetchAll();
    return result;
  };
  const uploadPhotos: PhotoActions['onUpload'] = async (files) => {
    const result = await uploadPhotoSet(files);
    if (result) await photos.refetch();
    return result;
  };
  const checkPhotos = async (id: string) => {
    if (await checkPhotoSet(id)) await photos.refetch();
  };
  /** On a large screen the set picked in the timeline. */
  const shownSet =
    photos.photos.find(({ id }) => id === selectedSet?.id) ?? photos.photos[0];
  const deletePhotos = async (id: string) => {
    const ok = await removePhotoSet(id);
    if (!ok) return;
    if (selectedSet?.id === id) setSelectedSet(null);
    await photos.refetch();
  };

  if (isPhone) {
    return (
      <FitnessModuleShell activeNav="progress">
        <PhoneProgress
          analytics={resolvedAnalytics}
          insights={insights}
          entries={progress.entries}
          weightPoints={weightPoints}
          bodyFatPoints={bodyFatPoints}
          currentWeightHint={currentWeightHint}
          isSaving={isSaving}
          onSave={saveEntry}
          photos={{
            photos: photos.photos,
            isUploading,
            isDeleting: isDeletingPhotos,
            onUpload: uploadPhotos,
            onDelete: deletePhotos,
            checkingId: checkingPhotosId,
            onCheck: checkPhotos,
          }}
        />
      </FitnessModuleShell>
    );
  }

  return (
    <FitnessModuleShell activeNav="progress">
      <div className="space-y-6">
        <ProgressHero
          analytics={resolvedAnalytics}
          insights={insights}
          currentWeightHint={currentWeightHint}
          isRefreshing={
            progress.isFetching ||
            analyticsState.isFetching ||
            photos.isFetching
          }
          onRefresh={() => void refetchAll()}
          onAddProgress={() => setEntryOpen(true)}
        />

        <AnalyticsCards analytics={resolvedAnalytics} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <WeightChart points={weightPoints} />
          <BodyFatChart points={bodyFatPoints} />
        </div>

        <MeasurementChart
          entries={progress.entries}
          trendPoints={analytics?.measurementTrends}
        />

        <section className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Progress Photos
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Weekly photo sets, timeline, and before/after comparison.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <UploadPhotos
              isUploading={isUploading}
              onUpload={uploadPhotos}
            />
            <PhotoComparison photos={photos.photos} />
          </div>
          {shownSet ? (
            <PhotoCheck
              set={shownSet}
              isFirstSet={shownSet === photos.photos.at(-1)}
              isChecking={checkingPhotosId === shownSet.id}
              onCheck={checkPhotos}
            />
          ) : null}
          <PhotoTimeline
            photos={photos.photos}
            selectedId={selectedSet?.id}
            isDeleting={isDeletingPhotos}
            onSelect={setSelectedSet}
            onDelete={deletePhotos}
          />
        </section>

        <ProgressEntryDialog
          open={entryOpen}
          isSaving={isSaving}
          onClose={() => setEntryOpen(false)}
          onSave={saveEntry}
        />
      </div>
    </FitnessModuleShell>
  );
}
