'use client';

import { useToastAction } from '@/hooks/useToastAction';
import {
  useApproveJobApplicationMutation,
  useGetJobApplicationsQuery,
  useMarkJobApplicationSubmittedMutation,
  usePrepareJobApplicationSyncMutation,
  useRequestJobApplicationApprovalMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

/** Applications and their steps: prepare, approve, submit on the job site. */
export function useJobApplications() {
  const { isLocked, run } = useToastAction();
  const appsQuery = useGetJobApplicationsQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const [prepareSync, prepareState] = usePrepareJobApplicationSyncMutation();
  const [requestApproval, requestState] =
    useRequestJobApplicationApprovalMutation();
  const [approveApp, approveState] = useApproveJobApplicationMutation();
  const [markSubmitted, submitState] = useMarkJobApplicationSubmittedMutation();

  return {
    items: appsQuery.data ?? [],
    isLoading: appsQuery.isLoading,
    isError: appsQuery.isError,
    refetch: appsQuery.refetch,
    isPreparing: prepareState.isLoading,
    busy:
      isLocked ||
      prepareState.isLoading ||
      requestState.isLoading ||
      approveState.isLoading ||
      submitState.isLoading,
    prepare: (id: string) =>
      run(() => prepareSync(id).unwrap(), {
        success: 'Application prepared',
        error: 'Prepare failed',
      }),
    requestApproval: (id: string) =>
      run(() => requestApproval(id).unwrap(), {
        success: 'Awaiting your approval',
        error: 'Approval request failed',
      }),
    approve: (id: string) =>
      run(() => approveApp(id).unwrap(), {
        success: 'Approved. Apply on their site, then mark it submitted',
        error: 'Approve failed',
      }),
    markSubmitted: (id: string) =>
      run(
        () =>
          markSubmitted({
            id,
            note: 'Confirmed external submission from Career UI',
          }).unwrap(),
        { success: 'Marked submitted', error: 'Mark submitted failed' },
      ),
  };
}

export type JobApplications = ReturnType<typeof useJobApplications>;
