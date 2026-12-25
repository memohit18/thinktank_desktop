'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { RoundButton, TITLE_CLASS } from '@/components/phone/kit';

type PhoneSheetProps = {
  title: string;
  onClose: () => void;
  /** Stays in place below the scrolling part. */
  footer?: ReactNode;
  children: ReactNode;
};

/** Bottom sheet. Render it only while it is open, so its form starts fresh. */
export default function PhoneSheet({
  title,
  onClose,
  footer,
  children,
}: PhoneSheetProps) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const opener = document.activeElement;
    sheetRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    <div className="ui-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
      <div aria-hidden className="absolute inset-0" onClick={onClose} />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="ui-sheet relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-[1.75rem] bg-card text-foreground outline-none"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 px-5 pb-3 pt-3">
          <h2 id={titleId} className={TITLE_CLASS}>
            {title}
          </h2>
          <RoundButton icon={X} label="Close" debounce={false} onClick={onClose} />
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5">
          {children}
        </div>
        {footer ? (
          <div className="grid shrink-0 gap-2 px-5 pb-6">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}
