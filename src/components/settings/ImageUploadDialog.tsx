'use client';
import Button from '@/components/ui/Button';

import { Loader2, Upload, X } from 'lucide-react';
import { PRESET_TYPES, useImageUploadForm } from '@/hooks/useImageUploadForm';
import {
  IMAGE_UPLOAD_MAX_BYTES,
  IMAGE_UPLOAD_MAX_DIMENSION,
  formatImageBytes,
} from '@/lib/images/imageResponse';
import {
  IMAGE_UPLOAD_ACCEPT,
  type ImageUploadProgress,
} from '@/lib/images/imageUploadValidation';

type ImageUploadDialogProps = {
  open: boolean;
  isUploading?: boolean;
  /** Prefill type when opening (e.g. "food", "profile"). */
  defaultType?: string;
  /** Stack above nested pickers. Default: z-50 */
  overlayClassName?: string;
  /** Convert + upload progress from the parent hook. */
  progress?: ImageUploadProgress | null;
  onClose: () => void;
  onConfirm: (
    file: File,
    type: string,
    idempotencyKey: string,
  ) => void | Promise<unknown>;
};

export default function ImageUploadDialog({
  open,
  isUploading = false,
  defaultType = 'profile',
  overlayClassName = 'z-50',
  progress = null,
  onClose,
  onConfirm,
}: ImageUploadDialogProps) {
  const {
    file,
    preset,
    setPreset,
    customType,
    setCustomType,
    resolvedType,
    error,
    previewUrl,
    previewLoading,
    previewHint,
    heicSelected,
    busy,
    chooseFile,
    submit,
  } = useImageUploadForm({ open, isUploading, defaultType, onConfirm });

  if (!open) return null;

  const progressPercent = progress?.percent ?? (busy ? 8 : 0);
  const progressLabel =
    progress?.label ??
    (busy ? 'Working…' : '');

  return (
    <div
      className={`ui-overlay fixed inset-0 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4 ${overlayClassName}`}
    >
      <Button variant="none"
        type="button"
        aria-label="Close upload dialog"
        className="absolute inset-0 cursor-default"
        onClick={busy ? undefined : onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Upload image"
        className="ui-sheet relative z-10 w-full max-w-md rounded-t-2xl border border-border bg-card p-5 shadow-2xl sm:rounded-2xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Upload image
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              JPEG, PNG, WebP, AVIF, GIF, HEIC and more — converted to WebP
              (max {IMAGE_UPLOAD_MAX_DIMENSION}px,{' '}
              {formatImageBytes(IMAGE_UPLOAD_MAX_BYTES)}).
            </p>
          </div>
          <Button variant="none"
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg border border-border p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-50"
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Type
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESET_TYPES.map((value) => (
                <Button variant="none"
                  key={value}
                  type="button"
                  disabled={busy}
                  onClick={() => setPreset(value)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    preset === value
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-border text-foreground hover:bg-muted'
                  }`}
                >
                  {value}
                </Button>
              ))}
              <Button variant="none"
                type="button"
                disabled={busy}
                onClick={() => setPreset('custom')}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  preset === 'custom'
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border text-foreground hover:bg-muted'
                }`}
              >
                custom
              </Button>
            </div>
            {preset === 'custom' ? (
              <input
                value={customType}
                disabled={busy}
                onChange={(event) => setCustomType(event.target.value)}
                placeholder="e.g. headshot"
                autoComplete="off"
                spellCheck={false}
                maxLength={32}
                className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-accent focus:ring-2"
              />
            ) : null}
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Will send as:{' '}
              <span className="font-medium text-foreground">
                {resolvedType || '—'}
              </span>
            </p>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center transition hover:bg-muted/40">
            {previewLoading ? (
              <div className="flex h-40 w-full flex-col items-center justify-center gap-2">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">
                  {previewHint || 'Loading preview…'}
                </span>
              </div>
            ) : previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Selected preview"
                className="max-h-40 rounded-lg object-contain"
              />
            ) : (
              <Upload className="size-6 text-muted-foreground" />
            )}
            <span className="text-sm font-medium text-foreground">
              {file ? file.name : 'Choose an image'}
            </span>
            {file ? (
              <span className="text-[11px] text-muted-foreground">
                {formatImageBytes(file.size)}
                {heicSelected && previewUrl ? ' · HEIC preview' : ''}
                {!previewLoading && !previewUrl && previewHint
                  ? ` · ${previewHint}`
                  : ''}
              </span>
            ) : null}
            <input
              type="file"
              accept={IMAGE_UPLOAD_ACCEPT}
              className="hidden"
              disabled={busy}
              onChange={(event) =>
                chooseFile(event.target.files?.[0] ?? null)
              }
            />
          </label>

          {busy || progress ? (
            <div className="space-y-2 rounded-xl border border-border bg-muted/20 px-3 py-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-foreground">
                  {progressLabel || 'Processing…'}
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {Math.round(progressPercent)}%
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progressPercent)}
                aria-label={progressLabel || 'Upload progress'}
              >
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out"
                  style={{ width: `${Math.max(4, progressPercent)}%` }}
                />
              </div>
            </div>
          ) : null}

          {error ? (
            <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button variant="none"
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
            >
              Cancel
            </Button>
            <Button variant="none"
              type="button"
              disabled={busy || !file}
              onClick={() => void submit()}
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-50 dark:text-black"
            >
              {busy ? 'Working…' : 'Convert & upload'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
