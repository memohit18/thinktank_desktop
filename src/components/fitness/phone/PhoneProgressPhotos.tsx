'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Camera, ChevronLeft, Image as ImageIcon } from 'lucide-react';
import { FitnessPage } from '@/components/fitness/phone/page';
import PhotoCheck from '@/components/fitness/progress/PhotoCheck';
import {
  Card,
  CARD_TITLE_CLASS,
  DeleteButton,
  IconTile,
  LIST_CLASS,
  PhoneButton,
  ROW_CLASS,
  RowText,
  Segments,
  SMALL_CLASS,
  TITLE_CLASS,
} from '@/components/phone/kit';
import { formatDay } from '@/lib/phoneFormat';
import type {
  ProgressPhotoAngle,
  ProgressPhotoSet,
} from '@/lib/fitness/progress/types';

export const PROGRESS_PHOTOS_HREF = '/fitness/progress?view=photos';

export type PhotoActions = {
  photos: ProgressPhotoSet[];
  isUploading: boolean;
  isDeleting: boolean;
  onUpload: (
    files: Partial<Record<ProgressPhotoAngle, File | null>>,
  ) => Promise<unknown>;
  onDelete: (id: string) => Promise<void>;
  /** The set the AI is looking at now. */
  checkingId: string | null;
  onCheck: (id: string) => Promise<unknown>;
};

const ANGLES = [
  { value: 'front', label: 'Front' },
  { value: 'side', label: 'Side' },
  { value: 'back', label: 'Back' },
] as const;

const urlFor = (set: ProgressPhotoSet, angle: ProgressPhotoAngle) =>
  set[`${angle}ImageUrl`] ?? null;

/** First and latest photo of an angle, adding a new set, and all sets by date. */
export default function PhoneProgressPhotos({
  photos,
  isUploading,
  isDeleting,
  onUpload,
  onDelete,
  checkingId,
  onCheck,
}: PhotoActions) {
  const [angle, setAngle] = useState<ProgressPhotoAngle>('front');
  const [openSetId, setOpenSetId] = useState<string | null>(null);

  // The server sends the newest set first.
  const withAngle = photos.filter((set) => urlFor(set, angle));
  const latest = withAngle[0];
  const earliest = withAngle.length > 1 ? withAngle.at(-1) : undefined;

  return (
    <FitnessPage>
      <div className="flex items-center gap-3">
        <Link
          href="/fitness/progress"
          aria-label="Back to progress"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-card"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </Link>
        <h1 className={TITLE_CLASS}>Progress photos</h1>
      </div>

      <Segments
        label="Angle"
        options={ANGLES}
        value={angle}
        onChange={setAngle}
      />

      {latest ? (
        <div className="grid grid-cols-2 gap-2.5">
          {earliest ? <Photo set={earliest} angle={angle} /> : null}
          <Photo set={latest} angle={angle} />
        </div>
      ) : (
        <Card>
          <p className="text-sm text-muted-foreground">
            No {angle} photos yet. Add one below.
          </p>
        </Card>
      )}

      {photos[0] ? (
        <PhotoCheck
          set={photos[0]}
          isFirstSet={photos.length === 1}
          isChecking={checkingId === photos[0].id}
          onCheck={onCheck}
        />
      ) : null}

      <AddPhotos isUploading={isUploading} onUpload={onUpload} />

      {photos.length ? (
        <section className="flex flex-col gap-3">
          <h2 className={CARD_TITLE_CLASS}>Timeline</h2>
          <ul className={LIST_CLASS}>
            {photos.map((set) => {
              const shots = ANGLES.filter(({ value }) => urlFor(set, value));
              const isOpen = set.id === openSetId;
              const date = formatDay(set.recordedAt) ?? 'Photo set';
              return (
                <li key={set.id}>
                  <div className="flex items-center">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenSetId(isOpen ? null : set.id)}
                      className={ROW_CLASS}
                    >
                      <IconTile icon={ImageIcon} />
                      <RowText
                        title={date}
                        hint={`${shots.length} ${shots.length === 1 ? 'photo' : 'photos'}`}
                      />
                    </button>
                    <DeleteButton
                      label={`Delete photos of ${date}`}
                      disabled={isDeleting}
                      onDelete={() => onDelete(set.id)}
                    />
                  </div>
                  {isOpen && set.check && set !== photos[0] ? (
                    <p className="pb-3 text-sm leading-[21px]">
                      {set.check.summary}
                    </p>
                  ) : null}
                  {isOpen ? (
                    <div className="grid grid-cols-3 gap-2 pb-4">
                      {shots.map(({ value }) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={value}
                          src={urlFor(set, value)!}
                          alt={`${value} photo of ${date}`}
                          className="aspect-[3/4] w-full rounded-2xl bg-muted object-cover"
                        />
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </FitnessPage>
  );
}

function Photo({
  set,
  angle,
}: {
  set: ProgressPhotoSet;
  angle: ProgressPhotoAngle;
}) {
  const date = formatDay(set.recordedAt);
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={urlFor(set, angle)!}
        alt={`${angle} photo`}
        className="aspect-[2/3] w-full rounded-[1.375rem] bg-muted object-cover"
      />
      <figcaption className="mt-2 text-sm font-semibold">{date}</figcaption>
    </figure>
  );
}

function AddPhotos({
  isUploading,
  onUpload,
}: Pick<PhotoActions, 'isUploading' | 'onUpload'>) {
  const [files, setFiles] = useState<
    Partial<Record<ProgressPhotoAngle, File>>
  >({});
  const hasFiles = Object.keys(files).length > 0;

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-base font-semibold leading-[22px]">Add this week</h2>
      <div className="grid grid-cols-3 gap-2">
        {ANGLES.map(({ value, label }) => (
          <label
            key={value}
            className="relative flex h-[86px] cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border border-dashed border-input focus-within:border-foreground"
          >
            {files[value] ? <Preview file={files[value]} /> : null}
            <Camera className="size-5" aria-hidden />
            <span className={`font-semibold ${SMALL_CLASS}`}>{label}</span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setFiles((current) => ({ ...current, [value]: file }));
              }}
            />
          </label>
        ))}
      </div>
      <PhoneButton
        disabled={isUploading || !hasFiles}
        onClick={async () => {
          if (await onUpload(files)) setFiles({});
        }}
      >
        {isUploading ? 'Saving' : 'Save photo set'}
      </PhoneButton>
      <p className={`text-muted-foreground ${SMALL_CLASS}`}>
        Private: only you can open these, signed in.
      </p>
    </Card>
  );
}

function Preview({ file }: { file: File }) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt="Chosen photo"
      className="absolute inset-0 size-full object-cover"
    />
  );
}
