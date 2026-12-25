export type SubmissionLanguage = 'python' | 'javascript';

export type QuestionSubmissionPayload = {
  language: SubmissionLanguage;
  code: string;
};

export function buildSubmissionPayload(
  code: string,
  language: SubmissionLanguage = 'python',
): QuestionSubmissionPayload {
  return { language, code };
}

/** The server reports memory in KB. */
export function formatMemory(kilobytes: number) {
  return kilobytes >= 1024
    ? `${Math.round(kilobytes / 1024)} MB`
    : `${Math.round(kilobytes)} KB`;
}
