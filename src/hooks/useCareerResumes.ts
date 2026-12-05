'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import {
  CAREER_RESUME_ACCEPT,
  CAREER_RESUME_MAX_BYTES,
} from '@/lib/career/constants';
import type {
  ResumeEnhanceDraft,
  ResumeEnhancePreview,
} from '@/lib/career/types';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useDeleteCareerResumeMutation,
  useExportEnhanceCareerResumeMutation,
  useGetCareerResumesQuery,
  usePreviewEnhanceCareerResumeMutation,
  useSetDefaultCareerResumeMutation,
} from '@/lib/services/careerApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';
import { getValidAccessToken } from '@/lib/auth/refreshToken';
import { uploadFileChunked } from '@/lib/uploads/chunkedR2Upload';

export function useCareerResumes() {
  const { showToast } = useToast();
  const resumesQuery = useGetCareerResumesQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const [setDefault, setDefaultState] = useSetDefaultCareerResumeMutation();
  const [deleteResume, deleteState] = useDeleteCareerResumeMutation();
  const [previewEnhance, previewState] = usePreviewEnhanceCareerResumeMutation();
  const [exportEnhance, exportState] = useExportEnhanceCareerResumeMutation();
  const [isUploading, setIsUploading] = useState(false);

  async function upload(file: File, title?: string) {
    if (file.size > CAREER_RESUME_MAX_BYTES) {
      showToast('CV PDF must be 15MB or smaller', 'error');
      return false;
    }

    const lower = file.name.toLowerCase();
    const allowed =
      lower.endsWith('.pdf') || file.type === 'application/pdf';

    if (!allowed) {
      showToast('Only PDF CVs are accepted', 'error');
      return false;
    }

    const hadExisting = (resumesQuery.data?.length ?? 0) > 0;
    setIsUploading(true);

    try {
      const pdfFile =
        file.type === 'application/pdf'
          ? file
          : new File([file], file.name.toLowerCase().endsWith('.pdf')
              ? file.name
              : `${file.name}.pdf`, {
              type: 'application/pdf',
              lastModified: file.lastModified,
            });

      const uploaded = await uploadFileChunked({
        file: pdfFile,
        category: 'general',
        purpose: 'resume',
      });

      const token = await getValidAccessToken();
      const response = await fetch('/api/career/resumes/ingest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          uploadId: uploaded.uploadId,
          ...(title?.trim() ? { title: title.trim() } : {}),
        }),
        cache: 'no-store',
      });

      if (!response.ok) {
        let message = hadExisting
          ? 'Could not replace CV'
          : 'Could not upload CV';
        try {
          const payload = (await response.json()) as { message?: string };
          if (payload?.message) message = payload.message;
        } catch {
          // ignore
        }
        throw new Error(message);
      }

      await resumesQuery.refetch();
      showToast(hadExisting ? 'CV replaced' : 'CV uploaded', 'success');
      return true;
    } catch (error) {
      showToast(
        getApiErrorMessage(
          error,
          hadExisting ? 'Could not replace CV' : 'Could not upload CV',
        ),
        'error',
      );
      return false;
    } finally {
      setIsUploading(false);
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

  async function preview(
    resumeId: string,
    context: string,
  ): Promise<ResumeEnhancePreview | null> {
    try {
      const result = await previewEnhance({
        resumeId,
        context,
      }).unwrap();
      showToast('Draft ready — review beside your current PDF', 'success');
      return result;
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Could not preview updated CV'),
        'error',
      );
      return null;
    }
  }

  async function exportDraft(
    resumeId: string,
    draft: ResumeEnhanceDraft,
    title?: string,
  ) {
    try {
      const resume = await exportEnhance({
        resumeId,
        draft,
        title,
      }).unwrap();
      showToast('ATS PDF exported — preview updated', 'success');
      return resume;
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Could not export CV PDF'),
        'error',
      );
      return null;
    }
  }

  return {
    resumes: resumesQuery.data ?? [],
    accept: CAREER_RESUME_ACCEPT,
    isLoading: resumesQuery.isLoading,
    isError: resumesQuery.isError,
    isMutating:
      isUploading ||
      setDefaultState.isLoading ||
      deleteState.isLoading ||
      previewState.isLoading ||
      exportState.isLoading,
    isUploading,
    isPreviewing: previewState.isLoading,
    isExporting: exportState.isLoading,
    refetch: resumesQuery.refetch,
    upload,
    makeDefault,
    remove,
    preview,
    exportDraft,
  };
}
