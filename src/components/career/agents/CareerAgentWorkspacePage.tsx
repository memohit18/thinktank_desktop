'use client';
import Button from '@/components/ui/Button';

import { useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import PhoneAgents from '@/components/career/phone/PhoneAgents';
import { LoadingCards } from '@/components/phone/kit';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import {
  DEFAULT_AGENT_INSTRUCTION,
  getAgentRunActions,
  useAgentRuns,
} from '@/hooks/useAgentRuns';

export default function CareerAgentWorkspacePage() {
  const isPhone = useIsMobileNav();
  const agents = useAgentRuns();
  const { definitions, executions, hasActive, busy } = agents;

  const [instruction, setInstruction] = useState(DEFAULT_AGENT_INSTRUCTION);
  const [selected, setSelected] = useState<string[]>([]);

  const selectedLabel = useMemo(() => {
    if (!selected.length) return 'Auto-select from instruction';
    return selected.join(', ');
  }, [selected]);

  const toggleAgent = (key: string) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  if (isPhone && !agents.isError) {
    return (
      <CareerModuleShell activeNav="agents">
        {agents.isLoading ? (
          <LoadingCards label="Loading agents" />
        ) : (
          <PhoneAgents agents={agents} />
        )}
      </CareerModuleShell>
    );
  }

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
            {agents.isLoadingDefinitions ? (
              <Loader2 className="mt-3 size-4 animate-spin text-muted-foreground" />
            ) : agents.isDefinitionsError ? (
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
            onClick={() => void agents.createPlan(instruction, selected)}
            className="mt-5 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
          >
            {agents.isPlanning ? 'Planning…' : 'Create plan'}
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
          {agents.isStale ? (
            <p className="rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              Couldn’t refresh just now — showing the last loaded executions.{' '}
              <Button variant="none"
                type="button"
                className="font-medium text-foreground underline-offset-2 hover:underline"
                onClick={() => void agents.refetch()}
              >
                Retry
              </Button>
            </p>
          ) : null}
          {agents.isLoading ? (
            <div className="flex min-h-[140px] items-center justify-center">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : agents.isError ? (
            <CareerApiErrorState
              title="Could not load executions"
              message="Agent executions could not be loaded."
              onRetry={() => void agents.refetch()}
            />
          ) : executions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No executions yet. Create a plan above.
            </p>
          ) : (
            <ul className="space-y-4">
              {executions.map((execution) => {
                const { pendingApproval, canCancel, canRun, canResume } =
                  getAgentRunActions(execution);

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
                              onClick={() => void agents.approve(pendingApproval.id)}
                              className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                            >
                              Approve & run
                            </Button>
                            <Button variant="none"
                              type="button"
                              disabled={busy}
                              onClick={() => void agents.reject(pendingApproval.id)}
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
                            onClick={() => void agents.start(execution.id)}
                            className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                          >
                            Run
                          </Button>
                        ) : null}
                        {canResume ? (
                          <Button variant="none"
                            type="button"
                            disabled={busy}
                            onClick={() => void agents.resume(execution.id)}
                            className="rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
                          >
                            Resume
                          </Button>
                        ) : null}
                        {canCancel ? (
                          <Button variant="none"
                            type="button"
                            disabled={busy}
                            onClick={() => void agents.cancel(execution.id)}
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
