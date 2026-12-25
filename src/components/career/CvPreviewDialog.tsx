'use client';
import Button from '@/components/ui/Button';

import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';

type CvPreviewDialogProps = {
  open: boolean;
  title?: string;
  fileUrl: string | null;
  onClose: () => void;
};

export default function CvPreviewDialog({
  open,
  title = 'CV PDF',
  fileUrl,
  onClose,
}: CvPreviewDialogProps) {
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, open]);

  if (!open || !fileUrl) return null;

  return (
    <div className="ui-overlay fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <Button variant="none"
        type="button"
        aria-label="Close CV preview"
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="ui-sheet relative z-10 flex h-[min(88vh,920px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {title}
            </p>
            <p className="text-xs text-muted-foreground">PDF preview</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
            >
              Open tab
              <ExternalLink className="size-3.5" />
            </a>
            <Button variant="none"
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </Button>
          </div>
        </header>

        <div className="min-h-0 flex-1 bg-muted/30 p-2 sm:p-3">
          <iframe
            title={title}
            src={`${fileUrl}#toolbar=1&navpanes=0`}
            className="h-full w-full rounded-xl border border-border bg-white"
          />
        </div>
      </div>
    </div>
  );
}
