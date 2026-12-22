'use client';
import Button from '@/components/ui/Button';

import { MessageCircle } from 'lucide-react';
import ChatDrawer from '@/components/fitness/coach/ChatDrawer';
import { useAIChat } from '@/hooks/useAIChat';

export default function FloatingCoach() {
  const chat = useAIChat();

  return (
    <>
      {!chat.isOpen ? (
        <Button variant="none"
          type="button"
          onClick={chat.open}
          className="fixed bottom-[calc(1.5rem+var(--fitness-footer-h,0px))] right-4 z-40 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground shadow-[0_0_24px_var(--neon-glow)] transition-opacity hover:opacity-90 dark:text-black"
        >
          <MessageCircle className="size-4" />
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
      />
    </>
  );
}
