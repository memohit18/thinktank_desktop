import {
  unwrapJobAgentData,
  unwrapJobAgentList,
  unwrapJobAgentPage,
} from '@/lib/job-agent/response';
import type {
  BackgroundTask,
  BackgroundTaskActivity,
  CompanyIntel,
  CreateSourceConnectionPayload,
  ExploreChannel,
  ExploreFeedbackOutcome,
  ExploreFeedbackResult,
  ExploreSkipReason,
  ImportJobPayload,
  DiscoveryInsights,
  DiscoveryPulse,
  JobApplication,
  JobMatch,
  JobSourceConnection,
  JobSourceDefinition,
  JobSyncRun,
  OutreachDraft,
} from '@/lib/job-agent/types';
import { jobAgentService } from '@/lib/services/jobAgent.service';
import { apiSlice } from './apiSlice';
import {
  RTK_QUERY_STABLE_CACHE,
  invalidateTagsOnSuccess,
} from './rtkQueryDefaults';

const opts = {
  keepUnusedDataFor: RTK_QUERY_STABLE_CACHE.keepUnusedDataFor,
};

export const jobAgentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getJobSourceDefinitions: builder.query<JobSourceDefinition[], void>({
      query: () => jobAgentService.sourceDefinitions(),
      transformResponse: (response: unknown) =>
        unwrapJobAgentList<JobSourceDefinition>(response),
      providesTags: ['JobAgentSources'],
      ...opts,
    }),
    getJobSources: builder.query<JobSourceConnection[], void>({
      query: () => jobAgentService.jobSources(),
      transformResponse: (response: unknown) =>
        unwrapJobAgentList<JobSourceConnection>(response),
      providesTags: ['JobAgentSources'],
      ...opts,
    }),
    createJobSource: builder.mutation<
      JobSourceConnection,
      CreateSourceConnectionPayload
    >({
      query: (body) => ({
        url: jobAgentService.jobSources(),
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobSourceConnection>(response);
        if (!data) throw new Error('Invalid source connection response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentSources']),
    }),
    syncJobSource: builder.mutation<
      {
        taskId: string | null;
        syncRunId: string | null;
        connectionId: string;
        status?: string;
        healthOnly?: boolean;
        healthy?: boolean;
        isLoggedIn?: boolean;
      },
      string
    >({
      query: (id) => ({
        url: jobAgentService.syncJobSource(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{
          taskId: string | null;
          syncRunId: string | null;
          connectionId: string;
          status?: string;
          healthOnly?: boolean;
          healthy?: boolean;
          isLoggedIn?: boolean;
        }>(response);
        if (!data) throw new Error('Invalid sync response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'JobAgentSources',
        'JobAgentTasks',
      ]),
    }),
    getJobSyncRuns: builder.query<JobSyncRun[], void>({
      query: () => jobAgentService.syncRuns(),
      transformResponse: (response: unknown) =>
        unwrapJobAgentList<JobSyncRun>(response),
      providesTags: ['JobAgentSources'],
      ...opts,
    }),
    getDiscoveryPulse: builder.query<DiscoveryPulse, void>({
      query: () => jobAgentService.discoveryPulse(),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<DiscoveryPulse>(response);
        if (!data) throw new Error('Invalid discovery pulse response');
        return data;
      },
      providesTags: ['JobAgentSources'],
      ...opts,
    }),
    getJobMatches: builder.query<
      { items: JobMatch[]; total: number; page: number; limit: number },
      { page?: number; limit?: number; status?: string } | void
    >({
      query: (arg) =>
        jobAgentService.jobs(
          arg
            ? {
                page: arg.page,
                limit: arg.limit,
                status: arg.status,
              }
            : { limit: 100 },
        ),
      transformResponse: (response: unknown) =>
        unwrapJobAgentPage<JobMatch>(response),
      providesTags: ['JobAgentJobs'],
      ...opts,
    }),
    getJobInsights: builder.query<DiscoveryInsights, void>({
      query: () => jobAgentService.jobInsights(),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<DiscoveryInsights>(response);
        if (!data) throw new Error('Invalid job insights response');
        return data;
      },
      providesTags: ['JobAgentJobs'],
      ...opts,
    }),
    clearJobFeed: builder.mutation<
      {
        deletedMatches: number;
        deletedApplications: number;
        deletedSyncRuns: number;
        deletedRawListings: number;
        resetConnections: number;
      },
      void
    >({
      query: () => ({
        url: jobAgentService.clearJobFeed(),
        method: 'POST',
        body: {},
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{
          deletedMatches: number;
          deletedApplications: number;
          deletedSyncRuns: number;
          deletedRawListings: number;
          resetConnections: number;
        }>(response);
        if (!data) throw new Error('Invalid clear feed response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'JobAgentJobs',
        'JobAgentTasks',
        'JobAgentSources',
        'JobAgentApplications',
      ]),
    }),
    getJobMatch: builder.query<JobMatch, string>({
      query: (id) => jobAgentService.jobById(id),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobMatch>(response);
        if (!data) throw new Error('Invalid job match response');
        return data;
      },
      providesTags: ['JobAgentJobs'],
      ...opts,
    }),
    importJob: builder.mutation<JobMatch & { pipelineTaskId?: string }, ImportJobPayload>({
      query: (body) => ({
        url: jobAgentService.importJob(),
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobMatch & { pipelineTaskId?: string }>(
          response,
        );
        if (!data) throw new Error('Invalid import response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'JobAgentJobs',
        'JobAgentTasks',
        'JobAgentSources',
      ]),
    }),
    ingestExtensionJob: builder.mutation<
      JobMatch & { pipelineTaskId?: string; ingestStatus?: string },
      ImportJobPayload & { platformKey: string }
    >({
      query: (body) => ({
        url: jobAgentService.ingestExtension(),
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<
          JobMatch & { pipelineTaskId?: string; ingestStatus?: string }
        >(response);
        if (!data) throw new Error('Invalid extension ingest response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'JobAgentJobs',
        'JobAgentTasks',
        'JobAgentSources',
      ]),
    }),
    matchJobSync: builder.mutation<JobMatch, string>({
      query: (id) => ({
        url: jobAgentService.matchJobSync(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobMatch>(response);
        if (!data) throw new Error('Invalid match response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentJobs']),
    }),
    getPendingExploreFeedback: builder.query<JobMatch[], void>({
      query: () => jobAgentService.pendingExploreFeedback(),
      transformResponse: (response: unknown) =>
        unwrapJobAgentList<JobMatch>(response),
      providesTags: ['JobAgentJobs'],
      ...opts,
    }),
    recordJobExplore: builder.mutation<
      JobMatch,
      { jobPostingId: string; channel: ExploreChannel }
    >({
      query: ({ jobPostingId, channel }) => ({
        url: jobAgentService.recordJobExplore(jobPostingId),
        method: 'POST',
        body: { channel },
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobMatch>(response);
        if (!data) throw new Error('Invalid explore response');
        return data;
      },
      // Soft invalidate so return-to-feed can pick up pending prompts.
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentJobs']),
    }),
    submitExploreFeedback: builder.mutation<
      ExploreFeedbackResult,
      {
        jobPostingId: string;
        outcome: ExploreFeedbackOutcome;
        reason?: ExploreSkipReason;
        message?: string;
        note?: string;
      }
    >({
      query: ({ jobPostingId, outcome, reason, message, note }) => ({
        url: jobAgentService.submitExploreFeedback(jobPostingId),
        method: 'POST',
        body: { outcome, reason, message, note },
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<ExploreFeedbackResult>(response);
        if (!data?.match) throw new Error('Invalid explore feedback response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'JobAgentJobs',
        'JobAgentApplications',
        'CareerPreferences',
      ]),
    }),
    getBackgroundTasks: builder.query<
      { items: BackgroundTask[]; total: number },
      void
    >({
      query: () => jobAgentService.backgroundTasks(),
      transformResponse: (response: unknown) => {
        const page = unwrapJobAgentPage<BackgroundTask>(response);
        return { items: page.items, total: page.total };
      },
      providesTags: ['JobAgentTasks'],
      ...opts,
    }),
    enqueueMaintainTask: builder.mutation<BackgroundTask, { reason?: string }>({
      query: (body) => ({
        url: jobAgentService.enqueueMaintain(),
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<BackgroundTask>(response);
        if (!data) throw new Error('Invalid maintain response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentTasks']),
    }),
    cancelBackgroundTask: builder.mutation<BackgroundTask, string>({
      query: (id) => ({
        url: jobAgentService.cancelTask(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<BackgroundTask>(response);
        if (!data) throw new Error('Invalid cancel response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentTasks']),
    }),
    addBackgroundTaskComment: builder.mutation<
      { task: BackgroundTask; activity: BackgroundTaskActivity },
      { id: string; message: string }
    >({
      query: ({ id, message }) => ({
        url: jobAgentService.taskComment(id),
        method: 'POST',
        body: { message },
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{
          task: BackgroundTask;
          activity: BackgroundTaskActivity;
        }>(response);
        if (!data?.task) throw new Error('Invalid comment response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentTasks']),
    }),
    resolveBackgroundTask: builder.mutation<
      BackgroundTask,
      {
        id: string;
        resolution: 'acknowledged' | 'resolved';
        comment?: string;
      }
    >({
      query: ({ id, resolution, comment }) => ({
        url: jobAgentService.resolveTask(id),
        method: 'POST',
        body: { resolution, comment },
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<BackgroundTask>(response);
        if (!data) throw new Error('Invalid resolve response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentTasks']),
    }),
    getCompanyIntelByJob: builder.query<CompanyIntel, string>({
      query: (jobPostingId) => jobAgentService.companyByJob(jobPostingId),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<CompanyIntel>(response);
        if (!data) throw new Error('Invalid company intel response');
        return data;
      },
      providesTags: ['JobAgentIntel'],
      ...opts,
    }),
    refreshCompanyIntel: builder.mutation<
      { taskId: string; companyId: string },
      { companyId: string; jobPostingId?: string }
    >({
      query: ({ companyId, jobPostingId }) => ({
        url: jobAgentService.refreshIntel(companyId, jobPostingId),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{ taskId: string; companyId: string }>(
          response,
        );
        if (!data) throw new Error('Invalid intel refresh response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'JobAgentIntel',
        'JobAgentTasks',
      ]),
    }),
    getOutreachDrafts: builder.query<OutreachDraft[], void>({
      query: () => jobAgentService.outreach(),
      transformResponse: (response: unknown) =>
        unwrapJobAgentList<OutreachDraft>(response),
      providesTags: ['JobAgentOutreach'],
      ...opts,
    }),
    createOutreachDraft: builder.mutation<
      OutreachDraft,
      {
        jobPostingId?: string;
        companyId?: string;
        contactId?: string;
        kind?: 'job_specific' | 'proactive';
      }
    >({
      query: (body) => ({
        url: jobAgentService.outreachDrafts(),
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<OutreachDraft>(response);
        if (!data) throw new Error('Invalid outreach draft response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentOutreach']),
    }),
    reviseOutreachDraft: builder.mutation<
      OutreachDraft,
      { id: string; feedback: string; subjectHint?: string }
    >({
      query: ({ id, feedback, subjectHint }) => ({
        url: jobAgentService.reviseOutreachDraft(id),
        method: 'POST',
        body: { feedback, subjectHint },
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<OutreachDraft>(response);
        if (!data) throw new Error('Invalid revise response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentOutreach']),
    }),
    requestOutreachApproval: builder.mutation<OutreachDraft, string>({
      query: (id) => ({
        url: jobAgentService.requestOutreachApproval(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<OutreachDraft>(response);
        if (!data) throw new Error('Invalid approval request response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentOutreach']),
    }),
    approveOutreachSend: builder.mutation<OutreachDraft, string>({
      query: (id) => ({
        url: jobAgentService.approveOutreachSend(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<OutreachDraft>(response);
        if (!data) throw new Error('Invalid approve-send response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentOutreach']),
    }),
    cancelOutreachDraft: builder.mutation<OutreachDraft, string>({
      query: (id) => ({
        url: jobAgentService.cancelOutreach(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<OutreachDraft>(response);
        if (!data) throw new Error('Invalid cancel outreach response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentOutreach']),
    }),
    getGmailStatus: builder.query<
      {
        configured: boolean;
        connected: boolean;
        hasReadonly?: boolean;
        needsReconnectForAlerts?: boolean;
        connection: { email: string; status: string } | null;
        missingConfig?: string[];
      },
      void
    >({
      query: () => jobAgentService.gmailStatus(),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{
          configured: boolean;
          connected: boolean;
          hasReadonly?: boolean;
          needsReconnectForAlerts?: boolean;
          connection: { email: string; status: string } | null;
          missingConfig?: string[];
        }>(response);
        if (!data) throw new Error('Invalid Gmail status response');
        return data;
      },
      providesTags: ['JobAgentOutreach'],
      ...opts,
    }),
    connectGmail: builder.mutation<{ authUrl: string; configured: boolean }, void>({
      query: () => ({
        url: jobAgentService.gmailConnect(),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{
          authUrl: string;
          configured: boolean;
        }>(response);
        if (!data?.authUrl) throw new Error('Invalid Gmail connect response');
        return data;
      },
    }),
    disconnectGmail: builder.mutation<{ disconnected: boolean }, void>({
      query: () => ({
        url: jobAgentService.gmailDisconnect(),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{ disconnected: boolean }>(response);
        if (!data) throw new Error('Invalid Gmail disconnect response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentOutreach']),
    }),
    testGmailSend: builder.mutation<
      { messageId: string; from: string; to: string; connectedEmail: string },
      { to?: string } | void
    >({
      query: (body) => ({
        url: jobAgentService.gmailTestSend(),
        method: 'POST',
        body: body ?? {},
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<{
          messageId: string;
          from: string;
          to: string;
          connectedEmail: string;
        }>(response);
        if (!data) throw new Error('Invalid Gmail test-send response');
        return data;
      },
    }),
    getJobApplications: builder.query<JobApplication[], void>({
      query: () => jobAgentService.applications(),
      transformResponse: (response: unknown) =>
        unwrapJobAgentList<JobApplication>(response),
      providesTags: ['JobAgentApplications'],
      ...opts,
    }),
    createJobApplication: builder.mutation<
      JobApplication,
      { jobPostingId: string; resumeId?: string }
    >({
      query: ({ jobPostingId, resumeId }) => ({
        url: jobAgentService.createApplicationForJob(jobPostingId),
        method: 'POST',
        body: resumeId ? { resumeId } : {},
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobApplication>(response);
        if (!data) throw new Error('Invalid application response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentApplications']),
    }),
    prepareJobApplicationSync: builder.mutation<JobApplication, string>({
      query: (id) => ({
        url: jobAgentService.prepareApplicationSync(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobApplication>(response);
        if (!data) throw new Error('Invalid prepare response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess([
        'JobAgentApplications',
        'JobAgentTasks',
      ]),
    }),
    requestJobApplicationApproval: builder.mutation<JobApplication, string>({
      query: (id) => ({
        url: jobAgentService.requestApplicationApproval(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobApplication>(response);
        if (!data) throw new Error('Invalid approval request response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentApplications']),
    }),
    approveJobApplication: builder.mutation<JobApplication, string>({
      query: (id) => ({
        url: jobAgentService.approveApplication(id),
        method: 'POST',
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobApplication>(response);
        if (!data) throw new Error('Invalid approve response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentApplications']),
    }),
    markJobApplicationSubmitted: builder.mutation<
      JobApplication,
      { id: string; note?: string }
    >({
      query: ({ id, note }) => ({
        url: jobAgentService.markApplicationSubmitted(id),
        method: 'POST',
        body: note ? { note } : {},
      }),
      transformResponse: (response: unknown) => {
        const data = unwrapJobAgentData<JobApplication>(response);
        if (!data) throw new Error('Invalid mark-submitted response');
        return data;
      },
      invalidatesTags: invalidateTagsOnSuccess(['JobAgentApplications']),
    }),
  }),
});

export const {
  useGetJobSourceDefinitionsQuery,
  useGetJobSourcesQuery,
  useCreateJobSourceMutation,
  useSyncJobSourceMutation,
  useGetJobSyncRunsQuery,
  useGetDiscoveryPulseQuery,
  useGetJobMatchesQuery,
  useGetJobInsightsQuery,
  useClearJobFeedMutation,
  useGetJobMatchQuery,
  useImportJobMutation,
  useIngestExtensionJobMutation,
  useMatchJobSyncMutation,
  useGetPendingExploreFeedbackQuery,
  useRecordJobExploreMutation,
  useSubmitExploreFeedbackMutation,
  useGetBackgroundTasksQuery,
  useEnqueueMaintainTaskMutation,
  useCancelBackgroundTaskMutation,
  useAddBackgroundTaskCommentMutation,
  useResolveBackgroundTaskMutation,
  useGetCompanyIntelByJobQuery,
  useRefreshCompanyIntelMutation,
  useGetOutreachDraftsQuery,
  useCreateOutreachDraftMutation,
  useReviseOutreachDraftMutation,
  useRequestOutreachApprovalMutation,
  useApproveOutreachSendMutation,
  useCancelOutreachDraftMutation,
  useGetGmailStatusQuery,
  useConnectGmailMutation,
  useDisconnectGmailMutation,
  useTestGmailSendMutation,
  useGetJobApplicationsQuery,
  useCreateJobApplicationMutation,
  usePrepareJobApplicationSyncMutation,
  useRequestJobApplicationApprovalMutation,
  useApproveJobApplicationMutation,
  useMarkJobApplicationSubmittedMutation,
} = jobAgentApi;
