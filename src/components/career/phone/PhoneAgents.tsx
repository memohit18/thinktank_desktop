'use client';

import { useState } from 'react';
import {
  Bar,
  Card,
  CARD_TITLE_CLASS,
  Hero,
  MultiChips,
  PhoneButton,
  PhonePage,
  SMALL_CLASS,
  Tag,
  TextButton,
  TITLE_CLASS,
} from '@/components/phone/kit';
import {
  DEFAULT_AGENT_INSTRUCTION,
  getAgentRunActions,
  type AgentRuns,
} from '@/hooks/useAgentRuns';
import type { AgentExecution } from '@/lib/agents/types';
import { sentenceCase } from '@/lib/phoneFormat';

/** Same limit as on desktop. */
const MIN_INSTRUCTION = 8;

const STATUS: Record<
  string,
  { label: string; tone: 'accent' | 'sky' | 'good' | 'danger' }
> = {
  awaiting_approval: { label: 'Needs approval', tone: 'accent' },
  approved: { label: 'Approved', tone: 'sky' },
  running: { label: 'Running', tone: 'sky' },
  succeeded: { label: 'Done', tone: 'good' },
  failed: { label: 'Failed', tone: 'danger' },
};

/** Career, Agents tab. The desktop version is CareerAgentWorkspacePage. */
export default function PhoneAgents({ agents }: { agents: AgentRuns }) {
  return (
    <PhonePage>
      <NewPlan agents={agents} />
      {agents.isStale ? (
        <Card className="flex items-center justify-between gap-3">
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            Could not refresh. This is the last list we loaded.
          </p>
          <TextButton onClick={() => void agents.refetch()}>
            Try again
          </TextButton>
        </Card>
      ) : null}
      {agents.executions.length ? (
        agents.executions.map((execution) => (
          <RunCard key={execution.id} execution={execution} agents={agents} />
        ))
      ) : (
        <p className="px-4 text-center text-sm leading-[21px] text-muted-foreground">
          No plans yet. Nothing runs until you approve a plan.
        </p>
      )}
    </PhonePage>
  );
}

function NewPlan({ agents }: { agents: AgentRuns }) {
  const [instruction, setInstruction] = useState(DEFAULT_AGENT_INSTRUCTION);
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <Hero tone="sky">
      <label className="block">
        <span className={TITLE_CLASS}>What should the agent do?</span>
        <textarea
          rows={3}
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          className="mt-3 block w-full rounded-[15px] border border-border bg-card px-[15px] py-3 text-base leading-[21px] outline-none focus:border-foreground sm:text-sm"
        />
      </label>

      <p className="mt-4 text-[13px] font-semibold leading-[18px]">
        Agents to use
      </p>
      <p className={`mb-2 opacity-70 ${SMALL_CLASS}`}>
        {agents.isLoadingDefinitions
          ? 'Loading agents'
          : agents.isDefinitionsError
            ? 'Could not load the agents. They are picked for you.'
            : 'Pick none and they are chosen for you.'}
      </p>
      <MultiChips
        label="Agents to use"
        on="sky"
        options={agents.definitions.map((agent) => ({
          value: agent.key,
          label: agent.name,
        }))}
        values={selected}
        onToggle={(key) =>
          setSelected(
            selected.includes(key)
              ? selected.filter((item) => item !== key)
              : [...selected, key],
          )
        }
      />

      <PhoneButton
        tone="ink"
        className="mt-4 w-full"
        disabled={agents.busy || instruction.trim().length < MIN_INSTRUCTION}
        onClick={() => agents.createPlan(instruction, selected)}
      >
        {agents.isPlanning ? 'Planning' : 'Create plan'}
      </PhoneButton>
    </Hero>
  );
}

function RunCard({
  execution,
  agents,
}: {
  execution: AgentExecution;
  agents: AgentRuns;
}) {
  const { pendingApproval, canCancel, canRun, canResume } =
    getAgentRunActions(execution);
  const [isOpen, setIsOpen] = useState(false);
  const status = STATUS[execution.status];
  const steps = [...(execution.steps ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  const doneCount = steps.filter((step) => step.status === 'succeeded').length;
  const current =
    steps.find((step) => step.status === 'running') ?? steps[doneCount];
  const showsSteps = isOpen || Boolean(pendingApproval);

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <h2 className={`${CARD_TITLE_CLASS} ${isOpen ? '' : 'line-clamp-2'}`}>
          {execution.instruction}
        </h2>
        <Tag tone={status?.tone ?? 'soft'}>
          {status?.label ?? sentenceCase(execution.status)}
        </Tag>
      </div>

      {execution.status === 'running' && steps.length ? (
        <>
          <Bar label="Progress" value={doneCount} max={steps.length} />
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            Step {Math.min(doneCount + 1, steps.length)} of {steps.length}
            {current ? `, ${current.title}` : ''}
          </p>
        </>
      ) : null}

      {execution.error ? (
        <p
          className={`font-medium text-difficulty-hard-text [overflow-wrap:anywhere] ${SMALL_CLASS}`}
        >
          {execution.error}
        </p>
      ) : null}

      {showsSteps ? (
        <>
          {execution.planJson?.summary ? (
            <p className={`text-muted-foreground ${SMALL_CLASS}`}>
              {execution.planJson.summary}
            </p>
          ) : null}
          <ol className="flex flex-col gap-2.5">
            {steps.map((step, index) => (
              <li key={step.id} className="flex gap-2.5 text-sm leading-[21px]">
                <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">
                  {index + 1}
                </span>
                <span className="min-w-0 pt-0.5">
                  {step.title}
                  {pendingApproval ? null : (
                    <span className={`block text-muted-foreground ${SMALL_CLASS}`}>
                      {sentenceCase(step.status)}
                    </span>
                  )}
                  {step.error ? (
                    <span
                      className={`block text-difficulty-hard-text [overflow-wrap:anywhere] ${SMALL_CLASS}`}
                    >
                      {step.error}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ol>
        </>
      ) : null}
      {steps.length && !pendingApproval ? (
        <TextButton
          className="self-start"
          debounce={false}
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? 'Hide steps' : 'Show steps'}
        </TextButton>
      ) : null}

      {pendingApproval ? (
        <div className="flex gap-2">
          <PhoneButton
            tone="soft"
            className="flex-1"
            disabled={agents.busy}
            onClick={() => agents.reject(pendingApproval.id)}
          >
            Reject
          </PhoneButton>
          <PhoneButton
            className="flex-1 px-2"
            disabled={agents.busy}
            onClick={() => agents.approve(pendingApproval.id)}
          >
            Approve and run
          </PhoneButton>
        </div>
      ) : null}
      {canRun ? (
        <PhoneButton
          disabled={agents.busy}
          onClick={() => agents.start(execution.id)}
        >
          Run
        </PhoneButton>
      ) : null}
      {canResume ? (
        <PhoneButton
          tone="ink"
          disabled={agents.busy}
          onClick={() => agents.resume(execution.id)}
        >
          Try again from here
        </PhoneButton>
      ) : null}
      {canCancel ? (
        <PhoneButton
          tone={pendingApproval ? 'plain' : 'soft'}
          disabled={agents.busy}
          onClick={() => agents.cancel(execution.id)}
        >
          {execution.status === 'running' ? 'Cancel run' : 'Cancel plan'}
        </PhoneButton>
      ) : null}
    </Card>
  );
}
