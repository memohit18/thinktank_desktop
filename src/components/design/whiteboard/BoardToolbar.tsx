'use client';

import Link from 'next/link';
import { ArrowLeft, Check, CloudUpload, Loader2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { DesignBoard } from '@/hooks/useDesignBoard';

type BoardToolbarProps = {
  name: string;
  saveState: DesignBoard['saveState'];
  isDraft: boolean;
  onChangeName: (name: string) => void;
  onSaveToAccount: () => void;
  isSavingToAccount?: boolean;
};

export default function BoardToolbar({
  name,
  saveState,
  isDraft,
  onChangeName,
  onSaveToAccount,
  isSavingToAccount = false,
}: BoardToolbarProps) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border bg-card px-3">
      <Link
        href="/design"
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Designs
      </Link>

      <div className="h-5 w-px bg-border" />

      <input
        value={name}
        onChange={(event) => onChangeName(event.target.value)}
        aria-label="Design name"
        className="min-w-0 flex-1 border-0 bg-transparent text-sm font-semibold text-foreground outline-none"
        placeholder="Untitled design"
      />

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {saveState === 'saving' ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              {isDraft ? 'Saving locally…' : 'Saving…'}
            </>
          ) : saveState === 'local' ? (
            <span>Local draft</span>
          ) : saveState === 'saved' ? (
            <>
              <Check className="size-3.5 text-emerald-500" />
              {isDraft ? 'Saved locally' : 'Saved'}
            </>
          ) : (
            <span>Unsaved</span>
          )}
        </div>

        {isDraft ? (
          <Button variant="none"
            type="button"
            onClick={onSaveToAccount}
            disabled={isSavingToAccount}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isSavingToAccount ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CloudUpload className="size-3.5" />
            )}
            Save to account
          </Button>
        ) : null}
      </div>
    </header>
  );
}
