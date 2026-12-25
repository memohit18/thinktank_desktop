'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './phoneAuth.module.css';

/** Where the four tiles stand. Each layout lives in phoneAuth.module.css. */
export type TileLayout =
  | 'offstage'
  | 'welcome'
  | 'signin'
  | 'signup'
  | 'restore'
  | 'home';

type AuthTilesProps = {
  layout: TileLayout;
  /** Closes the shutters while a hidden password is being typed. */
  shut?: boolean;
  /** Knocks the tiles out of line after a failed sign-in. */
  fallen?: boolean;
  /** One flag per tile; unlit tiles are grey. */
  lit?: readonly boolean[];
  /** Characters typed so far. Each change makes the next tile hop. */
  typed?: number;
};

/** One tile per area, in bottom bar order: Fitness, Career, Code, Design. */
const TILE_ART = [
  <>
    <circle cx="50" cy="50" r="40" opacity=".18" />
    <circle className={styles.lap} cx="50" cy="50" r="40" />
    <path d="M38 50h24M34 40v20M66 40v20" />
  </>,
  <>
    <rect x="24" y="14" width="52" height="30" rx="9" opacity=".3" />
    <g className={styles.card}>
      <rect x="12" y="38" width="76" height="50" rx="12" fill="var(--tile)" />
      <path className={styles.tick} d="M36 63l10 10 19-20" />
    </g>
  </>,
  <>
    <path className={styles.lt} d="M32 26L10 50l22 24" />
    <path className={styles.gt} d="M68 26l22 24-22 24" />
    <path className={styles.cursor} d="M50 34v32" />
  </>,
  <>
    <path d="M26 26H74V74" opacity=".3" />
    <rect x="10" y="10" width="32" height="32" rx="9" fill="var(--tile)" />
    <rect x="58" y="58" width="32" height="32" rx="9" fill="var(--tile)" />
    <circle cx="74" cy="26" r="12" fill="var(--tile)" />
    <circle className={styles.dot} r="7" />
  </>,
];

const RESTORE_STEP_MS = 750;

/** The moving tiles behind every phone sign-in step. Decorative only. */
export default function AuthTiles({
  layout,
  shut = false,
  fallen = false,
  lit,
  typed = 0,
}: AuthTilesProps) {
  const tilesRef = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (layout !== 'restore') return;
    const timer = window.setInterval(
      () => setTurn((current) => current + 1),
      RESTORE_STEP_MS,
    );
    return () => window.clearInterval(timer);
  }, [layout]);

  useEffect(() => {
    if (!typed) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    tilesRef.current?.children[typed % TILE_ART.length]
      .querySelector('svg')
      ?.animate(
        { transform: ['none', 'translateY(-14%) scale(1.08)', 'none'] },
        { duration: 340, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      );
  }, [typed]);

  return (
    <div
      ref={tilesRef}
      aria-hidden
      className={styles.tiles}
      data-layout={layout}
      data-shut={shut || undefined}
      data-fallen={fallen || undefined}
    >
      {TILE_ART.map((art, index) => (
        <div
          key={index}
          className={styles.tile}
          data-off={lit?.[index] === false || undefined}
          data-spot={
            layout === 'restore' ? (index + turn) % TILE_ART.length : undefined
          }
        >
          <svg viewBox="0 0 100 100">{art}</svg>
          <span className={styles.shutter} />
        </div>
      ))}
    </div>
  );
}
