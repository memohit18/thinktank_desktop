'use client';

import type { ReactNode } from 'react';
import { Check, ChevronLeft, Download, X } from 'lucide-react';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import {
  Card,
  CARD_TITLE_CLASS,
  Hero,
  IconTile,
  LIST_CLASS,
  PhoneButton,
  RoundButton,
  ROW_CLASS,
  RowText,
  ScoreRing,
  SMALL_CLASS,
  TITLE_CLASS,
} from '@/components/phone/kit';
import type { ResumeEnhancePreview } from '@/lib/career/types';

const joined = (parts: (string | null | undefined)[], separator = ', ') =>
  parts
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(separator);

const lines = (text: string) =>
  text
    .split(/\n+/)
    .map((line) => line.replace(/^\s*[•-]\s*/, '').trim())
    .filter(Boolean);

/** A CV rewritten for one job, checked before it becomes a PDF. */
export default function PhoneResumeDraft({
  preview: { draft, ats },
  isExporting,
  onExport,
  onClose,
}: {
  preview: ResumeEnhancePreview;
  isExporting: boolean;
  onExport: () => Promise<void>;
  onClose: () => void;
}) {
  const toFix = ats.checks.filter((check) => !check.pass).length;

  return (
    <PhoneFullScreen
      header={
        <div className="flex items-center gap-3">
          <RoundButton
            tone="card"
            icon={ChevronLeft}
            label="Back to resume"
            debounce={false}
            onClick={onClose}
          />
          <h1 className={TITLE_CLASS}>Tailored draft</h1>
        </div>
      }
      footer={
        <>
          <PhoneButton
            icon={Download}
            disabled={isExporting || !ats.ready}
            onClick={onExport}
          >
            {isExporting ? 'Making the PDF' : 'Export PDF'}
          </PhoneButton>
          {ats.ready ? null : (
            <p className={`text-center text-muted-foreground ${SMALL_CLASS}`}>
              You can export it once the failed checks are fixed.
            </p>
          )}
        </>
      }
    >
      <Hero tone="sky">
        <div className="flex items-center gap-4">
          <ScoreRing score={ats.score} on="accent" />
          <div>
            <h2 className={TITLE_CLASS}>
              {ats.ready ? 'Ready for most scanners' : 'Not ready yet'}
            </h2>
            <p className={`mt-1 ${SMALL_CLASS}`}>
              {toFix
                ? `${toFix} ${toFix === 1 ? 'thing' : 'things'} to improve.`
                : 'Every check passed.'}
            </p>
          </div>
        </div>
      </Hero>

      <ul className={LIST_CLASS}>
        {ats.checks.map((check) => (
          <li key={check.id} className={ROW_CLASS}>
            <IconTile
              icon={check.pass ? Check : X}
              tone={
                check.pass
                  ? 'accent'
                  : check.severity === 'error'
                    ? 'danger'
                    : 'soft'
              }
            />
            <RowText
              title={check.message}
              hint={check.pass ? undefined : 'Not there yet'}
            />
          </li>
        ))}
      </ul>

      <Card className="flex flex-col gap-3 [overflow-wrap:anywhere]">
        <div>
          <h2 className={TITLE_CLASS}>{draft.fullName || 'Your name'}</h2>
          <p className={`mt-1 text-muted-foreground ${SMALL_CLASS}`}>
            {joined([draft.headline, draft.location])}
          </p>
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            {joined([draft.email, draft.phone, ...(draft.links ?? [])])}
          </p>
        </div>
        {draft.summary ? (
          <Part title="Summary">
            <p className="text-sm leading-[21px]">{draft.summary}</p>
          </Part>
        ) : null}
        {draft.experience?.length ? (
          <Part title="Experience">
            {draft.experience.map((job, index) => (
              <Entry
                key={index}
                title={joined([job.role, job.company])}
                dates={joined([job.startDate, job.endDate], ' to ')}
              >
                {job.description ? (
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm leading-[21px]">
                    {lines(job.description).map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ) : null}
              </Entry>
            ))}
          </Part>
        ) : null}
        {draft.skills?.length ? (
          <Part title="Skills">
            <ul className="flex flex-wrap gap-2">
              {draft.skills.map((skill) => (
                <li
                  key={skill.name}
                  className="rounded-full bg-muted px-[15px] py-2 text-[13px] font-semibold text-foreground/75"
                >
                  {skill.name}
                </li>
              ))}
            </ul>
          </Part>
        ) : null}
        {draft.education?.length ? (
          <Part title="Education">
            {draft.education.map((item, index) => (
              <Entry
                key={index}
                title={
                  joined([item.degree, item.field]) || item.institution
                }
                dates={joined([
                  item.degree || item.field ? item.institution : null,
                  joined([item.startDate, item.endDate], ' to '),
                ])}
              />
            ))}
          </Part>
        ) : null}
      </Card>
    </PhoneFullScreen>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className={CARD_TITLE_CLASS}>{title}</h3>
      {children}
    </section>
  );
}

function Entry({
  title,
  dates,
  children,
}: {
  title: string;
  dates: string;
  children?: ReactNode;
}) {
  return (
    <div>
      <p className="text-sm font-semibold leading-5">{title}</p>
      {dates ? (
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>{dates}</p>
      ) : null}
      {children}
    </div>
  );
}
