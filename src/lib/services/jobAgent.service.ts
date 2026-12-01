import type {
  CreateSourceConnectionPayload,
  ImportJobPayload,
} from '@/lib/job-agent/types';

export const jobAgentService = {
  sourceDefinitions: () => '/job-agent/source-definitions',
  jobSources: () => '/job-agent/job-sources',
  jobSourceById: (id: string) => `/job-agent/job-sources/${id}`,
  syncJobSource: (id: string) => `/job-agent/job-sources/${id}/sync`,
  syncRuns: () => '/job-agent/sync-runs',
  jobs: () => '/job-agent/jobs',
  jobById: (id: string) => `/job-agent/jobs/${id}`,
  importJob: () => '/job-agent/jobs/import',
  validateJob: (id: string) => `/job-agent/jobs/${id}/validate`,
  matchJob: (id: string) => `/job-agent/jobs/${id}/match`,
  matchJobSync: (id: string) => `/job-agent/jobs/${id}/match/sync`,
  backgroundTasks: () => '/job-agent/background-tasks',
  backgroundTaskById: (id: string) => `/job-agent/background-tasks/${id}`,
  enqueueMaintain: () => '/job-agent/background-tasks/maintain',
  cancelTask: (id: string) => `/job-agent/background-tasks/${id}/cancel`,
  taskActivities: (id: string) =>
    `/job-agent/background-tasks/${id}/activities`,
  taskComment: (id: string) => `/job-agent/background-tasks/${id}/comments`,
  resolveTask: (id: string) => `/job-agent/background-tasks/${id}/resolve`,
  companyById: (id: string) => `/job-agent/companies/${id}`,
  companyByJob: (jobPostingId: string) =>
    `/job-agent/companies/by-job/${jobPostingId}`,
  refreshIntel: (companyId: string, jobPostingId?: string) =>
    jobPostingId
      ? `/job-agent/companies/${companyId}/refresh-intel?jobPostingId=${jobPostingId}`
      : `/job-agent/companies/${companyId}/refresh-intel`,
  outreach: () => '/job-agent/outreach',
  outreachDrafts: () => '/job-agent/outreach/drafts',
  outreachDraftById: (id: string) => `/job-agent/outreach/drafts/${id}`,
  reviseOutreachDraft: (id: string) =>
    `/job-agent/outreach/drafts/${id}/revise`,
  requestOutreachApproval: (id: string) =>
    `/job-agent/outreach/drafts/${id}/request-approval`,
  approveOutreachSend: (id: string) =>
    `/job-agent/outreach/drafts/${id}/approve-send`,
  cancelOutreach: (id: string) => `/job-agent/outreach/drafts/${id}/cancel`,
  gmailStatus: () => '/job-agent/outreach/gmail/status',
  gmailConnect: () => '/job-agent/outreach/gmail/connect',
  gmailDisconnect: () => '/job-agent/outreach/gmail/disconnect',
  gmailTestSend: () => '/job-agent/outreach/gmail/test-send',
  applications: () => '/job-agent/applications',
  applicationById: (id: string) => `/job-agent/applications/${id}`,
  createApplicationForJob: (jobPostingId: string) =>
    `/job-agent/jobs/${jobPostingId}/applications`,
  prepareApplication: (id: string) => `/job-agent/applications/${id}/prepare`,
  prepareApplicationSync: (id: string) =>
    `/job-agent/applications/${id}/prepare/sync`,
  requestApplicationApproval: (id: string) =>
    `/job-agent/applications/${id}/request-approval`,
  approveApplication: (id: string) => `/job-agent/applications/${id}/approve`,
  markApplicationSubmitted: (id: string) =>
    `/job-agent/applications/${id}/mark-submitted`,
  createSourceBody: (body: CreateSourceConnectionPayload) => body,
  importJobBody: (body: ImportJobPayload) => body,
};
