import type { ReactNode } from 'react';

type PhoneFullScreenProps = {
  tone?: 'page' | 'ink';
  /** Stays in place above the scrolling part. */
  header?: ReactNode;
  /** Stays in place below the scrolling part. */
  footer?: ReactNode;
  children: ReactNode;
};

/** Covers the whole phone screen. globals.css hides the app's bars meanwhile. */
export default function PhoneFullScreen({
  tone = 'page',
  header,
  footer,
  children,
}: PhoneFullScreenProps) {
  return (
    <div
      data-phone-fullscreen
      className={`fixed inset-0 z-40 flex flex-col pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[calc(0.5rem+env(safe-area-inset-top))] ${
        tone === 'ink'
          ? 'bg-inverse text-inverse-foreground'
          : 'bg-background text-foreground'
      }`}
    >
      {header ? (
        <div className="mx-auto w-full max-w-xl shrink-0 px-5 pb-3">
          {header}
        </div>
      ) : null}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-xl flex-col gap-5 px-5 py-3">
          {children}
        </div>
      </div>
      {footer ? (
        <div className="mx-auto grid w-full max-w-xl shrink-0 gap-3 px-5 pt-3">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
