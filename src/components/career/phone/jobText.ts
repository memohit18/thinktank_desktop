import type { FitBucket } from '@/lib/job-agent/jobPresentation';
import {
  presentLocationLine,
  presentSalary,
} from '@/lib/job-agent/jobPresentation';
import type { JobPosting } from '@/lib/job-agent/types';

export const FIT_TAG: Record<
  FitBucket,
  { label: string; tone: 'accent' | 'good' | 'sky' | 'soft' }
> = {
  strong: { label: 'Strong fit', tone: 'accent' },
  good: { label: 'Good fit', tone: 'good' },
  maybe: { label: 'Worth a look', tone: 'sky' },
  skip: { label: 'Weak fit', tone: 'soft' },
  unscored: { label: 'Not scored yet', tone: 'soft' },
};

/** "New Delhi, Hybrid" */
export function locationText(posting: JobPosting) {
  const line = presentLocationLine(posting)?.replaceAll(' · ', ', ') ?? null;
  // "Bengaluru, India, Remote, India-friendly" says India twice.
  return posting.locationText?.includes('India')
    ? (line?.replace(', India-friendly', '') ?? null)
    : line;
}

/** "₹42 to 50 LPA" */
export function salaryText(posting: JobPosting) {
  const salary = presentSalary(posting);
  if (!salary) return null;
  const range = salary.replace(/\s*–\s*/, ' to ');
  if (!range.endsWith('LPA')) return range;
  return `${range.replace(/ LPA to /, ' to ')}`.replace(/\d/, '₹$&');
}
