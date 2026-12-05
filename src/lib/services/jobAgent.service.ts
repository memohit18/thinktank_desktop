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
  discoveryPulse: () => '/job-agent/discovery/pulse',
  jobs: (query?: { page?: number; limit?: number; status?: string }) => {
    if (!query) return '/job-agent/jobs';
    const params = new URLSearchParams();
    if (query.page != null) params.set('page', String(query.page));
    if (query.limit != null) params.set('limit', String(query.limit));
    if (query.status) params.set('status', query.status);
    const qs = params.toString();
    return qs ? `/job-agent/jobs?${qs}` : '/job-agent/jobs';
  },
  jobInsights: () => '/job-agent/jobs/insights',
  clearJobFeed: () => '/job-agent/jobs/clear-feed',
  jobById: (id: string) => `/job-agent/jobs/${id}`,
  importJob: () => '/job-agent/jobs/import',
  ingestExtension: () => '/job-agent/jobs/ingest/extension',
  pendingExploreFeedback: () => '/job-agent/jobs/pending-feedback',
  recordJobExplore: (id: string) => `/job-agent/jobs/${id}/explore`,
  submitExploreFeedback: (id: string) =>
    `/job-agent/jobs/${id}/explore-feedback`,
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
