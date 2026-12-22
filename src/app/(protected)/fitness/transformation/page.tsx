import type { Metadata } from 'next';
import { getFitnessPageTitle } from '@/lib/fitness/navConfig';

export const metadata: Metadata = { title: getFitnessPageTitle('transformation') };

/**
 * Rendered by RouteKeepAlive — keep this slot empty so the page stays mounted
 * across sidebar tab switches.
 */
export default function FitnessTransformationRoutePage() {
  return null;
}
