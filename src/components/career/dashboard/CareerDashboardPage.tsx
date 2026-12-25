'use client';
import Button from '@/components/ui/Button';

import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import PhoneOverview from '@/components/career/phone/PhoneOverview';
import { LoadingCards } from '@/components/phone/kit';
import OnceLoader from '@/components/ui/OnceLoader';
import {
  useCareerDashboard,
  type DashboardModuleStat,
  type DashboardPipelineStage,
  type PipelineTone,
} from '@/hooks/useCareerDashboard';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import {
  fitBadgeClass,
  presentFit,
  presentLocationLine,
} from '@/lib/job-agent/jobPresentation';

export default function CareerDashboardPage() {
  const isPhone = useIsMobileNav();
  const career = useCareerDashboard();
  const {
    dashboard,
    roleLabels,
    pipeline,
    modules,
    attention,
    topMatches,
    insights,
    pulse,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = career;

  const data = dashboard ?? {
    status: 'ACTIVE' as const,
    defaultResumeTitle: null,
    preferredRoles: [],
    preferredSalaryLabel: null,
    autoApply: false,
  };

  return (
    <CareerModuleShell activeNav="dashboard">
      <OnceLoader
        cacheKey="career-dashboard"
        isLoading={isLoading}
        hasContent={dashboard !== null || !isLoading}
        label="Loading career…"
        className="min-h-[360px]"
      >
        {isError && !dashboard ? (
          <CareerApiErrorState
            title="Could not load career dashboard"
            message="Career status could not be loaded. Retry when your connection is available."
            onRetry={() => void refetch()}
          />
        ) : isPhone ? (
          <PhoneOverview data={career} />
        ) : (
          <div className="space-y-6">
            <section className="relative overflow-hidden rounded-2xl border border-border bg-card">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_55%),linear-gradient(135deg,color-mix(in_srgb,var(--accent)_8%,transparent),transparent_40%)]" />
              <div className="relative flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                    Job Agent pulse
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    What&apos;s running vs what still needs you
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Live view across profile, discovery, matches, outreach
                    (your Gmail), applications, and agents — not just shortcuts.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <PulseChip tone={pulseTone(pulse.label)}>
                      {pulse.label}
                    </PulseChip>
                    <PulseChip>
                      {pulse.liveCount} stage
                      {pulse.liveCount === 1 ? '' : 's'} live
                    </PulseChip>
                    <PulseChip>
                      {pulse.matchTotal} match
                      {pulse.matchTotal === 1 ? '' : 'es'}
                    </PulseChip>
                    <PulseChip>
                      {pulse.runningTasks} task
                      {pulse.runningTasks === 1 ? '' : 's'} in flight
                    </PulseChip>
                    <PulseChip tone={pulse.gmailConnected ? 'live' : 'attention'}>
                      {pulse.gmailConnected
                        ? `Gmail · ${pulse.gmailEmail}`
                        : 'Gmail not connected'}
                    </PulseChip>
                  </div>
                </div>
                <Button variant="none"
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-border bg-background/80 px-3 py-2 text-sm font-medium text-foreground backdrop-blur transition hover:bg-muted disabled:opacity-60"
                >
                  <RefreshCw
                    className={`size-3.5 ${isFetching ? 'animate-spin' : ''}`}
                  />
                  Refresh
                </Button>
              </div>
            </section>

            {attention.length > 0 ? (
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="size-4 text-amber-500" />
                  <h2 className="text-sm font-semibold text-foreground">
                    Needs attention
                  </h2>
                </div>
                <ul className="grid gap-2 md:grid-cols-2">
                  {attention.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 transition hover:border-accent/40 ${
                          item.tone === 'blocked'
                            ? 'border-red-500/30 bg-red-500/5'
                            : 'border-amber-500/30 bg-amber-500/5'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {item.detail}
                          </p>
                        </div>
                        <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <section className="flex items-center gap-2 rounded-2xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-foreground">
                <CheckCircle2 className="size-4 text-accent" />
                Pipeline clear — no blockers. Keep syncing sources and approving
                gated sends.
              </section>
            )}

            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-foreground">
                Pipeline
              </h2>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
                {pipeline.map((stage, index) => (
                  <PipelineCard
                    key={stage.id}
                    stage={stage}
                    step={index + 1}
                  />
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-foreground">
                Module activity
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {modules.map((module) => (
                  <ModuleCard key={module.id} module={module} />
                ))}
              </div>
            </section>

            {insights &&
            (insights.trendingRoles.length > 0 ||
              insights.skillGaps.length > 0) ? (
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-foreground">
                    Skill up from discovery
                  </h2>
                  <Link
                    href="/career/resume"
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    Update resume
                  </Link>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <p className="text-sm text-muted-foreground">
                    {insights.guidance}
                  </p>
                  {insights.trendingRoles.length > 0 ? (
                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Trending roles in your eligible feed
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {insights.trendingRoles.map((role) => (
                          <span
                            key={role.label}
                            className="rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs text-foreground"
                          >
                            {role.label}
                            <span className="ml-1.5 text-muted-foreground">
                              {role.count}
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {insights.skillGaps.length > 0 ? (
                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Skills to learn / add on CV
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {insights.skillGaps.map((skill) => (
                          <span
                            key={skill.label}
                            className="rounded-lg border border-accent/25 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent"
                          >
                            {skill.label}
                            <span className="ml-1.5 opacity-70">
                              {skill.count} roles
                            </span>
                          </span>
                        ))}
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">
                        Add these to your resume, then Rematch or re-sync
                        Discovery so the feed re-ranks to your updated profile.
                      </p>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}

            {topMatches.length > 0 ? (
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-foreground">
                    Top matches
                  </h2>
                  <Link
                    href="/career/jobs"
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    Open jobs
                  </Link>
                </div>
                <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                  {topMatches.map((match) => {
                    const fit = presentFit(
                      match.recommendation,
                      match.scoreTotal,
                    );
                    const location = presentLocationLine(match.jobPosting);
                    return (
                      <li key={match.id}>
                        <Link
                          href={`/career/jobs/${match.jobPosting.id}`}
                          className="flex flex-col gap-2 px-4 py-3 transition hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground">
                              {match.jobPosting.title}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {match.jobPosting.companyName}
                              {location ? ` · ${location}` : ''}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className={`inline-flex rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${fitBadgeClass(fit.bucket)}`}
                            >
                              {fit.shortLabel}
                            </span>
                            <span className="text-sm font-semibold text-accent">
                              {fit.scoreLabel?.replace(' fit', '') ?? '—'}
                            </span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}

            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-foreground">
                Profile readiness
              </h2>
              <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                <StatusRow label="Career Status" value={data.status} emphasize />
                <StatusRow
                  label="Default Resume"
                  value={data.defaultResumeTitle ?? 'Not set'}
                />
                <StatusRow
                  label="Preferred Roles"
                  value={
                    roleLabels.length > 0
                      ? roleLabels.join(', ')
                      : 'None selected'
                  }
                />
                <StatusRow
                  label="Preferred Salary"
                  value={data.preferredSalaryLabel ?? 'Not set'}
                />
                <StatusRow
                  label="Auto Apply"
                  value={data.autoApply ? 'Enabled' : 'Disabled'}
                />
                <StatusRow
                  label="Gmail send-as-you"
                  value={
                    pulse.gmailConnected
                      ? pulse.gmailEmail ?? 'Connected'
                      : 'Not connected — configure in Outreach'
                  }
                />
              </div>
            </section>
          </div>
        )}
      </OnceLoader>
    </CareerModuleShell>
  );
}

function pulseTone(label: string): PipelineTone {
  if (label.startsWith('Blocked')) return 'blocked';
  if (label.startsWith('Active')) return 'attention';
  if (label === 'Running') return 'live';
  return 'idle';
}

function PulseChip({
  children,
  tone = 'idle',
}: {
  children: ReactNode;
  tone?: PipelineTone;
}) {
  return (
    <span
      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${toneClass(tone)}`}
    >
      {children}
    </span>
  );
}

function PipelineCard({
  stage,
  step,
}: {
  stage: DashboardPipelineStage;
  step: number;
}) {
  return (
    <Link
      href={stage.href}
      className="group relative flex min-h-[132px] flex-col justify-between rounded-2xl border border-border bg-card p-4 transition hover:border-accent/40"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          {String(step).padStart(2, '0')}
        </span>
        <ToneIcon tone={stage.tone} />
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">{stage.label}</p>
        <p className="mt-1 text-xs text-muted-foreground">{stage.summary}</p>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-lg font-bold tabular-nums text-foreground">
          {stage.metric}
        </p>
        <ToneBadge tone={stage.tone} />
      </div>
    </Link>
  );
}

function ModuleCard({ module }: { module: DashboardModuleStat }) {
  return (
    <Link
      href={module.href}
      className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 transition hover:border-accent/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{module.label}</p>
          <p className="mt-1 text-xs text-muted-foreground">{module.hint}</p>
        </div>
        <ToneBadge tone={module.tone} />
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold tabular-nums tracking-tight text-foreground">
          {module.primary}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{module.secondary}</p>
      </div>
    </Link>
  );
}

function StatusRow({
  label,
  value,
  emphasize = false,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p
        className={`text-sm font-semibold sm:text-right ${
          emphasize ? 'text-accent' : 'text-foreground'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function ToneBadge({ tone }: { tone: PipelineTone }) {
  const label =
    tone === 'live'
      ? 'Live'
      : tone === 'attention'
        ? 'Needs you'
        : tone === 'blocked'
          ? 'Blocked'
          : 'Idle';
  return (
    <span
      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${toneClass(tone)}`}
    >
      {label}
    </span>
  );
}

function ToneIcon({ tone }: { tone: PipelineTone }) {
  if (tone === 'live') {
    return <CheckCircle2 className="size-4 text-accent" />;
  }
  if (tone === 'attention') {
    return <AlertTriangle className="size-4 text-amber-500" />;
  }
  if (tone === 'blocked') {
    return <ShieldAlert className="size-4 text-red-500" />;
  }
  return <CircleDashed className="size-4 text-muted-foreground" />;
}

function toneClass(tone: PipelineTone): string {
  switch (tone) {
    case 'live':
      return 'border-accent/40 bg-accent/10 text-foreground';
    case 'attention':
      return 'border-amber-500/40 bg-amber-500/10 text-foreground';
    case 'blocked':
      return 'border-red-500/40 bg-red-500/10 text-foreground';
    default:
      return 'border-border bg-muted/30 text-muted-foreground';
  }
}
