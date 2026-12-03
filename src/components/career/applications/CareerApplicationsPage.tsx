'use client';
import Button from '@/components/ui/Button';

import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';
import type { JobApplication } from '@/lib/job-agent/types';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useApproveJobApplicationMutation,
  useGetJobApplicationsQuery,
  useMarkJobApplicationSubmittedMutation,
  usePrepareJobApplicationSyncMutation,
  useRequestJobApplicationApprovalMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

export default function CareerApplicationsPage() {
  const { showToast } = useToast();
  const { isLocked, runExclusive } = useExclusiveAction({ cooldownMs: 500 });
  const appsQuery = useGetJobApplicationsQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [prepareSync, prepareState] = usePrepareJobApplicationSyncMutation();
  const [requestApproval, requestState] =
    useRequestJobApplicationApprovalMutation();
  const [approveApp, approveState] = useApproveJobApplicationMutation();
  const [markSubmitted, submitState] = useMarkJobApplicationSubmittedMutation();

  const items = appsQuery.data ?? [];
  const busy =
    isLocked ||
    prepareState.isLoading ||
    requestState.isLoading ||
    approveState.isLoading ||
    submitState.isLoading;

  return (
    <CareerModuleShell activeNav="applications">
      <div className="space-y-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Applications
          </p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">
            Prepare & approve
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Channel resolve + tailored answers/cover letter. Nothing is
            submitted until you approve, then confirm external submit yourself.
          </p>
        </header>

        {appsQuery.isLoading ? (
          <div className="flex min-h-[180px] items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : appsQuery.isError ? (
          <CareerApiErrorState
            title="Could not load applications"
            message="Applications could not be loaded."
            onRetry={() => void appsQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No applications yet. Open a job and click Prepare application.
          </p>
        ) : (
          <ul className="space-y-4">
            {items.map((app) => (
              <ApplicationCard
                key={app.id}
                app={app}
                busy={busy}
                onPrepare={() => {
                  void runExclusive(async () => {
                    try {
                      await prepareSync(app.id).unwrap();
                      showToast('Application prepared', 'success');
                    } catch (error) {
                      showToast(
                        getApiErrorMessage(error, 'Prepare failed'),
                        'error',
                      );
                    }
                  });
                }}
                onRequestApproval={() => {
                  void runExclusive(async () => {
                    try {
                      await requestApproval(app.id).unwrap();
                      showToast('Awaiting your approval', 'success');
                    } catch (error) {
                      showToast(
                        getApiErrorMessage(error, 'Approval request failed'),
                        'error',
                      );
                    }
                  });
                }}
                onApprove={() => {
                  void runExclusive(async () => {
                    try {
                      await approveApp(app.id).unwrap();
                      showToast(
                        'Approved — submit externally, then mark submitted',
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
                onMarkSubmitted={() => {
                  void runExclusive(async () => {
                    try {
                      await markSubmitted({
                        id: app.id,
                        note: 'Confirmed external submission from Career UI',
                      }).unwrap();
                      showToast('Marked submitted', 'success');
                    } catch (error) {
                      showToast(
                        getApiErrorMessage(error, 'Mark submitted failed'),
                        'error',
                      );
                    }
                  });
                }}
              />
            ))}
          </ul>
        )}
      </div>
    </CareerModuleShell>
  );
}

function ApplicationCard({
  app,
  busy,
  onPrepare,
  onRequestApproval,
  onApprove,
  onMarkSubmitted,
}: {
  app: JobApplication;
  busy: boolean;
  onPrepare: () => void;
  onRequestApproval: () => void;
  onApprove: () => void;
  onMarkSubmitted: () => void;
}) {
  const title = app.jobPosting?.title ?? 'Application';
  const company = app.jobPosting?.companyName ?? 'Company';
  const answers = app.answersJson ?? {};
  const applyUrl = app.resolvedApplyUrl || app.destinationUrl || null;

  return (
    <li className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {app.status} · {company}
            {app.channelKind ? ` · ${app.channelKind}` : ''}
            {app.prepareRevision
              ? ` · prepare #${app.prepareRevision}`
              : ''}
          </p>
          {app.jobPostingId ? (
            <Link
              href={`/career/jobs/${app.jobPostingId}`}
              className="mt-2 inline-block text-xs font-medium text-accent hover:underline"
            >
              Open job
            </Link>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {app.status === 'draft' ||
          app.status === 'prepared' ||
          app.status === 'failed' ? (
            <Button variant="none"
              type="button"
              disabled={busy}
              onClick={() => void onPrepare()}
              className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
            >
              Prepare
            </Button>
          ) : null}
          {app.status === 'prepared' ? (
            <Button variant="none"
              type="button"
              disabled={busy}
              onClick={() => void onRequestApproval()}
              className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
            >
              Request approval
            </Button>
          ) : null}
          {app.status === 'awaiting_approval' ? (
            <Button variant="none"
              type="button"
              disabled={busy}
              onClick={() => void onApprove()}
              className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
            >
              Approve
            </Button>
          ) : null}
          {app.status === 'approved' ? (
            <>
              {applyUrl ? (
                <a
                  href={applyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  Open apply URL
                </a>
              ) : null}
              <Button variant="none"
                type="button"
                disabled={busy}
                onClick={() => void onMarkSubmitted()}
                className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
              >
                Mark submitted
              </Button>
            </>
          ) : null}
        </div>
      </div>

      {app.coverLetterText ? (
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-muted/30 p-3 text-xs text-muted-foreground">
          {app.coverLetterText}
        </pre>
      ) : null}

      {Object.keys(answers).length > 0 ? (
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(answers).map(([key, value]) => (
            <div key={key} className="rounded-xl border border-border px-3 py-2">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {key}
              </dt>
              <dd className="mt-1 text-xs text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </li>
  );
}
