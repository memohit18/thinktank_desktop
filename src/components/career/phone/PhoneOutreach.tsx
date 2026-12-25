'use client';

import { useState } from 'react';
import { Ellipsis, Mail, Send, Sparkles } from 'lucide-react';
import {
  Card,
  CARD_TITLE_CLASS,
  EmptyCard,
  Field,
  Hero,
  IconTile,
  PhoneButton,
  PhonePage,
  RoundButton,
  RowText,
  SMALL_CLASS,
  Tag,
  TextButton,
  TITLE_CLASS,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import {
  canCancelDraft,
  canReviseDraft,
  type Outreach,
} from '@/hooks/useOutreach';
import type { OutreachDraft } from '@/lib/job-agent/types';
import { sentenceCase } from '@/lib/phoneFormat';

const STATUS: Record<
  string,
  { label: string; tone: 'soft' | 'good' | 'sky' | 'danger' }
> = {
  draft: { label: 'Draft', tone: 'soft' },
  failed: { label: 'Not sent', tone: 'danger' },
  approved: { label: 'Approved', tone: 'sky' },
  sent: { label: 'Sent', tone: 'good' },
  cancelled: { label: 'Cancelled', tone: 'soft' },
};

const recipient = (draft: OutreachDraft) =>
  [draft.contact?.name || draft.contact?.email, draft.company?.name]
    .filter(Boolean)
    .join(', ');

/** Career, Outreach tab. The desktop version is CareerOutreachPage. */
export default function PhoneOutreach({ outreach }: { outreach: Outreach }) {
  const { items } = outreach;
  const [revising, setRevising] = useState<OutreachDraft | null>(null);
  // Drafts that wait for an answer come first.
  const waiting = items.filter((item) => item.status === 'awaiting_approval');
  const others = items.filter((item) => item.status !== 'awaiting_approval');

  return (
    <PhonePage>
      <Gmail outreach={outreach} />
      {items.length ? (
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>
          Nothing is sent until you approve it.
        </p>
      ) : (
        <p className="px-4 text-center text-sm leading-[21px] text-muted-foreground">
          No drafts yet. Open a job and draft one from a contact.
        </p>
      )}
      {waiting.map((draft) => (
        <WaitingDraft
          key={draft.id}
          draft={draft}
          outreach={outreach}
          onRevise={() => setRevising(draft)}
        />
      ))}
      {others.map((draft) => (
        <DraftCard
          key={draft.id}
          draft={draft}
          outreach={outreach}
          onRevise={() => setRevising(draft)}
        />
      ))}
      {revising ? (
        <ReviseSheet
          draft={revising}
          outreach={outreach}
          onClose={() => setRevising(null)}
        />
      ) : null}
    </PhonePage>
  );
}

function Gmail({ outreach }: { outreach: Outreach }) {
  const { gmail, busy } = outreach;
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (!gmail) {
    return (
      <Card className="flex items-center gap-3">
        <IconTile icon={Mail} tone="sky" />
        <RowText
          title="Gmail"
          hint={
            outreach.isGmailError
              ? 'Could not check the connection'
              : 'Checking the connection'
          }
        />
        {outreach.isGmailError ? (
          <PhoneButton
            tone="soft"
            size="sm"
            onClick={() => void outreach.refetchGmail()}
          >
            Try again
          </PhoneButton>
        ) : null}
      </Card>
    );
  }

  if (!gmail.connected) {
    return (
      <EmptyCard
        icon={Mail}
        tone="sky"
        title="Connect Gmail"
        message={
          gmail.configured
            ? 'Send outreach from your own address and let Veyron read job alerts. You approve every email.'
            : 'Gmail is not set up on the server yet, so it cannot be connected.'
        }
      >
        {gmail.configured ? (
          <PhoneButton
            disabled={busy}
            onClick={() => outreach.connect()}
          >
            {outreach.isConnecting ? 'Opening Google' : 'Connect Gmail'}
          </PhoneButton>
        ) : null}
      </EmptyCard>
    );
  }

  const email = gmail.connection?.email;
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <IconTile icon={Mail} tone="sky" />
        <RowText
          title="Gmail connected"
          hint={
            gmail.needsReconnectForAlerts
              ? 'It can send, but not read job alerts'
              : 'Emails go out from your address'
          }
        />
        <RoundButton
          icon={Ellipsis}
          label="Gmail options"
          debounce={false}
          onClick={() => setIsMenuOpen(true)}
        />
      </div>
      {gmail.needsReconnectForAlerts ? (
        <PhoneButton
          tone="soft"
          disabled={busy}
          onClick={() => outreach.connect('Could not start Gmail reconnect')}
        >
          Reconnect for job alerts
        </PhoneButton>
      ) : null}
      {isMenuOpen ? (
        <PhoneSheet
          title="Gmail"
          onClose={() => setIsMenuOpen(false)}
          footer={
            <>
              {email ? (
                <PhoneButton
                  tone="soft"
                  icon={Send}
                  disabled={busy}
                  onClick={() => outreach.sendTest(email)}
                >
                  {outreach.isTesting ? 'Sending' : 'Send myself a test'}
                </PhoneButton>
              ) : null}
              <PhoneButton
                tone="danger"
                disabled={busy}
                onClick={async () => {
                  if (await outreach.disconnect()) setIsMenuOpen(false);
                }}
              >
                Disconnect Gmail
              </PhoneButton>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">
            Connected as {email ?? 'your account'}.
          </p>
        </PhoneSheet>
      ) : null}
    </Card>
  );
}

function WaitingDraft({
  draft,
  outreach,
  onRevise,
}: {
  draft: OutreachDraft;
  outreach: Outreach;
  onRevise: () => void;
}) {
  const to = recipient(draft);
  return (
    <Hero tone="sky" label={draft.subject}>
      <Tag tone="card">Waiting for you</Tag>
      {to ? <p className={`mt-3 ${SMALL_CLASS}`}>To {to}</p> : null}
      <h2 className={`mt-0.5 ${TITLE_CLASS}`}>{draft.subject}</h2>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-[21px] [overflow-wrap:anywhere]">
        {draft.body}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <PhoneButton
          tone="ink"
          icon={Send}
          className="col-span-2"
          disabled={outreach.busy}
          onClick={() => outreach.approveSend(draft.id)}
        >
          Approve and send
        </PhoneButton>
        <PhoneButton
          tone="card"
          size="sm"
          debounce={false}
          className="min-h-11"
          disabled={outreach.busy}
          onClick={onRevise}
        >
          Ask for changes
        </PhoneButton>
        <PhoneButton
          tone="card"
          size="sm"
          className="min-h-11"
          disabled={outreach.busy}
          onClick={() => outreach.cancel(draft.id)}
        >
          Cancel draft
        </PhoneButton>
      </div>
    </Hero>
  );
}

function DraftCard({
  draft,
  outreach,
  onRevise,
}: {
  draft: OutreachDraft;
  outreach: Outreach;
  onRevise: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const status = STATUS[draft.status] ?? {
    label: sentenceCase(draft.status),
    tone: 'soft',
  };
  const to = recipient(draft);
  const needsRequest = draft.status === 'draft' || draft.status === 'failed';

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <Tag tone={status.tone}>{status.label}</Tag>
        <TextButton
          debounce={false}
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? 'Hide email' : 'Read email'}
        </TextButton>
      </div>
      <div>
        {to ? (
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>To {to}</p>
        ) : null}
        <h2 className={CARD_TITLE_CLASS}>{draft.subject}</h2>
      </div>
      {isOpen ? (
        <p className="whitespace-pre-wrap text-sm leading-[21px] [overflow-wrap:anywhere]">
          {draft.body}
        </p>
      ) : null}
      {needsRequest ? (
        <PhoneButton
          tone="soft"
          disabled={outreach.busy}
          onClick={() => outreach.requestApproval(draft.id)}
        >
          Request approval
        </PhoneButton>
      ) : null}
      {canCancelDraft(draft.status) ? (
        <div className="flex gap-2">
          {canReviseDraft(draft.status) ? (
            <PhoneButton
              tone="outline"
              size="sm"
              debounce={false}
              className="min-h-11 flex-1"
              disabled={outreach.busy}
              onClick={onRevise}
            >
              Ask for changes
            </PhoneButton>
          ) : null}
          <PhoneButton
            tone="outline"
            size="sm"
            className="min-h-11 flex-1"
            disabled={outreach.busy}
            onClick={() => outreach.cancel(draft.id)}
          >
            Cancel draft
          </PhoneButton>
        </div>
      ) : null}
    </Card>
  );
}

