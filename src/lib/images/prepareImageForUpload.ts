import {
  IMAGE_UPLOAD_MAX_BYTES,
  IMAGE_UPLOAD_MAX_DIMENSION,
  IMAGE_UPLOAD_QUALITY,
} from '@/lib/images/imageResponse';
import {
  assertImageFileBasics,
  assertSafeImageBytes,
  isHeicLikeFile,
  sanitizeImageFileName,
  type ImageUploadProgress,
} from '@/lib/images/imageUploadValidation';

export type PreparedImageUpload = {
  file: File;
  width: number;
  height: number;
  originalBytes: number;
  preparedBytes: number;
  convertedFromHeic: boolean;
  outputFormat: 'image/webp' | 'image/jpeg';
};

type ProgressCallback = (progress: ImageUploadProgress) => void;

function report(
  onProgress: ProgressCallback | undefined,
  stage: ImageUploadProgress['stage'],
  percent: number,
  label: string,
) {
  onProgress?.({ stage, percent, label });
}

async function convertHeicToRasterBlob(file: File): Promise<Blob> {
  try {
    const { heicTo } = await import('heic-to');
    const result = await heicTo({
      blob: file,
      type: 'image/jpeg',
      quality: 0.92,
    });
    if (result instanceof Blob) return result;
  } catch {
    // Fall through to heic2any.
  }

  const mod = await import('heic2any');
  const heic2any =
    (mod as { default?: unknown }).default ??
    (mod as unknown as (options: {
      blob: Blob;
      toType?: string;
      quality?: number;
    }) => Promise<Blob | Blob[]>);
  if (typeof heic2any !== 'function') {
    throw new Error('Could not convert HEIC image.');
  }
  const result = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.92,
  });
  const blob = Array.isArray(result) ? result[0] : result;
  if (!(blob instanceof Blob)) {
    throw new Error('Could not convert HEIC image.');
  }
  return blob;
}

function loadImageElement(source: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(source);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image. File may be corrupt or unsupported.'));
    };
    image.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode image.'));
          return;
        }
        resolve(blob);
      },
      type,
      quality,
    );
  });
}

async function encodePreferred(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<{ blob: Blob; mime: 'image/webp' | 'image/jpeg'; ext: string }> {
  // Prefer WebP for quality/size; Safari may silently return PNG — detect and fall back.
  const webpBlob = await canvasToBlob(canvas, 'image/webp', quality);
  if (webpBlob.type === 'image/webp') {
    return { blob: webpBlob, mime: 'image/webp', ext: 'webp' };
  }

  const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', quality);
  return { blob: jpegBlob, mime: 'image/jpeg', ext: 'jpg' };
}

/**
 * Validate → (HEIC convert) → resize → WebP (JPEG fallback) before upload.
 * Rejects SVG / script polyglots and non-image payloads.
 */
export async function prepareImageForUpload(
  file: File,
  options?: {
    maxBytes?: number;
    maxDimension?: number;
    quality?: number;
    onProgress?: ProgressCallback;
  },
): Promise<PreparedImageUpload> {
  const maxBytes = options?.maxBytes ?? IMAGE_UPLOAD_MAX_BYTES;
  const maxDimension = options?.maxDimension ?? IMAGE_UPLOAD_MAX_DIMENSION;
  const quality = options?.quality ?? Math.max(IMAGE_UPLOAD_QUALITY, 0.9);
  const onProgress = options?.onProgress;

  report(onProgress, 'validating', 5, 'Validating file…');
  assertImageFileBasics(file, maxBytes);
  await assertSafeImageBytes(file);

  const convertedFromHeic = isHeicLikeFile(file);
  let decodeSource: Blob = file;

  if (convertedFromHeic) {
    report(onProgress, 'converting', 20, 'Converting HEIC…');
    decodeSource = await convertHeicToRasterBlob(file);
    report(onProgress, 'converting', 40, 'HEIC converted');
  } else {
    report(onProgress, 'converting', 25, 'Preparing image…');
  }

  report(onProgress, 'compressing', 50, 'Encoding WebP…');
  const image = await loadImageElement(decodeSource);
  const longest = Math.max(image.naturalWidth, image.naturalHeight);
  if (!longest) {
    throw new Error('Could not read image dimensions.');
  }

  const scale = longest > maxDimension ? maxDimension / longest : 1;
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available in this browser.');

  // Preserve alpha for WebP; white underlay only when falling back to JPEG later.
  context.clearRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  let qualityAttempt = quality;
  let encoded = await encodePreferred(canvas, qualityAttempt);

  while (encoded.blob.size > maxBytes && qualityAttempt > 0.7) {
    qualityAttempt = Math.max(0.7, qualityAttempt - 0.05);
    report(
      onProgress,
      'compressing',
      60,
      `Compressing… ${Math.round(qualityAttempt * 100)}%`,
    );

    if (encoded.mime === 'image/jpeg') {
      // Opaque underlay for JPEG.
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
    }

    encoded = await encodePreferred(canvas, qualityAttempt);
  }

  if (encoded.blob.size > maxBytes) {
    throw new Error(
      `Compressed image is still ${(encoded.blob.size / (1024 * 1024)).toFixed(1)}MB. Max upload size is 15MB.`,
    );
  }

  // Final content sniff on encoded bytes.
  const preparedFileProbe = new File([encoded.blob], `probe.${encoded.ext}`, {
    type: encoded.mime,
  });
  await assertSafeImageBytes(preparedFileProbe);

  const safeBase = sanitizeImageFileName(file.name).replace(/\.[^.]+$/, '') || 'image';
  const prepared = new File([encoded.blob], `${safeBase}.${encoded.ext}`, {
    type: encoded.mime,
    lastModified: Date.now(),
  });

  report(onProgress, 'compressing', 70, 'Ready to upload');

  return {
    file: prepared,
    width,
    height,
    originalBytes: file.size,
    preparedBytes: prepared.size,
    convertedFromHeic,
    outputFormat: encoded.mime,
  };
}
