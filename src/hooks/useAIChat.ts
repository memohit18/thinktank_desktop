'use client';

import { useCallback, useMemo, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import type { AiChatMessage } from '@/lib/fitness/coach/types';
import { useConversation } from '@/hooks/useConversation';
import { useSendAiChatMutation } from '@/lib/services/aiApi';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';

export function useAIChat() {
  const { showToast } = useToast();
  const conversation = useConversation();
  const [sendChat, sendState] = useSendAiChatMutation();
  const [isOpen, setIsOpen] = useState(false);

  const ask = useCallback(
    async (message: string) => {
      const trimmed = message.trim();
      if (!trimmed || sendState.isLoading) return null;

      const userMessage: AiChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
        sessionId: conversation.sessionId,
      };
      conversation.appendMessage(userMessage);

      const assistantId = `ai-${Date.now()}`;
      conversation.appendMessage({
        id: assistantId,
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
        pending: true,
        sessionId: conversation.sessionId,
      });

      try {
        // POST /ai/chat — backend builds coach-v3 context server-side.
        const result = await sendChat({
          message: trimmed,
          sessionId: conversation.sessionId ?? undefined,
        }).unwrap();

        if (!result?.answer && !result?.reply) {
          throw new Error('No response from AI coach.');
        }

        const answer = result.answer || result.reply;
        if (result.sessionId) conversation.setSessionId(result.sessionId);

        conversation.updateMessage(assistantId, {
          content: answer,
          pending: false,
          createdAt: result.createdAt || new Date().toISOString(),
          sessionId: result.sessionId,
          historyId: result.messageId,
          contextVersion: result.contextVersion,
          validationWarnings: result.validation?.warnings ?? [],
        });

        void conversation.refetchHistory();
        return result;
      } catch (error) {
        conversation.updateMessage(assistantId, {
          pending: false,
          error: true,
          content: getApiErrorMessage(
            error,
            'AI coach is unavailable right now.',
          ),
        });
        return null;
      }
    },
    [conversation, sendChat, sendState.isLoading],
  );

  /** Ask the failed question again, replacing the failed pair of messages. */
  const retry = useCallback(
    async (failedId: string) => {
      const failedIndex = conversation.messages.findIndex(
        (item) => item.id === failedId,
      );
      const question = conversation.messages[failedIndex - 1];
      if (question?.role !== 'user') return null;
      conversation.setMessages((prev) =>
        prev.filter((item) => item.id !== failedId && item.id !== question.id),
      );
      return ask(question.content);
    },
    [ask, conversation],
  );

  const removeHistoryTurn = useCallback(
    async (historyId: string) => {
      const ok = await conversation.removeHistoryTurn(historyId);
      if (!ok) showToast('Could not delete that message. Try again.', 'error');
      return ok;
    },
    [conversation, showToast],
  );

  const clear = useCallback(async () => {
    const ok = await conversation.clear();
    if (ok) showToast('Conversation cleared.');
    else showToast('Could not delete the conversation. Try again.', 'error');
  }, [conversation, showToast]);

  return useMemo(
    () => ({
      messages: conversation.messages,
      sessionId: conversation.sessionId,
      history: conversation.history,
      historyMeta: conversation.historyMeta,
      isHistoryLoading: conversation.isHistoryLoading,
      isOpen,
      setIsOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      ask,
      clear,
      retry,
      openHistory: conversation.openHistory,
      removeHistoryTurn,
      isSending: sendState.isLoading,
      isStreaming: false,
      isTyping: sendState.isLoading,
    }),
    [
      ask,
      clear,
      conversation.history,
      conversation.historyMeta,
      conversation.isHistoryLoading,
      conversation.messages,
      conversation.openHistory,
      conversation.sessionId,
      isOpen,
      removeHistoryTurn,
      retry,
      sendState.isLoading,
    ],
  );
}
