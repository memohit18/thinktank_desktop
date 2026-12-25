'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  Sparkles,
  Star,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import PhoneResume from '@/components/career/phone/PhoneResume';
import { LoadingCards } from '@/components/phone/kit';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import CvPreviewDialog from '@/components/career/CvPreviewDialog';
import Button from '@/components/ui/Button';
import { useCareerResumes } from '@/hooks/useCareerResumes';
import type {
  CareerResume,
  ResumeAtsReport,
  ResumeEnhanceDraft,
} from '@/lib/career/types';

function formatUploadedDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
  });
}

export default function CareerResumePage() {
  const isPhone = useIsMobileNav();
  const cv = useCareerResumes();
  const {
    resumes,
    accept,
    isLoading,
    isError,
    isMutating,
    isUploading,
    isPreviewing,
    isExporting,
    refetch,
    upload,
    makeDefault,
    remove,
    preview,
    exportDraft,
  } = cv;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [previewResume, setPreviewResume] = useState<CareerResume | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [context, setContext] = useState('');
  const [draft, setDraft] = useState<ResumeEnhanceDraft | null>(null);
  const [ats, setAts] = useState<ResumeAtsReport | null>(null);

  const selected = useMemo(() => {
    if (!resumes.length) return null;
    if (selectedId) {
      return resumes.find((item) => item.id === selectedId) ?? resumes[0];
    }
    return resumes.find((item) => item.isDefault) ?? resumes[0];
  }, [resumes, selectedId]);

  useEffect(() => {
    if (!selected) {
      setSelectedId(null);
      return;
    }
    if (selectedId !== selected.id) {
      setSelectedId(selected.id);
    }
  }, [selected, selectedId]);

  useEffect(() => {
    setDraft(null);
    setAts(null);
  }, [selected?.id]);

  if (isPhone && !isError) {
    return (
      <CareerModuleShell activeNav="resume">
        {isLoading ? (
          <LoadingCards label="Loading resumes" />
        ) : (
          <PhoneResume cv={cv} />
        )}
      </CareerModuleShell>
    );
  }

  if (isLoading) {
    return (
      <CareerModuleShell activeNav="resume">
        <div className="flex min-h-[360px] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      </CareerModuleShell>
    );
  }

  if (isError) {
    return (
      <CareerModuleShell activeNav="resume">
        <CareerApiErrorState
          title="Could not load resumes"
          message="Your resumes could not be loaded. Retry when your connection is available."
          onRetry={() => void refetch()}
        />
      </CareerModuleShell>
    );
  }

  return (
    <CareerModuleShell activeNav="resume">
      <div className="space-y-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Resume
          </p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">
            Your resumes
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Your current PDF stays on the left. Preview an ATS draft from
            context before generating the export PDF (same Summary / Experience /
            Skills / Education structure).
          </p>
        </header>

        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="min-w-0 flex-1">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Title (optional)
              </span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Software Engineer CV"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </label>
            <Button
              variant="none"
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground shadow-[0_0_20px_var(--neon-glow)] transition-opacity hover:opacity-90 disabled:opacity-60 dark:text-black"
            >
              {isUploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              {isUploading
                ? resumes.length > 0
                  ? 'Updating…'
                  : 'Uploading…'
                : resumes.length > 0
                  ? 'Update CV'
                  : 'Upload CV'}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (!file) return;
                void upload(file, title).then((ok) => {
                  if (ok) setTitle('');
                });
              }}
            />
          </div>
        </section>

        {resumes.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-foreground">
              No CV uploaded yet
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Upload your first PDF CV to preview it here.
            </p>
          </section>
        ) : (
          <>
            <div className="space-y-3">
              {resumes.map((resume) => (
                <ResumeRow
                  key={resume.id}
                  resume={resume}
                  selected={selected?.id === resume.id}
                  disabled={isMutating}
                  onSelect={() => setSelectedId(resume.id)}
                  onView={() => setPreviewResume(resume)}
                  onSetDefault={() => void makeDefault(resume.id)}
                  onDelete={() => void remove(resume.id)}
                />
              ))}
            </div>

            {selected ? (
              <section className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-accent" />
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Update from context
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Paste a JD or notes, preview the ATS draft first, then
                      export only when it looks right.
                    </p>
                  </div>
                </div>
                <textarea
                  rows={5}
                  value={context}
                  onChange={(event) => setContext(event.target.value)}
                  disabled={isPreviewing || isExporting}
                  placeholder="e.g. Target Staff Backend role — emphasize NestJS, Postgres, pg-boss…"
                  className="mt-4 w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    disabled={context.trim().length < 8}
                    loading={isPreviewing}
                    onClick={async () => {
                      const result = await preview(
                        selected.id,
                        context.trim(),
                      );
                      if (result) {
                        setDraft(result.draft);
                        setAts(result.ats);
                      }
                    }}
                  >
                    {isPreviewing ? 'Building draft…' : 'Preview draft'}
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={!draft || !ats?.ready}
                    loading={isExporting}
                    onClick={async () => {
                      if (!draft) return;
                      const result = await exportDraft(
                        selected.id,
                        draft,
                        title.trim() || undefined,
                      );
                      if (result) {
                        setSelectedId(result.id);
                        setDraft(null);
                        setAts(null);
                        setContext('');
                      }
                    }}
                  >
                    {isExporting ? 'Exporting…' : 'Export ATS PDF'}
                  </Button>
                  {selected.fileUrl ? (
                    <a
                      href={selected.fileUrl}
                      download
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-sm font-semibold text-foreground hover:bg-muted"
                    >
                      <Download className="size-3.5" />
                      Download current
                    </a>
                  ) : null}
                </div>
                {ats && !ats.ready ? (
                  <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                    Fix ATS errors in the draft checklist before export.
                  </p>
                ) : null}
              </section>
            ) : null}

            <div className="grid gap-6 xl:grid-cols-2">
              <section className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      Current PDF
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {selected?.title ?? '—'}
                    </p>
                  </div>
                  {selected?.fileUrl ? (
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => selected && setPreviewResume(selected)}
                    >
                      Expand
                    </Button>
                  ) : null}
                </div>
                <div className="bg-muted/30 p-2 sm:p-3">
                  {selected?.fileUrl ? (
                    <iframe
                      title={selected.title}
                      src={`${selected.fileUrl}#toolbar=1&navpanes=0`}
                      className="h-[min(72vh,860px)] w-full rounded-xl border border-border bg-white"
                    />
                  ) : (
                    <div className="flex h-[360px] items-center justify-center text-sm text-muted-foreground">
                      Select a resume with a PDF to preview
                    </div>
                  )}
                </div>
              </section>

              <section className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="border-b border-border px-4 py-3">
                  <p className="text-sm font-semibold text-foreground">
                    ATS draft preview
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Same section structure as the exported PDF — review before
                    generating
                  </p>
                </div>
                <div className="max-h-[min(72vh,860px)] space-y-4 overflow-y-auto bg-muted/20 p-4">
                  {!draft ? (
                    <div className="flex h-[320px] items-center justify-center px-4 text-center text-sm text-muted-foreground">
                      Click Preview draft to see the updated content here
                      without generating a PDF yet.
                    </div>
                  ) : (
                    <>
                      {ats ? <AtsChecklist report={ats} /> : null}
                      <AtsDraftDocument draft={draft} />
                    </>
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </div>

      <CvPreviewDialog
        open={Boolean(previewResume?.fileUrl)}
        title={previewResume?.title}
        fileUrl={previewResume?.fileUrl ?? null}
        onClose={() => setPreviewResume(null)}
      />
    </CareerModuleShell>
  );
}

function AtsChecklist({ report }: { report: ResumeAtsReport }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          ATS checks
        </p>
        <span
          className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${
            report.ready
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
              : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
          }`}
        >
          Score {report.score}
          {report.ready ? ' · ready' : ' · needs fixes'}
        </span>
      </div>
      <ul className="mt-2 space-y-1.5">
        {report.checks.map((check) => (
          <li
            key={check.id}
            className="flex items-start gap-2 text-xs text-muted-foreground"
          >
            {check.pass ? (
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
            ) : (
              <XCircle
                className={`mt-0.5 size-3.5 shrink-0 ${
                  check.severity === 'error'
                    ? 'text-red-500'
                    : 'text-amber-500'
                }`}
              />
            )}
            <span className="text-foreground/90">{check.message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AtsDraftDocument({ draft }: { draft: ResumeEnhanceDraft }) {
  const contact = [
    draft.email,
    draft.phone,
    draft.location,
    ...(draft.links ?? []),
  ]
    .map((item) => (item || '').trim())
    .filter(Boolean);

  return (
    <article className="rounded-xl border border-border bg-white p-5 text-[#1f1f23] shadow-sm">
      <h2 className="text-xl font-bold tracking-tight">
        {draft.fullName || 'Your name'}
      </h2>
      {draft.headline ? (
        <p className="mt-1 text-sm text-[#4b5563]">{draft.headline}</p>
      ) : null}
      {contact.length ? (
        <p className="mt-2 text-xs text-[#6b7280]">{contact.join(' · ')}</p>
      ) : null}

      {draft.summary ? (
        <DraftSection title="Summary">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {draft.summary}
          </p>
        </DraftSection>
      ) : null}

      {(draft.experience ?? []).length > 0 ? (
        <DraftSection title="Experience">
          <div className="space-y-4">
            {(draft.experience ?? []).map((job, index) => (
              <div key={`${job.company}-${job.role}-${index}`}>
                <p className="text-sm font-semibold">
                  {[job.role, job.company].filter(Boolean).join(' · ')}
                </p>
                {(job.startDate || job.endDate) && (
                  <p className="text-xs text-[#6b7280]">
                    {[job.startDate, job.endDate].filter(Boolean).join(' – ')}
                  </p>
                )}
                {job.description ? (
                  <div className="mt-1 space-y-1 text-sm leading-relaxed">
                    {job.description
                      .split(/\n+/)
                      .map((line) => line.trim())
                      .filter(Boolean)
                      .map((line, lineIndex) => (
                        <p key={lineIndex}>
                          {line.startsWith('•') || line.startsWith('-')
                            ? line
                            : `• ${line}`}
                        </p>
                      ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </DraftSection>
      ) : null}

      {(draft.skills ?? []).length > 0 ? (
        <DraftSection title="Skills">
          <p className="text-sm leading-relaxed">
            {(draft.skills ?? [])
              .map((skill) => skill.name)
              .filter(Boolean)
              .join(' · ')}
          </p>
        </DraftSection>
      ) : null}

      {(draft.education ?? []).length > 0 ? (
        <DraftSection title="Education">
          <div className="space-y-3">
            {(draft.education ?? []).map((edu, index) => (
              <div key={`${edu.institution}-${index}`}>
                <p className="text-sm font-semibold">
                  {[edu.degree, edu.field].filter(Boolean).join(', ') ||
                    edu.institution}
                </p>
                <p className="text-sm">{edu.institution}</p>
                {(edu.startDate || edu.endDate) && (
                  <p className="text-xs text-[#6b7280]">
                    {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </DraftSection>
      ) : null}
    </article>
  );
}

function DraftSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-5">
      <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2a5a7a]">
        {title}
      </h3>
      <div className="mt-1 border-t border-[#d1d5db] pt-2">{children}</div>
    </section>
  );
}

function ResumeRow({
  resume,
  selected,
  disabled,
  onSelect,
  onView,
  onSetDefault,
  onDelete,
}: {
  resume: CareerResume;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
  onView: () => void;
  onSetDefault: () => void;
  onDelete: () => void;
}) {
  return (
    <article
      className={`rounded-2xl border p-4 transition-colors ${
        selected
          ? 'border-accent/50 bg-accent/5'
          : 'border-border bg-card'
      }`}
    >
      <button type="button" onClick={onSelect} className="w-full text-left">
        <div className="min-w-0 space-y-1.5">
          <h2 className="text-base font-semibold text-foreground">
            {resume.title}
          </h2>
          {resume.rating > 0 ? <StarRating rating={resume.rating} /> : null}
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {resume.isDefault ? (
              <span className="rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                Default
              </span>
            ) : null}
            <span className="rounded-lg border border-border px-2.5 py-1 text-xs">
              v{resume.version}
            </span>
            <span className="font-medium text-foreground">
              {formatUploadedDate(resume.uploadedAt)}
            </span>
          </div>
        </div>
      </button>

      <div className="mt-3 flex flex-wrap gap-2">
        {resume.fileUrl ? (
          <Button
            variant="none"
            type="button"
            onClick={onView}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <Eye className="size-3.5" />
            Expand PDF
          </Button>
        ) : null}
        {!resume.isDefault ? (
          <Button
            variant="none"
            type="button"
            disabled={disabled}
            onClick={onSetDefault}
            className="rounded-xl border border-border bg-background px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-60"
          >
            Set Default
          </Button>
        ) : null}
        <Button
          variant="none"
          type="button"
          disabled={disabled}
          onClick={onDelete}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-sm font-semibold text-red-500 hover:bg-red-500/10 disabled:opacity-60"
        >
          <Trash2 className="size-3.5" />
          Delete
        </Button>
      </div>
    </article>
  );
}

function StarRating({ rating }: { rating: number }) {
  const filled = Math.round(rating);

  return (
    <div className="flex items-center gap-1" aria-label={`${filled} of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`size-4 ${
            index < filled
              ? 'fill-amber-400 text-amber-400'
              : 'text-muted-foreground/40'
          }`}
        />
      ))}
    </div>
  );
}
