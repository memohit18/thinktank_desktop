'use client';

import { useState } from 'react';
import { Check, Upload } from 'lucide-react';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { PhoneButton, SMALL_CLASS } from '@/components/phone/kit';
import UploadImageSheet from '@/components/settings/phone/UploadImageSheet';
import { ProgressiveImage } from '@/components/settings/ProgressiveImage';
import { useProfileImages } from '@/hooks/useProfileImages';
import { isPhotoFrom } from '@/hooks/useProfilePhoto';
import type { UserImage } from '@/lib/images/types';

/** Picks a profile photo from the uploads, or uploads a new one. */
export default function PhotoPickerSheet({
  current,
  onPick,
  onClose,
}: {
  /** Address of the photo in use. */
  current: string | null;
  onPick: (image: UserImage) => void;
  onClose: () => void;
}) {
  const library = useProfileImages({ page: 1, limit: 50 });
  const [isAdding, setIsAdding] = useState(false);

  if (isAdding) {
    return (
      <UploadImageSheet
        library={library}
        onClose={() => setIsAdding(false)}
        onUploaded={onPick}
      />
    );
  }

  return (
    <PhoneSheet
      title="Choose a photo"
      onClose={onClose}
      footer={
        <PhoneButton
          icon={Upload}
          debounce={false}
          onClick={() => setIsAdding(true)}
        >
          Upload a new one
        </PhoneButton>
      }
    >
      {library.isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading your images
        </p>
      ) : library.isError ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm">Your images did not load.</p>
          <PhoneButton
            tone="soft"
            size="sm"
            className="shrink-0"
            onClick={() => void library.refetch()}
          >
            Try again
          </PhoneButton>
        </div>
      ) : library.images.length ? (
        <ul className="grid grid-cols-3 gap-2.5">
          {library.images.map((image) => {
            const isCurrent = isPhotoFrom(image, current);
            return (
              <li key={image.id}>
                <button
                  type="button"
                  aria-pressed={isCurrent}
                  onClick={() => onPick(image)}
                  className="relative block w-full overflow-hidden rounded-2xl"
                >
                  <ProgressiveImage
                    blurDataUrl={image.blurDataUrl}
                    variant={image.images.small}
                    alt={image.originalFileName}
                    aspectRatio="square"
                    sizes="33vw"
                  />
                  {isCurrent ? (
                    <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-accent text-accent-foreground">
                      <Check className="size-4" aria-hidden />
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>
          You have no uploads yet. Add the first one below.
        </p>
      )}
    </PhoneSheet>
  );
}
