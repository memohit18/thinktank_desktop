'use client';
import Button from '@/components/ui/Button';

import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import JobExploreFeedbackDialog from '@/components/career/jobs/JobExploreFeedbackDialog';
import JobMatchCard from '@/components/career/jobs/JobMatchCard';
import PhoneJobs from '@/components/career/phone/PhoneJobs';
import { LoadingCards } from '@/components/phone/kit';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { useJobFeed } from '@/hooks/useJobFeed';
import type { FeedFilterId } from '@/lib/job-agent/jobPresentation';

const FEED_FILTERS: Array<{ id: FeedFilterId; label: string }> = [
  { id: 'all', label: 'All eligible' },
  { id: 'promising', label: 'Strong / good' },
  { id: 'maybe', label: 'Worth a look' },
  { id: 'weak', label: 'Weak fit' },
];

export default function CareerJobsPage() {
  const feed = useJobFeed();
  const isPhone = useIsMobileNav();
  const { items, filtered, counts, total, filter, activeFeedback } = feed;

  if (isPhone && !feed.isError) {
    return (
      <CareerModuleShell activeNav="jobs">
        {feed.isLoading ? (
          <LoadingCards label="Loading jobs" />
        ) : (
          <PhoneJobs feed={feed} />
        )}
      </CareerModuleShell>
    );
  }

  return (
    <CareerModuleShell activeNav="jobs">
      <div className="space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Jobs
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
              Your matched feed
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Only roles that fit your work country / visa rules. Sync sources
              from Discovery — paste imports live there too. After you open a
              strong match, we&apos;ll ask if you applied so the feed can learn.
            </p>
          </div>
          <Link
            href="/career/sources"
            className="inline-flex items-center self-start rounded-xl border border-border px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            Open Discovery
          </Link>
        </header>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing{' '}
              <span className="font-medium text-foreground">
                {filtered.length}
              </span>
              {filter !== 'all' ? ` filtered` : ''} of{' '}
              <span className="font-medium text-foreground">{total}</span>{' '}
              eligible roles
              {items.length < total ? ` · loaded ${items.length}` : ''}.
            </p>
            <div className="flex flex-wrap gap-2">
              {FEED_FILTERS.map((item) => {
                const active = filter === item.id;
                const count = counts[item.id];
                return (
                  <Button variant="none"
                    key={item.id}
                    type="button"
                    onClick={() => feed.setFilter(item.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-border bg-card text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {item.label}
                    <span className="ml-1.5 opacity-70">{count}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {feed.isLoading ? (
            <div className="flex min-h-[160px] items-center justify-center">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : feed.isError ? (
            <CareerApiErrorState
              title="Could not load jobs"
              message="Eligible matches could not be loaded from the live API."
              onRetry={() => void feed.refetch()}
            />
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/40 px-5 py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                No eligible matches yet
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Connect and sync a source in Discovery. US-only remotes without
                visa stay out of this feed.
              </p>
              <Link
                href="/career/sources"
                className="mt-4 inline-flex rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground dark:text-black"
              >
                Go to Discovery
              </Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/40 px-5 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                Nothing in this bucket. Try All eligible.
              </p>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {filtered.map((match) => (
                  <JobMatchCard
                    key={match.id}
                    match={match}
                    rematching={feed.rematchingId === match.jobPosting.id}
                    onExplore={(channel) =>
                      feed.recordExplore(match.jobPosting.id, channel)
                    }
                    onOpenFeedback={() => feed.openFeedback(match)}
                    onRematch={() => void feed.rematch(match.jobPosting.id)}
                  />
                ))}
              </ul>
              {feed.canLoadMore ? (
                <div className="flex justify-center pt-2">
                  <Button variant="none"
                    type="button"
                    disabled={feed.isFetching}
                    onClick={feed.loadMore}
                    className="rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                  >
                    {feed.isFetching
                      ? 'Loading…'
                      : `Load more (${items.length} of ${total})`}
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>

      {activeFeedback ? (
        <JobExploreFeedbackDialog
          match={activeFeedback}
          submitting={feed.isSubmittingFeedback}
          onApplied={feed.markApplied}
          onSkipped={feed.markSkipped}
          onFinished={feed.finishFeedback}
          onDismiss={() => feed.snoozeFeedback(activeFeedback.jobPostingId)}
        />
      ) : null}
    </CareerModuleShell>
  );
}
