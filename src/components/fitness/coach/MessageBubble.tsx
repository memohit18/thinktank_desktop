'use client';
import Button from '@/components/ui/Button';

import { useState } from 'react';
import { Check, Copy, RotateCcw, Trash2 } from 'lucide-react';
import TypingIndicator from '@/components/fitness/coach/TypingIndicator';
import MarkdownRenderer from '@/components/fitness/coach/MarkdownRenderer';
import type { AiChatMessage } from '@/lib/fitness/coach/types';

type MessageBubbleProps = {
  message: AiChatMessage;
  onDelete?: () => void;
  onRetry?: () => void;
};

export default function MessageBubble({
  message,
  onDelete,
  onRetry,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';

  const copy = async () => {
    if (!message.content.trim()) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard may be unavailable
    }
  };

  if (isAssistant && message.pending && !message.content) {
    return <TypingIndicator />;
  }

  return (
    <div
      className={`group flex max-w-[90%] flex-col gap-1 ${
        isUser ? 'ml-auto items-end' : 'mr-auto items-start'
      }`}
    >
      <div
        className={`rounded-2xl px-3 py-2 text-sm ${
          isUser
            ? 'bg-accent text-accent-foreground dark:text-black'
            : message.error
              ? 'border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              : 'border border-border bg-muted/30 text-foreground'
        }`}
      >
        {isAssistant && !message.error ? (
          message.content ? (
            <MarkdownRenderer content={message.content} />
          ) : null
        ) : (
          <p className="whitespace-pre-wrap">{message.content}</p>
        )}
      </div>

      {isAssistant && message.content && !message.pending && !message.error ? (
        <div className="flex items-center gap-1 opacity-0 transition focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
          <Button variant="none"
            type="button"
            onClick={() => void copy()}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {copied ? (
              <>
                <Check className="size-3" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-3" />
                Copy
              </>
            )}
          </Button>
          {onDelete ? (
            <Button variant="none"
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Trash2 className="size-3" />
              Delete
            </Button>
          ) : null}
        </div>
      ) : null}

      {message.validationWarnings?.includes('truncated') ? (
        <p className="text-[11px] text-muted-foreground">
          This answer was shortened. Ask for the rest if you need it.
        </p>
      ) : null}

      {message.error && onRetry ? (
        <Button variant="none"
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          Try again
        </Button>
      ) : null}
    </div>
  );
}