const IDEAS = [
  { label: 'Shorter', text: 'Make it shorter.' },
  { label: 'More confident', text: 'Sound more confident.' },
  { label: 'Less formal', text: 'Make it less formal.' },
  { label: 'Add a question', text: 'End with a question.' },
];

function ReviseSheet({
  draft,
  outreach,
  onClose,
}: {
  draft: OutreachDraft;
  outreach: Outreach;
  onClose: () => void;
}) {
  const [feedback, setFeedback] = useState('');
  return (
    <PhoneSheet
      title="What should change?"
      onClose={onClose}
      footer={
        <PhoneButton
          icon={Sparkles}
          disabled={outreach.busy || !feedback.trim()}
          onClick={async () => {
            if (await outreach.revise(draft.id, feedback)) onClose();
          }}
        >
          {outreach.isRevising ? 'Rewriting' : 'Rewrite draft'}
        </PhoneButton>
      }
    >
      <Field
        label="Your feedback"
        rows={3}
        value={feedback}
        placeholder="For example, mention that I prefer remote work"
        onChange={setFeedback}
      />
      <div className="flex flex-wrap gap-2">
        {IDEAS.map(({ label, text }) => {
          const isUsed = feedback.includes(text);
          return (
            <PhoneButton
              key={label}
              tone={isUsed ? 'ink' : 'soft'}
              size="sm"
              debounce={false}
              aria-pressed={isUsed}
              className="rounded-full"
              onClick={() =>
                setFeedback(
                  isUsed
                    ? feedback.replace(text, '').replace(/ {2,}/g, ' ').trim()
                    : `${feedback.trim()} ${text}`.trim(),
                )
              }
            >
              {label}
            </PhoneButton>
          );
        })}
      </div>
    </PhoneSheet>
  );
}
