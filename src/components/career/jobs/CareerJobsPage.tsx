'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useGetJobMatchesQuery,
  useImportJobMutation,
  useMatchJobSyncMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

export default function CareerJobsPage() {
  const { showToast } = useToast();
  const jobsQuery = useGetJobMatchesQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [importJob, importState] = useImportJobMutation();
  const [matchSync, matchState] = useMatchJobSyncMutation();

  const [descriptionText, setDescriptionText] = useState('');
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  const items = jobsQuery.data?.items ?? [];

  async function onImport() {
    if (!descriptionText.trim()) {
      showToast('Paste a job description first', 'error');
      return;
    }
    try {
      await importJob({
        descriptionText: descriptionText.trim(),
        title: title.trim() || undefined,
        companyName: companyName.trim() || undefined,
        sourceUrl: sourceUrl.trim() || undefined,
        applyUrl: sourceUrl.trim() || undefined,
      }).unwrap();
      setDescriptionText('');
      setTitle('');
      setCompanyName('');
      setSourceUrl('');
      showToast('Job imported', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Import failed'), 'error');
    }
  }

  return (
    <CareerModuleShell activeNav="jobs">
      <div className="space-y-8">
        <header>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Jobs
          </p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">
            Matched opportunities
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Import a listing manually or review matches from discovery. Scores
            respect hard remote/India filters.
          </p>
        </header>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">
            Manual import
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Title (optional)"
              value={title}
              onChange={setTitle}
              placeholder="Senior Backend Engineer"
            />
            <Field
              label="Company (optional)"
              value={companyName}
              onChange={setCompanyName}
              placeholder="Acme"
            />
            <Field
              label="Source / apply URL (optional)"
              value={sourceUrl}
              onChange={setSourceUrl}
              placeholder="https://..."
              className="sm:col-span-2"
            />
          </div>
          <label className="block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Job description
            </span>
            <textarea
              rows={7}
              value={descriptionText}
              onChange={(event) => setDescriptionText(event.target.value)}
              className="w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              placeholder="Paste JD text here"
            />
          </label>
          <button
            type="button"
            disabled={importState.isLoading}
            onClick={() => void onImport()}
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
          >
            {importState.isLoading ? 'Importing…' : 'Import job'}
          </button>
        </section>

        {jobsQuery.isLoading ? (
          <div className="flex min-h-[160px] items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : jobsQuery.isError ? (
          <CareerApiErrorState
            title="Could not load jobs"
            message="Matched jobs could not be loaded from the live API."
            onRetry={() => void jobsQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No matched jobs yet. Import one above or sync a discovery source.
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((match) => (
              <li
                key={match.id}
                className="rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <Link
                      href={`/career/jobs/${match.jobPosting.id}`}
                      className="text-base font-semibold text-foreground hover:text-accent"
                    >
                      {match.jobPosting.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {match.jobPosting.companyName}
                      {match.jobPosting.locationText
                        ? ` · ${match.jobPosting.locationText}`
                        : ''}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <Chip>
                        {match.recommendation ?? 'unscored'} ·{' '}
                        {match.scoreTotal ?? 0}
                      </Chip>
                      <Chip>{match.jobPosting.geoEligibility ?? 'unknown'}</Chip>
                      <Chip>{match.jobPosting.remoteClass ?? 'unclear'}</Chip>
                    </div>
                    {match.rationale ? (
                      <p className="mt-2 text-xs text-muted-foreground">
                        {match.rationale}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link
                      href={`/career/jobs/${match.jobPosting.id}`}
                      className="rounded-xl border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                    >
                      Open
                    </Link>
                    <button
                      type="button"
                      disabled={matchState.isLoading}
                      onClick={async () => {
                        try {
                          await matchSync(match.jobPosting.id).unwrap();
                          showToast('Match refreshed', 'success');
                        } catch (error) {
                          showToast(
                            getApiErrorMessage(error, 'Match failed'),
                            'error',
                          );
                        }
                      }}
                      className="rounded-xl border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60"
                    >
                      Rematch
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </CareerModuleShell>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  className = '',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
    </label>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-lg border border-border bg-muted/40 px-2 py-1 text-muted-foreground">
      {children}
    </span>
  );
}
