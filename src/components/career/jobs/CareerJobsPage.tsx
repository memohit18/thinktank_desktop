'use client';
import Button from '@/components/ui/Button';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import JobExploreFeedbackDialog from '@/components/career/jobs/JobExploreFeedbackDialog';
import JobMatchCard from '@/components/career/jobs/JobMatchCard';
import { useToast } from '@/components/ui/Toast';
import {
  matchPassesFeedFilter,
  presentFit,
  type FeedFilterId,
} from '@/lib/job-agent/jobPresentation';
import type {
  ExploreChannel,
  ExploreSkipReason,
  JobMatch,
} from '@/lib/job-agent/types';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useGetJobMatchesQuery,
  useGetPendingExploreFeedbackQuery,
  useMatchJobSyncMutation,
  useRecordJobExploreMutation,
  useSubmitExploreFeedbackMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

const FEED_FILTERS: Array<{ id: FeedFilterId; label: string }> = [
  { id: 'all', label: 'All eligible' },
  { id: 'promising', label: 'Strong / good' },
  { id: 'maybe', label: 'Worth a look' },
  { id: 'weak', label: 'Weak fit' },
];

const PAGE_SIZE = 100;

const SNOOZE_KEY = 'veyron:job-explore-feedback-snooze';

function readSnoozedIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.sessionStorage.getItem(SNOOZE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed.filter((item): item is string => typeof item === 'string'),
    );
  } catch {
    return new Set();
  }
}

function writeSnoozedIds(ids: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SNOOZE_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore
  }
}

