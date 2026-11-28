'use client';

import { useToast } from '@/components/ui/Toast';
import {
  CAREER_RESUME_ACCEPT,
  CAREER_RESUME_MAX_BYTES,
} from '@/lib/career/constants';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useDeleteCareerResumeMutation,
  useGetCareerResumesQuery,
  useSetDefaultCareerResumeMutation,
  useUploadCareerResumeMutation,
} from '@/lib/services/careerApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

export function useCareerResumes() {
  const { showToast } = useToast();
  const resumesQuery = useGetCareerResumesQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const [uploadResume, uploadState] = useUploadCareerResumeMutation();
  const [setDefault, setDefaultState] = useSetDefaultCareerResumeMutation();
  const [deleteResume, deleteState] = useDeleteCareerResumeMutation();

  async function upload(file: File, title?: string) {
    if (file.size > CAREER_RESUME_MAX_BYTES) {
      showToast('CV PDF must be 10MB or smaller', 'error');
      return false;
    }

    const lower = file.name.toLowerCase();
    const allowed =
      lower.endsWith('.pdf') || file.type === 'application/pdf';

    if (!allowed) {
      showToast('Only PDF CVs are accepted', 'error');
      return false;
    }

    try {
      await uploadResume({ file, title }).unwrap();
      showToast('CV uploaded', 'success');
      return true;
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Could not upload CV'),
        'error',
      );
      return false;
    }
  }

  async function makeDefault(resumeId: string) {
    try {
      await setDefault(resumeId).unwrap();
      showToast('Default CV updated', 'success');
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Could not set default CV'),
        'error',
      );
    }
  }

  async function remove(resumeId: string) {
    try {
      await deleteResume(resumeId).unwrap();
      showToast('CV removed', 'success');
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Could not remove CV'),
        'error',
      );
    }
  }

  return {
    resumes: resumesQuery.data ?? [],
    accept: CAREER_RESUME_ACCEPT,
    isLoading: resumesQuery.isLoading,
    isError: resumesQuery.isError,
    isMutating:
      uploadState.isLoading ||
      setDefaultState.isLoading ||
      deleteState.isLoading,
    isUploading: uploadState.isLoading,
    refetch: resumesQuery.refetch,
    upload,
    makeDefault,
    remove,
  };
}
