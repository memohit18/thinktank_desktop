'use client';

import { useEffect, useRef } from 'react';
import { useToastAction } from '@/hooks/useToastAction';
import {
  useCreateJobApplicationMutation,
  useCreateOutreachDraftMutation,
  useGetCompanyIntelByJobQuery,
  useGetJobMatchQuery,
  useMatchJobSyncMutation,
  useRecordJobExploreMutation,
  useRefreshCompanyIntelMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

/** One matched job, its company, and what you can do with them. */
export function useJobDetail(jobPostingId: string) {
  const { isLocked, run } = useToastAction();
  const jobQuery = useGetJobMatchQuery(jobPostingId, RTK_QUERY_FRESH_CACHE);
  const intelQuery = useGetCompanyIntelByJobQuery(
    jobPostingId,
    RTK_QUERY_FRESH_CACHE,
  );
  const [matchSync, matchState] = useMatchJobSyncMutation();
  const [refreshIntel, refreshState] = useRefreshCompanyIntelMutation();
  const [createDraft, draftState] = useCreateOutreachDraftMutation();
  const [createApplication, applicationState] =
    useCreateJobApplicationMutation();
  const [recordExplore] = useRecordJobExploreMutation();
  const exploredRef = useRef(false);
  const intel = intelQuery.data;

  useEffect(() => {
    exploredRef.current = false;
  }, [jobPostingId]);

  useEffect(() => {
    if (!jobQuery.data || exploredRef.current) return;
    exploredRef.current = true;
    void recordExplore({ jobPostingId, channel: 'view_role' });
  }, [jobPostingId, jobQuery.data, recordExplore]);

  return {
    match: jobQuery.isError ? undefined : jobQuery.data,
    isLoading: jobQuery.isLoading,
    refetch: jobQuery.refetch,
    intel: intelQuery.isError ? undefined : intel,
    isIntelLoading: intelQuery.isLoading,
    isRematching: isLocked || matchState.isLoading,
    isRefreshingIntel: isLocked || refreshState.isLoading,
    isDrafting: isLocked || draftState.isLoading,
    isPreparing: isLocked || applicationState.isLoading,
    rematch: () =>
      run(() => matchSync(jobPostingId).unwrap(), {
        success: 'Match refreshed',
        error: 'Match failed',
      }),
    refreshIntel: (companyId: string) =>
      run(() => refreshIntel({ companyId, jobPostingId }).unwrap(), {
        success: 'Refreshing company details',
        error: 'Could not refresh company details',
      }),
    prepareApplication: async () => {
      const created = await run(
        () => createApplication({ jobPostingId }).unwrap(),
        {
          success: 'Application created. Prepare it in Applications',
          error: 'Application create failed',
        },
      );
      if (created) void jobQuery.refetch();
      return created;
    },
    draftOutreach: (companyId: string, contactId: string) =>
      run(
        () =>
          createDraft({
            jobPostingId,
            companyId,
            contactId,
            kind: 'job_specific',
          }).unwrap(),
        { success: 'Outreach draft created', error: 'Draft failed' },
      ),
    openListing: () => {
      void recordExplore({ jobPostingId, channel: 'open_listing' });
    },
  };
}

export type JobDetail = ReturnType<typeof useJobDetail>;