export default function CareerJobsPage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const jobsQuery = useGetJobMatchesQuery(
    { limit: PAGE_SIZE, page },
    RTK_QUERY_FRESH_CACHE,
  );
  const pendingQuery = useGetPendingExploreFeedbackQuery(undefined, {
    ...RTK_QUERY_FRESH_CACHE,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const [matchSync, matchState] = useMatchJobSyncMutation();
  const [recordExplore] = useRecordJobExploreMutation();
  const [submitFeedback, feedbackState] = useSubmitExploreFeedbackMutation();
  const [rematchingId, setRematchingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FeedFilterId>('all');
  const [loadedItems, setLoadedItems] = useState<
    NonNullable<typeof jobsQuery.data>['items'] | null
  >(null);
  const [snoozedIds, setSnoozedIds] = useState<Set<string>>(() => readSnoozedIds());
  const [activeFeedback, setActiveFeedback] = useState<JobMatch | null>(null);

  const serverItems = jobsQuery.data?.items ?? [];
  const total = jobsQuery.data?.total ?? 0;

  // Accumulate pages locally when Load more advances page.
  const items = useMemo(() => {
    if (page === 1) return serverItems;
    if (!loadedItems) return serverItems;
    const byId = new Map(loadedItems.map((item) => [item.id, item]));
    for (const item of serverItems) byId.set(item.id, item);
    return [...byId.values()].sort(
      (a, b) => (b.scoreTotal ?? 0) - (a.scoreTotal ?? 0),
    );
  }, [loadedItems, page, serverItems]);

  const filtered = useMemo(
    () => items.filter((match) => matchPassesFeedFilter(match, filter)),
    [items, filter],
  );

  const counts = useMemo(() => {
    const next: Record<FeedFilterId, number> = {
      all: items.length,
      promising: 0,
      maybe: 0,
      weak: 0,
      review_location: 0,
    };
    for (const match of items) {
      const fit = presentFit(match.recommendation, match.scoreTotal);
      if (fit.bucket === 'strong' || fit.bucket === 'good') next.promising += 1;
      if (fit.bucket === 'maybe') next.maybe += 1;
      if (fit.bucket === 'skip' || fit.bucket === 'unscored') next.weak += 1;
    }
    return next;
  }, [items]);

  const canLoadMore = items.length < total;

  const pendingItems = useMemo(
    () =>
      (pendingQuery.data ?? []).filter(
        (item) => !snoozedIds.has(item.jobPostingId),
      ),
    [pendingQuery.data, snoozedIds],
  );

  useEffect(() => {
    if (activeFeedback) return;
    if (pendingItems.length === 0) return;
    setActiveFeedback(pendingItems[0] ?? null);
  }, [activeFeedback, pendingItems]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void pendingQuery.refetch();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [pendingQuery]);

  const handleExplore = useCallback(
    (jobPostingId: string, channel: ExploreChannel) => {
      void recordExplore({ jobPostingId, channel });
    },
    [recordExplore],
  );

  const snoozeFeedback = useCallback((jobPostingId: string) => {
    setSnoozedIds((current) => {
      const next = new Set(current);
      next.add(jobPostingId);
      writeSnoozedIds(next);
      return next;
    });
    setActiveFeedback(null);
  }, []);

  const handleApplied = useCallback(async () => {
    if (!activeFeedback) return;
    const jobPostingId = activeFeedback.jobPostingId;
    try {
      await submitFeedback({ jobPostingId, outcome: 'applied' }).unwrap();
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Could not save feedback'));
    }
  }, [activeFeedback, submitFeedback]);

  const handleSkipped = useCallback(
    async (input: { reason: ExploreSkipReason; message?: string }) => {
      if (!activeFeedback) return;
      const jobPostingId = activeFeedback.jobPostingId;
      try {
        const result = await submitFeedback({
          jobPostingId,
          outcome: 'skipped',
          reason: input.reason,
          message: input.message,
        }).unwrap();
        showToast(
          result.rematchedCount > 0
            ? `Feedback saved · refined ${result.rematchedCount} roles`
            : 'Feedback saved · feed updated',
          'success',
        );
      } catch (error) {
        throw new Error(getApiErrorMessage(error, 'Could not save feedback'));
      }
    },
    [activeFeedback, showToast, submitFeedback],
  );

  const finishFeedback = useCallback(() => {
    setActiveFeedback(null);
    void jobsQuery.refetch();
    void pendingQuery.refetch();
  }, [jobsQuery, pendingQuery]);

  return (
    <CareerModuleShell activeNav="jobs">
      <div className="space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Jobs
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
              Your matched feed
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Only roles that fit your work country / visa rules. Sync sources
              from Discovery — paste imports live there too. After you open a
              strong match, we&apos;ll ask if you applied so the feed can learn.
            </p>
          </div>
          <Link
            href="/career/sources"
            className="inline-flex items-center self-start rounded-xl border border-border px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            Open Discovery
          </Link>
        </header>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing{' '}
              <span className="font-medium text-foreground">
                {filtered.length}
              </span>
              {filter !== 'all' ? ` filtered` : ''} of{' '}
              <span className="font-medium text-foreground">{total}</span>{' '}
              eligible roles
              {items.length < total ? ` · loaded ${items.length}` : ''}.
            </p>
            <div className="flex flex-wrap gap-2">
              {FEED_FILTERS.map((item) => {
                const active = filter === item.id;
                const count = counts[item.id];
                return (
                  <Button variant="none"
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-border bg-card text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {item.label}
                    <span className="ml-1.5 opacity-70">{count}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {jobsQuery.isLoading && page === 1 ? (
            <div className="flex min-h-[160px] items-center justify-center">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : jobsQuery.isError ? (
            <CareerApiErrorState
              title="Could not load jobs"
              message="Eligible matches could not be loaded from the live API."
              onRetry={() => void jobsQuery.refetch()}
            />
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/40 px-5 py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                No eligible matches yet
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Connect and sync a source in Discovery. US-only remotes without
                visa stay out of this feed.
              </p>
              <Link
                href="/career/sources"
                className="mt-4 inline-flex rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground dark:text-black"
              >
                Go to Discovery
              </Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/40 px-5 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                Nothing in this bucket. Try All eligible.
              </p>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {filtered.map((match) => (
                  <JobMatchCard
                    key={match.id}
                    match={match}
                    rematching={
                      matchState.isLoading &&
                      rematchingId === match.jobPosting.id
                    }
                    onExplore={(channel) =>
                      handleExplore(match.jobPosting.id, channel)
                    }
                    onOpenFeedback={() => {
                      setActiveFeedback(match);
                    }}
                    onRematch={() => {
                      setRematchingId(match.jobPosting.id);
                      void (async () => {
                        try {
                          await matchSync(match.jobPosting.id).unwrap();
                          showToast('Match refreshed', 'success');
                        } catch (error) {
                          showToast(
                            getApiErrorMessage(error, 'Match failed'),
                            'error',
                          );
                        } finally {
                          setRematchingId(null);
                        }
                      })();
                    }}
                  />
                ))}
              </ul>
              {canLoadMore ? (
                <div className="flex justify-center pt-2">
                  <Button variant="none"
                    type="button"
                    disabled={jobsQuery.isFetching}
                    onClick={() => {
                      setLoadedItems(items);
                      setPage((current) => current + 1);
                    }}
                    className="rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                  >
                    {jobsQuery.isFetching
                      ? 'Loading…'
                      : `Load more (${items.length} of ${total})`}
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>

      {activeFeedback ? (
        <JobExploreFeedbackDialog
          match={activeFeedback}
          submitting={feedbackState.isLoading}
          onApplied={handleApplied}
          onSkipped={handleSkipped}
          onFinished={finishFeedback}
          onDismiss={() => snoozeFeedback(activeFeedback.jobPostingId)}
        />
      ) : null}
    </CareerModuleShell>
  );
}
