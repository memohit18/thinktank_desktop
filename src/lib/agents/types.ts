export type AgentDefinition = {
  key: string;
  name: string;
  description: string;
  responsibilities: string[];
  capabilities: string[];
  tools: string[];
  timeoutMs: number;
  maxRetries: number;
  requiresApprovalFor: string[];
};

export type AgentExecutionStep = {
  id: string;
  stepKey: string;
  agentKey: string;
  title: string;
  status: string;
  dependsOn?: string[] | null;
  requiresApproval: boolean;
  sortOrder: number;
  error?: string | null;
  outputJson?: Record<string, unknown> | null;
};

export type AgentApproval = {
  id: string;
  executionId: string;
  stepKey: string | null;
  status: string;
  reason: string | null;
  decidedAt: string | null;
  createdAt: string;
};

export type AgentArtifact = {
  id: string;
  kind: string;
  title: string | null;
  contentText: string | null;
  createdAt: string;
};

export type AgentExecution = {
  id: string;
  instruction: string;
  status: string;
  selectedAgents?: string[] | null;
  planJson?: {
    summary?: string;
    notes?: string[];
  } | null;
  resultJson?: Record<string, unknown> | null;
  error?: string | null;
  approvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  steps?: AgentExecutionStep[];
  approvals?: AgentApproval[];
  artifacts?: AgentArtifact[];
};
