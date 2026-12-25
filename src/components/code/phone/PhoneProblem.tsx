'use client';

import { useState } from 'react';
import { CodeXml, Play } from 'lucide-react';
import PhoneCodeEditor from '@/components/code/phone/PhoneCodeEditor';
import PhoneQuestion from '@/components/code/phone/PhoneQuestion';
import PhoneTestResults from '@/components/code/phone/PhoneTestResults';
import PhoneTries from '@/components/code/phone/PhoneTries';
import {
  BackHeader,
  PhoneButton,
  PhoneLink,
  Segments,
  Stats,
} from '@/components/phone/kit';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import type { CodeRunner } from '@/hooks/useCodeRunner';
import type { CodeQuestion } from '@/lib/code/questions';
import { useGetProblemsQuery } from '@/lib/services/problemsApi';

const TABS = [
  { value: 'question', label: 'Question' },
  { value: 'code', label: 'Code' },
  { value: 'tests', label: 'Tests' },
  { value: 'tries', label: 'Tries' },
] as const;

type Tab = (typeof TABS)[number]['value'];

/** One problem on a phone. The desktop version is CodeWorkspace. */
export default function PhoneProblem({
  question,
  runner,
}: {
  question: CodeQuestion;
  runner: CodeRunner;
}) {
  const [tab, setTab] = useState<Tab>('question');
  const [isWide, setIsWide] = useState(false);
  /** What the Tests tab shows: the last run here, or the last submission. */
  const [source, setSource] = useState<'run' | 'submission'>('submission');
  const { isRunning, result, latestSubmission } = runner;
  const isEditorWide = isWide && tab === 'code';

  const showTests = (nextSource: typeof source) => {
    setSource(nextSource);
    setIsWide(false);
    setTab('tests');
  };
  const run = async () => {
    await runner.run();
    showTests('run');
  };
  const submit = async () => {
    const isRecorded = await runner.submit();
    showTests(isRecorded ? 'submission' : 'run');
  };

  const isAccepted =
    source === 'submission' && latestSubmission?.status === 'Accepted';
  const hasPassedRun = source === 'run' && runner.allPassed;

  const submitButton = (
    <PhoneButton disabled={isRunning} onClick={() => void submit()}>
      {isRunning ? 'Running' : 'Submit'}
    </PhoneButton>
  );

  let footer;
  if (tab === 'question') {
    footer = (
      <PhoneButton icon={CodeXml} onClick={() => setTab('code')}>
        Start coding
      </PhoneButton>
    );
  } else if (tab === 'code') {
    footer = (
      <div className="grid grid-cols-2 gap-2">
        <PhoneButton
          tone="outline"
          icon={Play}
          disabled={isRunning}
          onClick={() => void run()}
        >
          Run
        </PhoneButton>
        {submitButton}
      </div>
    );
  } else if (tab === 'tests') {
    footer = isAccepted ? (
      <NextProblem questionId={question.number} />
    ) : hasPassedRun ? (
      submitButton
    ) : (
      <PhoneButton tone="ink" onClick={() => setTab('code')}>
        Back to code
      </PhoneButton>
    );
  }

  return (
    <PhoneFullScreen
      header={
        isEditorWide ? null : (
          <div className="flex flex-col gap-4">
            <BackHeader
              href="/code"
              backLabel="Back to problems"
              title={question.title}
            />
            <Segments
              label="Problem"
              options={TABS}
              value={tab}
              onChange={setTab}
            />
          </div>
        )
      }
      footer={footer}
    >
      {tab === 'question' ? <PhoneQuestion question={question} /> : null}
      {tab === 'code' ? (
        <>
          {runner.runtimeError ? (
            <p
              role="alert"
              className="rounded-2xl bg-difficulty-hard-bg px-4 py-3 text-[13px] leading-[18px] text-difficulty-hard-text"
            >
              Python did not load, so you cannot run code here now. Check your
              connection.
            </p>
          ) : null}
          <PhoneCodeEditor
            value={runner.code}
            onChange={runner.setCode}
            onReset={runner.resetCode}
            isWide={isWide}
            onWideChange={setIsWide}
          />
          {isWide ? null : (
            <Stats
              on="card"
              columns={2}
              items={[
                { label: 'Time', value: runner.analyzedComplexity.time },
                { label: 'Space', value: runner.analyzedComplexity.space },
              ]}
            />
          )}
        </>
      ) : null}
      {tab === 'tests' ? (
        <PhoneTestResults
          question={question}
          result={source === 'run' ? result : null}
          submission={source === 'submission' ? latestSubmission : null}
        />
      ) : null}
      {tab === 'tries' ? (
        <PhoneTries
          questionId={question.number}
          onLoadCode={(code) => {
            runner.loadSubmissionCode(code);
            setTab('code');
          }}
        />
      ) : null}
    </PhoneFullScreen>
  );
}

/** The problem after this one in the active roadmap. */
function NextProblem({ questionId }: { questionId: number }) {
  const { data } = useGetProblemsQuery({ page: 1, limit: 200 });
  const problems = data?.items ?? [];
  const index = problems.findIndex((problem) => problem.id === questionId);
  const next = index >= 0 ? problems[index + 1] : undefined;
  return (
    <PhoneLink href={next ? `/code/${next.id}` : '/code'}>
      {next ? 'Next problem' : 'Back to problems'}
    </PhoneLink>
  );
}
