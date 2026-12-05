'use client';
import Button from '@/components/ui/Button';

import Link from 'next/link';
import {
  ArrowUpRight,
  Building2,
  MapPin,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import type { ExploreChannel, JobMatch } from '@/lib/job-agent/types';
import {
  fitBadgeClass,
  presentApplicationStatus,
  presentEmploymentType,
  presentFit,
  presentGeoEligibility,
  presentLocationLine,
  presentRationaleTeaser,
  presentRelativeDate,
  presentSalary,
  presentSourceName,
} from '@/lib/job-agent/jobPresentation';

type JobMatchCardProps = {
  match: JobMatch;
  rematching?: boolean;
  onRematch?: () => void;
  onExplore?: (channel: ExploreChannel) => void;
  onOpenFeedback?: () => void;
};

export default function JobMatchCard({
  match,
  rematching = false,
  onRematch,
  onExplore,
  onOpenFeedback,
}: JobMatchCardProps) {
  const posting = match.jobPosting;
  const fit = presentFit(match.recommendation, match.scoreTotal);
  const applyStatus = presentApplicationStatus(match);
  const locationLine = presentLocationLine(posting);
  const salary = presentSalary(posting);
  const employment = presentEmploymentType(posting.employmentType);
  const geo = presentGeoEligibility(posting.geoEligibility);
  const source = presentSourceName(posting);
  const when = presentRelativeDate(
    posting.postedAt || posting.updatedAt || posting.createdAt,
  );
  const rationale = presentRationaleTeaser(match.rationale);
  const href = `/career/jobs/${posting.id}`;
  const externalUrl = posting.applyUrl || posting.sourceUrl || null;

  const facts = [
    locationLine
      ? { icon: MapPin, label: locationLine }
      : null,
    salary ? { icon: Wallet, label: salary } : null,
    employment ? { icon: Building2, label: employment } : null,
  ].filter(Boolean) as Array<{
    icon: typeof MapPin;
    label: string;
  }>;

  return (
    <li className="rounded-2xl border border-border bg-card p-4 transition hover:border-accent/30 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-start gap-2">
            <span
              className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${fitBadgeClass(fit.bucket)}`}
              title={fit.hint}
            >
              {fit.label}
              {fit.scoreLabel ? (
                <span className="ml-1.5 font-medium opacity-80">
                  · {fit.scoreLabel}
                </span>
              ) : null}
            </span>
            {geo ? (
              <span className="inline-flex items-center rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground">
                {geo}
              </span>
            ) : null}
            {applyStatus ? (
              <span
                className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${applyStatus.className}`}
              >
                {applyStatus.label}
              </span>
            ) : null}
          </div>

          <div>
            <Link
              href={href}
              onClick={() => onExplore?.('view_role')}
              className="block text-lg font-semibold tracking-tight text-foreground hover:text-accent"
            >
              {posting.title}
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {posting.companyName}
              </span>
              {source ? ` · via ${source}` : ''}
              {when ? ` · ${when}` : ''}
            </p>
          </div>

          {facts.length > 0 ? (
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
              {facts.map((fact) => (
                <li key={fact.label} className="inline-flex items-center gap-1.5">
                  <fact.icon className="size-3.5 shrink-0 opacity-70" />
                  <span>{fact.label}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Location and salary not listed on the source.
            </p>
          )}

          {rationale ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {rationale}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col lg:items-stretch">
          {match.feedbackStatus === 'pending' && onOpenFeedback ? (
            <Button
              type="button"
              variant="primary"
              onClick={onOpenFeedback}
              className="inline-flex items-center justify-center"
            >
              Give feedback
            </Button>
          ) : null}
          <Link
            href={href}
            onClick={() => onExplore?.('view_role')}
            className="inline-flex items-center justify-center rounded-xl bg-accent px-3.5 py-2 text-sm font-semibold text-accent-foreground dark:text-black"
          >
            View role
          </Link>
          {externalUrl ? (
            <a
              href={externalUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => onExplore?.('source')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Source
              <ArrowUpRight className="size-3.5" />
            </a>
          ) : null}
          {onRematch ? (
            <Button variant="none" debounce={false}
              type="button"
              disabled={rematching}
              onClick={onRematch}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60"
            >
              <RefreshCw
                className={`size-3.5 ${rematching ? 'animate-spin' : ''}`}
              />
              Rematch
            </Button>
          ) : null}
        </div>
      </div>
    </li>
  );
}
