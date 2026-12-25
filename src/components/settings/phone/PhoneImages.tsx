'use client';

import { useState } from 'react';
import { ImageIcon, Plus, Trash2, Upload } from 'lucide-react';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import PhoneSheet from '@/components/phone/PhoneSheet';
import {
  BackHeader,
  Card,
  EmptyCard,
  LoadingCards,
  PhoneButton,
  RoundButton,
  SMALL_CLASS,
} from '@/components/phone/kit';
import UploadImageSheet from '@/components/settings/phone/UploadImageSheet';
import { ProgressiveImage } from '@/components/settings/ProgressiveImage';
import { useProfileImages } from '@/hooks/useProfileImages';
import { isPhotoFrom, useProfilePhoto } from '@/hooks/useProfilePhoto';
import type { UserImage } from '@/lib/images/types';
import { formatDay } from '@/lib/phoneFormat';

/** Settings, Profile images. The desktop version is ProfileImagesSection. */
export default function PhoneImages() {
  const library = useProfileImages({ page: 1, limit: 50 });
  const { avatar, isSaving, setPhoto } = useProfilePhoto();
  const [isAdding, setIsAdding] = useState(false);
  const [openImage, setOpenImage] = useState<UserImage | null>(null);
  const { images, meta } = library;

  return (
    <PhoneFullScreen
      header={
        <BackHeader
          href="/settings"
          backLabel="Back to settings"
          title="Profile images"
        >
          <RoundButton
            tone="accent"
            icon={Plus}
            label="Add an image"
            debounce={false}
            onClick={() => setIsAdding(true)}
          />
        </BackHeader>
      }
    >
      {library.isLoading ? (
        <LoadingCards label="Loading your images" />
      ) : library.isError ? (
        <Card className="flex items-center justify-between gap-3">
          <p className="text-sm">Your images did not load.</p>
          <PhoneButton
            tone="soft"
            size="sm"
            className="shrink-0"
            onClick={() => void library.refetch()}
          >
            Try again
          </PhoneButton>
        </Card>
      ) : images.length ? (
        <ul className="grid grid-cols-2 gap-x-2.5 gap-y-3.5">
          {images.map((image) => {
            const added = formatDay(image.createdAt);
            return (
              <li key={image.id}>
                <button
                  type="button"
                  aria-label={`Open ${image.originalFileName}`}
                  onClick={() => setOpenImage(image)}
                  className="block w-full overflow-hidden rounded-[1.375rem]"
                >
                  <ProgressiveImage
                    blurDataUrl={image.blurDataUrl}
                    variant={image.images.medium}
                    alt=""
                    aspectRatio="square"
                    sizes="50vw"
                  />
                </button>
                <p className={`mt-1.5 text-muted-foreground ${SMALL_CLASS}`}>
                  {isPhotoFrom(image, avatar)
                    ? 'Used as your photo'
                    : added
                      ? `Added ${added}`
                      : image.originalFileName}
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyCard
          icon={ImageIcon}
          title="No images yet"
          message="Upload one to use it as your photo."
        />
      )}
      {meta && meta.total > images.length ? (
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>
          Showing the latest {images.length} of {meta.total}.
        </p>
      ) : null}
      <PhoneButton
        tone="outline"
        icon={Upload}
        debounce={false}
        onClick={() => setIsAdding(true)}
      >
        Upload an image
      </PhoneButton>

      {isAdding ? (
        <UploadImageSheet
          library={library}
          onClose={() => setIsAdding(false)}
          onUploaded={() => setIsAdding(false)}
        />
      ) : null}
      {openImage ? (
        <ImageSheet
          image={openImage}
          isPhoto={isPhotoFrom(openImage, avatar)}
          busy={isSaving || library.isDeleting}
          onClose={() => setOpenImage(null)}
          onUse={() => setPhoto(openImage)}
          onDelete={() => library.remove(openImage)}
        />
      ) : null}
    </PhoneFullScreen>
  );
}

function ImageSheet({
  image,
  isPhoto,
  busy,
  onClose,
  onUse,
  onDelete,
}: {
  image: UserImage;
  isPhoto: boolean;
  busy: boolean;
  onClose: () => void;
  /** Both resolve to true when they worked. */
  onUse: () => Promise<boolean>;
  onDelete: () => Promise<boolean>;
}) {
  const [asksToDelete, setAsksToDelete] = useState(false);
  const closeAfter = async (action: () => Promise<boolean>) => {
    if (await action()) onClose();
  };

  if (asksToDelete) {
    return (
      <PhoneSheet
        title="Delete this image?"
        onClose={onClose}
        footer={
          <>
            <PhoneButton
              tone="danger"
              disabled={busy}
              onClick={() => closeAfter(onDelete)}
            >
              {busy ? 'Deleting' : 'Delete'}
            </PhoneButton>
            <PhoneButton
              tone="plain"
              debounce={false}
              onClick={() => setAsksToDelete(false)}
            >
              Keep it
            </PhoneButton>
          </>
        }
      >
        <p className="text-sm leading-[21px] text-muted-foreground">
          {isPhoto ? 'This is your current photo. ' : ''}
          It cannot be brought back.
        </p>
      </PhoneSheet>
    );
  }

  return (
    <PhoneSheet
      title="Your image"
      onClose={onClose}
      footer={
        <>
          {isPhoto ? null : (
            <PhoneButton disabled={busy} onClick={() => closeAfter(onUse)}>
              {busy ? 'Saving' : 'Use as my photo'}
            </PhoneButton>
          )}
          <PhoneButton
            tone="danger"
            icon={Trash2}
            debounce={false}
            disabled={busy}
            onClick={() => setAsksToDelete(true)}
          >
            Delete
          </PhoneButton>
        </>
      }
    >
      <div className="overflow-hidden rounded-[1.375rem]">
        <ProgressiveImage
          blurDataUrl={image.blurDataUrl}
          variant={image.images.large}
          alt={image.originalFileName}
          sizes="(max-width: 512px) 100vw, 512px"
        />
      </div>
      <p
        className={`text-muted-foreground [overflow-wrap:anywhere] ${SMALL_CLASS}`}
      >
        {image.originalFileName}
        {isPhoto ? ', used as your photo' : ''}
      </p>
    </PhoneSheet>
  );
}
