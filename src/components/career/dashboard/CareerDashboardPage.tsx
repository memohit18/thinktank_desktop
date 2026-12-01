'use client';

import Link from 'next/link';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import OnceLoader from '@/components/ui/OnceLoader';
import { useCareerDashboard } from '@/hooks/useCareerDashboard';

export default function CareerDashboardPage() {
  const { dashboard, roleLabels, isLoading, isError, refetch } =
    useCareerDashboard();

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
        ) : (
          <div className="space-y-6">
            <header>
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Dashboard
              </p>
              <h1 className="mt-2 text-2xl font-bold text-foreground">
                Career status
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Profile readiness plus shortcuts into discovery, matches, and
                outreach.
              </p>
            </header>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <DashLink href="/career/jobs" label="Jobs" hint="Matches & import" />
              <DashLink
                href="/career/sources"
                label="Discovery"
                hint="Sources & sync health"
              />
              <DashLink href="/career/tasks" label="Tasks" hint="Queue visibility" />
              <DashLink
                href="/career/outreach"
                label="Outreach"
                hint="Drafts & approvals"
              />
              <DashLink
                href="/career/applications"
                label="Applications"
                hint="Prepare & approve"
              />
              <DashLink
                href="/career/agents"
                label="Agents"
                hint="Plan & approve"
              />
            </div>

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
            </div>
          </div>
        )}
      </OnceLoader>
    </CareerModuleShell>
  );
}

function DashLink({
  href,
  label,
  hint,
}: {
  href: string;
  label: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-accent/40"
    >
      <p className="text-sm font-semibold text-foreground">{label}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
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
