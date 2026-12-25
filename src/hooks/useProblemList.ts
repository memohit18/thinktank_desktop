'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOnceLoader } from '@/hooks/useOnceLoader';
import type { ProblemListItem } from '@/lib/code/problemTypes';
import { categoryToSlug, titleToSlug } from '@/lib/code/questionMappers';
import type { CodeQuestion } from '@/lib/code/questions';
import type {
  UserProgressItem,
  UserProgressStatus,
} from '@/lib/code/userProgressTypes';
import {
  useGetProblemsQuery,
  useGetQuestionFiltersQuery,
} from '@/lib/services/problemsApi';
import {
  useGetUserProgressFiltersQuery,
  useGetUserProgressQuery,
} from '@/lib/services/userProgressApi';

export const PAGE_SIZE = 20;

export type ChallengeRow = {
  slug: string;
  number: number;
  title: string;
  summary: string;
  category: string;
  categorySlug: string;
  pattern: string;
  tags: string[];
  difficulty: CodeQuestion['difficulty'];
  expectedTimeComplexity: string;
  expectedSpaceComplexity: string;
  testcaseCount: number;
  sampleTestcaseCount: number;
  status: UserProgressStatus;
  attempts?: number;
  confidence?: number;
};

function mapProgressItemToRow(item: UserProgressItem): ChallengeRow {
  return {
    slug: titleToSlug(item.question.title),
    number: item.questionId,
    title: item.question.title,
    summary: `${item.question.category} · ${item.status}`,
    category: item.question.category,
    categorySlug: categoryToSlug(item.question.category),
    pattern: '—',
    tags: [],
    difficulty: item.question.difficulty,
    expectedTimeComplexity: '—',
    expectedSpaceComplexity: '—',
    testcaseCount: 0,
    sampleTestcaseCount: 0,
    status: item.status,
    attempts: item.attempts,
    confidence: item.confidence,
  };
}

function mapProblemItemToRow(
  item: ProblemListItem,
  progress?: UserProgressItem,
): ChallengeRow {
  const attempts = progress?.attempts ?? item.attempts ?? 0;
  const confidence = progress?.confidence ?? item.confidence ?? 1;
  const status = progress?.status ?? mapProblemStatus(item.status);

  return {
    slug: item.slug,
    number: item.id,
    title: item.title,
    summary: item.summary,
    category: item.category,
    categorySlug: item.categorySlug,
    pattern: item.pattern,
    tags: item.tags,
    difficulty: item.difficulty,
    expectedTimeComplexity: item.expectedTimeComplexity,
    expectedSpaceComplexity: item.expectedSpaceComplexity,
    testcaseCount: item.testcaseCount,
    sampleTestcaseCount: item.sampleTestcaseCount,
    status,
    attempts,
    confidence,
  };
}

function mapProblemStatus(
  status: ProblemListItem['status'],
): UserProgressStatus {
  if (status === 'solved') return 'Solved';
  if (status === 'in_progress') return 'Attempted';
  return 'Not Started';
}

