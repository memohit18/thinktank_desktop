'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { ExploreSkipReason, JobMatch } from '@/lib/job-agent/types';

const SKIP_OPTIONS: Array<{ id: ExploreSkipReason; label: string; hint: string }> =
  [
    {
      id: 'location',
      label: 'Location / work setup',
      hint: 'Wrong city, onsite, or geo mismatch',
    },
    {
      id: 'low_pay',
      label: 'Pay too low',
      hint: 'Below your target band',
    },
    {
      id: 'custom',
      label: 'Something else',
      hint: 'Tell us in a short note',
    },
  ];

type JobExploreFeedbackDialogProps = {
  match: JobMatch;
  submitting?: boolean;
  onApplied: () => Promise<void>;
  onSkipped: (input: {
    reason: ExploreSkipReason;
    message?: string;
  }) => Promise<void>;
  onFinished: () => void;
  onDismiss: () => void;
};

export default function JobExploreFeedbackDialog({
  match,
  submitting = false,
  onApplied,
  onSkipped,
  onFinished,
  onDismiss,
}: JobExploreFeedbackDialogProps) {
  const [step, setStep] = useState<'ask' | 'why' | 'done'>('ask');
  const [doneLabel, setDoneLabel] = useState('Feedback received');
  const [reason, setReason] = useState<ExploreSkipReason | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStep('ask');
    setReason(null);
    setMessage('');
    setError(null);
    setDoneLabel('Feedback received');
  }, [match.jobPostingId]);

  useEffect(() => {
    if (step !== 'done') return;
    const timer = window.setTimeout(() => {
      onFinished();
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [step, onFinished]);

  const posting = match.jobPosting;
  const canSubmitSkip =
    reason != null &&
    (reason !== 'custom' || message.trim().length > 0) &&
    !submitting;

  return (
    <div className="ui-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="explore-feedback-title"
        className="ui-sheet w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl"
      >
        {step === 'done' ? (
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle2 className="size-10 text-accent" aria-hidden />
            <h2
              id="explore-feedback-title"
              className="mt-3 text-lg font-semibold tracking-tight text-foreground"
            >
              {doneLabel}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Thanks — we&apos;ll use this to refine your feed.
            </p>
            <Button
              type="button"
              variant="primary"
              className="mt-5"
              onClick={onFinished}
            >
              Close
            </Button>
          </div>
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Quick check
            </p>
            <h2
              id="explore-feedback-title"
              className="mt-2 text-lg font-semibold tracking-tight text-foreground"
            >
              {step === 'ask'
                ? 'Did you apply to this role?'
                : 'What made you pass?'}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground/85">
                {posting.title}
              </span>
              {' · '}
              {posting.companyName}
            </p>

            {error ? (
              <p className="mt-3 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            ) : null}

            {step === 'ask' ? (
              <div className="mt-5 flex flex-col gap-2">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  loading={submitting}
                  onClick={async () => {
                    setError(null);
                    try {
                      await onApplied();
                      setDoneLabel('Marked as applied');
                      setStep('done');
                    } catch (err) {
                      setError(
                        err instanceof Error
                          ? err.message
                          : 'Could not save feedback',
                      );
                    }
                  }}
                >
                  Yes — mark applied
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  type="button"
                  disabled={submitting}
                  onClick={() => setStep('why')}
                >
                  No — I passed
                </Button>
                <Button
                  variant="ghost"
                  type="button"
                  disabled={submitting}
                  onClick={onDismiss}
                >
                  Ask me later
                </Button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="space-y-2">
                  {SKIP_OPTIONS.map((option) => {
                    const active = reason === option.id;
                    return (
                      <Button
                        key={option.id}
                        variant="none"
                        type="button"
                        debounce={false}
                        disabled={submitting}
                        onClick={() => setReason(option.id)}
                        className={`flex w-full flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition ${
                          active
                            ? 'border-accent bg-accent/10'
                            : 'border-border hover:bg-muted'
                        }`}
                      >
                        <span className="text-sm font-semibold text-foreground">
                          {option.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {option.hint}
                        </span>
                      </Button>
                    );
                  })}
                </div>

                {reason != null ? (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">
                      {reason === 'custom'
                        ? 'What should we avoid next?'
                        : 'Optional note'}
                    </span>
                    <textarea
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      rows={3}
                      maxLength={500}
                      disabled={submitting}
                      placeholder={
                        reason === 'custom'
                          ? 'e.g. too junior, contract only, bad stack…'
                          : 'Anything else that helps ranking'
                      }
                      className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
                    />
                  </label>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    disabled={!canSubmitSkip}
                    loading={submitting}
                    onClick={async () => {
                      if (!reason) return;
                      setError(null);
                      try {
                        await onSkipped({
                          reason,
                          message: message.trim() || undefined,
                        });
                        setDoneLabel('Feedback received');
                        setStep('done');
                      } catch (err) {
                        setError(
                          err instanceof Error
                            ? err.message
                            : 'Could not save feedback',
                        );
                      }
                    }}
                  >
                    Save & refine feed
                  </Button>
                  <Button
                    variant="secondary"
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep('ask')}
                  >
                    Back
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
