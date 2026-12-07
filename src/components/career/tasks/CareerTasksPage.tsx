'use client';
import Button from '@/components/ui/Button';

import Link from 'next/link';
import {
  createElement,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Brain,
  CheckCircle2,
  CircleDashed,
  Clock3,
  Loader2,
  Radar,
  RefreshCw,
  Search,
  Workflow,
  XCircle,
} from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';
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

const POLL_LIVE_MS = 2500;
const POLL_IDLE_MS = 8000;

export default function CareerTasksPage() {
  const { showToast } = useToast();
  const { isLocked, runExclusive } = useExclusiveAction({ cooldownMs: 500 });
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
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftById, setDraftById] = useState<Record<string, string>>({});

  const items = tasksQuery.data?.items ?? [];

  const { queue, processed, summary, openFailures } = useMemo(() => {
    const inFlight = items
      .filter((task) => isInFlight(task.status))
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
    const done = items
      .filter((task) => !isInFlight(task.status))
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    const failures = done.filter(
      (task) =>
        task.status === 'failed' &&
        (task.resolutionStatus ?? 'open') === 'open',
    );
    return {
      queue: inFlight,
      processed: done,
      openFailures: failures,
      summary: {
        inFlight: inFlight.length,
        succeeded: done.filter((task) => task.status === 'succeeded').length,
        failed: done.filter((task) => task.status === 'failed').length,
        total: items.length,
      },
    };
  }, [items]);

  useEffect(() => {
    setPollingInterval(summary.inFlight > 0 ? POLL_LIVE_MS : POLL_IDLE_MS);
  }, [summary.inFlight]);

  useEffect(() => {
    if (!selectedId) return;
    if (!items.some((task) => task.id === selectedId)) {
      setSelectedId(null);
    }
  }, [items, selectedId]);

  const selected =
    items.find((task) => task.id === selectedId) ??
    queue[0] ??
    processed[0] ??
    null;

  return (
    <CareerModuleShell activeNav="tasks">
      <div className="min-w-0 space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Tasks
            </p>
            <h1 className="mt-2 text-2xl font-bold text-foreground">
              Background task queue
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              FIFO visualization — enqueue at rear, worker dequeues from front.
              Live polling keeps nodes moving without a page reload.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1">
                <span
                  className={`size-1.5 rounded-full ${
                    tasksQuery.isFetching
                      ? 'animate-pulse bg-sky-500'
                      : summary.inFlight > 0
                        ? 'bg-sky-500'
                        : 'bg-muted-foreground/50'
                  }`}
                />
                Live · poll {Math.round(pollingInterval / 1000)}s
                {tasksQuery.isFetching ? ' · syncing' : ''}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground/80">
                Queue&lt;BackgroundTask&gt;
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 self-start">
            <Button variant="none"
              type="button"
              onClick={() => void tasksQuery.refetch()}
              disabled={tasksQuery.isFetching}
              className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-60"
            >
              <RefreshCw
                className={`size-3.5 ${tasksQuery.isFetching ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
            <Button variant="none"
              type="button"
              disabled={isLocked || maintainState.isLoading}
              onClick={() => {
                void runExclusive(async () => {
                  try {
                    await enqueueMaintain({ reason: 'manual-ui' }).unwrap();
                    showToast('Enqueued at rear', 'success');
                  } catch (error) {
                    showToast(
                      getApiErrorMessage(error, 'Could not enqueue maintain'),
                      'error',
                    );
                  }
                });
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
            >
              <ArrowRight className="size-3.5" />
              {maintainState.isLoading ? 'Enqueueing…' : 'Enqueue maintain'}
            </Button>
          </div>
        </header>

        {!tasksQuery.isLoading && !tasksQuery.isError ? (
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatChip
              label="size()"
              value={summary.inFlight}
              hint="nodes in queue"
              tone="live"
            />
            <StatChip
              label="dequeued ✓"
              value={summary.succeeded}
              hint="succeeded"
              tone="ok"
            />
            <StatChip
              label="dequeued ✗"
              value={openFailures.length}
              hint="open failures"
              tone={openFailures.length > 0 ? 'warn' : 'neutral'}
            />
            <StatChip
              label="seen"
              value={summary.total}
              hint="total in window"
              tone="neutral"
            />
          </section>
        ) : null}

        {tasksQuery.isLoading ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-border bg-card">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : tasksQuery.isError ? (
          <CareerApiErrorState
            title="Could not load tasks"
            message="Background tasks could not be loaded."
            onRetry={() => void tasksQuery.refetch()}
          />
        ) : (
          <div className="space-y-4">
            <QueueBoard
              queue={queue}
              selectedId={selected?.id ?? null}
              onSelect={setSelectedId}
            />

            <ProcessedRail
              processed={processed}
              selectedId={selected?.id ?? null}
              onSelect={setSelectedId}
            />

            {selected ? (
              <TaskInspector
                task={selected}
                draft={draftById[selected.id] ?? ''}
                setDraftById={setDraftById}
                cancelState={cancelState}
                commentState={commentState}
                resolveState={resolveState}
                cancelTask={cancelTask}
                addComment={addComment}
                resolveTask={resolveTask}
                showToast={showToast}
                isLocked={isLocked}
                runExclusive={runExclusive}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-10 text-center">
                <CircleDashed className="mx-auto size-8 text-muted-foreground/50" />
                <p className="mt-3 text-sm font-medium text-foreground">
                  Queue is empty
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Enqueue maintain or sync a source — new nodes appear at rear.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </CareerModuleShell>
  );
}

function QueueBoard({
  queue,
  selectedId,
  onSelect,
}: {
  queue: BackgroundTask[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
            Active queue
          </p>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            front = dequeue (worker) · rear = enqueue
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <ArrowLeft className="size-3" /> Front
          </span>
          <span className="inline-flex items-center gap-1">
            Rear <ArrowRight className="size-3" />
          </span>
        </div>
      </div>

      <div className="bg-[linear-gradient(90deg,color-mix(in_srgb,var(--accent)_6%,transparent),transparent_30%,transparent_70%,color-mix(in_srgb,var(--accent)_6%,transparent))] p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>FRONT</span>
          <span>REAR</span>
        </div>

        {queue.length === 0 ? (
          <div className="flex min-h-[112px] w-full items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-4 text-sm text-muted-foreground">
            ∅ empty — waiting for enqueue
          </div>
        ) : (
          <div className="min-w-0 overflow-x-auto overscroll-x-contain pb-2 [-ms-overflow-style:none] [scrollbar-width:thin]">
            <div className="flex w-max items-stretch gap-3 pt-3">
              {queue.map((task, index) => {
                const isFront = index === 0;
                const isRear = index === queue.length - 1;
                const selected = selectedId === task.id;
                const TypeIcon = typeIcon(task.type);

                return (
                  <div
                    key={task.id}
                    className="flex shrink-0 items-center gap-3"
                  >
                    <Button variant="none"
                      type="button"
                      onClick={() => onSelect(task.id)}
                      className={`relative box-border flex h-[124px] w-[168px] shrink-0 flex-col gap-2 overflow-hidden rounded-xl border px-3 py-3 text-left transition ${
                        selected
                          ? 'border-accent bg-accent/10 shadow-[0_0_0_1px_color-mix(in_srgb,var(--accent)_40%,transparent)]'
                          : 'border-border bg-background hover:border-accent/40'
                      } ${
                        task.status === 'running'
                          ? 'ring-1 ring-sky-500/40'
                          : ''
                      }`}
                    >
                      {(isFront || isRear) && (
                        <span
                          className={`absolute left-2 top-1.5 z-10 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                            isFront
                              ? 'bg-sky-500 text-white'
                              : 'bg-foreground text-background'
                          }`}
                        >
                          {isFront && isRear
                            ? 'front · rear'
                            : isFront
                              ? 'front'
                              : 'rear'}
                        </span>
                      )}
                      <div
                        className={`flex min-w-0 items-center gap-2 ${
                          isFront || isRear ? 'pt-4' : ''
                        }`}
                      >
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40">
                          <TypeIcon
                            className={`size-3.5 ${
                              task.status === 'running'
                                ? 'animate-spin text-sky-500'
                                : 'text-muted-foreground'
                            }`}
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold capitalize text-foreground">
                            {presentType(task.type)}
                          </p>
                          <p className="font-mono text-[10px] text-muted-foreground">
                            [{index}]
                          </p>
                        </div>
                      </div>
                      <StatusChip status={task.status} />
                      <p className="truncate font-mono text-[10px] text-muted-foreground">
                        {task.queueName}
                      </p>
                    </Button>
                    {index < queue.length - 1 ? (
                      <span
                        className="flex w-4 shrink-0 items-center justify-center text-base text-muted-foreground"
                        aria-hidden
                      >
                        →
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-4 px-1 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ArrowLeft className="size-3" />
            dequeue / worker
          </span>
          <span className="inline-flex items-center gap-1.5">
            enqueue
            <ArrowRight className="size-3" />
          </span>
          {queue.length > 0 ? (
            <span className="font-mono text-muted-foreground/80">
              scroll → · n={queue.length}
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ProcessedRail({
  processed,
  selectedId,
  onSelect,
}: {
  processed: BackgroundTask[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (processed.length === 0) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="mb-3 flex items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Processed (dequeued)
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Left the queue — click a node to inspect.
          </p>
        </div>
        <p className="font-mono text-[11px] text-muted-foreground">
          n={processed.length}
        </p>
      </div>
      <div className="min-w-0 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:thin]">
        <div className="flex w-max gap-2">
        {processed.map((task) => {
          const selected = selectedId === task.id;
          const failed = task.status === 'failed';
          const TypeIcon = typeIcon(task.type);
          return (
            <Button variant="none"
              key={task.id}
              type="button"
              onClick={() => onSelect(task.id)}
              className={`box-border flex h-[88px] w-[140px] shrink-0 flex-col gap-1.5 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition ${
                selected
                  ? 'border-accent bg-accent/10'
                  : failed
                    ? 'border-red-500/25 bg-red-500/5 hover:border-red-500/40'
                    : 'border-border bg-background hover:border-accent/30'
              }`}
            >
              <div className="flex items-center gap-2">
                {failed ? (
                  <XCircle className="size-3.5 text-red-500" />
                ) : task.status === 'succeeded' ? (
                  <CheckCircle2 className="size-3.5 text-accent" />
                ) : (
                  <TypeIcon className="size-3.5 text-muted-foreground" />
                )}
                <span className="truncate text-xs font-semibold capitalize text-foreground">
                  {presentType(task.type)}
                </span>
              </div>
              <StatusChip status={task.status} />
              <span className="truncate font-mono text-[10px] text-muted-foreground">
                {formatWhen(task.updatedAt)}
              </span>
            </Button>
          );
        })}
        </div>
      </div>
    </section>
  );
}

function TaskInspector({
  task,
  draft,
  setDraftById,
  cancelState,
  commentState,
  resolveState,
  cancelTask,
  addComment,
  resolveTask,
  showToast,
  isLocked,
  runExclusive,
}: {
  task: BackgroundTask;
  draft: string;
  setDraftById: Dispatch<SetStateAction<Record<string, string>>>;
  cancelState: { isLoading: boolean };
  commentState: { isLoading: boolean };
  resolveState: { isLoading: boolean };
  cancelTask: ReturnType<typeof useCancelBackgroundTaskMutation>[0];
  addComment: ReturnType<typeof useAddBackgroundTaskCommentMutation>[0];
  resolveTask: ReturnType<typeof useResolveBackgroundTaskMutation>[0];
  showToast: (message: string, type: 'success' | 'error') => void;
  isLocked: boolean;
  runExclusive: <T,>(action: () => Promise<T> | T) => Promise<T | undefined>;
}) {
  const mapping = task.errorMap;
  const resolution = task.resolutionStatus ?? 'open';
  const isFailed = task.status === 'failed';
  const isOpenFailure = isFailed && resolution === 'open';
  const isClosedFailure =
    isFailed && (resolution === 'resolved' || resolution === 'acknowledged');
  const inFlight = isInFlight(task.status);

  return (
    <section className="rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex items-start gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-muted/30">
            {createElement(typeIcon(task.type), {
              className: `size-4 ${inFlight && task.status === 'running' ? 'animate-spin text-sky-500' : 'text-muted-foreground'}`,
            })}
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Inspector · selected node
            </p>
            <h2 className="mt-1 text-base font-semibold capitalize text-foreground">
              {presentType(task.type)}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <StatusChip status={task.status} />
              {isFailed ? <StatusChip status={resolution} /> : null}
              <span className="font-mono text-[10px] text-muted-foreground">
                {task.id.slice(0, 8)}…
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {inFlight ? (
            <Button variant="none"
              type="button"
              disabled={isLocked || cancelState.isLoading}
              onClick={() => {
                void runExclusive(async () => {
                  try {
                    await cancelTask(task.id).unwrap();
                    showToast('Task cancelled', 'success');
                  } catch (error) {
                    showToast(
                      getApiErrorMessage(error, 'Cancel failed'),
                      'error',
                    );
                  }
                });
              }}
              className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
            >
              Cancel
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
        <MetaCell label="queue" value={task.queueName} mono />
        <MetaCell label="created" value={formatWhen(task.createdAt)} />
        <MetaCell label="updated" value={formatWhen(task.updatedAt)} />
        <MetaCell
          label="code"
          value={
            task.errorCode && task.errorCode !== 'no_error_message'
              ? task.errorCode
              : '—'
          }
          mono={Boolean(
            task.errorCode && task.errorCode !== 'no_error_message',
          )}
        />
      </div>

      {isFailed ? (
        <div className="space-y-3 border-t border-border px-4 py-4 sm:px-5">
          <div className="space-y-1 text-xs text-muted-foreground">
            {task.error ? <p className="text-red-500">{task.error}</p> : null}
            <p>
              <span className="font-medium text-foreground">
                {mapping?.title ?? 'Failure'}.
              </span>{' '}
              {mapping?.why ?? 'Unclassified failure.'}
            </p>
            <p>
              <span className="font-medium text-foreground">What to do:</span>{' '}
              {mapping?.resolveHint ??
                'Add a note, then acknowledge or resolve.'}
            </p>
            {mapping?.reasonKind === 'business' || task.autoClosedBusiness ? (
              <p className="rounded-lg border border-accent/30 bg-accent/5 px-2 py-1.5 text-foreground">
                Business reason: expected lifecycle/approval stop. Closed
                automatically so we don&apos;t spend time debugging it.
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
              <p>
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
                <Button variant="none"
                  type="button"
                  disabled={
                    isLocked || commentState.isLoading || !draft.trim()
                  }
                  onClick={() => {
                    void runExclusive(async () => {
                      try {
                        await addComment({
                          id: task.id,
                          message: draft.trim(),
                        }).unwrap();
                        setDraftById((prev) => ({ ...prev, [task.id]: '' }));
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
                    });
                  }}
                  className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                >
                  Add comment
                </Button>
                <Button variant="none"
                  type="button"
                  disabled={isLocked || resolveState.isLoading}
                  onClick={() => {
                    void runExclusive(() =>
                      handleResolve(
                        task,
                        'acknowledged',
                        draft,
                        setDraftById,
                        resolveTask,
                        showToast,
                      ),
                    );
                  }}
                  className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                >
                  Acknowledge
                </Button>
                <Button variant="none"
                  type="button"
                  disabled={isLocked || resolveState.isLoading}
                  onClick={() => {
                    void runExclusive(() =>
                      handleResolve(
                        task,
                        'resolved',
                        draft,
                        setDraftById,
                        resolveTask,
                        showToast,
                      ),
                    );
                  }}
                  className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                >
                  Mark resolved
                </Button>
              </div>
            </>
          ) : null}

          <ActivityLog task={task} />
        </div>
      ) : null}
    </section>
  );
}

function StatChip({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: number;
  hint: string;
  tone: 'live' | 'ok' | 'warn' | 'neutral';
}) {
  const toneClass =
    tone === 'live'
      ? 'border-sky-500/25 bg-sky-500/5'
      : tone === 'ok'
        ? 'border-accent/30 bg-accent/5'
        : tone === 'warn'
          ? 'border-amber-500/30 bg-amber-500/5'
          : 'border-border bg-card';

  return (
    <div className={`rounded-2xl border px-4 py-3 ${toneClass}`}>
      <p className="font-mono text-[11px] font-semibold text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function MetaCell({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/20 px-2.5 py-2">
      <dt className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd
        className={`mt-0.5 truncate text-foreground ${
          mono ? 'font-mono text-[11px]' : 'text-xs font-medium'
        }`}
        title={value}
      >
        {value}
      </dd>
    </div>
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
          : status === 'running' || status === 'queued' || status === 'pending'
            ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
            : 'border-border bg-muted/40 text-muted-foreground';

  return (
    <span
      className={`inline-flex w-fit rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${tone}`}
    >
      {status}
    </span>
  );
}

function isInFlight(status: string) {
  return status === 'queued' || status === 'pending' || status === 'running';
}

function presentType(type: string) {
  return type.replace(/[_-]+/g, ' ').trim() || type;
}

function typeIcon(type: string) {
  const key = type.toLowerCase();
  if (key.includes('maintain')) return RefreshCw;
  if (key.includes('discover') || key.includes('sync')) return Search;
  if (key.includes('pipeline') || key.includes('match')) return Workflow;
  if (key.includes('intel') || key.includes('company')) return Brain;
  if (key.includes('agent')) return Bot;
  if (key.includes('radar') || key.includes('scan')) return Radar;
  return Clock3;
}

function formatWhen(value: string) {
  try {
    return new Date(value).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return value;
  }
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
