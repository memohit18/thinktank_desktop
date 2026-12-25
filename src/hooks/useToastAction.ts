'use client';

import { useCallback } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';

type ToastMessages<T> = {
  /** Leave it out when the screen itself shows the result. */
  success?: string | ((result: T) => string);
  /** Used when the server sends no message of its own. */
  error: string;
};

/**
 * Runs one server action at a time and reports how it went.
 * Resolves to true when the action worked.
 */
export function useToastAction() {
  const { showToast } = useToast();
  const { isLocked, runExclusive } = useExclusiveAction({ cooldownMs: 500 });

  const run = useCallback(
    async <T,>(action: () => Promise<T>, messages: ToastMessages<T>) => {
      const worked = await runExclusive(async () => {
        try {
          const result = await action();
          const { success } = messages;
          if (success) {
            showToast(
              typeof success === 'function' ? success(result) : success,
              'success',
            );
          }
          return true;
        } catch (error) {
          showToast(getApiErrorMessage(error, messages.error), 'error');
          return false;
        }
      });
      return worked === true;
    },
    [runExclusive, showToast],
  );

  return { isLocked, run };
}
