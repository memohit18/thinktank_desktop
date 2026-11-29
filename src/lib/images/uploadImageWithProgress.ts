import { getValidAccessToken } from '@/lib/auth/refreshToken';
import {
  isValidImageType,
  normalizeImageType,
} from '@/lib/images/imageResponse';
import {
  uploadFileChunked,
  type ChunkedUploadProgress,
} from '@/lib/uploads/chunkedR2Upload';

type UploadImageWithProgressOptions = {
  file: File;
  type: string;
  idempotencyKey: string;
  onProgress?: (percent: number, label?: string) => void;
};

function readErrorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== 'object') return fallback;
  const record = payload as Record<string, unknown>;
  if (typeof record.message === 'string' && record.message.trim()) {
    return record.message;
  }
  if (typeof record.error === 'string' && record.error.trim()) {
    return record.error;
  }
  return fallback;
}

/**
 * Single image upload path: chunked R2 upload → POST /images/ingest.
 * Replaces direct multipart POST /images from the browser.
 */
export async function uploadImageWithProgress(
  options: UploadImageWithProgressOptions,
): Promise<unknown> {
  const type = normalizeImageType(options.type);
  if (!isValidImageType(type)) {
    throw new Error(
      'Type must be lowercase letters, numbers, _ or - (e.g. profile).',
    );
  }

  if (!(options.file instanceof File) || !options.file.size) {
    throw new Error('Image file is required.');
  }

  const mime = (options.file.type || '').toLowerCase();
  if (mime && !mime.startsWith('image/')) {
    throw new Error('Only image uploads are allowed.');
  }
  if (mime === 'image/svg+xml') {
    throw new Error('SVG uploads are not allowed.');
  }

  const mapChunkProgress = (progress: ChunkedUploadProgress) => {
    // Reserve 0–78% for R2 transfer, 78–100% for ingest.
    const mapped = Math.round((progress.percent / 100) * 78);
    options.onProgress?.(mapped, progress.label);
  };

  const uploaded = await uploadFileChunked({
    file: options.file,
    category: type === 'profile' || type === 'avatar' ? 'avatar' : 'general',
    purpose: 'image',
    onProgress: mapChunkProgress,
  });

  options.onProgress?.(82, 'Processing image…');

  const token = await getValidAccessToken();
  const response = await fetch('/api/images/ingest', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': options.idempotencyKey,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      uploadId: uploaded.uploadId,
      type,
    }),
    cache: 'no-store',
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(
      readErrorMessage(payload, `Ingest failed (${response.status})`),
    );
  }

  options.onProgress?.(100, 'Done');
  return payload;
}
