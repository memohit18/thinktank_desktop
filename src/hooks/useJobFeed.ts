'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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

/** Matched jobs with their filter, paging and "did you apply?" feedback. */
export function useJobFeed() {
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

  /** Feedback belongs to an opened role, and phones can give it from the list. */
  const markOpened = useCallback(
    async (match: JobMatch) => {
      if (match.exploredAt) return;
      await recordExplore({
        jobPostingId: match.jobPostingId,
        channel: 'view_role',
      }).unwrap();
    },
    [recordExplore],
  );

  const handleApplied = useCallback(async () => {
    if (!activeFeedback) return;
    const jobPostingId = activeFeedback.jobPostingId;
    try {
      await markOpened(activeFeedback);
      await submitFeedback({ jobPostingId, outcome: 'applied' }).unwrap();
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Could not save feedback'));
    }
  }, [activeFeedback, markOpened, submitFeedback]);

  const handleSkipped = useCallback(
    async (input: { reason: ExploreSkipReason; message?: string }) => {
      if (!activeFeedback) return;
      const jobPostingId = activeFeedback.jobPostingId;
      try {
        await markOpened(activeFeedback);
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
    [activeFeedback, markOpened, showToast, submitFeedback],
  );

  const finishFeedback = useCallback(() => {
    setActiveFeedback(null);
    void jobsQuery.refetch();
    void pendingQuery.refetch();
  }, [jobsQuery, pendingQuery]);

  const rematch = useCallback(
    async (jobPostingId: string) => {
      setRematchingId(jobPostingId);
      try {
        await matchSync(jobPostingId).unwrap();
        showToast('Match refreshed', 'success');
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Match failed'), 'error');
      } finally {
        setRematchingId(null);
      }
    },
    [matchSync, showToast],
  );

  return {
    items,
    filtered,
    counts,
    total,
    filter,
    setFilter,
    isLoading: jobsQuery.isLoading && page === 1,
    isError: jobsQuery.isError,
    isFetching: jobsQuery.isFetching,
    refetch: jobsQuery.refetch,
    canLoadMore,
    loadMore: () => {
      setLoadedItems(items);
      setPage((current) => current + 1);
    },
    rematchingId: matchState.isLoading ? rematchingId : null,
    rematch,
    recordExplore: handleExplore,
    activeFeedback,
    openFeedback: setActiveFeedback,
    isSubmittingFeedback: feedbackState.isLoading,
    markApplied: handleApplied,
    markSkipped: handleSkipped,
    finishFeedback,
    snoozeFeedback,
  };
}

export type JobFeed = ReturnType<typeof useJobFeed>;
