'use client';

import { useGetAgentExecutionsQuery } from '@/lib/services/agentsApi';
import { formatSalaryRangeLpa } from '@/lib/career/careerResponse';
import type { CareerDashboard } from '@/lib/career/types';
import { useGetCareerOverviewQuery } from '@/lib/services/careerApi';
import {
  useGetBackgroundTasksQuery,
  useGetGmailStatusQuery,
  useGetJobApplicationsQuery,
  useGetJobInsightsQuery,
  useGetJobMatchesQuery,
  useGetJobSourcesQuery,
  useGetOutreachDraftsQuery,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_STABLE_CACHE } from '@/lib/services/rtkQueryDefaults';

export type PipelineTone = 'live' | 'attention' | 'idle' | 'blocked';

export type DashboardPipelineStage = {
  id: string;
  label: string;
  href: string;
  tone: PipelineTone;
  summary: string;
  metric: string;
};

export type DashboardAttentionItem = {
  id: string;
  title: string;
  detail: string;
  href: string;
  tone: 'attention' | 'blocked';
};

export type DashboardModuleStat = {
  id: string;
  label: string;
  href: string;
  hint: string;
  primary: string;
  secondary: string;
  tone: PipelineTone;
};

function countBy(
  items: Array<{ status?: string | null }>,
  statuses: string[],
): number {
  const set = new Set(statuses.map((s) => s.toLowerCase()));
  return items.filter((item) => set.has((item.status || '').toLowerCase())).length;
}

/**
 * Profile overview + live Job Agent pulse (sources, matches, tasks,
 * outreach/Gmail, applications, agents).
 */
