'use client';

import { useEffect, useMemo, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { titleToSlug } from '@/lib/code/questionMappers';
import type { CodeQuestion } from '@/lib/code/questions';
import { validateRoadmapCreatePayload } from '@/lib/code/roadmapCreate';
import type { CreateRoadmapPayload } from '@/lib/code/roadmapTypes';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import { useGetProblemsQuery } from '@/lib/services/problemsApi';
import { useCreateRoadmapMutation } from '@/lib/services/roadmapsApi';

type SelectedQuestion = {
  questionId: number;
  title: string;
  difficulty: CodeQuestion['difficulty'];
};

const PICKER_PAGE_SIZE = 20;

/** A new roadmap: its details and the questions picked from the full list. */
export function useRoadmapForm(onCreated: () => void) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [selected, setSelected] = useState<SelectedQuestion[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [pickerPage, setPickerPage] = useState(1);
  const [errors, setErrors] = useState<string[]>([]);

  const [createRoadmap, { isLoading: isCreating }] = useCreateRoadmapMutation();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (slugTouched) return;
    setSlug(titleToSlug(name));
  }, [name, slugTouched]);

  const { data, isLoading, isFetching } = useGetProblemsQuery(
    {
      page: pickerPage,
      limit: PICKER_PAGE_SIZE,
      search: debouncedSearch || undefined,
      useActiveRoadmap: false,
    },
    { refetchOnMountOrArgChange: true },
  );

  const selectedIds = useMemo(
    () => new Set(selected.map((item) => item.questionId)),
    [selected],
  );

  const availableQuestions = useMemo(
    () => data?.items.filter((item) => !selectedIds.has(item.id)) ?? [],
    [data?.items, selectedIds],
  );

  const pickerTotalPages = data?.totalPages ?? 1;

  function addQuestion(question: {
    id: number;
    title: string;
    difficulty: CodeQuestion['difficulty'];
  }) {
    setSelected((current) => [
      ...current,
      {
        questionId: question.id,
        title: question.title,
        difficulty: question.difficulty,
      },
    ]);
    setErrors([]);
  }

  function removeQuestion(questionId: number) {
    setSelected((current) =>
      current.filter((item) => item.questionId !== questionId),
    );
  }

  function reorderSelected(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;

    setSelected((current) => {
      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }

  function buildPayload(): CreateRoadmapPayload {
    return {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim(),
      isActive,
      questions: selected.map((item, index) => ({
        questionId: item.questionId,
        order: index + 1,
      })),
    };
  }

  async function create() {
    setErrors([]);

    const payload = buildPayload();
    const validation = validateRoadmapCreatePayload(payload);

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    try {
      const result = await createRoadmap(validation.payload).unwrap();
      showToast(`Roadmap "${result.name}" created successfully.`);
      onCreated();
    } catch (error) {
      const message = getApiErrorMessage(error, 'Failed to create roadmap.');
      setErrors([message]);
      showToast(message, 'error');
    }
  }

  /** Changing a field clears the messages of the last try. */
  const andClearErrors = (set: (value: string) => void) => (value: string) => {
    set(value);
    setErrors([]);
  };

  return {
    name,
    setName: andClearErrors(setName),
    slug,
    setSlug: andClearErrors((value) => {
      setSlugTouched(true);
      setSlug(value);
    }),
    description,
    setDescription: andClearErrors(setDescription),
    isActive,
    setIsActive,
    selected,
    addQuestion,
    removeQuestion,
    reorderSelected,
    search,
    setSearch: (value: string) => {
      setSearch(value);
      setPickerPage(1);
    },
    availableQuestions,
    isLoading,
    isFetching,
    pickerPage,
    setPickerPage,
    pickerTotalPages,
    errors,
    isCreating,
    create,
  };
}
