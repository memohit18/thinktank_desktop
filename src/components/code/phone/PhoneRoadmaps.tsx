'use client';

import { Route, Upload } from 'lucide-react';
import {
  EmptyCard,
  IconTile,
  PhoneButton,
  ROW_CLASS,
  RowText,
  Segments,
  Tag,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { useRoadmaps } from '@/hooks/useRoadmaps';

const TABS = [
  { value: 'list', label: 'Your roadmaps' },
  { value: 'create', label: 'Create new' },
] as const;

export default function PhoneRoadmaps({
  onClose,
  onCreate,
  onUpload,
}: {
  onClose: () => void;
  onCreate: () => void;
  onUpload: () => void;
}) {
  const { roadmaps, isLoading, isError, refetch, activatingId, activate } =
    useRoadmaps();

  return (
    <PhoneSheet
      title="Roadmaps"
      onClose={onClose}
      footer={
        <PhoneButton tone="soft" icon={Upload} onClick={onUpload}>
          Upload questions
        </PhoneButton>
      }
    >
      <Segments
        label="Roadmaps"
        options={TABS}
        value="list"
        onChange={(tab) => {
          if (tab === 'create') onCreate();
        }}
      />
      {isLoading ? (
        <p role="status" className="py-6 text-sm text-muted-foreground">
          Loading roadmaps
        </p>
      ) : isError ? (
        <EmptyCard
          icon={Route}
          tone="lavender"
          title="Roadmaps did not load"
          message="Check your connection and try again."
        >
          <PhoneButton size="sm" onClick={() => void refetch()}>
            Try again
          </PhoneButton>
        </EmptyCard>
      ) : roadmaps.length === 0 ? (
        <EmptyCard
          icon={Route}
          tone="lavender"
          title="No roadmaps yet"
          message="Create one to practise the questions you choose, in your order."
        />
      ) : (
        <ul className="divide-y divide-border">
          {roadmaps.map((roadmap) => (
            <li key={roadmap.roadmapId} className={ROW_CLASS}>
              <IconTile
                icon={Route}
                tone={roadmap.isActive ? 'lavender' : 'soft'}
              />
              <RowText
                title={roadmap.name}
                hint={`${roadmap.questionCount} ${roadmap.questionCount === 1 ? 'question' : 'questions'}`}
              />
              {roadmap.isActive ? (
                <Tag tone="accent">Active</Tag>
              ) : (
                <PhoneButton
                  tone="soft"
                  size="sm"
                  aria-label={`Activate ${roadmap.name}`}
                  disabled={activatingId !== null}
                  onClick={() => void activate(roadmap)}
                >
                  {activatingId === roadmap.roadmapId
                    ? 'Activating'
                    : 'Activate'}
                </PhoneButton>
              )}
            </li>
          ))}
        </ul>
      )}
    </PhoneSheet>
  );
}
