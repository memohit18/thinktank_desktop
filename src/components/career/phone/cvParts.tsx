'use client';

import { useRef, useState } from 'react';
import { Download, ExternalLink, Star, Trash2, Upload } from 'lucide-react';
import {
  PhoneButton,
  PhoneExternalLink,
  type PhoneButtonTone,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import type { useCareerResumes } from '@/hooks/useCareerResumes';
import type { CareerResume } from '@/lib/career/types';
import { formatDay } from '@/lib/phoneFormat';

export type CareerResumes = ReturnType<typeof useCareerResumes>;

/** "Default, added 12 December" */
export function resumeHint(resume: CareerResume) {
  const day = formatDay(resume.uploadedAt);
  const added = day ? `added ${day}` : `version ${resume.version}`;
  return resume.isDefault
    ? `Default, ${added}`
    : added.charAt(0).toUpperCase() + added.slice(1);
}

/** Opens the file picker. A new CV replaces the current one. */
export function CvUploadButton({
  cv,
  tone = 'outline',
  size = 'md',
  className = '',
}: {
  cv: CareerResumes;
  tone?: PhoneButtonTone;
  size?: 'md' | 'sm';
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const replaces = cv.resumes.length > 0;
  return (
    <>
      <PhoneButton
        tone={tone}
        size={size}
        icon={Upload}
        className={className}
        disabled={cv.isUploading}
        onClick={() => inputRef.current?.click()}
      >
        {cv.isUploading ? 'Uploading' : replaces ? 'Replace CV' : 'Upload CV'}
      </PhoneButton>
      <input
        ref={inputRef}
        type="file"
        accept={cv.accept}
        aria-label="CV as a PDF"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void cv.upload(file);
        }}
      />
    </>
  );
}

/** What you can do with one CV. */
export function CvMenu({
  resume,
  cv,
  onClose,
}: {
  resume: CareerResume;
  cv: CareerResumes;
  onClose: () => void;
}) {
  /** Removing takes a second tap, because it can't be undone. */
  const [asking, setAsking] = useState(false);
  return (
    <PhoneSheet
      title={resume.title}
      onClose={onClose}
      footer={
        <>
          {resume.fileUrl ? (
            <>
              <PhoneExternalLink href={resume.fileUrl} icon={ExternalLink}>
                Open PDF
              </PhoneExternalLink>
              <PhoneExternalLink href={resume.fileUrl} icon={Download} download>
                Download
              </PhoneExternalLink>
            </>
          ) : null}
          {resume.isDefault ? null : (
            <PhoneButton
              tone="soft"
              icon={Star}
              disabled={cv.isMutating}
              onClick={async () => {
                await cv.makeDefault(resume.id);
                onClose();
              }}
            >
              Make it the default
            </PhoneButton>
          )}
          <PhoneButton
            tone="danger"
            icon={Trash2}
            debounce={false}
            disabled={cv.isMutating}
            onClick={async () => {
              if (!asking) {
                setAsking(true);
                return;
              }
              await cv.remove(resume.id);
              onClose();
            }}
          >
            {asking ? 'Tap again to remove it' : 'Remove CV'}
          </PhoneButton>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">{resumeHint(resume)}</p>
    </PhoneSheet>
  );
}
