import { isHeicLikeFile } from '@/lib/images/imageUploadValidation';

function canDecodeWithImg(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth > 0 && image.naturalHeight > 0);
    image.onerror = () => resolve(false);
    image.src = url;
  });
}

async function bitmapToJpegBlob(bitmap: ImageBitmap): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable for HEIC preview');
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.85);
  });
  if (!blob) throw new Error('Failed to encode HEIC preview');
  return blob;
}

async function convertHeicWithHeicTo(file: File): Promise<Blob> {
  const mod = await import('heic-to');
  const heicTo = mod.heicTo;
  if (typeof heicTo !== 'function') {
    throw new Error('heic-to is unavailable');
  }
  const result = await heicTo({
    blob: file,
    type: 'image/jpeg',
    quality: 0.85,
  });
  if (result instanceof Blob) return result;
  if (typeof ImageBitmap !== 'undefined' && result instanceof ImageBitmap) {
    return bitmapToJpegBlob(result);
  }
  throw new Error('HEIC conversion returned an invalid result');
}

async function convertHeicWithHeic2Any(file: File): Promise<Blob> {
  const mod = await import('heic2any');
  const heic2any =
    (mod as { default?: unknown }).default ??
    (mod as unknown as (options: {
      blob: Blob;
      toType?: string;
      quality?: number;
    }) => Promise<Blob | Blob[]>);

  if (typeof heic2any !== 'function') {
    throw new Error('heic2any is unavailable');
  }

  const result = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.85,
  });
  const blob = Array.isArray(result) ? result[0] : result;
  if (!(blob instanceof Blob)) {
    throw new Error('HEIC conversion returned an invalid blob');
  }
  return blob;
}

/**
 * Build a browser-displayable object URL for any selected image,
 * including HEIC/HEIF (converted to JPEG for Chrome/Firefox).
 */
export async function createImagePreviewUrl(file: File): Promise<string> {
  // Safari / some browsers can decode HEIC natively.
  const nativeUrl = URL.createObjectURL(file);
  if (await canDecodeWithImg(nativeUrl)) {
    return nativeUrl;
  }
  URL.revokeObjectURL(nativeUrl);

  if (!isHeicLikeFile(file)) {
    throw new Error('This browser cannot preview that image format.');
  }

  let jpeg: Blob | null = null;
  let lastError: unknown;

  try {
    jpeg = await convertHeicWithHeicTo(file);
  } catch (error) {
    lastError = error;
  }

  if (!jpeg) {
    try {
      jpeg = await convertHeicWithHeic2Any(file);
    } catch (error) {
      lastError = error;
    }
  }

  if (!jpeg) {
    const detail =
      lastError instanceof Error ? lastError.message : 'Unknown conversion error';
    throw new Error(`Could not preview HEIC (${detail})`);
  }

  return URL.createObjectURL(jpeg);
}
