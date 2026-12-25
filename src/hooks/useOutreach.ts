'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import { useToastAction } from '@/hooks/useToastAction';
import {
  useApproveOutreachSendMutation,
  useCancelOutreachDraftMutation,
  useConnectGmailMutation,
  useDisconnectGmailMutation,
  useGetGmailStatusQuery,
  useGetOutreachDraftsQuery,
  useRequestOutreachApprovalMutation,
  useReviseOutreachDraftMutation,
  useTestGmailSendMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

/** Outreach drafts and the Gmail account they are sent from. */
export function useOutreach() {
  const { showToast } = useToast();
  const { isLocked, run } = useToastAction();
  const searchParams = useSearchParams();
  const draftsQuery = useGetOutreachDraftsQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const gmailQuery = useGetGmailStatusQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [requestApproval, requestState] = useRequestOutreachApprovalMutation();
  const [approveSend, approveState] = useApproveOutreachSendMutation();
  const [reviseDraft, reviseState] = useReviseOutreachDraftMutation();
  const [cancelDraft, cancelState] = useCancelOutreachDraftMutation();
  const [connectGmail, connectState] = useConnectGmailMutation();
  const [disconnectGmail, disconnectState] = useDisconnectGmailMutation();
  const [testGmailSend, testState] = useTestGmailSendMutation();

  useEffect(() => {
    const status = searchParams.get('gmail');
    if (!status) return;
    if (status === 'connected') {
      showToast(
        `Gmail connected${searchParams.get('email') ? `: ${searchParams.get('email')}` : ''}`,
        'success',
      );
      void gmailQuery.refetch();
    } else if (status === 'error') {
      showToast(
        `Gmail connect failed (${searchParams.get('reason') || 'unknown'})`,
        'error',
      );
    }
    // Clean query params without full reload.
    const url = new URL(window.location.href);
    url.searchParams.delete('gmail');
    url.searchParams.delete('email');
    url.searchParams.delete('reason');
    window.history.replaceState({}, '', url.pathname + url.search);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- toast once on return from OAuth
  }, [searchParams]);

  return {
    items: draftsQuery.data ?? [],
    isLoading: draftsQuery.isLoading,
    isError: draftsQuery.isError,
    refetch: draftsQuery.refetch,
    gmail: gmailQuery.data,
    isGmailLoading: gmailQuery.isLoading,
    isGmailError: gmailQuery.isError,
    refetchGmail: gmailQuery.refetch,
    isConnecting: connectState.isLoading,
    isTesting: testState.isLoading,
    isRevising: reviseState.isLoading,
    /** One action at a time, so every button waits for the one in progress. */
    busy:
      isLocked ||
      requestState.isLoading ||
      approveState.isLoading ||
      reviseState.isLoading ||
      cancelState.isLoading ||
      connectState.isLoading ||
      disconnectState.isLoading ||
      testState.isLoading,
    /** Leaves for Google's consent screen, which comes back to this page. */
    connect: (error = 'Could not start Gmail connect') =>
      run(
        async () => {
          const result = await connectGmail().unwrap();
          window.location.assign(result.authUrl);
        },
        { error },
      ),
    disconnect: () =>
      run(() => disconnectGmail().unwrap(), {
        success: 'Gmail disconnected',
        error: 'Disconnect failed',
      }),
    sendTest: (to: string) =>
      run(() => testGmailSend({ to }).unwrap(), {
        success: (result) => `Test sent From ${result.from} → ${result.to}`,
        error: 'Test send failed',
      }),
    requestApproval: (id: string) =>
      run(() => requestApproval(id).unwrap(), {
        success: 'Awaiting your approval',
        error: 'Request failed',
      }),
    approveSend: (id: string) =>
      run(() => approveSend(id).unwrap(), {
        success: (result) =>
          result.sendDeferred
            ? 'Approved. Connect Gmail to send it'
            : `Sent from ${result.emailFrom || 'your Gmail'}`,
        error: 'Approve failed',
      }),
    revise: (id: string, feedback: string) =>
      run(() => reviseDraft({ id, feedback: feedback.trim() }).unwrap(), {
        success: 'Draft revised from your feedback',
        error: 'Revision failed',
      }),
    cancel: (id: string) =>
      run(() => cancelDraft(id).unwrap(), {
        success: 'Outreach draft cancelled',
        error: 'Cancel failed',
      }),
  };
}

export type Outreach = ReturnType<typeof useOutreach>;

export const canReviseDraft = (status: string) =>
  ['draft', 'failed', 'awaiting_approval'].includes(status);

export const canCancelDraft = (status: string) =>
  canReviseDraft(status) || status === 'approved';
