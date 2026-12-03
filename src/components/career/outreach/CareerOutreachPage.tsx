'use client';
import Button from '@/components/ui/Button';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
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

export default function CareerOutreachPage() {
  const { showToast } = useToast();
  const { isLocked, runExclusive } = useExclusiveAction({ cooldownMs: 500 });
  const searchParams = useSearchParams();
  const draftsQuery = useGetOutreachDraftsQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const gmailQuery = useGetGmailStatusQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [requestApproval, requestState] = useRequestOutreachApprovalMutation();
  const [approveSend, approveState] = useApproveOutreachSendMutation();
  const [reviseDraft, reviseState] = useReviseOutreachDraftMutation();
  const [cancelDraft, cancelState] = useCancelOutreachDraftMutation();
  const [connectGmail, connectState] = useConnectGmailMutation();
  const [disconnectGmail, disconnectState] = useDisconnectGmailMutation();
  const [testGmailSend, testState] = useTestGmailSendMutation();
  const [feedbackById, setFeedbackById] = useState<Record<string, string>>({});
  const [openFeedbackId, setOpenFeedbackId] = useState<string | null>(null);

  const items = draftsQuery.data ?? [];
  const gmail = gmailQuery.data;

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

  return (
    <CareerModuleShell activeNav="outreach">
      <div className="space-y-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Outreach
          </p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">
            Drafts & approvals
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Nothing is emailed until you explicitly approve. After you connect
            Gmail (same Google app as login), approve-send uses{' '}
            <span className="font-medium text-foreground">your</span> mailbox as
            From.
          </p>
        </header>

        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Gmail send-as-you
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {gmailQuery.isLoading && !gmail
                  ? 'Checking connection…'
                  : gmailQuery.isError
                    ? 'Could not load Gmail status — retry or refresh.'
                    : gmail?.connected
                      ? `Connected as ${gmail.connection?.email}${
                          gmail.needsReconnectForAlerts
                            ? ' (send only — reconnect to enable job-alert reading)'
                            : ''
                        }`
                      : gmail?.configured
                        ? 'Not connected — connect once to send from your address and read job alerts.'
                        : `Server missing: ${(gmail?.missingConfig || ['GOOGLE_*']).join(', ')}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {gmail?.connected && gmail.needsReconnectForAlerts ? (
                <Button variant="none"
                  type="button"
                  disabled={isLocked || connectState.isLoading}
                  onClick={() => {
                    void runExclusive(async () => {
                      try {
                        const result = await connectGmail().unwrap();
                        window.location.assign(result.authUrl);
                      } catch (error) {
                        showToast(
                          getApiErrorMessage(
                            error,
                            'Could not start Gmail reconnect',
                          ),
                          'error',
                        );
                      }
                    });
                  }}
                  className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                >
                  {connectState.isLoading
                    ? 'Opening Google…'
                    : 'Reconnect for job alerts'}
                </Button>
              ) : null}
              {!gmail?.connected ? (
                <Button variant="none"
                  type="button"
                  disabled={
                    isLocked ||
                    connectState.isLoading ||
                    (gmail ? !gmail.configured : gmailQuery.isLoading)
                  }
                  onClick={() => {
                    void runExclusive(async () => {
                      try {
                        const result = await connectGmail().unwrap();
                        window.location.assign(result.authUrl);
                      } catch (error) {
                        showToast(
                          getApiErrorMessage(
                            error,
                            'Could not start Gmail connect',
                          ),
                          'error',
                        );
                      }
                    });
                  }}
                  className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                >
                  {connectState.isLoading ? 'Opening Google…' : 'Connect Gmail'}
                </Button>
              ) : (
                <>
                  <Button variant="none"
                    type="button"
                    disabled={isLocked || testState.isLoading}
                    onClick={() => {
                      void runExclusive(async () => {
                        try {
                          const result = await testGmailSend({
                            to: 'mohit2010sm@gmail.com',
                          }).unwrap();
                          showToast(
                            `Test sent From ${result.from} → ${result.to}`,
                            'success',
                          );
                        } catch (error) {
                          showToast(
                            getApiErrorMessage(error, 'Test send failed'),
                            'error',
                          );
                        }
                      });
                    }}
                    className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                  >
                    {testState.isLoading
                      ? 'Sending test…'
                      : 'Send test to mohit2010sm@gmail.com'}
                  </Button>
                  <Button variant="none"
                    type="button"
                    disabled={isLocked || disconnectState.isLoading}
                    onClick={() => {
                      void runExclusive(async () => {
                        try {
                          await disconnectGmail().unwrap();
                          showToast('Gmail disconnected', 'success');
                        } catch (error) {
                          showToast(
                            getApiErrorMessage(error, 'Disconnect failed'),
                            'error',
                          );
                        }
                      });
                    }}
                    className="rounded-xl border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-60"
                  >
                    Disconnect
                  </Button>
                </>
              )}
            </div>
          </div>
        </section>

        {draftsQuery.isLoading ? (
          <div className="flex min-h-[180px] items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : draftsQuery.isError ? (
          <CareerApiErrorState
            title="Could not load outreach"
            message="Outreach drafts could not be loaded."
            onRetry={() => void draftsQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No drafts yet. Create one from a job detail contact.
          </p>
        ) : (
          <ul className="space-y-4">
            {items.map((draft) => {
              const canRevise =
                draft.status === 'draft' ||
                draft.status === 'failed' ||
                draft.status === 'awaiting_approval';
              const canCancel =
                draft.status === 'draft' ||
                draft.status === 'failed' ||
                draft.status === 'awaiting_approval' ||
                draft.status === 'approved';
              const feedback = feedbackById[draft.id] ?? '';
              const feedbackOpen = openFeedbackId === draft.id;

              return (
                <li
                  key={draft.id}
                  className="rounded-2xl border border-border bg-card p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {draft.subject}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {draft.status}
                        {draft.contact?.email
                          ? ` · ${draft.contact.email}`
                          : ''}
                        {draft.company?.name ? ` · ${draft.company.name}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {canRevise ? (
                        <Button variant="none"
                          type="button"
                          onClick={() =>
                            setOpenFeedbackId((current) =>
                              current === draft.id ? null : draft.id,
                            )
                          }
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
                        >
                          {feedbackOpen ? 'Hide feedback' : 'Request changes'}
                        </Button>
                      ) : null}
                      {draft.status === 'draft' || draft.status === 'failed' ? (
                        <Button variant="none"
                          type="button"
                          disabled={isLocked || requestState.isLoading}
                          onClick={() => {
                            void runExclusive(async () => {
                              try {
                                await requestApproval(draft.id).unwrap();
                                showToast('Awaiting your approval', 'success');
                              } catch (error) {
                                showToast(
                                  getApiErrorMessage(error, 'Request failed'),
                                  'error',
                                );
                              }
                            });
                          }}
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                        >
                          Request approval
                        </Button>
                      ) : null}
                      {draft.status === 'awaiting_approval' ? (
                        <Button variant="none"
                          type="button"
                          disabled={isLocked || approveState.isLoading}
                          onClick={() => {
                            void runExclusive(async () => {
                              try {
                                const result = await approveSend(
                                  draft.id,
                                ).unwrap();
                                showToast(
                                  result.sendDeferred
                                    ? 'Approved — connect Gmail to send as you'
                                    : `Sent from ${result.emailFrom || 'your Gmail'}`,
                                  'success',
                                );
                              } catch (error) {
                                showToast(
                                  getApiErrorMessage(error, 'Approve failed'),
                                  'error',
                                );
                              }
                            });
                          }}
                          className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                        >
                          Approve send
                        </Button>
                      ) : null}
                      {canCancel ? (
                        <Button variant="none"
                          type="button"
                          disabled={isLocked || cancelState.isLoading}
                          onClick={() => {
                            void runExclusive(async () => {
                              try {
                                await cancelDraft(draft.id).unwrap();
                                showToast(
                                  'Outreach draft cancelled',
                                  'success',
                                );
                              } catch (error) {
                                showToast(
                                  getApiErrorMessage(error, 'Cancel failed'),
                                  'error',
                                );
                              }
                            });
                          }}
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-60"
                        >
                          Cancel draft
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-muted/30 p-3 text-xs text-muted-foreground">
                    {draft.body}
                  </pre>

                  {canRevise && feedbackOpen ? (
                    <div className="mt-4 space-y-3 rounded-xl border border-border bg-background p-4">
                      <label className="block">
                        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Feedback for revision
                        </span>
                        <textarea
                          value={feedback}
                          onChange={(event) =>
                            setFeedbackById((prev) => ({
                              ...prev,
                              [draft.id]: event.target.value,
                            }))
                          }
                          rows={4}
                          placeholder="Example: Make it shorter, emphasize NestJS/PostgreSQL, keep confident tone, mention New Delhi remote preference."
                          className="w-full resize-y rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                        />
                      </label>
                      <Button variant="none"
                        type="button"
                        disabled={
                          isLocked ||
                          reviseState.isLoading ||
                          !feedback.trim()
                        }
                        onClick={() => {
                          void runExclusive(async () => {
                            try {
                              await reviseDraft({
                                id: draft.id,
                                feedback: feedback.trim(),
                              }).unwrap();
                              setFeedbackById((prev) => ({
                                ...prev,
                                [draft.id]: '',
                              }));
                              setOpenFeedbackId(null);
                              showToast(
                                'Draft revised from your feedback',
                                'success',
                              );
                            } catch (error) {
                              showToast(
                                getApiErrorMessage(error, 'Revision failed'),
                                'error',
                              );
                            }
                          });
                        }}
                        className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                      >
                        {reviseState.isLoading
                          ? 'Revising…'
                          : 'Apply feedback'}
                      </Button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </CareerModuleShell>
  );
}
