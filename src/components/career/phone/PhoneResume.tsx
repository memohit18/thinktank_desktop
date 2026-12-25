'use client';

import { useState } from 'react';
import {
  Download,
  Ellipsis,
  ExternalLink,
  FileText,
  Sparkles,
} from 'lucide-react';
import {
  CvMenu,
  CvUploadButton,
  resumeHint,
  type CareerResumes,
} from '@/components/career/phone/cvParts';
import PhoneResumeDraft from '@/components/career/phone/PhoneResumeDraft';
import {
  Card,
  CARD_TITLE_CLASS,
  EmptyCard,
  Hero,
  IconTile,
  LIST_CLASS,
  PhoneButton,
  PhoneExternalLink,
  PhonePage,
  RoundButton,
  ROW_CLASS,
  RowText,
  SectionTitle,
  SMALL_CLASS,
  TITLE_CLASS,
} from '@/components/phone/kit';
import type { CareerResume, ResumeEnhancePreview } from '@/lib/career/types';

/** Same limit as on desktop. */
const MIN_CONTEXT = 8;

/** Career, Resume tab. The desktop version is CareerResumePage. */
export default function PhoneResume({ cv }: { cv: CareerResumes }) {
  const [menuFor, setMenuFor] = useState<CareerResume | null>(null);
  const [context, setContext] = useState('');
  const [preview, setPreview] = useState<ResumeEnhancePreview | null>(null);
  const main = cv.resumes.find((item) => item.isDefault) ?? cv.resumes[0];

  if (!main) {
    return (
      <EmptyCard
        icon={FileText}
        tone="sky"
        title="No CV yet"
        message="Upload it as a PDF, up to 15 MB. Then you can tailor it to a job."
      >
        <CvUploadButton cv={cv} tone="accent" />
      </EmptyCard>
    );
  }

  const others = cv.resumes.filter((item) => item.id !== main.id);
  return (
    <PhonePage>
      <Card className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <h1 className={CARD_TITLE_CLASS}>{main.title}</h1>
            <p className={`text-muted-foreground ${SMALL_CLASS}`}>
              {resumeHint(main)}
            </p>
          </div>
          <RoundButton
            icon={Ellipsis}
            label={`Options for ${main.title}`}
            debounce={false}
            onClick={() => setMenuFor(main)}
          />
        </div>
        {main.fileUrl ? (
          <a
            href={main.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="flex h-40 flex-col items-center justify-center gap-2 rounded-2xl bg-background text-center"
          >
            <FileText className="size-8" aria-hidden />
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
              Open the PDF
              <ExternalLink className="size-4" aria-hidden />
            </span>
          </a>
        ) : null}
        <div className="flex gap-2">
          {main.fileUrl ? (
            <PhoneExternalLink
              href={main.fileUrl}
              size="sm"
              icon={Download}
              download
              className="min-h-11 flex-1"
            >
              Download
            </PhoneExternalLink>
          ) : null}
          <CvUploadButton
            cv={cv}
            tone="soft"
            size="sm"
            className="min-h-11 flex-1"
          />
        </div>
      </Card>

      <Hero tone="sky">
        <label className="block">
          <span className={TITLE_CLASS}>Tailor it to a job</span>
          <textarea
            rows={3}
            value={context}
            placeholder="Paste a job description or notes"
            onChange={(event) => setContext(event.target.value)}
            className="mt-3 block w-full rounded-[15px] border border-border bg-card px-[15px] py-3 text-base leading-[21px] outline-none placeholder:text-muted-foreground focus:border-foreground sm:text-sm"
          />
        </label>
        <PhoneButton
          tone="ink"
          icon={Sparkles}
          className="mt-4 w-full"
          disabled={cv.isPreviewing || context.trim().length < MIN_CONTEXT}
          onClick={async () =>
            setPreview(await cv.preview(main.id, context.trim()))
          }
        >
          {cv.isPreviewing ? 'Writing the draft' : 'Preview draft'}
        </PhoneButton>
      </Hero>

      {others.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Other resumes" />
          <ul className={LIST_CLASS}>
            {others.map((resume) => (
              <li key={resume.id} className={ROW_CLASS}>
                <IconTile icon={FileText} />
                <RowText title={resume.title} hint={resumeHint(resume)} />
                <RoundButton
                  icon={Ellipsis}
                  label={`Options for ${resume.title}`}
                  debounce={false}
                  onClick={() => setMenuFor(resume)}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {menuFor ? (
        <CvMenu resume={menuFor} cv={cv} onClose={() => setMenuFor(null)} />
      ) : null}
      {preview ? (
        <PhoneResumeDraft
          preview={preview}
          isExporting={cv.isExporting}
          onClose={() => setPreview(null)}
          onExport={async () => {
            const saved = await cv.exportDraft(main.id, preview.draft);
            if (!saved) return;
            setPreview(null);
            setContext('');
          }}
        />
      ) : null}
    </PhonePage>
  );
}
