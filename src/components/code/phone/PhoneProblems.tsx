'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Check,
  ChevronRight,
  Clock,
  CodeXml,
  ListFilter,
  Route,
  SearchX,
  Shuffle,
  WifiOff,
} from 'lucide-react';
import { DifficultyTag } from '@/components/code/phone/codeParts';
import PhoneBulkUpload from '@/components/code/phone/PhoneBulkUpload';
import PhoneCreateRoadmap from '@/components/code/phone/PhoneCreateRoadmap';
import PhoneProblemFilters from '@/components/code/phone/PhoneProblemFilters';
import PhoneRoadmaps from '@/components/code/phone/PhoneRoadmaps';
import PhoneActivityCalendar from '@/components/dashboard/phone/PhoneActivityCalendar';
import AppBarActions from '@/components/layout/AppBarActions';
import {
  Bar,
  Chips,
  EmptyCard,
  Hero,
  IconTile,
  LIST_CLASS,
  LoadingCards,
  Pager,
  PhoneButton,
  PhonePage,
  ROW_CLASS,
  RoundButton,
  SearchField,
  SMALL_CLASS,
  Stats,
  TITLE_CLASS,
} from '@/components/phone/kit';
import type { ChallengeRow, ProblemList } from '@/hooks/useProblemList';
import { useRoadmaps } from '@/hooks/useRoadmaps';
import type { UserProgressStatus } from '@/lib/code/userProgressTypes';
import { useGetProblemsQuery } from '@/lib/services/problemsApi';

const STATUS_FILTERS: { value: UserProgressStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'Not Started', label: 'Not started' },
  { value: 'Attempted', label: 'Attempted' },
  { value: 'Solved', label: 'Solved' },
  { value: 'Revised', label: 'Revised' },
  { value: 'Mastered', label: 'Mastered' },
];

const ALL_PROBLEMS = { page: 1, limit: 20 };

