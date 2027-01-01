'use client';
import Button from '@/components/ui/Button';

import { useEffect } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import AppBarActions from '@/components/layout/AppBarActions';
import ChatDrawer from '@/components/fitness/coach/ChatDrawer';
import { PhoneButton } from '@/components/phone/kit';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { useAIChat } from '@/hooks/useAIChat';

/** "Ask AI": in the top bar on phones, floating in the corner on desktop. */
export default function FloatingCoach() {
  const isPhone = useIsMobileNav();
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
      {chat.isOpen ? null : isPhone ? (
        <AppBarActions path={pathname}>
          <PhoneButton
            tone="card"
            size="sm"
            icon={Sparkles}
            className="min-h-11 rounded-full"
            onClick={chat.open}
          >
            Ask AI
          </PhoneButton>
        </AppBarActions>
      ) : (
        <Button
          variant="none"
          onClick={chat.open}
          className="fixed bottom-[calc(1.5rem+var(--fitness-footer-h,0px))] right-4 z-40 inline-flex items-center gap-2 rounded-full bg-accent p-3.5 text-sm font-semibold text-accent-foreground shadow-[0_0_24px_var(--neon-glow)] transition-opacity hover:opacity-90 dark:text-black"
        >
          <MessageCircle className="size-4" />
          Ask AI
        </Button>
      )}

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
