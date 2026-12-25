'use client';

import { useEffect } from 'react';
import Button from '@/components/ui/Button';
import { useBulkUpload } from '@/hooks/useBulkUpload';

type BulkUploadModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function BulkUploadModal({ open, onClose }: BulkUploadModalProps) {
  const {
    jsonText,
    setJsonText,
    errors,
    uploadResult,
    isLoading,
    loadExample,
    formatJson,
    upload,
  } = useBulkUpload();

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="ui-overlay fixed inset-0 z-50 flex items-center justify-center p-4">
      <Button variant="none"
        type="button"
        aria-label="Close bulk upload"
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      <div className="ui-sheet relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Bulk Upload Questions</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Paste JSON with <code className="rounded bg-muted px-1 py-0.5 text-xs">questions</code>{' '}
              and optional <code className="rounded bg-muted px-1 py-0.5 text-xs">testcases</code>.
            </p>
          </div>
          <Button variant="none"
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Close
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="mb-3 flex flex-wrap gap-2">
            <Button variant="none"
              type="button"
              onClick={loadExample}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              Load example
            </Button>
            <Button variant="none"
              type="button"
              onClick={formatJson}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              Format JSON
            </Button>
          </div>

          <textarea
            value={jsonText}
            onChange={(event) => setJsonText(event.target.value)}
            spellCheck={false}
            className="h-[min(52vh,520px)] w-full resize-y rounded-xl border border-border bg-background p-4 font-mono text-xs leading-relaxed text-foreground outline-none focus:border-accent"
          />

          {errors.length > 0 ? (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
              <p className="text-sm font-semibold text-red-500">Validation errors</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-500">
                {errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {uploadResult ? (
            <div className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm text-foreground">
              <p className="font-semibold text-accent">Upload successful</p>
              <p className="mt-2 text-muted-foreground">{uploadResult}</p>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
          <Button variant="none"
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Cancel
          </Button>
          <Button variant="none"
            type="button"
            onClick={upload}
            disabled={isLoading}
            className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:text-black"
          >
            {isLoading ? 'Uploading...' : 'Upload'}
          </Button>
        </div>
      </div>
    </div>
  );
}
