'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import { useRoadmapForm } from '@/hooks/useRoadmapForm';
import type { CodeQuestion } from '@/lib/code/questions';

type RoadmapCreateFormProps = {
  onCreated: () => void;
  onCancel: () => void;
};

export default function RoadmapCreateForm({
  onCreated,
  onCancel,
}: RoadmapCreateFormProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const {
    name,
    setName,
    slug,
    setSlug,
    description,
    setDescription,
    isActive,
    setIsActive,
    selected,
    addQuestion,
    removeQuestion,
    reorderSelected,
    search,
    setSearch,
    availableQuestions,
    isLoading,
    isFetching,
    pickerPage,
    setPickerPage,
    pickerTotalPages,
    errors,
    isCreating,
    create,
  } = useRoadmapForm(onCreated);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Remote SDE-2 Interview Roadmap"
            className={inputClassName}
          />
        </Field>
        <Field label="Slug">
          <input
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            placeholder="remote-sde2-roadmap"
            className={inputClassName}
          />
        </Field>
      </div>

      <Field label="Description">
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={2}
          placeholder="118 high ROI DSA questions for remote product company interviews."
          className={`${inputClassName} resize-y`}
        />
      </Field>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
          className="size-4 rounded border-border accent-accent"
        />
        Set as active roadmap after creation
      </label>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-muted/20">
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-semibold text-foreground">
              Available questions
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Full catalog (useActiveRoadmap=false)
            </p>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search questions..."
              className={`${inputClassName} mt-3`}
            />
          </div>

          <div className="max-h-72 overflow-y-auto p-2">
            {isLoading ? (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                Loading questions...
              </p>
            ) : null}
            {!isLoading && availableQuestions.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                No questions found.
              </p>
            ) : null}
            {availableQuestions.map((question) => (
              <div
                key={question.id}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-muted/50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {question.id}. {question.title}
                  </p>
                  <DifficultyBadge difficulty={question.difficulty} />
                </div>
                <Button variant="none"
                  type="button"
                  onClick={() => addQuestion(question)}
                  className="shrink-0 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Add
                </Button>
              </div>
            ))}
          </div>

          {pickerTotalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-border px-4 py-2 text-xs text-muted-foreground">
              <Button variant="none"
                type="button"
                disabled={pickerPage <= 1}
                onClick={() => setPickerPage((page) => page - 1)}
                className="rounded border border-border px-2 py-1 disabled:opacity-50"
              >
                Prev
              </Button>
              <span>
                Page {pickerPage} / {pickerTotalPages}
                {isFetching ? ' · Updating...' : ''}
              </span>
              <Button variant="none"
                type="button"
                disabled={pickerPage >= pickerTotalPages}
                onClick={() => setPickerPage((page) => page + 1)}
                className="rounded border border-border px-2 py-1 disabled:opacity-50"
              >
                Next
              </Button>
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-border bg-muted/20">
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-semibold text-foreground">
              Selected questions ({selected.length})
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Drag to reorder. Order becomes the payload `order` field.
            </p>
          </div>

          <div className="max-h-72 overflow-y-auto p-2">
            {selected.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                Add questions from the left panel.
              </p>
            ) : null}
            {selected.map((question, index) => (
              <div
                key={question.questionId}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (dragIndex === null) return;
                  reorderSelected(dragIndex, index);
                  setDragIndex(null);
                }}
                onDragEnd={() => setDragIndex(null)}
                className={`mb-1 flex cursor-grab items-center gap-3 rounded-lg border border-border bg-card px-3 py-2 active:cursor-grabbing ${
                  dragIndex === index ? 'opacity-60' : ''
                }`}
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded bg-muted text-xs font-semibold text-muted-foreground">
                  {index + 1}
                </span>
                <GripIcon className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {question.title}
                  </p>
                  <DifficultyBadge difficulty={question.difficulty} />
                </div>
                <Button variant="none"
                  type="button"
                  onClick={() => removeQuestion(question.questionId)}
                  className="shrink-0 text-xs font-medium text-red-500 hover:text-red-400"
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {errors.length > 0 ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <p className="text-sm font-semibold text-red-500">Validation errors</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-500">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
        <Button variant="none"
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Cancel
        </Button>
        <Button variant="none"
          type="button"
          onClick={() => void create()}
          disabled={isCreating}
          className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:text-black"
        >
          {isCreating ? 'Creating...' : 'Create roadmap'}
        </Button>
      </div>
    </div>
  );
}

const inputClassName =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-accent';

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function DifficultyBadge({
  difficulty,
}: {
  difficulty: CodeQuestion['difficulty'];
}) {
  const className =
    difficulty === 'Easy'
      ? 'difficulty-easy'
      : difficulty === 'Medium'
        ? 'difficulty-medium'
        : 'difficulty-hard';

  return (
    <span
      className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${className}`}
    >
      {difficulty}
    </span>
  );
}

function GripIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <circle cx="9" cy="7" r="1.5" />
      <circle cx="15" cy="7" r="1.5" />
      <circle cx="9" cy="12" r="1.5" />
      <circle cx="15" cy="12" r="1.5" />
      <circle cx="9" cy="17" r="1.5" />
      <circle cx="15" cy="17" r="1.5" />
    </svg>
  );
}
