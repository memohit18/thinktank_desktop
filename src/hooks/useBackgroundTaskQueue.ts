'use client';

import { useMemo, useState } from 'react';
import { useToastAction } from '@/hooks/useToastAction';
import type { BackgroundTask } from '@/lib/job-agent/types';
import {
  useAddBackgroundTaskCommentMutation,
  useCancelBackgroundTaskMutation,
  useEnqueueMaintainTaskMutation,
  useGetBackgroundTasksQuery,
  useResolveBackgroundTaskMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

const POLL_LIVE_MS = 2500;
const POLL_IDLE_MS = 8000;
const NO_TASKS: BackgroundTask[] = [];

export const isTaskInFlight = (status: string) =>
  status === 'queued' || status === 'pending' || status === 'running';

const byTime = (key: 'createdAt' | 'updatedAt') => (
  a: BackgroundTask,
  b: BackgroundTask,
) => new Date(a[key]).getTime() - new Date(b[key]).getTime();

/** Background jobs, refreshed faster while something is running. */
export function useBackgroundTaskQueue() {
  const { isLocked, run } = useToastAction();
  const [pollingInterval, setPollingInterval] = useState(POLL_LIVE_MS);
  const tasksQuery = useGetBackgroundTasksQuery(undefined, {
    ...RTK_QUERY_FRESH_CACHE,
    pollingInterval,
    skipPollingIfUnfocused: true,
  });
  const [enqueueMaintain, maintainState] = useEnqueueMaintainTaskMutation();
  const [cancelTask, cancelState] = useCancelBackgroundTaskMutation();
  const [addComment, commentState] = useAddBackgroundTaskCommentMutation();
  const [resolveTask, resolveState] = useResolveBackgroundTaskMutation();
  const [draftById, setDraftById] = useState<Record<string, string>>({});

  const items = tasksQuery.data?.items ?? NO_TASKS;
  const { queue, processed } = useMemo(
    () => ({
      queue: items
        .filter((task) => isTaskInFlight(task.status))
        .sort(byTime('createdAt')),
      processed: items
        .filter((task) => !isTaskInFlight(task.status))
        .sort(byTime('updatedAt'))
        .reverse(),
    }),
    [items],
  );

  const nextInterval = queue.length > 0 ? POLL_LIVE_MS : POLL_IDLE_MS;
  if (nextInterval !== pollingInterval) setPollingInterval(nextInterval);

  const setDraft = (id: string, text: string) =>
    setDraftById((prev) => ({ ...prev, [id]: text }));

  return {
    items,
    queue,
    processed,
    succeeded: processed.filter((task) => task.status === 'succeeded').length,
    openFailures: processed.filter(
      (task) =>
        task.status === 'failed' &&
        (task.resolutionStatus ?? 'open') === 'open',
    ).length,
    pollingInterval,
    isLoading: tasksQuery.isLoading,
    isError: tasksQuery.isError,
    isFetching: tasksQuery.isFetching,
    refetch: tasksQuery.refetch,
    isEnqueueing: maintainState.isLoading,
    busy:
      isLocked ||
      maintainState.isLoading ||
      cancelState.isLoading ||
      commentState.isLoading ||
      resolveState.isLoading,
    /** Unsaved comment of a task. */
    draftFor: (id: string) => draftById[id] ?? '',
    setDraft,
    enqueueMaintain: () =>
      run(() => enqueueMaintain({ reason: 'manual-ui' }).unwrap(), {
        success: 'Clean-up queued',
        error: 'Could not start the clean-up',
      }),
    cancel: (id: string) =>
      run(() => cancelTask(id).unwrap(), {
        success: 'Task cancelled',
        error: 'Cancel failed',
      }),
    comment: async (id: string) => {
      const saved = await run(
        () =>
          addComment({ id, message: (draftById[id] ?? '').trim() }).unwrap(),
        { success: 'Comment saved to activity log', error: 'Comment failed' },
      );
      if (saved) setDraft(id, '');
      return saved;
    },
    resolve: async (id: string, resolution: 'acknowledged' | 'resolved') => {
      const saved = await run(
        () =>
          resolveTask({
            id,
            resolution,
            comment: (draftById[id] ?? '').trim() || undefined,
          }).unwrap(),
        {
          success:
            resolution === 'resolved' ? 'Marked resolved' : 'Acknowledged',
          error: 'Resolve failed',
        },
      );
      if (saved) setDraft(id, '');
      return saved;
    },
  };
}

export type BackgroundTaskQueue = ReturnType<typeof useBackgroundTaskQueue>;
