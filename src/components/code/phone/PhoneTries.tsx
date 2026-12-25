'use client';

import { useState } from 'react';
import { History, WifiOff } from 'lucide-react';
import {
  Card,
  CARD_TITLE_CLASS,
  EmptyCard,
  LoadingCards,
  Pager,
  PhoneButton,
  SMALL_CLASS,
  Tag,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { formatMemory } from '@/lib/code/submissionMapper';
import type { QuestionSubmission } from '@/lib/code/submissionTypes';
import { formatDayTime, sentenceCase } from '@/lib/phoneFormat';
import { useGetQuestionSubmissionsQuery } from '@/lib/services/problemsApi';

/** Everything submitted for one problem, newest first. */
export default function PhoneTries({
  questionId,
  onLoadCode,
}: {
  questionId: number;
  onLoadCode: (code: string) => void;
}) {
  const [page, setPage] = useState(1);
  const [openTry, setOpenTry] = useState<QuestionSubmission | null>(null);
  const { data, isLoading, isError, isFetching, refetch } =
    useGetQuestionSubmissionsQuery(
      { questionId, page, limit: 10 },
      { refetchOnMountOrArgChange: true },
    );

  if (isLoading) return <LoadingCards label="Loading your tries" />;
  if (isError) {
    return (
      <EmptyCard
        icon={WifiOff}
        tone="lavender"
        title="Your tries did not load"
        message="Check your connection and try again."
      >
        <PhoneButton size="sm" onClick={() => void refetch()}>
          Try again
        </PhoneButton>
      </EmptyCard>
    );
  }
  if (!data?.items.length) {
    return (
      <EmptyCard
        icon={History}
        tone="lavender"
        title="No tries yet"
        message="Each solution you submit is kept here with its code."
      />
    );
  }

  return (
    <>
      {data.items.map((item) => (
        <Card key={item.submissionId} className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className={CARD_TITLE_CLASS}>
                {formatDayTime(item.createdAt) ?? 'Submitted'}
              </h2>
              <p className={`mt-0.5 text-muted-foreground ${SMALL_CLASS}`}>
                {[
                  `${item.executionTime} ms`,
                  item.memoryUsed ? formatMemory(item.memoryUsed) : null,
                  `${item.passedTestCases} of ${item.totalTestCases} tests`,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
            <Tag tone={item.status === 'Accepted' ? 'good' : 'danger'}>
              {sentenceCase(item.status)}
            </Tag>
          </div>
          {item.code ? (
            <div className="grid grid-cols-2 gap-2">
              <PhoneButton
                tone="soft"
                size="sm"
                onClick={() => setOpenTry(item)}
              >
                View code
              </PhoneButton>
              <PhoneButton
                tone="soft"
                size="sm"
                onClick={() => onLoadCode(item.code ?? '')}
              >
                Load in editor
              </PhoneButton>
            </div>
          ) : null}
        </Card>
      ))}
      <Pager
        page={page}
        totalPages={data.meta.totalPages}
        disabled={isFetching}
        onChange={setPage}
      />
      {openTry ? (
        <PhoneSheet
          title={formatDayTime(openTry.createdAt) ?? 'Your code'}
          onClose={() => setOpenTry(null)}
          footer={
            <PhoneButton onClick={() => onLoadCode(openTry.code ?? '')}>
              Load in editor
            </PhoneButton>
          }
        >
          <pre
            tabIndex={0}
            aria-label="Code"
            className="shrink-0 overflow-x-auto rounded-[1.375rem] bg-inverse p-4 font-mono text-[13px] leading-5 text-inverse-foreground"
          >
            {openTry.code}
          </pre>
        </PhoneSheet>
      ) : null}
    </>
  );
}
