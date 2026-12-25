'use client';
import Button from '@/components/ui/Button';

import { useEffect } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import ChatDrawer from '@/components/fitness/coach/ChatDrawer';
import { useAIChat } from '@/hooks/useAIChat';

export default function FloatingCoach() {
  const chat = useAIChat();
  const { open } = chat;
  const router = useRouter();
  const pathname = usePathname();
  const opensOnArrival = useSearchParams().get('coach') === 'open';

  // See OPEN_COACH_HREF.
  useEffect(() => {
    if (!opensOnArrival) return;
    open();
    // Drop the parameter so that going back doesn't reopen the coach.
    router.replace(pathname);
  }, [open, opensOnArrival, pathname, router]);

  return (
    <>
      {!chat.isOpen ? (
        <Button variant="none"
          type="button"
          onClick={chat.open}
          data-coach-button
          className="fixed bottom-[calc(1.5rem+var(--bottom-nav-h,0px)+var(--fitness-footer-h,0px)+env(safe-area-inset-bottom))] right-4 z-40 inline-flex items-center gap-2 rounded-full bg-accent p-3.5 text-sm font-semibold text-accent-foreground shadow-[0_0_24px_var(--neon-glow)] transition-opacity hover:opacity-90 lg:dark:text-black max-lg:bottom-[calc(1rem+var(--bottom-nav-h,0px)+env(safe-area-inset-bottom))] max-lg:right-5 max-lg:h-12 max-lg:border-[1.5px] max-lg:border-foreground max-lg:bg-card max-lg:px-[18px] max-lg:py-0 max-lg:text-foreground max-lg:shadow-[0_8px_20px_rgba(26,28,34,0.14)]"
        >
          <MessageCircle className="size-4 max-lg:hidden" />
          <Sparkles className="size-[18px] lg:hidden" />
          Ask AI
        </Button>
      ) : null}

      <ChatDrawer
        open={chat.isOpen}
        messages={chat.messages}
        history={chat.history}
        isSending={chat.isSending}
        isHistoryLoading={chat.isHistoryLoading}
        onClose={chat.close}
        onSend={chat.ask}
        onClear={chat.clear}
        onDeleteTurn={chat.removeHistoryTurn}
        onRetry={chat.retry}
        onOpenHistory={chat.openHistory}
      />
    </>
  );
}
