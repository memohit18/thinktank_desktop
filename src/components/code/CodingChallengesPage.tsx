'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { CodeQuestion } from '@/lib/code/questions';
import type { UserProgressStatus } from '@/lib/code/userProgressTypes';
import BulkUploadModal from '@/components/code/BulkUploadModal';
import ProgressOverview from '@/components/code/ProgressOverview';
import RoadmapModal from '@/components/code/RoadmapModal';
import PhoneProblems from '@/components/code/phone/PhoneProblems';
import Button from '@/components/ui/Button';
import DataTable, { type DataTableColumn } from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Select from '@/components/ui/Select';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import {
  PAGE_SIZE,
  useProblemList,
  type ChallengeRow,
} from '@/hooks/useProblemList';

const TABLE_COLUMNS: DataTableColumn[] = [
  { key: 'status', label: 'ST' },
  { key: 'title', label: 'TITLE & DESCRIPTION' },
  { key: 'category', label: 'CATEGORY', headerClassName: 'hidden md:table-cell' },
  { key: 'tags', label: 'TAGS', headerClassName: 'hidden lg:table-cell' },
  { key: 'difficulty', label: 'DIFFICULTY' },
  { key: 'tests', label: 'TESTS', headerClassName: 'hidden sm:table-cell' },
  { key: 'action', label: '', headerClassName: 'w-14' },
];

