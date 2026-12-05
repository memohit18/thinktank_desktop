import type { JobMatch, JobPosting } from '@/lib/job-agent/types';

export type FitBucket = 'strong' | 'good' | 'maybe' | 'skip' | 'unscored';

export type FitPresentation = {
  bucket: FitBucket;
  label: string;
  shortLabel: string;
  hint: string;
  scoreLabel: string | null;
};

const RECOMMENDATION_MAP: Record<
  string,
  Omit<FitPresentation, 'scoreLabel'>
> = {
  strong_apply: {
    bucket: 'strong',
    label: 'Strong match',
    shortLabel: 'Strong',
    hint: 'Fits your role, skills, and location prefs well.',
  },
  apply: {
    bucket: 'good',
    label: 'Good match',
    shortLabel: 'Good',
    hint: 'Worth opening — solid overlap with your profile.',
  },
  maybe: {
    bucket: 'maybe',
    label: 'Worth a look',
    shortLabel: 'Maybe',
    hint: 'Partial fit — skim before deciding.',
  },
  skip: {
    bucket: 'skip',
    label: 'Weak match',
    shortLabel: 'Weak',
    hint: 'Low overlap or filtered by your prefs.',
  },
};

const REMOTE_LABELS: Record<string, string> = {
  worldwide: 'Remote · worldwide',
  country: 'Remote · India-friendly',
  hybrid: 'Hybrid',
  onsite: 'On-site',
  unclear: 'Work model unclear',
};

const GEO_LABELS: Record<string, string> = {
  eligible: 'Fits your work location',
  needs_review: 'Location / visa needs review',
  ineligible: 'Outside your work countries',
  unknown: 'Location unknown',
};

const EMPLOYMENT_LABELS: Record<string, string> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  internship: 'Internship',
  temporary: 'Temporary',
  freelance: 'Freelance',
};

export function normalizeRecommendationKey(
  recommendation: string | null | undefined,
): string | null {
  if (!recommendation) return null;
  return recommendation.trim().toLowerCase().replace(/\s+/g, '_');
}

export function presentFit(
  recommendation: string | null | undefined,
  scoreTotal: number | null | undefined,
): FitPresentation {
  const key = normalizeRecommendationKey(recommendation);
  const mapped = key ? RECOMMENDATION_MAP[key] : undefined;
  const scoreLabel =
    scoreTotal == null || Number.isNaN(scoreTotal)
      ? null
      : `${Math.round(scoreTotal)} fit`;

  if (mapped) {
    return { ...mapped, scoreLabel };
  }

  return {
    bucket: 'unscored',
    label: 'Not scored yet',
    shortLabel: 'Unscored',
    hint: 'Run Rematch after discovery finishes scoring.',
    scoreLabel,
  };
}

export function presentRemoteClass(
  remoteClass: string | null | undefined,
): string | null {
  if (!remoteClass) return null;
  const key = remoteClass.trim().toLowerCase();
  return REMOTE_LABELS[key] ?? humanizeToken(remoteClass);
}

export function presentGeoEligibility(
  geoEligibility: string | null | undefined,
): string | null {
  if (!geoEligibility) return null;
  const key = geoEligibility.trim().toLowerCase();
  return GEO_LABELS[key] ?? humanizeToken(geoEligibility);
}

export function presentEmploymentType(
  employmentType: string | null | undefined,
): string | null {
  if (!employmentType) return null;
  const key = employmentType.trim().toLowerCase();
  return EMPLOYMENT_LABELS[key] ?? humanizeToken(employmentType);
}

export type ApplicationStatusPresentation = {
  key: 'applied' | 'in_progress' | 'pending_feedback';
  label: string;
  className: string;
};

/** Derive a stable apply-state badge from match feedback + application row. */
export function presentApplicationStatus(
  match: Pick<JobMatch, 'applied' | 'feedbackStatus' | 'application'>,
): ApplicationStatusPresentation | null {
  const status = match.application?.status?.toLowerCase() ?? '';
  const submitted =
    match.applied === true ||
    match.feedbackStatus === 'applied' ||
    status === 'submitted_external';

  if (submitted) {
    return {
      key: 'applied',
      label: 'Applied',
      className:
        'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
    };
  }

  if (status && status !== 'cancelled' && status !== 'failed') {
    return {
      key: 'in_progress',
      label: 'Application started',
      className:
        'border-sky-500/40 bg-sky-500/10 text-sky-800 dark:text-sky-300',
    };
  }

  if (match.feedbackStatus === 'pending') {
    return {
      key: 'pending_feedback',
      label: 'Feedback pending',
      className:
        'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-300',
    };
  }

  return null;
}

