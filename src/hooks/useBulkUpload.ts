'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import {
  formatBulkUploadResult,
  getBulkUploadExampleJson,
  parseBulkUploadJson,
  validateBulkUploadPayload,
} from '@/lib/code/bulkUpload';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import { useBulkUploadQuestionsMutation } from '@/lib/services/problemsApi';

/** Adding many questions at once from pasted JSON. */
export function useBulkUpload() {
  const { showToast } = useToast();
  const [bulkUpload, { isLoading }] = useBulkUploadQuestionsMutation();
  const [jsonText, setJsonText] = useState(getBulkUploadExampleJson());
  const [errors, setErrors] = useState<string[]>([]);
  const [uploadResult, setUploadResult] = useState<string | null>(null);

  function loadExample() {
    setJsonText(getBulkUploadExampleJson());
    setErrors([]);
    setUploadResult(null);
  }

  function formatJson() {
    const { data, parseError } = parseBulkUploadJson(jsonText);
    if (parseError || !data) {
      setErrors([parseError ?? 'Unable to format JSON.']);
      return;
    }

    setJsonText(JSON.stringify(data, null, 2));
    setErrors([]);
  }

  async function upload() {
    setErrors([]);
    setUploadResult(null);

    const { data, parseError } = parseBulkUploadJson(jsonText);
    if (parseError || !data) {
      setErrors([parseError ?? 'Invalid JSON.']);
      return;
    }

    const validation = validateBulkUploadPayload(data);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    try {
      const result = await bulkUpload(validation.payload).unwrap();
      const summary = formatBulkUploadResult(result);
      setUploadResult(summary);
      showToast('Bulk upload completed successfully.');
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        'Bulk upload failed. Please try again.',
      );
      setErrors([message]);
      showToast(message, 'error');
    }
  }

  return {
    jsonText,
    setJsonText: (value: string) => {
      setJsonText(value);
      setErrors([]);
      setUploadResult(null);
    },
    errors,
    uploadResult,
    isLoading,
    loadExample,
    formatJson,
    upload,
  };
}
