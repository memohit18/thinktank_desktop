'use client';

import Link from 'next/link';
import {
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { ChevronDown, ChevronRight, Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import type { BackgroundTask } from '@/lib/job-agent/types';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useAddBackgroundTaskCommentMutation,
  useCancelBackgroundTaskMutation,
  useEnqueueMaintainTaskMutation,
  useGetBackgroundTasksQuery,
  useResolveBackgroundTaskMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

export default function CareerTasksPage() {
  const { showToast } = useToast();
  const tasksQuery = useGetBackgroundTasksQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [enqueueMaintain, maintainState] = useEnqueueMaintainTaskMutation();
  const [cancelTask, cancelState] = useCancelBackgroundTaskMutation();
  const [addComment, commentState] = useAddBackgroundTaskCommentMutation();
  const [resolveTask, resolveState] = useResolveBackgroundTaskMutation();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [draftById, setDraftById] = useState<Record<string, string>>({});

  const items = tasksQuery.data?.items ?? [];
  const openFailures = useMemo(
    () =>
      items.filter(
        (task) =>
          task.status === 'failed' &&
          (task.resolutionStatus ?? 'open') === 'open',
      ),
    [items],
  );

  return (
    <CareerModuleShell activeNav="tasks">
      <div className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Tasks
            </p>
            <h1 className="mt-2 text-2xl font-bold text-foreground">
              Background tasks
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Queue visibility for maintain, discovery, pipeline, intel, and
              agents. Failure details stay collapsed — click to expand.
            </p>
          </div>
          <button
            type="button"
            disabled={maintainState.isLoading}
            onClick={async () => {
              try {
                await enqueueMaintain({ reason: 'manual-ui' }).unwrap();
                showToast('Maintain task enqueued', 'success');
              } catch (error) {
                showToast(
                  getApiErrorMessage(error, 'Could not enqueue maintain'),
                  'error',
                );
              }
            }}
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
          >
            {maintainState.isLoading ? 'Enqueueing…' : 'Run maintain'}
          </button>
        </header>

        {openFailures.length > 0 ? (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-foreground">
            {openFailures.length} open failure
            {openFailures.length === 1 ? '' : 's'} — expand to comment and
            resolve. Business auto-closes stay collapsed.
          </div>
        ) : null}

        {tasksQuery.isLoading ? (
          <div className="flex min-h-[180px] items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : tasksQuery.isError ? (
          <CareerApiErrorState
            title="Could not load tasks"
            message="Background tasks could not be loaded."
            onRetry={() => void tasksQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No tasks yet</p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {items.map((task) => {
              const expanded = expandedId === task.id;
              const draft = draftById[task.id] ?? '';
              const mapping = task.errorMap;
              const resolution = task.resolutionStatus ?? 'open';
              const isFailed = task.status === 'failed';
              const isOpenFailure = isFailed && resolution === 'open';
              const isClosedFailure =
                isFailed &&
                (resolution === 'resolved' || resolution === 'acknowledged');

              return (
                <li key={task.id} className="px-4 py-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      disabled={!isFailed}
                      onClick={() => {
                        if (!isFailed) return;
                        setExpandedId(expanded ? null : task.id);
                      }}
                      className={`min-w-0 flex-1 text-left ${
                        isFailed
                          ? 'cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent/40'
                          : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {isFailed ? (
                          expanded ? (
                            <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                          )
                        ) : null}
                        <p className="text-sm font-semibold text-foreground">
                          {task.type}
                        </p>
                        <StatusChip status={task.status} />
                        {isFailed ? <StatusChip status={resolution} /> : null}
                        {task.errorCode && task.errorCode !== 'no_error_message' ? (
                          <span className="rounded-md border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                            {task.errorCode}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {task.queueName} ·{' '}
                        {new Date(task.createdAt).toLocaleString()}
                        {isFailed && !expanded
                          ? isClosedFailure
                            ? ' · click for details'
                            : ' · click to resolve'
                          : null}
                      </p>
                    </button>

                    <div className="flex flex-wrap gap-2">
                      {isFailed ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(expanded ? null : task.id)
                          }
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
                        >
                          {expanded
                            ? 'Hide'
                            : isOpenFailure
                              ? 'Resolve'
                              : 'Details'}
                        </button>
                      ) : null}
                      {task.status === 'queued' ||
                      task.status === 'pending' ||
                      task.status === 'running' ? (
                        <button
                          type="button"
                          disabled={cancelState.isLoading}
                          onClick={async () => {
                            try {
                              await cancelTask(task.id).unwrap();
                              showToast('Task cancelled', 'success');
                            } catch (error) {
                              showToast(
                                getApiErrorMessage(error, 'Cancel failed'),
                                'error',
                              );
                            }
                          }}
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {expanded && isFailed ? (
                    <div className="mt-3 space-y-3 rounded-xl border border-border bg-muted/20 p-3">
                      <div className="space-y-1 text-xs text-muted-foreground">
                        {task.error ? (
                          <p className="text-red-500">{task.error}</p>
                        ) : null}
                        <p>
                          <span className="font-medium text-foreground">
                            {mapping?.title ?? 'Failure'}.
                          </span>{' '}
                          {mapping?.why ?? 'Unclassified failure.'}
                        </p>
                        <p>
                          <span className="font-medium text-foreground">
                            What to do:
                          </span>{' '}
                          {mapping?.resolveHint ??
                            'Add a note, then acknowledge or resolve.'}
                        </p>
                        {mapping?.reasonKind === 'business' ||
                        task.autoClosedBusiness ? (
                          <p className="rounded-lg border border-accent/30 bg-accent/5 px-2 py-1.5 text-foreground">
                            Business reason: expected lifecycle/approval stop.
                            Closed automatically so we don&apos;t spend time
                            debugging it.
                          </p>
                        ) : null}
                        {mapping?.agentAction === 'open_agents' ? (
                          <p>
                            <Link
                              href="/career/agents"
                              className="font-medium text-accent hover:underline"
                            >
                              Open Agents workspace
                            </Link>{' '}
                            to approve / resume the related execution.
                          </p>
                        ) : null}
                        {isClosedFailure ? (
                          <p className="text-muted-foreground">
                            Already {resolution}
                            {task.resolvedAt
                              ? ` · ${new Date(task.resolvedAt).toLocaleString()}`
                              : ''}
                          </p>
                        ) : null}
                      </div>

                      {isOpenFailure ? (
                        <>
                          <textarea
                            value={draft}
                            onChange={(event) =>
                              setDraftById((prev) => ({
                                ...prev,
                                [task.id]: event.target.value,
                              }))
                            }
                            rows={3}
                            placeholder="Comment for the activity log…"
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={
                                commentState.isLoading || !draft.trim()
                              }
                              onClick={async () => {
                                try {
                                  await addComment({
                                    id: task.id,
                                    message: draft.trim(),
                                  }).unwrap();
                                  setDraftById((prev) => ({
                                    ...prev,
                                    [task.id]: '',
                                  }));
                                  showToast(
                                    'Comment saved to activity log',
                                    'success',
                                  );
                                } catch (error) {
                                  showToast(
                                    getApiErrorMessage(error, 'Comment failed'),
                                    'error',
                                  );
                                }
                              }}
                              className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                            >
                              Add comment
                            </button>
                            <button
                              type="button"
                              disabled={resolveState.isLoading}
                              onClick={() =>
                                void handleResolve(
                                  task,
                                  'acknowledged',
                                  draft,
                                  setDraftById,
                                  resolveTask,
                                  showToast,
                                )
                              }
                              className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                            >
                              Acknowledge
                            </button>
                            <button
                              type="button"
                              disabled={resolveState.isLoading}
                              onClick={() =>
                                void handleResolve(
                                  task,
                                  'resolved',
                                  draft,
                                  setDraftById,
                                  resolveTask,
                                  showToast,
                                )
                              }
                              className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                            >
                              Mark resolved
                            </button>
                          </div>
                        </>
                      ) : null}

                      <ActivityLog task={task} />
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

function ActivityLog({ task }: { task: BackgroundTask }) {
  const activities = task.activities ?? [];
  if (activities.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">No activity logged.</p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Activity log
      </p>
      <ul className="space-y-2">
        {[...activities].reverse().map((activity) => (
          <li
            key={activity.id}
            className="rounded-lg border border-border bg-background px-3 py-2"
          >
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              <span className="font-semibold uppercase tracking-wide text-foreground">
                {activity.kind}
              </span>
              {activity.errorCode ? (
                <span className="font-mono">{activity.errorCode}</span>
              ) : null}
              <span>{new Date(activity.createdAt).toLocaleString()}</span>
            </div>
            <p className="mt-1 text-xs text-foreground">{activity.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatusChip({ status }: { status: string }) {
  const tone =
    status === 'failed' || status === 'error'
      ? 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'
      : status === 'succeeded' || status === 'resolved'
        ? 'border-accent/40 bg-accent/10 text-foreground'
        : status === 'acknowledged' || status === 'open'
          ? 'border-amber-500/40 bg-amber-500/10 text-foreground'
          : 'border-border bg-muted/40 text-muted-foreground';

  return (
    <span
      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${tone}`}
    >
      {status}
    </span>
  );
}

async function handleResolve(
  task: BackgroundTask,
  resolution: 'acknowledged' | 'resolved',
  draft: string,
  setDraftById: Dispatch<SetStateAction<Record<string, string>>>,
  resolveTask: ReturnType<typeof useResolveBackgroundTaskMutation>[0],
  showToast: (message: string, type: 'success' | 'error') => void,
) {
  try {
    await resolveTask({
      id: task.id,
      resolution,
      comment: draft.trim() || undefined,
    }).unwrap();
    setDraftById((prev) => ({ ...prev, [task.id]: '' }));
    showToast(
      resolution === 'resolved' ? 'Marked resolved' : 'Acknowledged',
      'success',
    );
  } catch (error) {
    showToast(getApiErrorMessage(error, 'Resolve failed'), 'error');
  }
}
