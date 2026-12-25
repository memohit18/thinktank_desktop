'use client';

import { useState } from 'react';
import { CircleCheck, CircleX, FlaskConical } from 'lucide-react';
import { CodeBlock } from '@/components/code/phone/codeParts';
import {
  Card,
  Chips,
  EmptyCard,
  Hero,
  SMALL_CLASS,
  Stats,
  TITLE_CLASS,
} from '@/components/phone/kit';
import type { SubmissionResult } from '@/hooks/useCodeRunner';
import { formatCompactValue } from '@/lib/code/formatDisplayValue';
import type { CodeQuestion } from '@/lib/code/questions';
import type { ExecutionResult } from '@/lib/code/runPython';
import { formatMemory } from '@/lib/code/submissionMapper';

type CaseView = {
  label: string;
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  message?: string;
};

type ResultView = {
  passed: number;
  total: number;
  /** Why it failed, or what a passed run leaves open. */
  note?: string;
  stats: { label: string; value: string }[];
  cases: CaseView[];
  output?: string;
};

function viewRun(question: CodeQuestion, result: ExecutionResult): ResultView {
  const cases = result.testResults.map((test, index) => ({
    label: `Case ${index + 1}`,
    passed: test.passed,
    input: formatCompactValue(
      question.testCases.find(({ id }) => id === test.id)?.input,
    ),
    expected: formatCompactValue(test.expected),
    actual: test.error ? '—' : formatCompactValue(test.actual),
    message: test.error ? test.message : undefined,
  }));
  const failed = cases.find((item) => !item.passed);
  return {
    passed: cases.length - cases.filter((item) => !item.passed).length,
    total: cases.length,
    note: result.compileError
      ? result.compileError.trim().split('\n').at(-1)
      : failed
        ? `${failed.label} ${failed.message ? 'stopped with an error' : 'gave another answer'}`
        : 'Submit to save it as a try.',
    stats: [{ label: 'Run time', value: `${result.executionTimeMs} ms` }],
    cases,
    output:
      result.consoleOutput === 'No console output.' || result.compileError
        ? undefined
        : result.consoleOutput,
  };
}

function viewSubmission(submission: SubmissionResult): ResultView {
  const stats = [];
  if (submission.executionTime != null) {
    stats.push({ label: 'Run time', value: `${submission.executionTime} ms` });
  }
  if (submission.memoryUsed) {
    stats.push({ label: 'Memory', value: formatMemory(submission.memoryUsed) });
  }
  return {
    passed: submission.passedTestCases,
    total: submission.totalTestCases,
    note:
      submission.failureReason ??
      (submission.status === 'Accepted' ? undefined : submission.status),
    stats,
    cases: (submission.testCases ?? []).map((test) => ({
      label: `${test.isHidden ? 'Hidden' : 'Case'} ${test.index}`,
      passed: test.passed,
      input: formatCompactValue(test.input),
      expected:
        test.validationType === 'count_only'
          ? `${test.expectedOutputCount ?? 0} results`
          : formatCompactValue(test.expectedOutput),
      actual: formatCompactValue(test.actualOutput),
      message: test.message,
    })),
  };
}

export default function PhoneTestResults({
  question,
  result,
  submission,
}: {
  question: CodeQuestion;
  result: ExecutionResult | null;
  submission: SubmissionResult | null;
}) {
  if (!result && !submission) {
    return (
      <EmptyCard
        icon={FlaskConical}
        tone="lavender"
        title="No test results yet"
        message="Run or submit your code, and each test case shows up here."
      />
    );
  }
  const view = result
    ? viewRun(question, result)
    : viewSubmission(submission as SubmissionResult);
  return <Results view={view} />;
}

function Results({ view }: { view: ResultView }) {
  const { cases, passed, total } = view;
  const [index, setIndex] = useState(() =>
    Math.max(
      cases.findIndex((item) => !item.passed),
      0,
    ),
  );
  const active = cases[index];
  const hasPassed = total > 0 && passed === total;
  const Icon = hasPassed ? CircleCheck : CircleX;

  return (
    <>
      <Hero tone={hasPassed ? 'lavender' : 'danger'} label="Result">
        <div className="flex items-center gap-3">
          <Icon className="size-8 shrink-0" aria-hidden />
          <div className="min-w-0" role="status">
            <h2 className={TITLE_CLASS}>
              {hasPassed
                ? total === 1
                  ? 'The test passed'
                  : `All ${total} tests passed`
                : `${total - passed} of ${total} tests failed`}
            </h2>
            {view.note ? (
              <p className={`mt-0.5 break-words ${SMALL_CLASS}`}>{view.note}</p>
            ) : null}
          </div>
        </div>
        {hasPassed && view.stats.length ? (
          <div className="mt-4">
            <Stats on="accent" columns={2} items={view.stats} />
          </div>
        ) : null}
      </Hero>

      {cases.length > 1 ? (
        <Chips
          label="Test case"
          on="page"
          scroll
          options={cases.map((item, value) => ({
            value,
            label: item.passed ? item.label : `${item.label}, failed`,
          }))}
          value={index}
          onChange={setIndex}
        />
      ) : null}

      {active ? (
        <Card className="flex flex-col gap-4">
          <CodeBlock label="Input">{active.input}</CodeBlock>
          <CodeBlock label="Expected">{active.expected}</CodeBlock>
          <CodeBlock
            label="Your output"
            tone={active.passed ? 'good' : 'danger'}
          >
            {active.actual}
          </CodeBlock>
          {active.message ? (
            <CodeBlock label="Details" isMessage>
              {active.message}
            </CodeBlock>
          ) : null}
        </Card>
      ) : null}

      {view.output ? (
        <Card>
          <CodeBlock label="Printed text">{view.output}</CodeBlock>
        </Card>
      ) : null}
    </>
  );
}
