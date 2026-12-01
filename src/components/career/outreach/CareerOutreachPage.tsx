'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useApproveOutreachSendMutation,
  useCancelOutreachDraftMutation,
  useGetOutreachDraftsQuery,
  useRequestOutreachApprovalMutation,
  useReviseOutreachDraftMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

export default function CareerOutreachPage() {
  const { showToast } = useToast();
  const draftsQuery = useGetOutreachDraftsQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [requestApproval, requestState] = useRequestOutreachApprovalMutation();
  const [approveSend, approveState] = useApproveOutreachSendMutation();
  const [reviseDraft, reviseState] = useReviseOutreachDraftMutation();
  const [cancelDraft, cancelState] = useCancelOutreachDraftMutation();
  const [feedbackById, setFeedbackById] = useState<Record<string, string>>({});
  const [openFeedbackId, setOpenFeedbackId] = useState<string | null>(null);

  const items = draftsQuery.data ?? [];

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
            Nothing is emailed until you explicitly approve. Use request changes
            to refine tone/context from your feedback. When configured, send uses
            the same Resend transactional email path as account verification.
          </p>
        </header>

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
                        <button
                          type="button"
                          onClick={() =>
                            setOpenFeedbackId((current) =>
                              current === draft.id ? null : draft.id,
                            )
                          }
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
                        >
                          {feedbackOpen ? 'Hide feedback' : 'Request changes'}
                        </button>
                      ) : null}
                      {draft.status === 'draft' || draft.status === 'failed' ? (
                        <button
                          type="button"
                          disabled={requestState.isLoading}
                          onClick={async () => {
                            try {
                              await requestApproval(draft.id).unwrap();
                              showToast('Awaiting your approval', 'success');
                            } catch (error) {
                              showToast(
                                getApiErrorMessage(error, 'Request failed'),
                                'error',
                              );
                            }
                          }}
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                        >
                          Request approval
                        </button>
                      ) : null}
                      {draft.status === 'awaiting_approval' ? (
                        <button
                          type="button"
                          disabled={approveState.isLoading}
                          onClick={async () => {
                            try {
                              const result = await approveSend(
                                draft.id,
                              ).unwrap();
                              showToast(
                                result.sendDeferred
                                  ? 'Approved — send deferred (email not configured)'
                                  : 'Approved and sent',
                                'success',
                              );
                            } catch (error) {
                              showToast(
                                getApiErrorMessage(error, 'Approve failed'),
                                'error',
                              );
                            }
                          }}
                          className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                        >
                          Approve send
                        </button>
                      ) : null}
                      {canCancel ? (
                        <button
                          type="button"
                          disabled={cancelState.isLoading}
                          onClick={async () => {
                            try {
                              await cancelDraft(draft.id).unwrap();
                              showToast('Outreach draft cancelled', 'success');
                            } catch (error) {
                              showToast(
                                getApiErrorMessage(error, 'Cancel failed'),
                                'error',
                              );
                            }
                          }}
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-60"
                        >
                          Cancel draft
                        </button>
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
                      <button
                        type="button"
                        disabled={reviseState.isLoading || !feedback.trim()}
                        onClick={async () => {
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
                            showToast('Draft revised from your feedback', 'success');
                          } catch (error) {
                            showToast(
                              getApiErrorMessage(error, 'Revision failed'),
                              'error',
                            );
                          }
                        }}
                        className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                      >
                        {reviseState.isLoading
                          ? 'Revising…'
                          : 'Apply feedback'}
                      </button>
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
