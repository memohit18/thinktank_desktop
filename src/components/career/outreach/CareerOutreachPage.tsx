'use client';
import Button from '@/components/ui/Button';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import PhoneOutreach from '@/components/career/phone/PhoneOutreach';
import { LoadingCards } from '@/components/phone/kit';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import {
  canCancelDraft,
  canReviseDraft,
  useOutreach,
} from '@/hooks/useOutreach';

export default function CareerOutreachPage() {
  const isPhone = useIsMobileNav();
  const outreach = useOutreach();
  const { items, gmail, busy } = outreach;
  const [feedbackById, setFeedbackById] = useState<Record<string, string>>({});
  const [openFeedbackId, setOpenFeedbackId] = useState<string | null>(null);

  if (isPhone && !outreach.isError) {
    return (
      <CareerModuleShell activeNav="outreach">
        {outreach.isLoading ? (
          <LoadingCards label="Loading outreach" />
        ) : (
          <PhoneOutreach outreach={outreach} />
        )}
      </CareerModuleShell>
    );
  }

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
                {outreach.isGmailLoading && !gmail
                  ? 'Checking connection…'
                  : outreach.isGmailError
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
                  disabled={busy}
                  onClick={() =>
                    void outreach.connect('Could not start Gmail reconnect')
                  }
                  className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                >
                  {outreach.isConnecting
                    ? 'Opening Google…'
                    : 'Reconnect for job alerts'}
                </Button>
              ) : null}
              {!gmail?.connected ? (
                <Button variant="none"
                  type="button"
                  disabled={
                    busy ||
                    (gmail ? !gmail.configured : outreach.isGmailLoading)
                  }
                  onClick={() => void outreach.connect()}
                  className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                >
                  {outreach.isConnecting ? 'Opening Google…' : 'Connect Gmail'}
                </Button>
              ) : (
                <>
                  <Button variant="none"
                    type="button"
                    disabled={busy}
                    onClick={() => void outreach.sendTest('mohit2010sm@gmail.com')}
                    className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                  >
                    {outreach.isTesting
                      ? 'Sending test…'
                      : 'Send test to mohit2010sm@gmail.com'}
                  </Button>
                  <Button variant="none"
                    type="button"
                    disabled={busy}
                    onClick={() => void outreach.disconnect()}
                    className="rounded-xl border border-border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-60"
                  >
                    Disconnect
                  </Button>
                </>
              )}
            </div>
          </div>
        </section>

        {outreach.isLoading ? (
          <div className="flex min-h-[180px] items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : outreach.isError ? (
          <CareerApiErrorState
            title="Could not load outreach"
            message="Outreach drafts could not be loaded."
            onRetry={() => void outreach.refetch()}
          />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No drafts yet. Create one from a job detail contact.
          </p>
        ) : (
          <ul className="space-y-4">
            {items.map((draft) => {
              const canRevise = canReviseDraft(draft.status);
              const canCancel = canCancelDraft(draft.status);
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
                          disabled={busy}
                          onClick={() => void outreach.requestApproval(draft.id)}
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                        >
                          Request approval
                        </Button>
                      ) : null}
                      {draft.status === 'awaiting_approval' ? (
                        <Button variant="none"
                          type="button"
                          disabled={busy}
                          onClick={() => void outreach.approveSend(draft.id)}
                          className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                        >
                          Approve send
                        </Button>
                      ) : null}
                      {canCancel ? (
                        <Button variant="none"
                          type="button"
                          disabled={busy}
                          onClick={() => void outreach.cancel(draft.id)}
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
                          busy ||
                          !feedback.trim()
                        }
                        onClick={async () => {
                          const revised = await outreach.revise(
                            draft.id,
                            feedback,
                          );
                          if (!revised) return;
                          setFeedbackById((prev) => ({
                            ...prev,
                            [draft.id]: '',
                          }));
                          setOpenFeedbackId(null);
                        }}
                        className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                      >
                        {outreach.isRevising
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
