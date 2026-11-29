import { getValidAccessToken } from '@/lib/auth/refreshToken';

export type ChunkedUploadPurpose =
  | 'progress'
  | 'image'
  | 'resume'
  | 'general';

export type ChunkedUploadCategory =
  | 'avatar'
  | 'physique'
  | 'progress'
  | 'general';

export type ChunkedUploadProgress = {
  percent: number;
  label: string;
  loadedBytes: number;
  totalBytes: number;
};

export type ChunkedUploadResult = {
  uploadId: string;
  key: string;
  fileUrl: string;
  size: number;
  mimeType: string;
  purpose: ChunkedUploadPurpose;
  category: string;
  photoType: string | null;
  fileName: string;
};

type InitResponse = {
  uploadId: string;
  key: string;
  fileUrl: string;
  mode: 'single' | 'multipart';
  transport?: 'proxy' | 'direct';
  partSize: number;
  partCount: number;
  uploadUrl?: string;
  multipartUploadId?: string;
  expiresIn?: number;
};

type ProxyChunkResponse = {
  partNumber: number;
  etag: string;
  bytes: number;
};

type ApiEnvelope<T> = {
  data?: T;
  message?: string;
  error?: string;
};

const PART_CONCURRENCY = 3;

function unwrapData<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as ApiEnvelope<T>).data as T;
  }
  return payload as T;
}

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

async function apiJson<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<T> {
  const token = await getValidAccessToken();
  const response = await fetch(`/api${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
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
      readErrorMessage(payload, `Request failed (${response.status})`),
    );
  }

  return unwrapData<T>(payload);
}

/**
 * Same-origin multipart POST to Nest → R2. Avoids browser CORS on
 * Cloudflare R2 presigned URLs.
 */
function proxyChunk(
  uploadId: string,
  partNumber: number,
  blob: Blob,
  fileName: string,
  onProgress?: (loaded: number, total: number) => void,
): Promise<ProxyChunkResponse> {
  return new Promise((resolve, reject) => {
    void (async () => {
      try {
        const token = await getValidAccessToken();
        const form = new FormData();
        form.append('uploadId', uploadId);
        form.append('partNumber', String(partNumber));
        form.append('file', blob, fileName || 'chunk.bin');

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/uploads/chunked/proxy');
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }

        xhr.upload.onprogress = (event) => {
          if (!event.lengthComputable || !onProgress) return;
          onProgress(event.loaded, event.total);
        };

        xhr.onload = () => {
          let payload: unknown = null;
          try {
            payload = JSON.parse(xhr.responseText || 'null');
          } catch {
            payload = null;
          }

          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(unwrapData<ProxyChunkResponse>(payload));
            return;
          }
          reject(
            new Error(
              readErrorMessage(
                payload,
                `Storage upload failed (${xhr.status})`,
              ),
            ),
          );
        };
        xhr.onerror = () =>
          reject(new Error('Network error while uploading chunk'));
        xhr.onabort = () => reject(new Error('Upload cancelled'));
        xhr.send(form);
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    })();
  });
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;

  async function run() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index], index);
    }
  }

  const runners = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => run(),
  );
  await Promise.all(runners);
  return results;
}

/**
 * Single upload path for the app: small files use one proxied PUT,
 * larger files use parallel multipart parts through the API → R2.
 * Folder-path image deletes stay on DELETE /images/by-path separately.
 */
export async function uploadFileChunked(options: {
  file: File;
  category: ChunkedUploadCategory;
  purpose: ChunkedUploadPurpose;
  photoType?: 'front' | 'side' | 'back';
  onProgress?: (progress: ChunkedUploadProgress) => void;
}): Promise<ChunkedUploadResult> {
  const { file, category, purpose, photoType, onProgress } = options;
  const totalBytes = file.size;

  const report = (percent: number, label: string, loadedBytes: number) => {
    onProgress?.({
      percent: Math.max(0, Math.min(99, Math.round(percent))),
      label,
      loadedBytes,
      totalBytes,
    });
  };

  report(2, 'Starting upload…', 0);

  const init = await apiJson<InitResponse>('/uploads/chunked/init', {
    fileName: file.name,
    contentType: file.type || 'application/octet-stream',
    size: file.size,
    category,
    purpose,
    photoType,
  });

  const parts: Array<{ partNumber: number; etag: string }> = [];

  if (init.mode === 'single') {
    report(8, 'Uploading…', 0);
    const uploaded = await proxyChunk(
      init.uploadId,
      1,
      file,
      file.name,
      (loaded, total) => {
        const pct = 8 + (loaded / Math.max(total, 1)) * 82;
        report(pct, 'Uploading…', loaded);
      },
    );
    parts.push({ partNumber: 1, etag: uploaded.etag || '"single"' });
  } else {
    const partSize = init.partSize;
    const partNumbers = Array.from(
      { length: init.partCount },
      (_, index) => index + 1,
    );
    const loadedByPart = new Array<number>(init.partCount).fill(0);

    const bump = () => {
      const loaded = loadedByPart.reduce((sum, value) => sum + value, 0);
      const pct = 8 + (loaded / Math.max(totalBytes, 1)) * 82;
      report(pct, `Uploading parts…`, loaded);
    };

    const uploadedParts = await mapPool(
      partNumbers,
      PART_CONCURRENCY,
      async (partNumber) => {
        const start = (partNumber - 1) * partSize;
        const end = Math.min(start + partSize, file.size);
        const blob = file.slice(start, end);

        const uploaded = await proxyChunk(
          init.uploadId,
          partNumber,
          blob,
          `${file.name}.part${partNumber}`,
          (loaded) => {
            loadedByPart[partNumber - 1] = loaded;
            bump();
          },
        );
        loadedByPart[partNumber - 1] = blob.size;
        bump();
        return { partNumber, etag: uploaded.etag };
      },
    );
    parts.push(...uploadedParts);
  }

  report(92, 'Finalizing…', totalBytes);
  await apiJson('/uploads/chunked/complete', {
    uploadId: init.uploadId,
    parts,
  });

  report(100, 'Uploaded', totalBytes);

  return {
    uploadId: init.uploadId,
    key: init.key,
    fileUrl: init.fileUrl,
    size: file.size,
    mimeType: file.type || 'application/octet-stream',
    purpose,
    category,
    photoType: photoType ?? null,
    fileName: file.name,
  };
}

export async function abortChunkedUpload(uploadId: string) {
  try {
    await apiJson('/uploads/chunked/abort', { uploadId });
  } catch {
    // best effort
  }
}
