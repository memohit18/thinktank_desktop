'use client';
import Button from '@/components/ui/Button';

import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useCancelAgentExecutionMutation,
  useCreateAgentExecutionMutation,
  useDecideAgentApprovalMutation,
  useGetAgentDefinitionsQuery,
  useGetAgentExecutionsQuery,
  useResumeAgentExecutionMutation,
  useRunAgentExecutionMutation,
} from '@/lib/services/agentsApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

const ACTIVE_STATUSES = new Set(['approved', 'running']);

function isUnauthorizedError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  return (
    'status' in error &&
    (error as { status?: number | string }).status === 401
  );
}

export default function CareerAgentWorkspacePage() {
  const { showToast } = useToast();
  const { isLocked, runExclusive } = useExclusiveAction({ cooldownMs: 500 });
  const defsQuery = useGetAgentDefinitionsQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const execQuery = useGetAgentExecutionsQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [createExecution, createState] = useCreateAgentExecutionMutation();
  const [decideApproval, decideState] = useDecideAgentApprovalMutation();
  const [cancelExecution, cancelState] = useCancelAgentExecutionMutation();
  const [runExecution, runState] = useRunAgentExecutionMutation();
  const [resumeExecution, resumeState] = useResumeAgentExecutionMutation();

  const [instruction, setInstruction] = useState(
    'Find remote backend opportunities, research companies, and prepare outreach for top matches.',
  );
  const [selected, setSelected] = useState<string[]>([]);

  const definitions = defsQuery.data ?? [];
  const executions = execQuery.data ?? [];
  const hasExecutionData = Array.isArray(execQuery.data);
  const sessionExpired = isUnauthorizedError(execQuery.error);
  const showExecutionsError = execQuery.isError && !hasExecutionData;

  const hasActive = useMemo(
    () =>
      hasExecutionData &&
      !sessionExpired &&
      executions.some((item) => ACTIVE_STATUSES.has(item.status)),
    [executions, hasExecutionData, sessionExpired],
  );

  useEffect(() => {
    // Poll while runs are active. Global apiSlice handles 401 → re-login redirect.
    if (!hasActive) return;
    const timer = window.setInterval(() => {
      void execQuery.refetch();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [hasActive, execQuery]);

  const selectedLabel = useMemo(() => {
    if (!selected.length) return 'Auto-select from instruction';
    return selected.join(', ');
  }, [selected]);

  const toggleAgent = (key: string) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const busy =
    isLocked ||
    createState.isLoading ||
    decideState.isLoading ||
    cancelState.isLoading ||
    runState.isLoading ||
    resumeState.isLoading;

  return (
    <CareerModuleShell activeNav="agents">
      <div className="space-y-8">
        <header>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Agent Workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">
            Plan, approve & run
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Create a plan, approve it, then LangGraph runs domain tools on{' '}
            <span className="font-medium text-foreground">ja.agent</span>.
            Outreach send and application submit stay approval-gated — the
            runtime drafts/prepares only.
          </p>
        </header>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">
            New instruction
          </h2>
          <label className="mt-4 block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Instruction
            </span>
            <textarea
              value={instruction}
              onChange={(event) => setInstruction(event.target.value)}
              rows={4}
              className="w-full resize-y rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Agents ({selectedLabel})
            </p>
            {defsQuery.isLoading ? (
              <Loader2 className="mt-3 size-4 animate-spin text-muted-foreground" />
            ) : defsQuery.isError ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Could not load agent definitions.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {definitions.map((def) => {
                  const active = selected.includes(def.key);
                  return (
                    <Button variant="none"
                      key={def.key}
                      type="button"
                      onClick={() => toggleAgent(def.key)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs ${
                        active
                          ? 'border-accent bg-accent/15 text-foreground'
                          : 'border-border text-muted-foreground hover:bg-muted'
                      }`}
                      title={def.description}
                    >
                      <span className="block font-semibold">{def.name}</span>
                      <span className="mt-0.5 block opacity-80">{def.key}</span>
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          <Button variant="none"
            type="button"
            disabled={busy || instruction.trim().length < 8}
            onClick={() => {
              void runExclusive(async () => {
                try {
                  await createExecution({
                    instruction: instruction.trim(),
                    agentKeys: selected.length ? selected : undefined,
                  }).unwrap();
                  showToast(
                    'Execution planned — awaiting approval',
                    'success',
                  );
                } catch (error) {
                  showToast(
                    getApiErrorMessage(error, 'Could not create plan'),
                    'error',
                  );
                }
              });
            }}
            className="mt-5 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
          >
            {createState.isLoading ? 'Planning…' : 'Create plan'}
          </Button>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">
              Executions
            </h2>
            {hasActive ? (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" />
                Updating active runs…
              </p>
            ) : null}
          </div>
          {hasExecutionData && execQuery.isError && !sessionExpired ? (
            <p className="rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              Couldn’t refresh just now — showing the last loaded executions.{' '}
              <Button variant="none"
                type="button"
                className="font-medium text-foreground underline-offset-2 hover:underline"
                onClick={() => void execQuery.refetch()}
              >
                Retry
              </Button>
            </p>
          ) : null}
          {execQuery.isLoading && !hasExecutionData ? (
            <div className="flex min-h-[140px] items-center justify-center">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : showExecutionsError ? (
            <CareerApiErrorState
              title="Could not load executions"
              message="Agent executions could not be loaded."
              onRetry={() => void execQuery.refetch()}
            />
          ) : executions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No executions yet. Create a plan above.
            </p>
          ) : (
            <ul className="space-y-4">
              {executions.map((execution) => {
                const pendingApproval = execution.approvals?.find(
                  (item) => item.status === 'pending',
                );
                const canCancel = ![
                  'succeeded',
                  'cancelled',
                ].includes(execution.status);
                const canRun = execution.status === 'approved';
                const canResume = execution.status === 'failed';

                return (
                  <li
                    key={execution.id}
                    className="rounded-2xl border border-border bg-card p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {execution.status}
                          {execution.status === 'running' ? (
                            <Loader2 className="ml-2 inline size-3.5 animate-spin text-muted-foreground" />
                          ) : null}
                        </p>
                        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                          {execution.instruction}
                        </p>
                        {execution.planJson?.summary ? (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Plan: {execution.planJson.summary}
                          </p>
                        ) : null}
                        {execution.error ? (
                          <p className="mt-2 text-xs text-red-600 dark:text-red-400">
                            {execution.error}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {pendingApproval ? (
                          <>
                            <Button variant="none"
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                void runExclusive(async () => {
                                  try {
                                    await decideApproval({
                                      id: pendingApproval.id,
                                      decision: 'approved',
                                    }).unwrap();
                                    showToast(
                                      'Plan approved — LangGraph run queued',
                                      'success',
                                    );
                                  } catch (error) {
                                    showToast(
                                      getApiErrorMessage(
                                        error,
                                        'Approve failed',
                                      ),
                                      'error',
                                    );
                                  }
                                });
                              }}
                              className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                            >
                              Approve & run
                            </Button>
                            <Button variant="none"
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                void runExclusive(async () => {
                                  try {
                                    await decideApproval({
                                      id: pendingApproval.id,
                                      decision: 'rejected',
                                      reason:
                                        'Rejected from Agent Workspace UI',
                                    }).unwrap();
                                    showToast('Plan rejected', 'success');
                                  } catch (error) {
                                    showToast(
                                      getApiErrorMessage(
                                        error,
                                        'Reject failed',
                                      ),
                                      'error',
                                    );
                                  }
                                });
                              }}
                              className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                            >
                              Reject
                            </Button>
                          </>
                        ) : null}
                        {canRun ? (
                          <Button variant="none"
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              void runExclusive(async () => {
                                try {
                                  await runExecution(execution.id).unwrap();
                                  showToast('Agent run queued', 'success');
                                } catch (error) {
                                  showToast(
                                    getApiErrorMessage(error, 'Run failed'),
                                    'error',
                                  );
                                }
                              });
                            }}
                            className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                          >
                            Run
                          </Button>
                        ) : null}
                        {canResume ? (
                          <Button variant="none"
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              void runExclusive(async () => {
                                try {
                                  await resumeExecution(execution.id).unwrap();
                                  showToast('Agent resume queued', 'success');
                                } catch (error) {
                                  showToast(
                                    getApiErrorMessage(error, 'Resume failed'),
                                    'error',
                                  );
                                }
                              });
                            }}
                            className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                          >
                            Resume
                          </Button>
                        ) : null}
                        {canCancel ? (
                          <Button variant="none"
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              void runExclusive(async () => {
                                try {
                                  await cancelExecution(execution.id).unwrap();
                                  showToast('Execution cancelled', 'success');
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
                            Cancel
                          </Button>
                        ) : null}
                      </div>
                    </div>

                    {execution.steps?.length ? (
                      <ol className="mt-4 space-y-2">
                        {execution.steps.map((step) => (
                          <li
                            key={step.id}
                            className="rounded-xl border border-border px-3 py-2 text-xs"
                          >
                            <span className="font-semibold text-foreground">
                              {step.sortOrder + 1}. {step.title}
                            </span>
                            <span className="mt-1 block text-muted-foreground">
                              {step.agentKey} · {step.status}
                              {step.requiresApproval
                                ? ' · send/submit gated'
                                : ''}
                            </span>
                            {step.error ? (
                              <span className="mt-1 block text-red-600 dark:text-red-400">
                                {step.error}
                              </span>
                            ) : null}
                          </li>
                        ))}
                      </ol>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </CareerModuleShell>
  );
}