/** Problems with their filters, progress and paging. */
export function useProblemList() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [progressStatus, setProgressStatus] = useState('all');

  const usesProgressList = [
    'Attempted',
    'Solved',
    'Revised',
    'Mastered',
  ].includes(progressStatus);
  const notStartedMode = progressStatus === 'Not Started';

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const { data: filters } = useGetQuestionFiltersQuery();
  const { data: progressFilters } = useGetUserProgressFiltersQuery();
  const {
    data: allProgressData,
    isLoading: isProgressLoading,
    isError: isProgressError,
    isFetching: isProgressFetching,
    refetch: refetchProgress,
  } = useGetUserProgressQuery({}, { refetchOnMountOrArgChange: false });

  const problemQueryParams = useMemo(
    () => ({
      category: category === 'all' ? undefined : category,
      difficulty: difficulty === 'all' ? undefined : difficulty,
      tags: selectedTags.length > 0 ? selectedTags.join(',') : undefined,
      search: debouncedQuery || undefined,
      page: notStartedMode ? 1 : page,
      limit: notStartedMode ? 200 : PAGE_SIZE,
    }),
    [category, difficulty, selectedTags, debouncedQuery, page, notStartedMode],
  );

  const { data, isLoading, isError, isFetching, refetch } = useGetProblemsQuery(
    problemQueryParams,
    { refetchOnMountOrArgChange: false },
  );

  const showProblemsLoader = useOnceLoader(
    'coding-challenges',
    usesProgressList ? isProgressLoading : isLoading,
    usesProgressList ? Boolean(allProgressData) : data !== undefined,
  );

  const progressByQuestionId = useMemo(() => {
    const map = new Map(
      (allProgressData?.items ?? []).map((item) => [item.questionId, item]),
    );
    return map;
  }, [allProgressData?.items]);

  const countsByStatus = useMemo(() => {
    const base =
      progressFilters?.countsByStatus ??
      allProgressData?.filters.countsByStatus;

    if (base) {
      return {
        'Not Started': base['Not Started'] ?? 0,
        Attempted: base.Attempted ?? 0,
        Solved: base.Solved ?? 0,
        Revised: base.Revised ?? 0,
        Mastered: base.Mastered ?? 0,
      } satisfies Record<UserProgressStatus, number>;
    }

    return {
      'Not Started': 0,
      Attempted: 0,
      Solved: 0,
      Revised: 0,
      Mastered: 0,
    } satisfies Record<UserProgressStatus, number>;
  }, [progressFilters, allProgressData?.filters.countsByStatus]);

  const completedCount =
    countsByStatus.Solved + countsByStatus.Revised + countsByStatus.Mastered;

  const progressItemsForList = useMemo(() => {
    if (!usesProgressList) return [];
    const search = debouncedQuery.trim().toLowerCase();
    return (allProgressData?.items ?? []).filter(
      ({ status, question }) =>
        status === progressStatus &&
        (category === 'all' || question.category === category) &&
        (difficulty === 'all' || question.difficulty === difficulty) &&
        question.title.toLowerCase().includes(search),
    );
  }, [
    allProgressData?.items,
    usesProgressList,
    progressStatus,
    category,
    difficulty,
    debouncedQuery,
  ]);

  const questions = useMemo(() => {
    if (usesProgressList) {
      const pagedItems = progressItemsForList.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE,
      );
      return pagedItems.map((item) => mapProgressItemToRow(item));
    }

    if (!data?.items) return [];

    const unstartedItems = notStartedMode
      ? data.items.filter((item) => !progressByQuestionId.has(item.id))
      : data.items;

    const pagedItems = notStartedMode
      ? unstartedItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
      : unstartedItems;

    return pagedItems.map((item) => {
      const progress = progressByQuestionId.get(item.id);
      return mapProblemItemToRow(item, progress);
    });
  }, [
    usesProgressList,
    progressItemsForList,
    data?.items,
    notStartedMode,
    page,
    progressByQuestionId,
  ]);

  const notStartedTotal = useMemo(() => {
    if (!data?.items || !notStartedMode) return 0;
    return data.items.filter((item) => !progressByQuestionId.has(item.id))
      .length;
  }, [data?.items, notStartedMode, progressByQuestionId]);

  const totalPages = usesProgressList
    ? Math.max(1, Math.ceil(progressItemsForList.length / PAGE_SIZE))
    : notStartedMode
      ? Math.max(1, Math.ceil(notStartedTotal / PAGE_SIZE))
      : (data?.totalPages ??
        Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE)));
  const categoryCount = useMemo(() => {
    if (!data?.items?.length) return 0;
    return new Set(data.items.map((item) => item.category)).size;
  }, [data?.items]);
  const currentPage = Math.min(page, totalPages);

  function handleToggleTag(tag: string) {
    setSelectedTags((current) => {
      if (current.includes(tag)) {
        return current.filter((item) => item !== tag);
      }
      return [...current, tag];
    });
    setPage(1);
  }

  function handleClearFilters() {
    setCategory('all');
    setDifficulty('all');
    setSelectedTags([]);
    setQuery('');
    setProgressStatus('all');
    setPage(1);
  }

  const hasActiveFilters =
    category !== 'all' ||
    difficulty !== 'all' ||
    selectedTags.length > 0 ||
    query.length > 0 ||
    progressStatus !== 'all';

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: 'All categories' },
      ...(filters?.categories.map((item) => ({ value: item, label: item })) ??
        []),
    ],
    [filters?.categories],
  );

  const difficultyOptions = useMemo(
    () => [
      { value: 'all', label: 'All difficulties' },
      ...(filters?.difficulties.map((item) => ({ value: item, label: item })) ??
        []),
    ],
    [filters?.difficulties],
  );

  const activeFilterCount =
    selectedTags.length +
    (category !== 'all' ? 1 : 0) +
    (difficulty !== 'all' ? 1 : 0) +
    (progressStatus !== 'all' ? 1 : 0);

  const totalItems = usesProgressList
    ? progressItemsForList.length
    : notStartedMode
      ? notStartedTotal
      : (data?.total ?? 0);

  function handlePickRandom() {
    if (questions.length === 0) return;
    const pick = questions[Math.floor(Math.random() * questions.length)];
    router.push(`/code/${pick.number}`);
  }

  /** Every filter change goes back to the first page. */
  const andFirstPage =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  return {
    questions,
    /** Problems in the current list, with all filters applied. */
    totalItems,
    /** Problems without filters by progress. */
    totalProblems: data?.total ?? 0,
    categoryCount,
    countsByStatus,
    completedCount,
    query,
    setQuery: andFirstPage(setQuery),
    category,
    setCategory: andFirstPage(setCategory),
    difficulty,
    setDifficulty: andFirstPage(setDifficulty),
    progressStatus,
    setProgressStatus: andFirstPage(setProgressStatus),
    /** Lists by progress come without tags. */
    canFilterByTag: !usesProgressList,
    selectedTags,
    toggleTag: handleToggleTag,
    filters,
    categoryOptions,
    difficultyOptions,
    activeFilterCount,
    hasActiveFilters,
    clearFilters: handleClearFilters,
    page: currentPage,
    totalPages,
    setPage,
    showLoader: showProblemsLoader,
    isError: usesProgressList ? isProgressError : isError,
    isFetching: usesProgressList ? isProgressFetching : isFetching,
    isEmpty:
      !(usesProgressList ? isProgressLoading : isLoading) &&
      questions.length === 0,
    refetch: usesProgressList ? refetchProgress : refetch,
    pickRandom: handlePickRandom,
  };
}

export type ProblemList = ReturnType<typeof useProblemList>;