/** The Code page. The desktop version is CodingChallengesPage. */
export default function PhoneProblems({ list }: { list: ProblemList }) {
  const [open, setOpen] = useState<
    'filters' | 'roadmaps' | 'create' | 'upload' | null
  >(null);
  const { activeRoadmap } = useRoadmaps();
  // The total stays the same while the list below is filtered.
  const { data: allProblems } = useGetProblemsQuery(ALL_PROBLEMS);

  if (list.showLoader) return <LoadingCards label="Loading problems" />;

  const { countsByStatus, completedCount } = list;
  const total = allProblems?.total ?? 0;
  const close = () => setOpen(null);

  const changePage = (page: number) => {
    list.setPage(page);
    document.getElementById('problem-list')?.scrollIntoView({ block: 'start' });
  };

  return (
    <PhonePage>
      <AppBarActions path="/code">
        <RoundButton
          icon={ListFilter}
          label={
            list.activeFilterCount
              ? `Filters, ${list.activeFilterCount} on`
              : 'Filters'
          }
          tone={list.activeFilterCount ? 'ink' : 'card'}
          onClick={() => setOpen('filters')}
        />
        <RoundButton
          icon={Shuffle}
          label="Open a random problem"
          tone="card"
          disabled={list.questions.length === 0}
          onClick={list.pickRandom}
        />
      </AppBarActions>

      <Hero tone="lavender" label="Your progress">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
              {completedCount} solved
            </h2>
            <p className={`mt-0.5 ${SMALL_CLASS}`}>
              of {total}{' '}
              {activeRoadmap ? `in ${activeRoadmap.name}` : 'problems'}
            </p>
          </div>
          <p className={TITLE_CLASS}>
            {total ? Math.round((completedCount / total) * 100) : 0}%
          </p>
        </div>
        <div className="my-4">
          <Bar label="Problems solved" value={completedCount} max={total} />
        </div>
        <Stats
          on="accent"
          items={[
            { label: 'Mastered', value: countsByStatus.Mastered },
            { label: 'Solved', value: countsByStatus.Solved },
            { label: 'Tried', value: countsByStatus.Attempted },
          ]}
        />
      </Hero>

      <div className="grid grid-cols-2 gap-2">
        <PhoneButton
          tone="ink"
          icon={Shuffle}
          disabled={list.questions.length === 0}
          onClick={list.pickRandom}
        >
          Pick one for me
        </PhoneButton>
        <PhoneButton
          tone="outline"
          icon={Route}
          onClick={() => setOpen('roadmaps')}
        >
          Roadmaps
        </PhoneButton>
      </div>

      <div id="problem-list" className="flex scroll-mt-20 flex-col gap-5">
        <SearchField
          on="page"
          placeholder="Search by title"
          value={list.query}
          onChange={list.setQuery}
        />
        <Chips
          label="Progress"
          on="page"
          scroll
          options={STATUS_FILTERS}
          value={list.progressStatus}
          onChange={list.setProgressStatus}
        />
      </div>

      {list.isError ? (
        <EmptyCard
          icon={WifiOff}
          tone="lavender"
          title="Problems did not load"
          message="Check your connection and try again."
        >
          <PhoneButton
            size="sm"
            disabled={list.isFetching}
            onClick={() => void list.refetch()}
          >
            Try again
          </PhoneButton>
        </EmptyCard>
      ) : list.isEmpty ? (
        <EmptyCard
          icon={SearchX}
          tone="lavender"
          title="No problems found"
          message={
            list.hasActiveFilters
              ? 'No problem matches your search and filters.'
              : 'This roadmap has no problems yet.'
          }
        >
          {list.hasActiveFilters ? (
            <PhoneButton size="sm" onClick={list.clearFilters}>
              Clear filters
            </PhoneButton>
          ) : null}
        </EmptyCard>
      ) : (
        <ul
          aria-label="Problems"
          aria-busy={list.isFetching}
          className={`${LIST_CLASS} transition-opacity ${list.isFetching ? 'opacity-60' : ''}`}
        >
          {list.questions.map((question) => (
            <li key={question.number}>
              <ProblemRow question={question} />
            </li>
          ))}
        </ul>
      )}

      <Pager
        page={list.page}
        totalPages={list.totalPages}
        disabled={list.isFetching}
        onChange={changePage}
      />

      <PhoneActivityCalendar />

      {open === 'filters' ? (
        <PhoneProblemFilters list={list} onClose={close} />
      ) : null}
      {open === 'roadmaps' ? (
        <PhoneRoadmaps
          onClose={close}
          onCreate={() => setOpen('create')}
          onUpload={() => setOpen('upload')}
        />
      ) : null}
      {open === 'create' ? (
        <PhoneCreateRoadmap onClose={() => setOpen('roadmaps')} />
      ) : null}
      {open === 'upload' ? <PhoneBulkUpload onClose={close} /> : null}
    </PhonePage>
  );
}

const STATUS_NAME: Partial<Record<UserProgressStatus, string>> = {
  Attempted: 'attempted',
  Solved: 'solved',
  Revised: 'revised',
  Mastered: 'mastered',
};

function ProblemRow({ question }: { question: ChallengeRow }) {
  const { status } = question;
  const isDone = status !== 'Not Started' && status !== 'Attempted';
  return (
    <Link href={`/code/${question.number}`} className={ROW_CLASS}>
      <IconTile
        icon={isDone ? Check : status === 'Attempted' ? Clock : CodeXml}
        tone={isDone ? 'lavender' : 'soft'}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-5">
          {question.number}. {question.title}
          {STATUS_NAME[status] ? (
            <span className="sr-only">, {STATUS_NAME[status]}</span>
          ) : null}
        </span>
        <span className="mt-1 flex items-center gap-2">
          <DifficultyTag difficulty={question.difficulty} />
          <span className={`truncate text-muted-foreground ${SMALL_CLASS}`}>
            {question.category}
          </span>
        </span>
      </span>
      <ChevronRight
        className="size-[18px] shrink-0 text-muted-foreground"
        aria-hidden
      />
    </Link>
  );
}