export function useCareerDashboard() {
  const overviewQuery = useGetCareerOverviewQuery(
    undefined,
    RTK_QUERY_STABLE_CACHE,
  );
  const sourcesQuery = useGetJobSourcesQuery(undefined, RTK_QUERY_STABLE_CACHE);
  const matchesQuery = useGetJobMatchesQuery(
    { limit: 100 },
    RTK_QUERY_STABLE_CACHE,
  );
  const insightsQuery = useGetJobInsightsQuery(
    undefined,
    RTK_QUERY_STABLE_CACHE,
  );
  const tasksQuery = useGetBackgroundTasksQuery(
    undefined,
    RTK_QUERY_STABLE_CACHE,
  );
  const outreachQuery = useGetOutreachDraftsQuery(
    undefined,
    RTK_QUERY_STABLE_CACHE,
  );
  const gmailQuery = useGetGmailStatusQuery(undefined, RTK_QUERY_STABLE_CACHE);
  const applicationsQuery = useGetJobApplicationsQuery(
    undefined,
    RTK_QUERY_STABLE_CACHE,
  );
  const agentsQuery = useGetAgentExecutionsQuery(
    undefined,
    RTK_QUERY_STABLE_CACHE,
  );

  const overview = overviewQuery.data;
  const profile = overview?.profile ?? null;
  const preferences = overview?.preferences ?? null;
  const resumes = overview?.resumes ?? [];
  const defaultResume = resumes.find((resume) => resume.isDefault);

  const composed: CareerDashboard | null =
    profile || preferences || resumes.length > 0
      ? {
          status: profile?.isActive === false ? 'INACTIVE' : 'ACTIVE',
          defaultResumeTitle: defaultResume?.title ?? null,
          preferredRoles: preferences?.preferredRoles ?? [],
          preferredSalaryLabel: formatSalaryRangeLpa(
            preferences?.minSalary ?? profile?.expectedMinCtc,
            preferences?.maxSalary ?? profile?.expectedMaxCtc,
          ),
          autoApply: preferences?.autoApply ?? false,
        }
      : null;

  const sources = sourcesQuery.data ?? [];
  const matches = matchesQuery.data?.items ?? [];
  const tasks = tasksQuery.data?.items ?? [];
  const drafts = outreachQuery.data ?? [];
  const applications = applicationsQuery.data ?? [];
  const executions = agentsQuery.data ?? [];
  const gmail = gmailQuery.data;

  const enabledSources = sources.filter((s) => s.enabled);
  const unhealthySources = sources.filter(
    (s) =>
      s.enabled &&
      ['error', 'unhealthy', 'degraded', 'failed'].includes(
        (s.healthStatus || '').toLowerCase(),
      ),
  );
  const discoveredTotal = sources.reduce(
    (sum, s) => sum + (s.discoveredCount || 0),
    0,
  );

  const topMatches = [...matches]
    .filter((m) => m.scoreTotal != null)
    .sort((a, b) => (b.scoreTotal || 0) - (a.scoreTotal || 0))
    .slice(0, 3);

  const runningTasks = countBy(tasks, ['queued', 'pending', 'running']);
  const failedTasks = tasks.filter(
    (task) =>
      ['failed', 'error'].includes((task.status || '').toLowerCase()) &&
      (task.resolutionStatus ?? 'open') === 'open',
  ).length;

  const outreachAwaiting = countBy(drafts, ['awaiting_approval']);
  const outreachDraft = countBy(drafts, ['draft']);
  const outreachSent = countBy(drafts, ['sent']);

  const appsAwaiting = countBy(applications, ['awaiting_approval']);
  const appsPrepared = countBy(applications, [
    'prepared',
    'draft',
    'ready',
  ]);
  const appsSubmitted = countBy(applications, [
    'submitted',
    'submitted_external',
  ]);

  const agentsActive = countBy(executions, [
    'queued',
    'running',
    'planning',
    'awaiting_approval',
  ]);
  const agentsAwaiting = executions.filter((execution) =>
    (execution.approvals || []).some(
      (approval) => (approval.status || '').toLowerCase() === 'pending',
    ),
  ).length;

  const profileReady = Boolean(
    profile && defaultResume && (preferences?.preferredRoles?.length ?? 0) > 0,
  );
  const gmailConnected = Boolean(gmail?.connected);
  const gmailConfigured = gmail?.configured !== false;

  const attention: DashboardAttentionItem[] = [];
  if (!profile) {
    attention.push({
      id: 'profile',
      title: 'Career profile incomplete',
      detail: 'Add profile basics so matching and outreach have real context.',
      href: '/career/profile',
      tone: 'blocked',
    });
  } else if (!profileReady) {
    attention.push({
      id: 'readiness',
      title: 'Finish readiness setup',
      detail: !defaultResume
        ? 'Set a default resume.'
        : 'Pick preferred roles so the feed can rank jobs.',
      href: !defaultResume ? '/career/resume' : '/career/preferences',
      tone: 'attention',
    });
  }
  if (enabledSources.length === 0) {
    attention.push({
      id: 'sources',
      title: 'No discovery sources enabled',
      detail: 'Connect at least one source to start finding roles.',
      href: '/career/sources',
      tone: 'blocked',
    });
  } else if (unhealthySources.length > 0) {
    attention.push({
      id: 'source-health',
      title: `${unhealthySources.length} source${unhealthySources.length === 1 ? '' : 's'} unhealthy`,
      detail: unhealthySources.map((s) => s.name).join(', '),
      href: '/career/sources',
      tone: 'attention',
    });
  }
  if (!gmailConfigured) {
    attention.push({
      id: 'gmail-config',
      title: 'Gmail OAuth not configured on server',
      detail: 'Operator must set GOOGLE_* / Gmail redirect env before Connect works.',
      href: '/career/outreach',
      tone: 'blocked',
    });
  } else if (!gmailConnected) {
    attention.push({
      id: 'gmail',
      title: 'Connect your Gmail',
      detail: 'Outreach From uses your mailbox — configure it yourself in Outreach.',
      href: '/career/outreach',
      tone: 'attention',
    });
  }
  if (outreachAwaiting > 0) {
    attention.push({
      id: 'outreach-approval',
      title: `${outreachAwaiting} outreach draft${outreachAwaiting === 1 ? '' : 's'} awaiting approval`,
      detail: 'Nothing sends until you approve.',
      href: '/career/outreach',
      tone: 'attention',
    });
  }
  if (appsAwaiting > 0) {
    attention.push({
      id: 'app-approval',
      title: `${appsAwaiting} application${appsAwaiting === 1 ? '' : 's'} awaiting approval`,
      detail: 'Prepare is ready — submit stays manual until you approve.',
      href: '/career/applications',
      tone: 'attention',
    });
  }
  if (agentsAwaiting > 0) {
    attention.push({
      id: 'agent-approval',
      title: `${agentsAwaiting} agent plan${agentsAwaiting === 1 ? ' needs' : 's need'} a decision`,
      detail: 'Approve or reject in Agent Workspace.',
      href: '/career/agents',
      tone: 'attention',
    });
  }
  if (failedTasks > 0) {
    attention.push({
      id: 'tasks-failed',
      title: `${failedTasks} background task${failedTasks === 1 ? '' : 's'} failed`,
      detail: 'Check Tasks for discover / pipeline / intel errors.',
      href: '/career/tasks',
      tone: 'attention',
    });
  }

  const pipeline: DashboardPipelineStage[] = [
    {
      id: 'profile',
      label: 'Profile',
      href: '/career/profile',
      tone: profileReady ? 'live' : profile ? 'attention' : 'blocked',
      summary: profileReady
        ? 'Ready for matching'
        : profile
          ? 'Needs resume/roles'
          : 'Not started',
      metric: composed?.status ?? '—',
    },
    {
      id: 'discovery',
      label: 'Discovery',
      href: '/career/sources',
      tone:
        unhealthySources.length > 0
          ? 'attention'
          : enabledSources.length > 0
            ? 'live'
            : 'idle',
      summary:
        enabledSources.length > 0
          ? `${enabledSources.length} source${enabledSources.length === 1 ? '' : 's'} on`
          : 'No sources enabled',
      metric: String(discoveredTotal),
    },
    {
      id: 'matches',
      label: 'Matches',
      href: '/career/jobs',
      tone: matches.length > 0 ? 'live' : 'idle',
      summary:
        matches.length > 0
          ? `${matches.length} ranked role${matches.length === 1 ? '' : 's'}`
          : 'Waiting for pipeline',
      metric: String(matchesQuery.data?.total ?? matches.length),
    },
    {
      id: 'outreach',
      label: 'Outreach',
      href: '/career/outreach',
      tone: !gmailConnected
        ? gmailConfigured
          ? 'attention'
          : 'blocked'
        : outreachAwaiting > 0
          ? 'attention'
          : outreachSent > 0 || outreachDraft > 0
            ? 'live'
            : 'idle',
      summary: gmailConnected
        ? `Gmail · ${gmail?.connection?.email ?? 'connected'}`
        : 'Gmail not connected',
      metric: String(drafts.length),
    },
    {
      id: 'applications',
      label: 'Applications',
      href: '/career/applications',
      tone:
        appsAwaiting > 0
          ? 'attention'
          : applications.length > 0
            ? 'live'
            : 'idle',
      summary:
        appsSubmitted > 0
          ? `${appsSubmitted} marked submitted`
          : applications.length > 0
            ? 'Prepare only — no auto-submit'
            : 'None yet',
      metric: String(applications.length),
    },
    {
      id: 'agents',
      label: 'Agents',
      href: '/career/agents',
      tone:
        agentsAwaiting > 0
          ? 'attention'
          : agentsActive > 0
            ? 'live'
            : executions.length > 0
              ? 'live'
              : 'idle',
      summary:
        agentsAwaiting > 0
          ? 'Approval needed'
          : agentsActive > 0
            ? 'Running plans'
            : 'Supervisor ready',
      metric: String(executions.length),
    },
  ];

  const modules: DashboardModuleStat[] = [
    {
      id: 'jobs',
      label: 'Jobs',
      href: '/career/jobs',
      hint: 'AI-ranked matches',
      primary: String(matchesQuery.data?.total ?? matches.length),
      secondary:
        topMatches[0]?.scoreTotal != null
          ? `Top score ${Math.round(topMatches[0].scoreTotal)}`
          : 'Import or sync to fill feed',
      tone: matches.length > 0 ? 'live' : 'idle',
    },
    {
      id: 'sources',
      label: 'Discovery',
      href: '/career/sources',
      hint: 'Sources & sync health',
      primary: String(enabledSources.length),
      secondary:
        unhealthySources.length > 0
          ? `${unhealthySources.length} need attention`
          : `${discoveredTotal} listings discovered`,
      tone:
        unhealthySources.length > 0
          ? 'attention'
          : enabledSources.length > 0
            ? 'live'
            : 'idle',
    },
    {
      id: 'tasks',
      label: 'Tasks',
      href: '/career/tasks',
      hint: 'Queue visibility',
      primary: String(runningTasks),
      secondary:
        failedTasks > 0
          ? `${failedTasks} failed`
          : `${tasks.length} recent task${tasks.length === 1 ? '' : 's'}`,
      tone: failedTasks > 0 ? 'attention' : runningTasks > 0 ? 'live' : 'idle',
    },
    {
      id: 'outreach',
      label: 'Outreach',
      href: '/career/outreach',
      hint: 'Drafts & Gmail send-as-you',
      primary: String(outreachAwaiting),
      secondary: gmailConnected
        ? `${outreachSent} sent · ${outreachDraft} draft`
        : 'Connect Gmail to send as you',
      tone: !gmailConnected
        ? 'attention'
        : outreachAwaiting > 0
          ? 'attention'
          : drafts.length > 0
            ? 'live'
            : 'idle',
    },
    {
      id: 'applications',
      label: 'Applications',
      href: '/career/applications',
      hint: 'Prepare & approve',
      primary: String(appsAwaiting || appsPrepared || applications.length),
      secondary:
        appsSubmitted > 0
          ? `${appsSubmitted} submitted (manual mark)`
          : 'Submit adapters still gated',
      tone:
        appsAwaiting > 0
          ? 'attention'
          : applications.length > 0
            ? 'live'
            : 'idle',
    },
    {
      id: 'agents',
      label: 'Agents',
      href: '/career/agents',
      hint: 'Plan & approve',
      primary: String(agentsActive || executions.length),
      secondary:
        agentsAwaiting > 0
          ? `${agentsAwaiting} awaiting decision`
          : 'LangGraph supervisor live',
      tone:
        agentsAwaiting > 0
          ? 'attention'
          : executions.length > 0
            ? 'live'
            : 'idle',
    },
  ];

  const liveCount = pipeline.filter((stage) => stage.tone === 'live').length;
  const attentionCount = pipeline.filter(
    (stage) => stage.tone === 'attention' || stage.tone === 'blocked',
  ).length;

  const pulseLabel =
    attention.some((item) => item.tone === 'blocked')
      ? 'Blocked — setup needed'
      : attentionCount > 0
        ? 'Active — needs your input'
        : liveCount >= 4
          ? 'Running'
          : 'Warming up';

  const isLoading = overviewQuery.isLoading && !composed;
  const isFetching =
    overviewQuery.isFetching ||
    sourcesQuery.isFetching ||
    matchesQuery.isFetching ||
    insightsQuery.isFetching ||
    tasksQuery.isFetching ||
    outreachQuery.isFetching ||
    gmailQuery.isFetching ||
    applicationsQuery.isFetching ||
    agentsQuery.isFetching;

  const refetch = () => {
    void overviewQuery.refetch();
    void sourcesQuery.refetch();
    void matchesQuery.refetch();
    void insightsQuery.refetch();
    void tasksQuery.refetch();
    void outreachQuery.refetch();
    void gmailQuery.refetch();
    void applicationsQuery.refetch();
    void agentsQuery.refetch();
  };

  return {
    dashboard: composed,
    roleLabels: composed?.preferredRoles ?? [],
    pipeline,
    modules,
    attention,
    topMatches,
    insights: insightsQuery.data ?? null,
    pulse: {
      label: pulseLabel,
      liveCount,
      attentionCount,
      gmailConnected,
      gmailEmail: gmail?.connection?.email ?? null,
      runningTasks,
      matchTotal: matchesQuery.data?.total ?? matches.length,
    },
    counts: {
      jobsFound: discoveredTotal,
      matches: matchesQuery.data?.total ?? matches.length,
      draftsToReview: outreachAwaiting,
      applied: appsSubmitted,
    },
    isLoading,
    isError: overviewQuery.isError && !composed,
    isFetching,
    refetch,
  };
}

export type CareerDashboardData = ReturnType<typeof useCareerDashboard>;
