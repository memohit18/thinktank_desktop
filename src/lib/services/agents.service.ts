export const agentsService = {
  definitions: () => '/agents/definitions',
  executions: () => '/agents/executions',
  executionById: (id: string) => `/agents/executions/${id}`,
  cancelExecution: (id: string) => `/agents/executions/${id}/cancel`,
  runExecution: (id: string) => `/agents/executions/${id}/run`,
  resumeExecution: (id: string) => `/agents/executions/${id}/resume`,
  decideApproval: (id: string) => `/agents/approvals/${id}`,
};
