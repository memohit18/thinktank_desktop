'use client';

import { useEffect, useRef, useState } from 'react';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';
import { createImagePreviewUrl } from '@/lib/images/createImagePreviewUrl';
import {
  isValidImageType,
  normalizeImageType,
} from '@/lib/images/imageResponse';
import {
  assertImageFileBasics,
  isHeicLikeFile,
  isLikelyImageFile,
} from '@/lib/images/imageUploadValidation';

export const PRESET_TYPES = ['profile', 'progress', 'gallery'] as const;

/** Picking, previewing and labelling one image before it is uploaded. */
export function useImageUploadForm({
  open,
  isUploading,
  defaultType,
  onConfirm,
}: {
  open: boolean;
  isUploading: boolean;
  defaultType: string;
  onConfirm: (
    file: File,
    type: string,
    idempotencyKey: string,
  ) => void | Promise<unknown>;
}) {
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

  return {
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
    chooseFile: handleFileChange,
    submit: handleSubmit,
  };
}
