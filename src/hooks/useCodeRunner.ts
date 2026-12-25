'use client';

import { useEffect, useMemo, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useProblemProgress } from '@/hooks/useProblemProgress';
import { analyzePythonComplexity } from '@/lib/code/analyzePythonComplexity';
import type { CodeQuestion } from '@/lib/code/questions';
import {
  executePython,
  formatExecutionError,
  getPyodide,
  preloadPyodide,
  type ExecutionResult,
} from '@/lib/code/runPython';
import { buildSubmissionPayload } from '@/lib/code/submissionMapper';
import {
  loadSubmissionTestResults,
  saveSubmissionTestResults,
} from '@/lib/code/submissionTestResultsStorage';
import type { QuestionSubmission } from '@/lib/code/submissionTypes';
import { formatExpectedTestOutput } from '@/lib/code/testCaseComparison';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useGetQuestionSubmissionsQuery,
  useSubmitQuestionMutation,
} from '@/lib/services/problemsApi';

export type SubmissionResult = Pick<
  QuestionSubmission,
  | 'submissionId'
  | 'status'
  | 'passedTestCases'
  | 'totalTestCases'
  | 'failureReason'
  | 'testCases'
> &
  Partial<Pick<QuestionSubmission, 'executionTime' | 'memoryUsed'>>;

/** Every test case fails with the same message when Python itself fails. */
function failedRun(question: CodeQuestion, error: unknown): ExecutionResult {
  const message = formatExecutionError(error);
  return {
    consoleOutput: message,
    compileError: message,
    testResults: question.testCases.map((testCase) => ({
      id: testCase.id,
      passed: false,
      expected: formatExpectedTestOutput(testCase),
      actual: message,
      status: 'runtime_error',
      error: 'Execution failed',
      message,
    })),
    executionTimeMs: 0,
  };
}

/** The code of one problem: editing, running, submitting and its results. */
export function useCodeRunner(question: CodeQuestion) {
  const { updateStatus } = useProblemProgress();
  const { showToast } = useToast();
  const [submitQuestion] = useSubmitQuestionMutation();
  const [code, setCode] = useState(question.starterCode);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [isRuntimeReady, setIsRuntimeReady] = useState(false);
  const [runtimeError, setRuntimeError] = useState('');
  const [latestSubmission, setLatestSubmission] =
    useState<SubmissionResult | null>(null);

  const { data: submissionsPreview } = useGetQuestionSubmissionsQuery(
    { questionId: question.number, page: 1, limit: 1 },
    { refetchOnMountOrArgChange: true },
  );
  const hasSubmitted = (submissionsPreview?.meta.total ?? 0) > 0;
  const hasTestResults =
    hasSubmitted || Boolean(latestSubmission?.testCases?.length);

  useEffect(() => {
    setCode(question.starterCode);
    setResult(null);
    setLatestSubmission(loadSubmissionTestResults(question.number));
    updateStatus(question.slug, 'in_progress');
  }, [
    question.id,
    question.number,
    question.slug,
    question.starterCode,
    updateStatus,
  ]);

  useEffect(() => {
    let cancelled = false;

    preloadPyodide();
    getPyodide()
      .then(() => {
        if (!cancelled) {
          setIsRuntimeReady(true);
          setRuntimeError('');
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setIsRuntimeReady(false);
          setRuntimeError(formatExecutionError(error));
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function execute() {
    try {
      // Loading Python must not count as run time.
      await getPyodide();
      return await executePython(code, question.testCases);
    } catch (error) {
      return failedRun(question, error);
    }
  }

  async function run() {
    if (isRunning) return;

    setIsRunning(true);
    setResult(await execute());
    setIsRunning(false);
  }

  async function recordSubmission() {
    const submission = buildSubmissionPayload(code, 'python');

    try {
      const result = await submitQuestion({
        questionId: question.number,
        body: submission,
      }).unwrap();

      const testResultSnapshot = {
        submissionId: result.submissionId,
        status: result.status,
        passedTestCases: result.passedTestCases,
        totalTestCases: result.totalTestCases,
        failureReason: result.failureReason,
        testCases: result.testCases,
        executionTime: result.executionTime,
        memoryUsed: result.memoryUsed,
      };

      setLatestSubmission(testResultSnapshot);
      saveSubmissionTestResults(question.number, result);

      if (result.status === 'Accepted') {
        showToast('Submission accepted!');
      } else {
        showToast(`Submission recorded: ${result.status}`, 'error');
      }

      return true;
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Failed to submit solution.'),
        'error',
      );
      return false;
    }
  }

  /** Resolves to true when the server recorded it. */
  async function submit() {
    if (isRunning) return false;

    setIsRunning(true);
    try {
      const executionResult = await execute();
      setResult(executionResult);
      const isRecorded = await recordSubmission();

      const passed =
        !executionResult.compileError &&
        executionResult.testResults.every((test) => test.passed);
      if (passed) updateStatus(question.slug, 'solved');
      return isRecorded;
    } finally {
      setIsRunning(false);
    }
  }

  function resetCode() {
    setCode(question.starterCode);
    setResult(null);
  }

  function loadSubmissionCode(submissionCode: string) {
    setCode(submissionCode);
    setResult(null);
    showToast('Submission loaded into editor.');
  }

  const passedCount =
    result?.testResults.filter((test) => test.passed).length ?? 0;
  const allPassed =
    result !== null &&
    !result.compileError &&
    passedCount === question.testCases.length;
  const analyzedComplexity = useMemo(
    () => analyzePythonComplexity(code),
    [code],
  );

  return {
    code,
    setCode,
    resetCode,
    loadSubmissionCode,
    isRunning,
    isRuntimeReady,
    runtimeError,
    run,
    submit,
    result,
    allPassed,
    analyzedComplexity,
    latestSubmission,
    hasTestResults,
  };
}

export type CodeRunner = ReturnType<typeof useCodeRunner>;
