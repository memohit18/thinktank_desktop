'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  ArrowUp,
  Check,
  ChevronLeft,
  Copy,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { ChatDrawerProps } from '@/components/fitness/coach/ChatDrawer';
import MarkdownRenderer from '@/components/fitness/coach/MarkdownRenderer';
import TypingIndicator from '@/components/fitness/coach/TypingIndicator';
import {
  DeleteButton,
  PhoneButton,
  RoundButton,
  SMALL_CLASS,
  TITLE_CLASS,
} from '@/components/phone/kit';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import PhoneSheet from '@/components/phone/PhoneSheet';
import Button from '@/components/ui/Button';
import { AI_SUGGESTED_PROMPTS } from '@/lib/fitness/coach/constants';
import type { AiChatMessage } from '@/lib/fitness/coach/types';

type PhoneCoachProps = Omit<ChatDrawerProps, 'open'> & {
  history: NonNullable<ChatDrawerProps['history']>;
  draft: string;
  onDraft: (value: string) => void;
  onSubmit: () => void;
  bottomRef: RefObject<HTMLDivElement | null>;
};

/** Full-screen coach. The desktop version is ChatDrawer. */
export default function PhoneCoach({
  messages,
  history,
  isSending = false,
  isHistoryLoading,
  onClose,
  onSend,
  onClear,
  onDeleteTurn,
  onRetry,
  onOpenHistory,
  draft,
  onDraft,
  onSubmit,
  bottomRef,
}: PhoneCoachProps) {
  const [isClearing, setIsClearing] = useState(false);
  const isEmpty = messages.length === 0;
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement;
    dialogRef.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Coach"
      tabIndex={-1}
      className="fixed inset-0 z-40 outline-none"
    >
      <PhoneFullScreen
        header={
          <>
            <div className="flex items-center gap-3">
              <RoundButton
                icon={ChevronLeft}
                label="Close coach"
                tone="card"
                debounce={false}
                onClick={onClose}
              />
              <h1 className={`flex-1 ${TITLE_CLASS}`}>Coach</h1>
              {onClear ? (
                <RoundButton
                  icon={Trash2}
                  label="Delete conversation"
                  tone="card"
                  debounce={false}
                  disabled={isSending || (isEmpty && history.length === 0)}
                  onClick={() => setIsClearing(true)}
                />
              ) : null}
            </div>
            <p className={`mt-3 text-muted-foreground ${SMALL_CLASS}`}>
              Knows your meals, workouts and water.
            </p>
          </>
        }
        footer={
          <>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {AI_SUGGESTED_PROMPTS.map((prompt) => (
                <Button
                  key={prompt}
                  variant="none"
                  disabled={isSending}
                  onClick={() => void onSend(prompt)}
                  className="h-[38px] shrink-0 rounded-full bg-card px-[15px] text-[13px] font-semibold text-foreground/75"
                >
                  {prompt.replace(/\.$/, '')}
                </Button>
              ))}
            </div>
            <form
              className="flex items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
              }}
            >
              <input
                value={draft}
                onChange={(event) => onDraft(event.target.value)}
                placeholder="Ask your coach"
                aria-label="Message"
                enterKeyHint="send"
                className="h-[50px] min-w-0 flex-1 rounded-[15px] border border-border bg-card px-[15px] text-base outline-none placeholder:text-muted-foreground focus:border-foreground"
              />
              <RoundButton
                type="submit"
                icon={ArrowUp}
                label="Send message"
                tone="accent"
                disabled={isSending || !draft.trim()}
              />
            </form>
          </>
        }
      >
        {messages.map((message) => (
          <Message
            key={message.id}
            message={message}
            onRetry={
              message.error && !isSending && onRetry
                ? () => void onRetry(message.id)
                : undefined
            }
            onDelete={
              message.role === 'assistant' && message.historyId && onDeleteTurn
                ? async () => void (await onDeleteTurn(message.historyId!))
                : undefined
            }
          />
        ))}
        {isEmpty && isHistoryLoading ? (
          <p role="status" className="text-sm text-muted-foreground">
            Loading earlier questions
          </p>
        ) : null}
        {isEmpty && history.length > 0 ? (
          <section className="flex flex-col gap-2">
            <h2 className="text-base font-semibold leading-[22px]">
              Earlier questions
            </h2>
            {history.slice(0, 5).map((item) => (
              <Button
                key={item.id}
                variant="none"
                disabled={isSending}
                onClick={() => onOpenHistory?.(item)}
                className="block w-full rounded-[1.375rem] bg-card p-4 text-left"
              >
                <span className="block truncate text-sm font-semibold">
                  {item.question}
                </span>
                <span
                  className={`mt-0.5 line-clamp-2 text-muted-foreground ${SMALL_CLASS}`}
                >
                  {item.answer}
                </span>
              </Button>
            ))}
          </section>
        ) : null}
        <div ref={bottomRef} />
      </PhoneFullScreen>

      {isClearing ? (
        <PhoneSheet
          title="Delete this conversation?"
          onClose={() => setIsClearing(false)}
          footer={
            <>
              <PhoneButton
                tone="danger"
                onClick={async () => {
                  await onClear?.();
                  setIsClearing(false);
                }}
              >
                Delete conversation
              </PhoneButton>
              <PhoneButton
                tone="plain"
                debounce={false}
                onClick={() => setIsClearing(false)}
              >
                Keep it
              </PhoneButton>
            </>
          }
        >
          <p className="text-sm leading-[21px] text-muted-foreground">
            You cannot get it back.
          </p>
        </PhoneSheet>
      ) : null}
    </div>
  );
}

function Message({
  message,
  onRetry,
  onDelete,
}: {
  message: AiChatMessage;
  onRetry?: () => void;
  onDelete?: () => Promise<void>;
}) {
  const [isCopied, setIsCopied] = useState(false);

  if (message.role === 'user') {
    return (
      <p className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-[1.25rem] rounded-br-md bg-foreground px-4 py-3 text-sm leading-[21px] text-background">
        {message.content}
      </p>
    );
  }
  if (message.pending && !message.content) return <TypingIndicator />;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 1500);
    } catch {
      // The browser may not allow it.
    }
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="max-w-full rounded-[1.25rem] rounded-bl-md bg-card px-4 py-3 text-sm leading-[21px]">
        {message.error ? (
          <p>{message.content}</p>
        ) : (
          <MarkdownRenderer content={message.content} />
        )}
      </div>
      {message.validationWarnings?.includes('truncated') ? (
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>
          This answer was shortened. Ask for the rest if you need it.
        </p>
      ) : null}
      <div className="flex items-center gap-2">
        {onRetry ? (
          <PhoneButton tone="card" size="sm" icon={RefreshCw} onClick={onRetry}>
            Try again
          </PhoneButton>
        ) : null}
        {!message.error && !message.pending ? (
          <PhoneButton
            tone="card"
            size="sm"
            icon={isCopied ? Check : Copy}
            onClick={copy}
          >
            {isCopied ? 'Copied' : 'Copy'}
          </PhoneButton>
        ) : null}
        {onDelete ? (
          <DeleteButton label="Delete this answer" onDelete={onDelete} />
        ) : null}
      </div>
    </div>
  );
}
