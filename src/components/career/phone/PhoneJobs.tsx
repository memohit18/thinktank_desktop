'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Building2,
  ExternalLink,
  Radar,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import {
  FIT_TAG,
  locationText,
  salaryText,
} from '@/components/career/phone/jobText';
import PhoneJobFeedback from '@/components/career/phone/PhoneJobFeedback';
import {
  Card,
  CARD_TITLE_CLASS,
  Chips,
  EmptyCard,
  IconTile,
  PhoneButton,
  PhoneExternalLink,
  PhoneLink,
  PhonePage,
  SMALL_CLASS,
  Tag,
  TITLE_CLASS,
} from '@/components/phone/kit';
import type { JobFeed } from '@/hooks/useJobFeed';
import {
  presentApplicationStatus,
  presentFit,
  type FeedFilterId,
} from '@/lib/job-agent/jobPresentation';
import type { JobMatch } from '@/lib/job-agent/types';

const FILTERS: { value: FeedFilterId; label: string }[] = [
  { value: 'all', label: 'All eligible' },
  { value: 'promising', label: 'Strong or good' },
  { value: 'maybe', label: 'Worth a look' },
  { value: 'weak', label: 'Weak fit' },
];

/** Career, Jobs tab. The desktop version is CareerJobsPage. */
export default function PhoneJobs({ feed }: { feed: JobFeed }) {
  /** The thumbs-down button skips "Did you apply?". */
  const [startsWithReason, setStartsWithReason] = useState(false);
  const { activeFeedback } = feed;

  const giveFeedback = (match: JobMatch, passed: boolean) => {
    setStartsWithReason(passed);
    feed.openFeedback(match);
  };
  const closeFeedback = () => {
    setStartsWithReason(false);
    if (activeFeedback) feed.snoozeFeedback(activeFeedback.jobPostingId);
  };

  if (!feed.items.length) {
    return (
      <EmptyCard
        icon={Radar}
        tone="sky"
        title="No matches yet"
        message="Connect a job source and sync it. New matches show up here, best first."
      >
        <PhoneLink href="/career/sources">Go to Discovery</PhoneLink>
      </EmptyCard>
    );
  }

  return (
    <PhonePage>
      <Chips
        label="Show"
        on="page"
        scroll
        options={FILTERS}
        value={feed.filter}
        onChange={feed.setFilter}
      />

      {feed.filtered.length ? (
        <ul className="flex flex-col gap-5">
          {feed.filtered.map((match) => (
            <li key={match.id}>
              <JobCard
                match={match}
                onOpen={(channel) =>
                  feed.recordExplore(match.jobPosting.id, channel)
                }
                onFeedback={(passed) => giveFeedback(match, passed)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <p className="text-sm text-muted-foreground">
            No jobs here. Try All eligible.
          </p>
        </Card>
      )}

      {feed.canLoadMore ? (
        <PhoneButton
          tone="outline"
          disabled={feed.isFetching}
          onClick={feed.loadMore}
        >
          {feed.isFetching ? 'Loading' : 'Load more'}
        </PhoneButton>
      ) : null}

      {activeFeedback ? (
        <PhoneJobFeedback
          key={activeFeedback.id}
          match={activeFeedback}
          startsWithReason={startsWithReason}
          isSubmitting={feed.isSubmittingFeedback}
          onApplied={feed.markApplied}
          onSkipped={feed.markSkipped}
          onFinished={() => {
            setStartsWithReason(false);
            feed.finishFeedback();
          }}
          onDismiss={closeFeedback}
        />
      ) : null}
    </PhonePage>
  );
}

function JobCard({
  match,
  onOpen,
  onFeedback,
}: {
  match: JobMatch;
  onOpen: (channel: 'view_role' | 'source') => void;
  onFeedback: (passed: boolean) => void;
}) {
  const posting = match.jobPosting;
  const fit = FIT_TAG[presentFit(match.recommendation, match.scoreTotal).bucket];
  const status = presentApplicationStatus(match);
  const listing = posting.applyUrl || posting.sourceUrl;
  const href = `/career/jobs/${posting.id}`;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex gap-3">
        <IconTile icon={Building2} tone="sky" />
        <div className="min-w-0 flex-1">
          <h2 className={CARD_TITLE_CLASS}>
            <Link href={href} onClick={() => onOpen('view_role')}>
              {posting.title}
            </Link>
          </h2>
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            {posting.companyName}
          </p>
        </div>
        {match.scoreTotal != null ? (
          <p className="text-center">
            <span className={`block ${TITLE_CLASS}`}>
              {Math.round(match.scoreTotal)}
            </span>
            <span className="block text-xs text-muted-foreground">match</span>
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <Tag tone={fit.tone}>{fit.label}</Tag>
        <Tag>{locationText(posting) ?? 'Location not listed'}</Tag>
        <Tag>{salaryText(posting) ?? 'Pay not listed'}</Tag>
        {status && status.key !== 'pending_feedback' ? (
          <Tag tone="ink">{status.label}</Tag>
        ) : null}
      </div>

      <div className="flex gap-2">
        <Link
          href={href}
          onClick={() => onOpen('view_role')}
          className="inline-flex min-h-11 items-center rounded-[13px] bg-foreground px-3.5 text-[13px] font-semibold text-background"
        >
          View role
        </Link>
        {status?.key === 'applied' ? null : (
          <>
            <PhoneButton
              tone="soft"
              size="sm"
              icon={ThumbsUp}
              aria-label={`I applied to ${posting.title}`}
              className="min-h-11 w-11 px-0"
              onClick={() => onFeedback(false)}
            />
            <PhoneButton
              tone="soft"
              size="sm"
              icon={ThumbsDown}
              aria-label={`Pass on ${posting.title}`}
              className="min-h-11 w-11 px-0"
              onClick={() => onFeedback(true)}
            />
          </>
        )}
        {listing ? (
          <PhoneExternalLink
            href={listing}
            size="sm"
            icon={ExternalLink}
            label={`Open the listing for ${posting.title}`}
            className="min-h-11 w-11 px-0"
            onClick={() => onOpen('source')}
          />
        ) : null}
      </div>
    </Card>
  );
}
