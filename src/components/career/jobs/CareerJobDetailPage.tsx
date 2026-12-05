'use client';
import Button from '@/components/ui/Button';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import { htmlToPlainText } from '@/lib/job-agent/htmlToPlainText';
import {
  fitBadgeClass,
  presentApplicationStatus,
  presentEmploymentType,
  presentFit,
  presentGeoEligibility,
  presentLocationLine,
  presentRemoteClass,
  presentSalary,
  presentSourceName,
} from '@/lib/job-agent/jobPresentation';
import {
  useCreateJobApplicationMutation,
  useCreateOutreachDraftMutation,
  useGetCompanyIntelByJobQuery,
  useGetJobMatchQuery,
  useMatchJobSyncMutation,
  useRecordJobExploreMutation,
  useRefreshCompanyIntelMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

export default function CareerJobDetailPage({
  jobPostingId,
}: {
  jobPostingId: string;
}) {
  const { showToast } = useToast();
  const { isLocked, runExclusive } = useExclusiveAction({ cooldownMs: 500 });
  const jobQuery = useGetJobMatchQuery(jobPostingId, RTK_QUERY_FRESH_CACHE);
  const intelQuery = useGetCompanyIntelByJobQuery(
    jobPostingId,
    RTK_QUERY_FRESH_CACHE,
  );
  const [matchSync, matchState] = useMatchJobSyncMutation();
  const [refreshIntel, refreshState] = useRefreshCompanyIntelMutation();
  const [createDraft, draftState] = useCreateOutreachDraftMutation();
  const [createApplication, applicationState] =
    useCreateJobApplicationMutation();
  const [recordExplore] = useRecordJobExploreMutation();
  const exploredRef = useRef(false);

  useEffect(() => {
    exploredRef.current = false;
  }, [jobPostingId]);

  useEffect(() => {
    if (!jobQuery.data || exploredRef.current) return;
    exploredRef.current = true;
    void recordExplore({ jobPostingId, channel: 'view_role' });
  }, [jobPostingId, jobQuery.data, recordExplore]);

  if (jobQuery.isLoading) {
    return (
      <CareerModuleShell activeNav="jobs">
        <div className="flex min-h-[280px] items-center justify-center">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      </CareerModuleShell>
    );
  }

  if (jobQuery.isError || !jobQuery.data) {
    return (
      <CareerModuleShell activeNav="jobs">
        <CareerApiErrorState
          title="Could not load job"
          message="This matched job could not be loaded."
          onRetry={() => void jobQuery.refetch()}
        />
      </CareerModuleShell>
    );
  }

  const match = jobQuery.data;
  const posting = match.jobPosting;
  const intel = intelQuery.data;
  const fit = presentFit(match.recommendation, match.scoreTotal);
  const applyStatus = presentApplicationStatus(match);
  const alreadyApplied = applyStatus?.key === 'applied';
  const locationLine = presentLocationLine(posting);
  const salary = presentSalary(posting);
  const employment = presentEmploymentType(posting.employmentType);
  const source = presentSourceName(posting);

  return (
    <CareerModuleShell activeNav="jobs">
      <div className="space-y-8">
        <div>
          <Link
            href="/career/jobs"
            className="text-xs font-medium text-muted-foreground hover:text-accent"
          >
            ← Back to jobs
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${fitBadgeClass(fit.bucket)}`}
            >
              {fit.label}
              {fit.scoreLabel ? ` · ${fit.scoreLabel}` : ''}
            </span>
            {applyStatus ? (
              <span
                className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${applyStatus.className}`}
              >
                {applyStatus.label}
              </span>
            ) : null}
            {source ? (
              <span className="text-xs text-muted-foreground">via {source}</span>
            ) : null}
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
            {posting.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground/80">
              {posting.companyName}
            </span>
            {locationLine ? ` · ${locationLine}` : ''}
            {employment ? ` · ${employment}` : ''}
            {salary ? ` · ${salary}` : ''}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="none"
              type="button"
              disabled={isLocked || matchState.isLoading}
              onClick={() => {
                void runExclusive(async () => {
                  try {
                    await matchSync(posting.id).unwrap();
                    showToast('Match refreshed', 'success');
                  } catch (error) {
                    showToast(
                      getApiErrorMessage(error, 'Match failed'),
                      'error',
                    );
                  }
                });
              }}
              className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
            >
              Rematch
            </Button>
            {intel ? (
              <Button variant="none"
                type="button"
                disabled={isLocked || refreshState.isLoading}
                onClick={() => {
                  void runExclusive(async () => {
                    try {
                      await refreshIntel({
                        companyId: intel.id,
                        jobPostingId: posting.id,
                      }).unwrap();
                      showToast('Intel refresh queued', 'success');
                    } catch (error) {
                      showToast(
                        getApiErrorMessage(error, 'Intel refresh failed'),
                        'error',
                      );
                    }
                  });
                }}
                className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
              >
                Refresh company intel
              </Button>
            ) : null}
            {alreadyApplied ? (
              <span className="inline-flex items-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                You marked this as applied
              </span>
            ) : (
              <Button variant="none"
                type="button"
                disabled={isLocked || applicationState.isLoading}
                onClick={() => {
                  void runExclusive(async () => {
                    try {
                      await createApplication({
                        jobPostingId: posting.id,
                      }).unwrap();
                      showToast(
                        'Application created — open Applications to prepare',
                        'success',
                      );
                      void jobQuery.refetch();
                    } catch (error) {
                      showToast(
                        getApiErrorMessage(error, 'Application create failed'),
                        'error',
                      );
                    }
                  });
                }}
                className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
              >
                {applyStatus?.key === 'in_progress'
                  ? 'Continue application'
                  : 'Prepare application'}
              </Button>
            )}
            <Link
              href="/career/applications"
              className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              View applications
            </Link>
          </div>
        </div>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold">Why this fit</h2>
          <p className="mt-1 text-sm text-muted-foreground">{fit.hint}</p>
          <p className="mt-3 text-sm leading-relaxed text-foreground">
            {match.rationale || 'No written rationale yet — try Rematch.'}
          </p>
          <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Location check
              </dt>
              <dd className="mt-0.5 text-foreground">
                {presentGeoEligibility(posting.geoEligibility) ?? 'Unknown'}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Work model
              </dt>
              <dd className="mt-0.5 text-foreground">
                {presentRemoteClass(posting.remoteClass) ?? 'Unclear'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold">Description</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
            {htmlToPlainText(posting.descriptionText) || 'No description'}
          </p>
          {posting.applyUrl || posting.sourceUrl ? (
            <a
              href={posting.applyUrl || posting.sourceUrl || '#'}
              target="_blank"
              rel="noreferrer"
              onClick={() => {
                void recordExplore({
                  jobPostingId: posting.id,
                  channel: 'open_listing',
                });
              }}
              className="mt-4 inline-block text-sm font-medium text-accent"
            >
              Open listing
            </a>
          ) : null}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold">Company intelligence</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Potential employees and verified referrals are shown separately.
          </p>
          {intelQuery.isLoading ? (
            <p className="mt-3 text-sm text-muted-foreground">Loading intel…</p>
          ) : intelQuery.isError || !intel ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Intel unavailable yet. Open this job after company resolve, then
              refresh.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Potential employees
                </h3>
                {intel.potentialEmployeesByDepartment.length === 0 ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Coverage unavailable
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {intel.potentialEmployeesByDepartment.map((row) => (
                      <li key={`${row.department}-potential`}>
                        {row.department}: {row.potentialEmployeeCount} ·{' '}
                        {row.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Verified referrals
                </h3>
                {intel.verifiedReferralsByDepartment.length === 0 ? (
                  <p className="mt-1 text-xs text-muted-foreground">None yet</p>
                ) : (
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {intel.verifiedReferralsByDepartment.map((row) => (
                      <li key={`${row.department}-verified`}>
                        {row.department}: {row.verifiedReferralCount} ·{' '}
                        {row.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Recruitment contacts
                </h3>
                {intel.contacts.length === 0 ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    No publicly listed emails found in JD
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {intel.contacts.map((contact) => (
                      <li
                        key={contact.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2"
                      >
                        <div className="text-sm">
                          <p className="font-medium text-foreground">
                            {contact.email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {contact.title || 'Contact'} ·{' '}
                            {contact.verificationStatus}
                          </p>
                        </div>
                        <Button variant="none"
                          type="button"
                          disabled={isLocked || draftState.isLoading}
                          onClick={() => {
                            void runExclusive(async () => {
                              try {
                                await createDraft({
                                  jobPostingId: posting.id,
                                  companyId: intel.id,
                                  contactId: contact.id,
                                  kind: 'job_specific',
                                }).unwrap();
                                showToast('Outreach draft created', 'success');
                              } catch (error) {
                                showToast(
                                  getApiErrorMessage(error, 'Draft failed'),
                                  'error',
                                );
                              }
                            });
                          }}
                          className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60"
                        >
                          Draft outreach
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </CareerModuleShell>
  );
}
