import type { ReactNode } from 'react';
import { SMALL_CLASS } from '@/components/phone/kit';

/** The column of a fitness page on phones and tablets. */
export function FitnessPage({
  fill = false,
  children,
}: {
  /** Reaches down to the bottom bar, so that a card inside can grow. */
  fill?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`mx-auto flex w-full max-w-3xl flex-col gap-3.5 md:gap-4 ${
        fill ? 'flex-1' : ''
      }`}
    >
      {children}
    </div>
  );
}

/** The one line that sums up the page, with actions on the right. */
export function PageHeader({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[22px] font-bold leading-8 tracking-[-0.5px] md:text-[30px] md:leading-9">
          {title}
        </h1>
        {hint ? (
          <p className={`tabular-nums text-foreground/75 md:text-sm ${SMALL_CLASS}`}>
            {hint}
          </p>
        ) : null}
      </div>
      {children ? <div className="flex shrink-0 gap-2">{children}</div> : null}
    </header>
  );
}