export default function CodingChallengesPage() {
  const [showFilters, setShowFilters] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [showRoadmapModal, setShowRoadmapModal] = useState(false);
  const isPhone = useIsMobileNav();
  const list = useProblemList();

  if (isPhone) return <PhoneProblems list={list} />;

  const {
    questions,
    totalItems,
    filters,
    hasActiveFilters,
    activeFilterCount,
    selectedTags,
    progressStatus,
  } = list;

  return (
    <div className="py-2 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 sm:mb-6 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight text-foreground max-sm:text-2xl">
            Coding Challenges
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            SDE-2 DSA track — {list.totalProblems} problems
            {list.categoryCount > 0 ? ` across ${list.categoryCount} categories` : ''}.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="none"
            type="button"
            onClick={() => setShowBulkUpload(true)}
            className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Bulk Upload
          </Button>
          <Button variant="none"
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <FilterIcon className="size-4" />
            Filters
            {hasActiveFilters ? ` (${activeFilterCount})` : ''}
          </Button>
          <Button variant="none"
            type="button"
            onClick={list.pickRandom}
            className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 dark:text-black"
          >
            Pick Random
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <ProgressOverview
          totalProblems={list.totalProblems}
          solvedCount={list.completedCount}
          countsByStatus={list.countsByStatus}
          selectedStatus={progressStatus}
          onStatusChange={list.setProgressStatus}
        />
      </div>

      {showFilters ? (
        <div className="mb-4 space-y-4 rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={list.category}
              onChange={list.setCategory}
              options={list.categoryOptions}
            />
            <Select
              value={list.difficulty}
              onChange={list.setDifficulty}
              options={list.difficultyOptions}
            />
            {hasActiveFilters ? (
              <Button variant="none"
                type="button"
                onClick={list.clearFilters}
                className="rounded-xl border border-border px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Clear filters
              </Button>
            ) : null}
          </div>

          {filters?.tags.length ? (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Tags
              </p>
              <div className="flex flex-wrap gap-2">
                {filters.tags.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <Button variant="none"
                      key={tag}
                      type="button"
                      onClick={() => list.toggleTag(tag)}
                      className={`rounded-full border border-emerald-500/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-600 transition-opacity dark:text-emerald-400 ${
                        isSelected
                          ? 'bg-emerald-500/10 ring-2 ring-emerald-500 ring-offset-2 ring-offset-card'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      {tag}
                    </Button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <DataTable
        columns={TABLE_COLUMNS}
        toolbar={
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={list.query}
                onChange={(event) => list.setQuery(event.target.value)}
                placeholder="Filter by title..."
                className="w-full min-w-0 max-w-sm rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none transition-colors focus:border-accent sm:min-w-[220px]"
              />
              <Button variant="none"
                type="button"
                onClick={() => setShowRoadmapModal(true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <RefreshIcon className="size-4" />
                Update Roadmap
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Showing {questions.length} of {totalItems} entries
            </p>
          </div>
        }
        isLoading={list.showLoader}
        isError={list.isError}
        isFetching={list.isFetching}
        isEmpty={list.isEmpty}
        loadingMessage="Loading problems..."
        errorMessage="Failed to load problems from API."
        emptyMessage="No problems match your filters."
        footer={
          <Pagination
            currentPage={list.page}
            totalPages={list.totalPages}
            pageSize={PAGE_SIZE}
            totalItems={totalItems}
            onPageChange={list.setPage}
          />
        }
      >
        {questions.map((question) => (
          <QuestionRow key={`${question.number}-${question.slug}`} question={question} />
        ))}
      </DataTable>

      <BulkUploadModal open={showBulkUpload} onClose={() => setShowBulkUpload(false)} />
      <RoadmapModal open={showRoadmapModal} onClose={() => setShowRoadmapModal(false)} />
    </div>
  );
}

function QuestionRow({ question }: { question: ChallengeRow }) {
  const testsLabel = formatTestsLabel(question);

  return (
    <tr className="border-b border-border last:border-b-0 hover:bg-muted/30">
      <td className="px-4 py-4">
        <StatusIcon status={question.status} />
      </td>
      <td className="px-4 py-4">
        <Link href={`/code/${question.number}`} className="group block min-w-[220px]">
          <p className="font-semibold text-foreground group-hover:text-accent">
            {question.number}. {question.title}
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {question.summary}
          </p>
        </Link>
      </td>
      <td className="hidden px-4 py-4 md:table-cell">
        <CategoryBadge category={question.category} />
      </td>
      <td className="hidden px-4 py-4 lg:table-cell">
        <TagBadges tags={question.tags} />
      </td>
      <td className="px-4 py-4">
        <DifficultyBadge difficulty={question.difficulty} />
      </td>
      <td className="hidden px-4 py-4 text-sm font-medium text-muted-foreground sm:table-cell">
        {testsLabel}
      </td>
      <td className="px-4 py-4 text-right">
        <Link
          href={`/code/${question.number}`}
          className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground dark:hover:text-black"
          aria-label={`Solve ${question.title}`}
        >
          <PlayIcon />
        </Link>
      </td>
    </tr>
  );
}

function formatTestsLabel(question: ChallengeRow) {
  const total = question.testcaseCount || 0;
  if (total === 0) return '—';

  const passed =
    question.status === 'Solved' ||
    question.status === 'Mastered' ||
    question.status === 'Revised'
      ? total
      : 0;

  return `${passed}/${total}`;
}

function StatusIcon({ status }: { status: UserProgressStatus }) {
  if (status === 'Solved') {
    return (
      <span className="inline-flex size-6 items-center justify-center rounded-full bg-accent text-accent-foreground dark:text-black">
        <CheckIcon className="size-3.5" />
      </span>
    );
  }
  if (status === 'Mastered') {
    return (
      <span className="inline-flex size-6 items-center justify-center rounded-full bg-amber-400 text-black">
        <TrophyIcon className="size-3.5" />
      </span>
    );
  }
  if (status === 'Revised') {
    return (
      <span className="inline-flex size-6 items-center justify-center rounded-full bg-violet-500/20 text-violet-400">
        <RefreshIcon className="size-3.5" />
      </span>
    );
  }
  if (status === 'Attempted') {
    return (
      <span className="inline-flex size-6 items-center justify-center rounded-full border border-sky-400/40 text-sky-400">
        <ClockIcon className="size-3.5" />
      </span>
    );
  }
  return <span className="inline-block size-6 rounded-full border-2 border-border" />;
}

function CategoryBadge({ category }: { category: string }) {
  return (
    <span className="inline-flex max-w-[10rem] truncate rounded-md bg-blue-500/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">
      {category}
    </span>
  );
}

function TagBadges({ tags }: { tags: string[] }) {
  if (!tags.length) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  return (
    <div className="flex max-w-[12rem] flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex rounded-md border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

function DifficultyBadge({ difficulty }: { difficulty: CodeQuestion['difficulty'] }) {
  const className =
    difficulty === 'Easy'
      ? 'difficulty-easy'
      : difficulty === 'Medium'
        ? 'difficulty-medium'
        : 'difficulty-hard';
  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${className}`}>
      {difficulty}
    </span>
  );
}

function FilterIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className ?? 'size-5'}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-3.5">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className ?? 'size-5'}>
      <path d="M8 21h8" />
      <path d="M12 17v4" />
      <path d="M7 4h10" />
      <path d="M17 4v3a5 5 0 0 1-10 0V4" />
    </svg>
  );
}
