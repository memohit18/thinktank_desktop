'use client';

import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useCancelBackgroundTaskMutation,
  useEnqueueMaintainTaskMutation,
  useGetBackgroundTasksQuery,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

export default function CareerTasksPage() {
  const { showToast } = useToast();
  const tasksQuery = useGetBackgroundTasksQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [enqueueMaintain, maintainState] = useEnqueueMaintainTaskMutation();
  const [cancelTask, cancelState] = useCancelBackgroundTaskMutation();

  const items = tasksQuery.data?.items ?? [];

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
              Queue visibility for maintain, discovery, pipeline, and intel jobs.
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
            {items.map((task) => (
              <li key={task.id} className="px-4 py-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {task.type}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {task.status} · {task.queueName} ·{' '}
                      {new Date(task.createdAt).toLocaleString()}
                    </p>
                    {task.error ? (
                      <p className="mt-1 text-xs text-red-500">{task.error}</p>
                    ) : null}
                  </div>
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
              </li>
            ))}
          </ul>
        )}
      </div>
    </CareerModuleShell>
  );
}
