'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Building2, ChevronRight, FileCheck2 } from 'lucide-react';
import {
  Card,
  CARD_TITLE_CLASS,
  Chips,
  EmptyCard,
  IconTile,
  PhoneButton,
  PhoneExternalLink,
  PhoneLink,
  PhonePage,
  SMALL_CLASS,
  StepBars,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import type { JobApplications } from '@/hooks/useJobApplications';
import type { JobApplication } from '@/lib/job-agent/types';
import { formatDay, sentenceCase } from '@/lib/phoneFormat';

type Group = 'open' | 'submitted' | 'cancelled';

const STEPS: Record<string, { done: number; text: string }> = {
  draft: { done: 1, text: 'Step 1 of 4, prepare your answers' },
  failed: { done: 1, text: 'Step 1 of 4, that did not work. Try again' },
  prepared: { done: 2, text: 'Step 2 of 4, ask for approval' },
  awaiting_approval: { done: 2, text: 'Step 2 of 4, approve your answers' },
  approved: { done: 3, text: 'Step 3 of 4, apply on their site' },
};

function groupOf({ status }: JobApplication): Group {
  if (status.startsWith('submitted')) return 'submitted';
  return status === 'cancelled' ? 'cancelled' : 'open';
}

/** Career, Applications tab. The desktop version is CareerApplicationsPage. */
export default function PhoneApplications({
  applications,
}: {
  applications: JobApplications;
}) {
  const { items } = applications;
  const [group, setGroup] = useState<Group>('open');
  const [openId, setOpenId] = useState<string | null>(null);
  const shown = items.filter((app) => groupOf(app) === group);
  const open = items.find((app) => app.id === openId);

  if (!items.length) {
    return (
      <EmptyCard
        icon={FileCheck2}
        tone="sky"
        title="No applications yet"
        message="Open a job and tap Prepare application. We draft the answers and you approve them."
      >
        <PhoneLink href="/career/jobs">See my jobs</PhoneLink>
      </EmptyCard>
    );
  }

  return (
    <PhonePage>
      <Chips
        label="Show"
        on="page"
        options={[
          { value: 'open', label: 'Open' },
          { value: 'submitted', label: 'Submitted' },
          ...(items.some((app) => groupOf(app) === 'cancelled')
            ? [{ value: 'cancelled' as const, label: 'Cancelled' }]
            : []),
        ]}
        value={group}
        onChange={setGroup}
      />

      {shown.length ? (
        <ul className="flex flex-col gap-5">
          {shown.map((app) => (
            <li key={app.id}>
              <ApplicationCard
                app={app}
                applications={applications}
                onOpen={() => setOpenId(app.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <p className="text-sm text-muted-foreground">
            {group === 'open'
              ? 'No open applications.'
              : 'Nothing submitted yet.'}
          </p>
        </Card>
      )}

      {open ? (
        <ApplicationSheet
          app={open}
          applications={applications}
          onClose={() => setOpenId(null)}
        />
      ) : null}
    </PhonePage>
  );
}

function statusText(app: JobApplication) {
  if (groupOf(app) !== 'submitted') {
    return STEPS[app.status]?.text ?? sentenceCase(app.status);
  }
  const day = formatDay(app.submittedAt);
  return day ? `Submitted on ${day}` : 'Submitted';
}

function ApplicationCard({
  app,
  applications,
  onOpen,
}: {
  app: JobApplication;
  applications: JobApplications;
  onOpen: () => void;
}) {
  const group = groupOf(app);
  return (
    <Card className="flex flex-col gap-3">
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center gap-3 text-left"
      >
        <IconTile icon={Building2} tone="sky" />
        <span className="min-w-0 flex-1">
          <span className={`block ${CARD_TITLE_CLASS}`}>
            {app.jobPosting?.title ?? 'Application'}
          </span>
          <span className={`block text-muted-foreground ${SMALL_CLASS}`}>
            {app.jobPosting?.companyName ?? 'Company'}
          </span>
        </span>
        <ChevronRight
          className="size-[18px] shrink-0 text-muted-foreground"
          aria-hidden
        />
      </button>
      {group === 'cancelled' ? null : (
        <StepBars
          done={group === 'submitted' ? 4 : (STEPS[app.status]?.done ?? 1)}
          total={4}
        />
      )}
      <p className={`text-muted-foreground ${SMALL_CLASS}`}>
        {statusText(app)}
      </p>
      <NextStep app={app} applications={applications} />
    </Card>
  );
}

/** The one action that moves an application on. */
function NextStep({
  app,
  applications,
}: {
  app: JobApplication;
  applications: JobApplications;
}) {
  const { busy } = applications;
  const applyUrl = app.resolvedApplyUrl || app.destinationUrl;

  switch (app.status) {
    case 'draft':
    case 'failed':
      return (
        <PhoneButton
          disabled={busy}
          onClick={() => applications.prepare(app.id)}
        >
          Prepare
        </PhoneButton>
      );
    case 'prepared':
      return (
        <PhoneButton
          disabled={busy}
          onClick={() => applications.requestApproval(app.id)}
        >
          Request approval
        </PhoneButton>
      );
    case 'awaiting_approval':
      return (
        <PhoneButton
          disabled={busy}
          onClick={() => applications.approve(app.id)}
        >
          Approve
        </PhoneButton>
      );
    case 'approved':
      return (
        <div className="flex gap-2">
          {applyUrl ? (
            <PhoneExternalLink
              href={applyUrl}
              tone="outline"
              className="flex-1"
            >
              Open site
            </PhoneExternalLink>
          ) : null}
          <PhoneButton
            tone="ink"
            className="flex-1"
            disabled={busy}
            onClick={() => applications.markSubmitted(app.id)}
          >
            Mark submitted
          </PhoneButton>
        </div>
      );
    default:
      return null;
  }
}

function ApplicationSheet({
  app,
  applications,
  onClose,
}: {
  app: JobApplication;
  applications: JobApplications;
  onClose: () => void;
}) {
  const answers = Object.entries(app.answersJson ?? {});
  return (
    <PhoneSheet
      title={app.jobPosting?.title ?? 'Application'}
      onClose={onClose}
      footer={<NextStep app={app} applications={applications} />}
    >
      <p className="text-sm text-muted-foreground">
        {[app.jobPosting?.companyName, statusText(app)]
          .filter(Boolean)
          .join('. ')}
      </p>

      {app.coverLetterText ? (
        <section>
          <h3 className={CARD_TITLE_CLASS}>Cover letter</h3>
          <p className="mt-2 whitespace-pre-wrap rounded-2xl bg-background p-4 text-sm leading-[21px]">
            {app.coverLetterText}
          </p>
        </section>
      ) : null}

      {answers.length ? (
        <section>
          <h3 className={CARD_TITLE_CLASS}>Your answers</h3>
          <dl className="mt-2 divide-y divide-border">
            {answers.map(([question, answer]) => (
              <div key={question} className="py-3">
                <dt className={`text-muted-foreground ${SMALL_CLASS}`}>
                  {sentenceCase(question)}
                </dt>
                <dd className="mt-0.5 text-sm leading-[21px]">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {!app.coverLetterText && !answers.length ? (
        <p className="text-sm">Nothing is prepared for this one yet.</p>
      ) : null}

      <div className="flex gap-2">
        <Link
          href={`/career/jobs/${app.jobPostingId}`}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[13px] bg-muted px-3.5 text-[13px] font-semibold"
        >
          Open job
        </Link>
        {app.status === 'prepared' ? (
          <PhoneButton
            tone="soft"
            size="sm"
            className="min-h-11 flex-1"
            disabled={applications.busy}
            onClick={() => applications.prepare(app.id)}
          >
            Prepare again
          </PhoneButton>
        ) : null}
      </div>
    </PhoneSheet>
  );
}
