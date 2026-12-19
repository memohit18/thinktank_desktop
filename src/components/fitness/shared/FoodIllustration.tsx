import type { ReactNode } from 'react';
import {
  getFoodIllustrationKind,
  type FoodIllustrationKind,
} from '@/lib/fitness/foodIllustration';

type FoodIllustrationProps = {
  name?: string | null;
  category?: string | null;
  className?: string;
};

const STROKE = 'stroke-current';

function renderKind(kind: FoodIllustrationKind): ReactNode {
  switch (kind) {
    case 'egg':
      return (
        <>
          <ellipse cx="32" cy="55" rx="16" ry="3" className="fill-current opacity-10" />
          <path
            d="M32 8c-9 0-16 16-16 28a16 16 0 0 0 32 0C48 24 41 8 32 8Z"
            className={`fill-amber-50 ${STROKE}`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M24 30c1-5 3-9 6-12" className={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.4" fill="none" />
        </>
      );
    case 'rice':
      return (
        <>
          <path d="M22 26c2-8 8-12 10-12s8 4 10 12" className={`fill-amber-50 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M8 30h48c0 14-9 24-24 24S8 44 8 30Z" className={`fill-amber-100 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 38h32" className={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.3" />
          <circle cx="28" cy="22" r="1.5" className="fill-current opacity-40" />
          <circle cx="36" cy="20" r="1.5" className="fill-current opacity-40" />
          <circle cx="32" cy="25" r="1.5" className="fill-current opacity-40" />
        </>
      );
    case 'chicken':
      return (
        <>
          <path
            d="M40 10c9 0 14 8 11 16-2 6-8 9-13 9l-6 6-6-6 5-6c-2-7 1-19 9-19Z"
            className={`fill-orange-200 ${STROKE}`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M26 41 15 52" className={STROKE} strokeWidth="3" strokeLinecap="round" />
          <circle cx="12" cy="52" r="3.5" className={`fill-amber-50 ${STROKE}`} strokeWidth="2" />
          <circle cx="16" cy="56" r="3.5" className={`fill-amber-50 ${STROKE}`} strokeWidth="2" />
          <path d="M40 17c3 0 5 2 5 5" className={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.4" fill="none" />
        </>
      );
    case 'paneer':
      return (
        <>
          <path d="M8 34 22 28l14 6-14 6Z" className={`fill-amber-50 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M8 34v12l14 6V40Z" className={`fill-amber-100 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M22 40v12l14-6V34Z" className={`fill-amber-200 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M34 18 46 13l12 5-12 5Z" className={`fill-amber-50 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M34 18v10l12 5V23Z" className={`fill-amber-100 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M46 23v10l12-5V18Z" className={`fill-amber-200 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
        </>
      );
    case 'oats':
      return (
        <>
          <path d="M8 32h48c0 13-9 22-24 22S8 45 8 32Z" className={`fill-orange-100 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="32" cy="32" rx="24" ry="5" className={`fill-amber-100 ${STROKE}`} strokeWidth="2" />
          <circle cx="22" cy="31" r="2" className="fill-current opacity-40" />
          <circle cx="32" cy="33" r="2" className="fill-current opacity-40" />
          <circle cx="42" cy="31" r="2" className="fill-current opacity-40" />
          <path d="M24 24c0-4 3-4 3-8M34 24c0-4 3-4 3-8" className={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.4" fill="none" />
        </>
      );
    case 'milk':
      return (
        <>
          <path d="M18 12h28l-4 42a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3Z" className={`fill-slate-50 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 22h24l-2.5 32H22.5Z" className="fill-sky-100" opacity="0.8" />
          <path d="M18 12h28" className={STROKE} strokeWidth="2" strokeLinecap="round" />
          <path d="M26 30v14" className={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.3" />
        </>
      );
    case 'breakfast':
      return (
        <>
          <circle cx="32" cy="32" r="11" className={`fill-amber-200 ${STROKE}`} strokeWidth="2" />
          <path
            d="M32 8v8M32 48v8M8 32h8M48 32h8M15 15l6 6M43 43l6 6M49 15l-6 6M21 43l-6 6"
            className={STROKE}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      );
    case 'lunch':
      return (
        <>
          <circle cx="32" cy="32" r="22" className={`fill-orange-50 ${STROKE}`} strokeWidth="2" />
          <circle cx="32" cy="32" r="14" className={`fill-amber-100 ${STROKE}`} strokeWidth="2" opacity="0.8" />
          <path d="M26 28c2-3 5-4 8-3s4 5 2 8-6 4-9 2-2-5-1-7Z" className="fill-emerald-300" opacity="0.8" />
        </>
      );
    case 'snack':
      return (
        <>
          <circle cx="32" cy="32" r="22" className={`fill-amber-200 ${STROKE}`} strokeWidth="2" />
          <circle cx="24" cy="24" r="3" className="fill-current opacity-50" />
          <circle cx="39" cy="27" r="3" className="fill-current opacity-50" />
          <circle cx="28" cy="40" r="3" className="fill-current opacity-50" />
          <circle cx="42" cy="42" r="2.5" className="fill-current opacity-50" />
          <path d="M44 14a22 22 0 0 1 6 8" className={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.3" fill="none" />
        </>
      );
    case 'dinner':
      return (
        <>
          <circle cx="32" cy="34" r="22" className={`fill-orange-50 ${STROKE}`} strokeWidth="2" />
          <circle cx="32" cy="34" r="14" className={`fill-amber-100 ${STROKE}`} strokeWidth="2" opacity="0.8" />
          <path
            d="M50 8a9 9 0 1 0 6 14 7 7 0 0 1-6-14Z"
            className={`fill-amber-200 ${STROKE}`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </>
      );
    case 'vegetable':
      return (
        <>
          <path
            d="M12 52C10 28 24 10 52 12c2 28-12 44-40 40Z"
            className={`fill-emerald-200 ${STROKE}`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M12 52C26 38 36 28 46 18M30 34h10M24 42h8" className={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.6" fill="none" />
        </>
      );
    case 'fruit':
      return (
        <>
          <path
            d="M32 20c-6-5-18-3-18 12 0 12 8 22 14 22 3 0 3-1 4-1s1 1 4 1c6 0 14-10 14-22 0-15-12-17-18-12Z"
            className={`fill-red-300 ${STROKE}`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M32 20c0-5 1-9 4-12" className={STROKE} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M36 12c5-4 10-3 12-1-2 5-8 6-12 1Z" className={`fill-emerald-300 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
        </>
      );
    case 'grain':
      return (
        <>
          <path d="M32 58V24" className={STROKE} strokeWidth="2.5" strokeLinecap="round" />
          <g className={`fill-amber-200 ${STROKE}`} strokeWidth="2" strokeLinejoin="round">
            <ellipse cx="32" cy="12" rx="4" ry="7" />
            <ellipse cx="24" cy="22" rx="4" ry="7" transform="rotate(-35 24 22)" />
            <ellipse cx="40" cy="22" rx="4" ry="7" transform="rotate(35 40 22)" />
            <ellipse cx="24" cy="36" rx="4" ry="7" transform="rotate(-35 24 36)" />
            <ellipse cx="40" cy="36" rx="4" ry="7" transform="rotate(35 40 36)" />
          </g>
        </>
      );
    case 'protein':
      return (
        <>
          <path
            d="M6 32c8-12 20-16 30-12l10-8v10l-4 4 4 4v10L36 44C26 48 14 44 6 32Z"
            className={`fill-sky-200 ${STROKE}`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M52 32c4-3 6-6 6-8v16c0-2-2-5-6-8Z" className={`fill-sky-300 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="16" cy="30" r="2" className="fill-current" />
          <path d="M26 24c3 5 3 11 0 16" className={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.4" fill="none" />
        </>
      );
    case 'dairy':
      return (
        <>
          <path d="M6 40 52 18a3 3 0 0 1 4 3v19Z" className={`fill-yellow-200 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M6 40h50v10a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3Z" className={`fill-yellow-100 ${STROKE}`} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="38" cy="30" r="3" className="fill-current opacity-30" />
          <circle cx="26" cy="35" r="2" className="fill-current opacity-30" />
          <circle cx="40" cy="47" r="3" className="fill-current opacity-30" />
          <circle cx="20" cy="47" r="2" className="fill-current opacity-30" />
        </>
      );
    case 'generic':
    default:
      return (
        <>
          <circle cx="32" cy="32" r="16" className={`fill-amber-50 ${STROKE}`} strokeWidth="2" />
          <circle cx="32" cy="32" r="9" className={STROKE} strokeWidth="2" opacity="0.3" fill="none" />
          <path d="M8 12v14a4 4 0 0 0 4 4v22M8 12v10M12 12v10M16 12v14a4 4 0 0 1-4 4" className={STROKE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M56 52V12c-5 3-6 10-6 16h6" className={STROKE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
  }
}

export default function FoodIllustration({
  name,
  category,
  className,
}: FoodIllustrationProps) {
  const kind = getFoodIllustrationKind(name, category);
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`size-full text-muted-foreground ${className ?? ''}`.trim()}
    >
      {renderKind(kind)}
    </svg>
  );
}
