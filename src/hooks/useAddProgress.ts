'use client';

import { useCallback, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useAddProgressEntryMutation,
  useCheckProgressPhotosMutation,
  useDeleteProgressPhotosMutation,
  useSaveProgressPhotosMutation,
} from '@/lib/services/progressApi';
import { prepareProgressPhoto } from '@/lib/fitness/progress/preparePhoto';
import type {
  AddProgressPayload,
  SaveProgressPhotosPayload,
} from '@/lib/fitness/progress/types';

export function useAddProgress() {
  const { showToast } = useToast();
  const [addProgress, addState] = useAddProgressEntryMutation();
  const [savePhotos, savePhotosState] = useSaveProgressPhotosMutation();
  const [deletePhotos, deletePhotosState] = useDeleteProgressPhotosMutation();
  const [checkPhotos, checkPhotosState] = useCheckProgressPhotosMutation();
  const [isPreparing, setIsPreparing] = useState(false);

  const save = useCallback(
    async (payload: AddProgressPayload) => {
      try {
        const entry = await addProgress(payload).unwrap();
        showToast('Progress logged successfully.');
        return entry;
      } catch (error) {
        showToast(
          getApiErrorMessage(error, 'Failed to save progress entry.'),
          'error',
        );
        return null;
      }
    },
    [addProgress, showToast],
  );

  const uploadPhotoSet = useCallback(
    async (files: SaveProgressPhotosPayload) => {
      setIsPreparing(true);
      try {
        // Phone photos are large and often HEIC, which browsers do not show.
        const prepared: SaveProgressPhotosPayload = {};
        for (const angle of ['front', 'side', 'back'] as const) {
          const file = files[angle];
          if (!file) continue;
          prepared[angle] = await prepareProgressPhoto(file);
        }
        const saved = await savePhotos(prepared).unwrap();
        showToast('Progress photos saved.');
        return saved;
      } catch (error) {
        showToast(
          getApiErrorMessage(error, 'Failed to upload progress photos.'),
          'error',
        );
        return null;
      } finally {
        setIsPreparing(false);
      }
    },
    [savePhotos, showToast],
  );

  const checkPhotoSet = useCallback(
    async (id: string) => {
      try {
        await checkPhotos(id).unwrap();
        return true;
      } catch (error) {
        showToast(
          getApiErrorMessage(error, 'Could not check these photos.'),
          'error',
        );
        return false;
      }
    },
    [checkPhotos, showToast],
  );

  const removePhotoSet = useCallback(
    async (id: string) => {
      try {
        await deletePhotos(id).unwrap();
        showToast('Progress photos deleted.');
        return true;
      } catch (error) {
        showToast(
          getApiErrorMessage(error, 'Failed to delete progress photos.'),
          'error',
        );
        return false;
      }
    },
    [deletePhotos, showToast],
  );

  return {
    save,
    uploadPhotoSet,
    checkPhotoSet,
    removePhotoSet,
    isSaving: addState.isLoading,
    isUploading: isPreparing || savePhotosState.isLoading,
    /** The set the AI is looking at. */
    checkingPhotosId: checkPhotosState.isLoading
      ? (checkPhotosState.originalArgs ?? null)
      : null,
    isDeletingPhotos: deletePhotosState.isLoading,
  };
}
