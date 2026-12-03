'use client';
import Button from '@/components/ui/Button';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import {
  IMAGE_UPLOAD_MAX_BYTES,
  IMAGE_UPLOAD_MAX_DIMENSION,
  formatImageBytes,
  isValidImageType,
  normalizeImageType,
} from '@/lib/images/imageResponse';
import { createImagePreviewUrl } from '@/lib/images/createImagePreviewUrl';
import {
  IMAGE_UPLOAD_ACCEPT,
  assertImageFileBasics,
  isHeicLikeFile,
  isLikelyImageFile,
  type ImageUploadProgress,
} from '@/lib/images/imageUploadValidation';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';

const PRESET_TYPES = ['profile', 'progress', 'gallery'] as const;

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
  const isPreset = (PRESET_TYPES as readonly string[]).includes(defaultType);
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<string>(
    isPreset ? defaultType : 'custom',
  );
  const [customType, setCustomType] = useState(
    isPreset ? '' : defaultType,
  );
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewHint, setPreviewHint] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const { isLocked, runExclusive } = useExclusiveAction({ cooldownMs: 600 });

  function revokePreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewUrl(null);
  }

  useEffect(() => {
    if (!open) {
      setFile(null);
      revokePreview();
      setPreviewLoading(false);
      setPreviewHint(null);
      const nextIsPreset = (PRESET_TYPES as readonly string[]).includes(
        defaultType,
      );
      setPreset(nextIsPreset ? defaultType : 'custom');
      setCustomType(nextIsPreset ? '' : defaultType);
      setError(null);
    }
  }, [open, defaultType]);

  useEffect(() => {
    let cancelled = false;
    let generation = 0;

    async function loadPreview(selected: File) {
      const myGeneration = ++generation;
      setPreviewLoading(true);
      setPreviewHint(
        isHeicLikeFile(selected) ? 'Generating HEIC preview…' : null,
      );

      try {
        const url = await createImagePreviewUrl(selected);
        if (cancelled || myGeneration !== generation) {
          URL.revokeObjectURL(url);
          return;
        }

        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
        }
        previewUrlRef.current = url;
        setPreviewUrl(url);
        setPreviewHint(
          isHeicLikeFile(selected) ? 'HEIC preview ready' : null,
        );
      } catch (err) {
        if (cancelled || myGeneration !== generation) return;
        revokePreview();
        setPreviewHint(
          err instanceof Error
            ? err.message
            : 'Could not generate preview for this file.',
        );
      } finally {
        if (!cancelled && myGeneration === generation) {
          setPreviewLoading(false);
        }
      }
    }

    if (!file) {
      revokePreview();
      setPreviewLoading(false);
      setPreviewHint(null);
      return;
    }

    void loadPreview(file);

    return () => {
      cancelled = true;
      // Do not revoke committed preview URL here — Strict Mode remount
      // would blank the image. Revoke on file change / dialog close instead.
    };
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  if (!open) return null;

  const busy = isUploading || isLocked;
  const resolvedType =
    preset === 'custom'
      ? normalizeImageType(customType)
      : normalizeImageType(preset);
  const heicSelected = Boolean(file && isHeicLikeFile(file));

  function handleFileChange(next: File | null) {
    setError(null);
    if (!next) {
      setFile(null);
      return;
    }

    try {
      assertImageFileBasics(next);
      if (!isLikelyImageFile(next)) {
        throw new Error('Please choose a supported image file.');
      }
      setFile(next);
    } catch (err) {
      setFile(null);
      setError(err instanceof Error ? err.message : 'Invalid image file.');
    }
  }

  async function handleSubmit() {
    if (busy) return;
    if (!file) {
      setError('Choose an image to upload.');
      return;
    }
    if (!isValidImageType(resolvedType)) {
      setError(
        'Type must start with a letter/number and use only a-z, 0-9, _ or -.',
      );
      return;
    }

    await runExclusive(async () => {
      const idempotencyKey = crypto.randomUUID();
      await onConfirm(file, resolvedType, idempotencyKey);
    });
  }

  const progressPercent = progress?.percent ?? (busy ? 8 : 0);
  const progressLabel =
    progress?.label ??
    (busy ? 'Working…' : '');

  return (
    <div
      className={`fixed inset-0 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4 ${overlayClassName}`}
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
        className="relative z-10 w-full max-w-md rounded-t-2xl border border-border bg-card p-5 shadow-2xl sm:rounded-2xl"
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
                handleFileChange(event.target.files?.[0] ?? null)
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
              onClick={() => void handleSubmit()}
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
