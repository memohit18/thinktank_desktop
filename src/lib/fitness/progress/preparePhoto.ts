import { prepareImageForUpload } from '@/lib/images/prepareImageForUpload';

/** The live web server takes 1 MB at once, and a set has up to three photos. */
const MAX_BYTES = 320_000;

/** From the size the server keeps down to one that fits even a grainy photo. */
const SIZES = [
  { maxDimension: 1280, quality: 0.82 },
  { maxDimension: 1280, quality: 0.7 },
  { maxDimension: 1024, quality: 0.65 },
  { maxDimension: 800, quality: 0.6 },
];

export async function prepareProgressPhoto(file: File): Promise<File> {
  let photo = file;
  for (const size of SIZES) {
    photo = (await prepareImageForUpload(photo, size)).file;
    if (photo.size <= MAX_BYTES) break;
  }
  return photo;
}
