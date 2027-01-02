import type { ReactNode } from 'react';
import type { HomeEquipment } from '@/lib/fitness/types';

/** Line drawings, since the icon set only has a dumbbell. */
const DRAWINGS: Record<HomeEquipment, ReactNode> = {
  dumbbells: (
    <>
      <path d="M18 24h12" />
      <rect x="12" y="14" width="6" height="20" rx="2.5" />
      <rect x="30" y="14" width="6" height="20" rx="2.5" />
      <path d="M8 19v10M40 19v10" />
    </>
  ),
  bench: (
    <>
      <rect x="6" y="19" width="36" height="6" rx="3" />
      <path d="M12 25v13M36 25v13M8 38h8M32 38h8" />
    </>
  ),
  barbell: (
    <>
      <path d="M3 24h42" />
      <rect x="8" y="12" width="5" height="24" rx="2.5" />
      <rect x="35" y="12" width="5" height="24" rx="2.5" />
      <path d="M17 18v12M31 18v12" />
    </>
  ),
  curl_rod: (
    <>
      <path d="M3 24h12l4-4 5 8 5-8 4 4h12" />
      <rect x="8" y="16" width="4" height="16" rx="2" />
      <rect x="36" y="16" width="4" height="16" rx="2" />
    </>
  ),
  kettlebell: (
    <>
      <path d="M17 21l2-9a3 3 0 0 1 3-2h4a3 3 0 0 1 3 2l2 9" />
      <path d="M16 38a11.5 11.5 0 1 1 16 0z" />
    </>
  ),
  pull_up_bar: (
    <>
      <path d="M4 13h40M10 13V6M38 13V6" />
      <path d="M17 10v7M31 10v7" />
      <path d="M17 17c0 9 3 9 3 15M31 17c0 9-3 9-3 15" />
      <circle cx="24" cy="21" r="3.5" />
      <path d="M20 32v9M28 32v9" />
    </>
  ),
  dip_bars: (
    <>
      <path d="M5 14h13M30 14h13" strokeWidth="4.5" />
      <path d="M14 14v26M34 14v26M14 32h20M8 40h12M28 40h12" />
    </>
  ),
  resistance_bands: (
    <>
      <rect x="5" y="9" width="6" height="12" rx="3" />
      <rect x="37" y="27" width="6" height="12" rx="3" />
      <path d="M8 21c0 20 15 18 16 3S40 7 40 27" />
    </>
  ),
  treadmill: (
    <>
      <path d="M6 38h30l6-3M36 38l4-26h-9" />
      <circle cx="20" cy="9" r="3.5" />
      <path d="M19 16l-2 9 6 4v6M17 25l-3 5-6 1M18 17l6 5 4-2M18 17l-6 3-1 4" />
    </>
  ),
  yoga_mat: (
    <>
      <circle cx="13" cy="30" r="8" />
      <circle cx="13" cy="30" r="2.5" />
      <path d="M13 38h30V22H13" />
    </>
  ),
};

export default function EquipmentIcon({ item }: { item: HomeEquipment }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className="size-11"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {DRAWINGS[item]}
    </svg>
  );
}