export function presentSalary(posting: Pick<
  JobPosting,
  'salaryMin' | 'salaryMax' | 'salaryCurrency'
>): string | null {
  const { salaryMin, salaryMax, salaryCurrency } = posting;
  if (salaryMin == null && salaryMax == null) return null;

  const currency = (salaryCurrency || 'INR').toUpperCase();
  const isInr = currency === 'INR' || currency === 'RS' || currency === '₹';

  const formatAmount = (value: number) => {
    if (isInr) {
      if (value >= 100000) {
        const lpa = value / 100000;
        return `${trimNumber(lpa)} LPA`;
      }
      if (value <= 200) {
        // Already stored as LPA-style CTC numbers in career prefs.
        return `${trimNumber(value)} LPA`;
      }
      return `₹${Math.round(value).toLocaleString('en-IN')}`;
    }
    return `${currency} ${Math.round(value).toLocaleString('en-US')}`;
  };

  if (salaryMin != null && salaryMax != null) {
    if (isInr && salaryMin <= 200 && salaryMax <= 200) {
      return `${trimNumber(salaryMin)}–${trimNumber(salaryMax)} LPA`;
    }
    return `${formatAmount(salaryMin)} – ${formatAmount(salaryMax)}`;
  }
  if (salaryMin != null) return `From ${formatAmount(salaryMin)}`;
  return `Up to ${formatAmount(salaryMax!)}`;
}

export function presentLocationLine(posting: JobPosting): string | null {
  const location = posting.locationText?.trim() || null;
  const remote = presentRemoteClass(posting.remoteClass);
  if (!location) return remote;
  if (!remote) return location;

  const locLower = location.toLowerCase();
  const alreadyHasWorkModel =
    /\bremote\b/.test(locLower) ||
    /\bhybrid\b/.test(locLower) ||
    /\bon[\s-]?site\b/.test(locLower) ||
    /\bin[\s-]office\b/.test(locLower) ||
    /\bwfh\b/.test(locLower);

  // Avoid "Remote-USA · Remote · worldwide" style duplication.
  if (alreadyHasWorkModel) return location;
  return `${location} · ${remote}`;
}

export function presentSourceName(posting: JobPosting): string | null {
  const named = posting.sources
    ?.map((source) => source.sourceDefinition?.name)
    .find((name): name is string => Boolean(name));
  if (named) return named;
  if (posting.sourceUrl || posting.applyUrl) return 'External listing';
  return null;
}

export function presentRelativeDate(
  iso: string | null | undefined,
): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.round(diffMs / 60000);
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays < 14) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function presentRationaleTeaser(
  rationale: string | null | undefined,
  maxChars = 140,
): string | null {
  if (!rationale) return null;
  const cleaned = rationale.replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;
  if (/^deterministic score\s+\d+$/i.test(cleaned)) return null;
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

export function fitBadgeClass(bucket: FitBucket): string {
  switch (bucket) {
    case 'strong':
      return 'border-accent/30 bg-accent/10 text-accent';
    case 'good':
      return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'maybe':
      return 'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-200';
    case 'skip':
      return 'border-border bg-muted/50 text-muted-foreground';
    default:
      return 'border-border bg-muted/40 text-muted-foreground';
  }
}

export type FeedFilterId =
  | 'all'
  | 'promising'
  | 'maybe'
  | 'weak'
  | 'review_location';

export function matchPassesFeedFilter(
  match: JobMatch,
  filter: FeedFilterId,
): boolean {
  const fit = presentFit(match.recommendation, match.scoreTotal);
  const geo = (match.jobPosting.geoEligibility || '').toLowerCase();

  switch (filter) {
    case 'promising':
      return fit.bucket === 'strong' || fit.bucket === 'good';
    case 'maybe':
      return fit.bucket === 'maybe';
    case 'weak':
      return fit.bucket === 'skip' || fit.bucket === 'unscored';
    case 'review_location':
      return geo === 'needs_review' || geo === 'ineligible';
    default:
      return true;
  }
}

function humanizeToken(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function trimNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}
