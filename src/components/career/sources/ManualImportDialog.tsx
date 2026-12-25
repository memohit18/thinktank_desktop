'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';

export type KeyPlacement = 'header' | 'param';

export type ManualImportSubmit = {
  title?: string;
  companyName?: string;
  sourceUrl?: string;
  descriptionText: string;
  apiKey?: string;
  keyPlacement: KeyPlacement;
};

type ManualImportDialogProps = {
  open: boolean;
  submitting?: boolean;
  onClose: () => void;
  onImport: (input: ManualImportSubmit) => Promise<void>;
};

export default function ManualImportDialog({
  open,
  submitting = false,
  onClose,
  onImport,
}: ManualImportDialogProps) {
  const [apiKey, setApiKey] = useState('');
  const [keyPlacement, setKeyPlacement] = useState<KeyPlacement>('header');
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [descriptionText, setDescriptionText] = useState('');

  if (!open) return null;

  const canSubmit = Boolean(descriptionText.trim());

  function reset() {
    setApiKey('');
    setKeyPlacement('header');
    setTitle('');
    setCompanyName('');
    setSourceUrl('');
    setDescriptionText('');
  }

  return (
    <div className="ui-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="manual-import-title"
        className="ui-sheet max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl"
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Manual import
        </p>
        <h2
          id="manual-import-title"
          className="mt-2 text-lg font-semibold tracking-tight text-foreground"
        >
          Paste a listing
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          One-off JD import when a board is not connected. Matching still applies
          your work-location rules.
        </p>

        <div className="mt-5 space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Board / listing URL (optional)
            </span>
            <input
              value={sourceUrl}
              onChange={(event) => setSourceUrl(event.target.value)}
              disabled={submitting}
              placeholder="https://..."
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
              API key (optional)
            </span>
            <input
              type="password"
              autoComplete="off"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              disabled={submitting}
              placeholder="Paste key if the board needs one"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 font-mono text-sm outline-none focus:border-accent"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Send key in
            </span>
            <select
              value={keyPlacement}
              disabled={submitting || !apiKey.trim()}
              onChange={(event) =>
                setKeyPlacement(event.target.value as KeyPlacement)
              }
              className="w-full appearance-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-accent"
            >
              <option value="header">Header (x-api-key) — preferred</option>
              <option value="param">
                Query param (api_key) — deprecated on many APIs
              </option>
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Title (optional)
              </span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                disabled={submitting}
                placeholder="Senior Backend Engineer"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Company (optional)
              </span>
              <input
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                disabled={submitting}
                placeholder="Acme"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Job description
              </span>
              <textarea
                rows={6}
                value={descriptionText}
                onChange={(event) => setDescriptionText(event.target.value)}
                disabled={submitting}
                placeholder="Paste JD text here"
                className="w-full resize-y rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="primary"
            disabled={!canSubmit}
            loading={submitting}
            onClick={async () => {
              await onImport({
                title: title.trim() || undefined,
                companyName: companyName.trim() || undefined,
                sourceUrl: sourceUrl.trim() || undefined,
                descriptionText: descriptionText.trim(),
                apiKey: apiKey.trim() || undefined,
                keyPlacement,
              });
              reset();
            }}
          >
            Import into Jobs
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={submitting}
            onClick={onClose}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
