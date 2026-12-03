'use client';
import Button from '@/components/ui/Button';

import { useRef, useState } from 'react';
import {
  Eye,
  FileText,
  Loader2,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import CvPreviewDialog from '@/components/career/CvPreviewDialog';
import { useCareerResumes } from '@/hooks/useCareerResumes';
import type { CareerResume } from '@/lib/career/types';

function formatUploadedDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function CareerProfileCvSection() {
  const {
    resumes,
    accept,
    isLoading,
    isError,
    isMutating,
    isUploading,
    refetch,
    upload,
    makeDefault,
    remove,
  } = useCareerResumes();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewResume, setPreviewResume] = useState<CareerResume | null>(null);
  const defaultCv = resumes.find((resume) => resume.isDefault) ?? resumes[0];

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">CV PDF</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload a CV PDF (max 15MB). Updating replaces the previous CV in
            storage only — profile images and other uploads are left alone.
          </p>
        </div>
        <Button variant="none"
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground shadow-[0_0_20px_var(--neon-glow)] transition-opacity hover:opacity-90 disabled:opacity-60 dark:text-black"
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
            void upload(file);
          }}
        />
      </div>

      {isLoading ? (
        <div className="flex min-h-28 items-center justify-center rounded-2xl border border-border bg-card">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-border bg-card px-4 py-5 text-sm text-muted-foreground">
          Could not load your CV.{' '}
          <Button variant="none"
            type="button"
            onClick={() => void refetch()}
            className="font-semibold text-accent hover:underline"
          >
            Retry
          </Button>
        </div>
      ) : resumes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-10 text-center">
          <FileText className="mx-auto size-8 text-muted-foreground/70" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            No CV uploaded yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add a PDF of the CV you already have.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {defaultCv ? (
            <CvCard
              resume={defaultCv}
              disabled={isMutating}
              onView={() => setPreviewResume(defaultCv)}
              onSetDefault={() => void makeDefault(defaultCv.id)}
              onDelete={() => void remove(defaultCv.id)}
              emphasize
            />
          ) : null}

          {resumes
            .filter((resume) => resume.id !== defaultCv?.id)
            .map((resume) => (
              <CvCard
                key={resume.id}
                resume={resume}
                disabled={isMutating}
                onView={() => setPreviewResume(resume)}
                onSetDefault={() => void makeDefault(resume.id)}
                onDelete={() => void remove(resume.id)}
              />
            ))}
        </div>
      )}

      <CvPreviewDialog
        open={Boolean(previewResume?.fileUrl)}
        title={previewResume?.title}
        fileUrl={previewResume?.fileUrl ?? null}
        onClose={() => setPreviewResume(null)}
      />
    </section>
  );
}

function CvCard({
  resume,
  disabled,
  onView,
  onSetDefault,
  onDelete,
  emphasize = false,
}: {
  resume: CareerResume;
  disabled: boolean;
  onView: () => void;
  onSetDefault: () => void;
  onDelete: () => void;
  emphasize?: boolean;
}) {
  return (
    <article
      className={`rounded-2xl border bg-card p-4 sm:p-5 ${
        emphasize ? 'border-accent/40' : 'border-border'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <FileText className="size-4 shrink-0 text-accent" />
            <h4 className="truncate text-sm font-semibold text-foreground sm:text-base">
              {resume.title}
            </h4>
            {resume.isDefault ? (
              <span className="rounded-lg border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-accent">
                Default
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-md border border-border px-2 py-0.5">
              PDF · v{resume.version}
            </span>
            <span>Uploaded {formatUploadedDate(resume.uploadedAt)}</span>
            {resume.rating > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Star className="size-3 fill-amber-400 text-amber-400" />
                {resume.rating}/5
              </span>
            ) : null}
          </div>
          {resume.fileUrl ? (
            <Button variant="none"
              type="button"
              onClick={onView}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              <Eye className="size-3.5" />
              View PDF
            </Button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {!resume.isDefault ? (
            <Button variant="none"
              type="button"
              disabled={disabled}
              onClick={onSetDefault}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-60"
            >
              Set default
            </Button>
          ) : null}
          <Button variant="none"
            type="button"
            disabled={disabled}
            onClick={onDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold text-red-500 hover:bg-red-500/10 disabled:opacity-60"
          >
            <Trash2 className="size-3.5" />
            Remove
          </Button>
        </div>
      </div>
    </article>
  );
}
