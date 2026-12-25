'use client';

import { useState } from 'react';
import {
  Check,
  MapPin,
  MessageCircle,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import {
  Field,
  FieldError,
  IconTile,
  PhoneButton,
  ROW_CLASS,
  RowText,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import type { ExploreSkipReason, JobMatch } from '@/lib/job-agent/types';

const REASONS: {
  id: ExploreSkipReason;
  label: string;
  hint: string;
  icon: LucideIcon;
}[] = [
  {
    id: 'location',
    label: 'Location or work setup',
    hint: 'Wrong city, on site or region',
    icon: MapPin,
  },
  {
    id: 'low_pay',
    label: 'Pay too low',
    hint: 'Below what you want',
    icon: Wallet,
  },
  {
    id: 'custom',
    label: 'Something else',
    hint: 'Tell us in a short note',
    icon: MessageCircle,
  },
];

const MAX_NOTE = 500;

type PhoneJobFeedbackProps = {
  match: JobMatch;
  startsWithReason: boolean;
  isSubmitting: boolean;
  onApplied: () => Promise<void>;
  onSkipped: (input: {
    reason: ExploreSkipReason;
    message?: string;
  }) => Promise<void>;
  onFinished: () => void;
  onDismiss: () => void;
};

/** "Did you apply?" The desktop version is JobExploreFeedbackDialog. */
export default function PhoneJobFeedback({
  match,
  startsWithReason,
  isSubmitting,
  onApplied,
  onSkipped,
  onFinished,
  onDismiss,
}: PhoneJobFeedbackProps) {
  const [passed, setPassed] = useState(startsWithReason);
  const [reason, setReason] = useState<ExploreSkipReason | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const { title, companyName } = match.jobPosting;

  async function save(action: () => Promise<void>) {
    setError(undefined);
    try {
      await action();
      onFinished();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Could not save feedback',
      );
    }
  }

  const job = (
    <p className="text-sm text-muted-foreground">
      {title} at {companyName}
    </p>
  );

  if (!passed) {
    return (
      <PhoneSheet
        title="Did you apply?"
        onClose={onDismiss}
        footer={
          <>
            <FieldError message={error} />
            <PhoneButton
              disabled={isSubmitting}
              onClick={() => save(onApplied)}
            >
              {isSubmitting ? 'Saving' : 'Yes, mark as applied'}
            </PhoneButton>
            <PhoneButton
              tone="soft"
              debounce={false}
              disabled={isSubmitting}
              onClick={() => setPassed(true)}
            >
              No, I passed
            </PhoneButton>
            <PhoneButton
              tone="plain"
              debounce={false}
              disabled={isSubmitting}
              onClick={onDismiss}
            >
              Ask me later
            </PhoneButton>
          </>
        }
      >
        {job}
      </PhoneSheet>
    );
  }

  return (
    <PhoneSheet
      title="What made you pass?"
      onClose={onDismiss}
      footer={
        <>
          <FieldError message={error} />
          <PhoneButton
            disabled={
              isSubmitting || !reason || (reason === 'custom' && !note.trim())
            }
            onClick={() =>
              save(async () => {
                if (!reason) return;
                await onSkipped({ reason, message: note.trim() || undefined });
              })
            }
          >
            {isSubmitting ? 'Saving' : 'Save and update my feed'}
          </PhoneButton>
        </>
      }
    >
      {job}
      <div role="group" aria-label="Reason" className="divide-y divide-border">
        {REASONS.map(({ id, label, hint, icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={reason === id}
            onClick={() => setReason(id)}
            className={ROW_CLASS}
          >
            <IconTile icon={icon} tone={reason === id ? 'sky' : 'soft'} />
            <RowText title={label} hint={hint} />
            {reason === id ? <Check className="size-5" aria-hidden /> : null}
          </button>
        ))}
      </div>
      <Field
        label="Note"
        rows={3}
        value={note}
        placeholder="Anything that helps us rank jobs better"
        onChange={(value) => setNote(value.slice(0, MAX_NOTE))}
      />
    </PhoneSheet>
  );
}
