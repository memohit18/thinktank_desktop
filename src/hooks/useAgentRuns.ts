'use client';

import { useEffect } from 'react';
import { useToastAction } from '@/hooks/useToastAction';
import type { AgentExecution } from '@/lib/agents/types';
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
const NO_EXECUTIONS: AgentExecution[] = [];

export const DEFAULT_AGENT_INSTRUCTION =
  'Find remote backend opportunities, research companies, and prepare outreach for top matches.';

function isUnauthorizedError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  return (
    'status' in error &&
    (error as { status?: number | string }).status === 401
  );
}

/** Agent plans: create, approve, run. Refreshes itself while one is running. */
export function useAgentRuns() {
  const { isLocked, run } = useToastAction();
  const defsQuery = useGetAgentDefinitionsQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const execQuery = useGetAgentExecutionsQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const [createExecution, createState] = useCreateAgentExecutionMutation();
  const [decideApproval, decideState] = useDecideAgentApprovalMutation();
  const [cancelExecution, cancelState] = useCancelAgentExecutionMutation();
  const [runExecution, runState] = useRunAgentExecutionMutation();
  const [resumeExecution, resumeState] = useResumeAgentExecutionMutation();

  const executions = execQuery.data ?? NO_EXECUTIONS;
  const hasData = Array.isArray(execQuery.data);
  const sessionExpired = isUnauthorizedError(execQuery.error);
  const hasActive =
    !sessionExpired &&
    executions.some((item) => ACTIVE_STATUSES.has(item.status));

  useEffect(() => {
    // Poll while runs are active. Global apiSlice handles 401 → re-login redirect.
    if (!hasActive) return;
    const timer = window.setInterval(() => {
      void execQuery.refetch();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [hasActive, execQuery]);

  return {
    definitions: defsQuery.data ?? [],
    isLoadingDefinitions: defsQuery.isLoading,
    isDefinitionsError: defsQuery.isError,
    executions,
    hasActive,
    isLoading: execQuery.isLoading && !hasData,
    isError: execQuery.isError && !hasData,
    /** The list is from before the last refresh failed. */
    isStale: hasData && execQuery.isError && !sessionExpired,
    refetch: execQuery.refetch,
    isPlanning: createState.isLoading,
    busy:
      isLocked ||
      createState.isLoading ||
      decideState.isLoading ||
      cancelState.isLoading ||
      runState.isLoading ||
      resumeState.isLoading,
    createPlan: (instruction: string, agentKeys: string[]) =>
      run(
        () =>
          createExecution({
            instruction: instruction.trim(),
            agentKeys: agentKeys.length ? agentKeys : undefined,
          }).unwrap(),
        {
          success: 'Plan ready for your approval',
          error: 'Could not create plan',
        },
      ),
    approve: (approvalId: string) =>
      run(
        () => decideApproval({ id: approvalId, decision: 'approved' }).unwrap(),
        {
          success: 'Plan approved, run queued',
          error: 'Approve failed',
        },
      ),
    reject: (approvalId: string) =>
      run(
        () =>
          decideApproval({
            id: approvalId,
            decision: 'rejected',
            reason: 'Rejected from Agent Workspace UI',
          }).unwrap(),
        { success: 'Plan rejected', error: 'Reject failed' },
      ),
    start: (id: string) =>
      run(() => runExecution(id).unwrap(), {
        success: 'Agent run queued',
        error: 'Run failed',
      }),
    resume: (id: string) =>
      run(() => resumeExecution(id).unwrap(), {
        success: 'Agent resume queued',
        error: 'Resume failed',
      }),
    cancel: (id: string) =>
      run(() => cancelExecution(id).unwrap(), {
        success: 'Execution cancelled',
        error: 'Cancel failed',
      }),
  };
}

export type AgentRuns = ReturnType<typeof useAgentRuns>;

/** Which buttons a plan shows in its current state. */
export function getAgentRunActions(execution: AgentExecution) {
  return {
    pendingApproval: execution.approvals?.find(
      (item) => item.status === 'pending',
    ),
    canCancel: !['succeeded', 'cancelled'].includes(execution.status),
    canRun: execution.status === 'approved',
    canResume: execution.status === 'failed',
  };
}
