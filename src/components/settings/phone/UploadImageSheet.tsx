'use client';

import { ImagePlus, LoaderCircle } from 'lucide-react';
import PhoneSheet from '@/components/phone/PhoneSheet';
import {
  Bar,
  Chips,
  Field,
  FieldError,
  PhoneButton,
  SMALL_CLASS,
} from '@/components/phone/kit';
import { PRESET_TYPES, useImageUploadForm } from '@/hooks/useImageUploadForm';
import type { useProfileImages } from '@/hooks/useProfileImages';
import {
  formatImageBytes,
  IMAGE_UPLOAD_MAX_BYTES,
} from '@/lib/images/imageResponse';
import { IMAGE_UPLOAD_ACCEPT } from '@/lib/images/imageUploadValidation';
import type { UserImage } from '@/lib/images/types';
import { sentenceCase } from '@/lib/phoneFormat';

const LABELS = [
  ...PRESET_TYPES.map((value) => ({
    value: value as string,
    label: sentenceCase(value),
  })),
  { value: 'custom', label: 'Other' },
];

/** The desktop version is ImageUploadDialog. */
export default function UploadImageSheet({
  library: { upload, isUploading, uploadProgress },
  onClose,
  onUploaded,
}: {
  library: Pick<
    ReturnType<typeof useProfileImages>,
    'upload' | 'isUploading' | 'uploadProgress'
  >;
  onClose: () => void;
  onUploaded: (image: UserImage) => void;
}) {
  const form = useImageUploadForm({
    open: true,
    isUploading,
    defaultType: 'profile',
    onConfirm: async (file, type, key) => {
      const image = await upload(file, type, key);
      if (image) onUploaded(image);
    },
  });

  return (
    <PhoneSheet
      title="Upload an image"
      onClose={() => {
        if (!form.busy) onClose();
      }}
      footer={
        <PhoneButton disabled={form.busy || !form.file} onClick={form.submit}>
          {form.busy ? 'Uploading' : 'Upload'}
        </PhoneButton>
      }
    >
      <label className="relative flex min-h-48 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[1.375rem] border border-dashed border-input p-4 text-center focus-within:border-foreground">
        {form.previewLoading ? (
          <LoaderCircle
            className="size-6 animate-spin motion-reduce:animate-none"
            aria-hidden
          />
        ) : form.previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={form.previewUrl}
            alt="The image you picked"
            className="max-h-56 rounded-2xl object-contain"
          />
        ) : (
          <ImagePlus className="size-7" aria-hidden />
        )}
        <span className="max-w-full truncate text-sm font-semibold">
          {form.file?.name ?? 'Choose an image'}
        </span>
        <span className={`text-muted-foreground ${SMALL_CLASS}`}>
          {form.file
            ? ((form.previewUrl ? null : form.previewHint) ??
              formatImageBytes(form.file.size))
            : `Photos up to ${formatImageBytes(IMAGE_UPLOAD_MAX_BYTES)}`}
        </span>
        <input
          type="file"
          accept={IMAGE_UPLOAD_ACCEPT}
          disabled={form.busy}
          className="sr-only"
          onChange={(event) => form.chooseFile(event.target.files?.[0] ?? null)}
        />
      </label>

      <div className="flex flex-col gap-2">
        <p className="text-[13px] font-semibold leading-[18px]">Label</p>
        <Chips
          label="Label"
          options={LABELS}
          value={form.preset}
          onChange={form.setPreset}
        />
      </div>
      {form.preset === 'custom' ? (
        <Field
          label="Your label"
          placeholder="headshot"
          disabled={form.busy}
          value={form.customType}
          onChange={form.setCustomType}
        />
      ) : null}

      {form.busy ? (
        <div className="flex flex-col gap-2">
          <p className={SMALL_CLASS}>{uploadProgress?.label ?? 'Starting…'}</p>
          <Bar label="Upload" value={uploadProgress?.percent ?? 8} />
        </div>
      ) : null}
      <FieldError message={form.error ?? undefined} />
    </PhoneSheet>
  );
}
