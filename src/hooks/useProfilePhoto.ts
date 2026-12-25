'use client';

import { getImageUrlFromLibrary } from '@/components/images/ImageLibraryPicker';
import { useToastAction } from '@/hooks/useToastAction';
import type { UserImage } from '@/lib/images/types';
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from '@/lib/services/profileApi';
import { useSettings } from '@/providers/SettingsProvider';

/** True when the address belongs to any size of this image. */
export function isPhotoFrom(image: UserImage, avatar?: string | null) {
  return (
    Boolean(avatar) &&
    Object.values(image.images).some(({ webp, jpeg, avif }) =>
      [webp, jpeg, avif].includes(avatar!),
    )
  );
}

/** The current profile photo, and swapping it for another uploaded image. */
export function useProfilePhoto() {
  const { data: profile } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();
  const { updateUserProfile } = useSettings();
  const { isLocked, run } = useToastAction();

  return {
    avatar: profile?.avatar ?? null,
    isSaving: isLocked,
    setPhoto: (image: UserImage) => {
      const avatar = getImageUrlFromLibrary(image);
      return run(
        async () => {
          await updateProfile({ avatar }).unwrap();
          updateUserProfile({ avatar });
        },
        {
          success: 'This is your photo now',
          error: 'Could not change your photo',
        },
      );
    },
  };
}
