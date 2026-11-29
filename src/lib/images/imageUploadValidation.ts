import { IMAGE_UPLOAD_MAX_BYTES } from '@/lib/images/imageResponse';

/** Source formats we accept from the user (converted to WebP before upload). */
export const IMAGE_UPLOAD_ACCEPT =
  'image/*,.heic,.heif,image/heic,image/heif,image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/tiff';

const ALLOWED_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'webp',
  'avif',
  'gif',
  'bmp',
  'tif',
  'tiff',
  'heic',
  'heif',
]);

const ALLOWED_MIME_PREFIXES = ['image/'] as const;

/** Explicitly blocked — XSS / polyglot vectors. */
const BLOCKED_EXTENSIONS = new Set([
  'svg',
  'svgz',
  'html',
  'htm',
  'xhtml',
  'xml',
  'js',
  'mjs',
  'cjs',
  'ts',
  'tsx',
  'jsx',
  'php',
  'asp',
  'aspx',
  'jsp',
  'exe',
  'sh',
  'bat',
  'cmd',
  'ps1',
  'dll',
  'wasm',
]);

const BLOCKED_MIME = new Set([
  'image/svg+xml',
  'text/html',
  'application/javascript',
  'text/javascript',
  'application/x-javascript',
  'text/xml',
  'application/xml',
  'application/xhtml+xml',
]);

const DANGEROUS_SNIPPETS = [
  '<svg',
  '<!doctype',
  '<html',
  '<script',
  '<?php',
  'javascript:',
];

export type ImageUploadProgressStage =
  | 'validating'
  | 'converting'
  | 'compressing'
  | 'uploading'
  | 'done';

export type ImageUploadProgress = {
  stage: ImageUploadProgressStage;
  percent: number;
  label: string;
};

export function getFileExtension(fileName: string) {
  const base = fileName.split(/[/\\]/).pop() || '';
  const dot = base.lastIndexOf('.');
  if (dot <= 0 || dot === base.length - 1) return '';
  return base.slice(dot + 1).toLowerCase();
}

export function sanitizeImageFileName(fileName: string) {
  const base = (fileName.split(/[/\\]/).pop() || 'image')
    .replace(/[^\w.\-()+ ]+/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 120);
  const ext = getFileExtension(base);
  const stem = base.replace(/\.[^.]+$/, '') || 'image';
  const safeStem = stem.replace(/^\.+/, '') || 'image';
  return ext ? `${safeStem}.${ext}` : safeStem;
}

export function isHeicLikeFile(file: File) {
  const mime = (file.type || '').toLowerCase();
  const ext = getFileExtension(file.name);
  return (
    mime === 'image/heic' ||
    mime === 'image/heif' ||
    ext === 'heic' ||
    ext === 'heif'
  );
}

export function isLikelyImageFile(file: File) {
  const mime = (file.type || '').toLowerCase();
  const ext = getFileExtension(file.name);

  if (ext && BLOCKED_EXTENSIONS.has(ext)) return false;
  if (mime && BLOCKED_MIME.has(mime)) return false;
  if (ext && ALLOWED_EXTENSIONS.has(ext)) return true;
  if (!mime) return Boolean(ext && ALLOWED_EXTENSIONS.has(ext));
  return ALLOWED_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix));
}

/** Soft sniff of the first bytes for obvious non-image / XSS payloads. */
export async function assertSafeImageBytes(file: File) {
  const sampleSize = Math.min(512, file.size);
  if (sampleSize <= 0) {
    throw new Error('Empty file is not allowed.');
  }

  const buffer = await file.slice(0, sampleSize).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const head = new TextDecoder('utf-8', { fatal: false }).decode(bytes).toLowerCase();

  for (const snippet of DANGEROUS_SNIPPETS) {
    if (head.includes(snippet)) {
      throw new Error('File content is not a valid image.');
    }
  }

  // Known image signatures (loose — HEIC may start with ftyp box)
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8;
  const isGif =
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46;
  const isWebp =
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;
  const isBmp = bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d;

  let isFtypImage = false;
  if (bytes.length >= 12) {
    const box = String.fromCharCode(
      bytes[4],
      bytes[5],
      bytes[6],
      bytes[7],
    );
    if (box === 'ftyp') {
      const brand = String.fromCharCode(
        bytes[8],
        bytes[9],
        bytes[10],
        bytes[11],
      ).toLowerCase();
      isFtypImage = [
        'heic',
        'heix',
        'hevc',
        'hevx',
        'mif1',
        'msf1',
        'avif',
        'avis',
      ].some((b) => brand.includes(b) || brand.startsWith(b.slice(0, 3)));
    }
  }

  if (!(isPng || isJpeg || isGif || isWebp || isBmp || isFtypImage)) {
    // Allow TIFF / others that browsers can decode — final gate is decode success.
    if (!isHeicLikeFile(file) && !(file.type || '').startsWith('image/')) {
      throw new Error('Unrecognized image format.');
    }
  }
}

export function assertImageFileBasics(file: File, maxBytes = IMAGE_UPLOAD_MAX_BYTES) {
  if (!(file instanceof File)) {
    throw new Error('Invalid upload payload.');
  }
  if (!file.size) {
    throw new Error('Empty file is not allowed.');
  }
  // Allow larger source; compressed output must fit maxBytes.
  if (file.size > maxBytes * 2) {
    throw new Error(
      `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max source is ~${Math.round((maxBytes * 2) / (1024 * 1024))}MB.`,
    );
  }
  if (!isLikelyImageFile(file)) {
    throw new Error(
      'Unsupported file. Use JPEG, PNG, WebP, AVIF, GIF, BMP, TIFF, or HEIC.',
    );
  }
}
