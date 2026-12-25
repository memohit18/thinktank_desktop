'use client';

import { Check, Plus } from 'lucide-react';
import { DifficultyTag, ErrorList } from '@/components/code/phone/codeParts';
import {
  BackHeader,
  Field,
  LIST_CLASS,
  Pager,
  PhoneButton,
  ROW_CLASS,
  RoundButton,
  SearchField,
  SectionTitle,
  SMALL_CLASS,
  Switch,
} from '@/components/phone/kit';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import { useRoadmapForm } from '@/hooks/useRoadmapForm';

export default function PhoneCreateRoadmap({
  onClose,
}: {
  onClose: () => void;
}) {
  const form = useRoadmapForm(onClose);
  const { selected, availableQuestions } = form;

  return (
    <PhoneFullScreen
      header={
        <BackHeader
          onBack={onClose}
          backLabel="Back to roadmaps"
          title="Create roadmap"
        />
      }
      footer={
        <>
          <ErrorList errors={form.errors} />
          <PhoneButton
            disabled={form.isCreating}
            onClick={() => void form.create()}
          >
            {form.isCreating ? 'Creating' : 'Create roadmap'}
          </PhoneButton>
        </>
      }
    >
      <Field
        on="page"
        label="Name"
        value={form.name}
        onChange={form.setName}
        placeholder="Remote SDE-2 interviews"
      />
      <Field
        on="page"
        label="Short link name"
        value={form.slug}
        onChange={form.setSlug}
        placeholder="remote-sde2-interviews"
      />
      <Field
        on="page"
        label="Description"
        rows={3}
        value={form.description}
        onChange={form.setDescription}
        placeholder="What is this roadmap for?"
      />

      <SectionTitle title="Questions">{selected.length} added</SectionTitle>
      <SearchField
        on="page"
        placeholder="Search questions"
        value={form.search}
        onChange={form.setSearch}
      />
      <p className={`-mt-2 text-muted-foreground ${SMALL_CLASS}`}>
        You practise them in the order you add them.
      </p>

      {selected.length ? (
        <ol aria-label="Added questions" className={LIST_CLASS}>
          {selected.map((question, index) => (
            <li key={question.questionId} className={ROW_CLASS}>
              <QuestionText
                title={`${index + 1}. ${question.title}`}
                difficulty={question.difficulty}
              />
              <RoundButton
                icon={Check}
                tone="accent"
                label={`Remove ${question.title}`}
                debounce={false}
                onClick={() => form.removeQuestion(question.questionId)}
              />
            </li>
          ))}
        </ol>
      ) : null}

      {form.isLoading || availableQuestions.length === 0 ? (
        <p role="status" className="text-sm text-muted-foreground">
          {form.isLoading ? 'Loading questions' : 'No more questions found.'}
        </p>
      ) : (
        <ul aria-label="Questions to add" className={LIST_CLASS}>
          {availableQuestions.map((question) => (
            <li key={question.id} className={ROW_CLASS}>
              <QuestionText
                title={question.title}
                difficulty={question.difficulty}
              />
              <RoundButton
                icon={Plus}
                label={`Add ${question.title}`}
                debounce={false}
                onClick={() => form.addQuestion(question)}
              />
            </li>
          ))}
        </ul>
      )}
      <Pager
        page={form.pickerPage}
        totalPages={form.pickerTotalPages}
        disabled={form.isFetching}
        onChange={form.setPickerPage}
      />

      <Switch
        label="Make this my active roadmap"
        checked={form.isActive}
        onChange={form.setIsActive}
      />
    </PhoneFullScreen>
  );
}

function QuestionText({
  title,
  difficulty,
}: {
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}) {
  return (
    <span className="min-w-0 flex-1">
      <span className="mb-1 block text-sm font-semibold leading-5">
        {title}
      </span>
      <DifficultyTag difficulty={difficulty} />
    </span>
  );
}
