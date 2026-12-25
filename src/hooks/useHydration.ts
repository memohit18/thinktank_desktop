'use client';

import { useCallback } from 'react';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useGetHydrationTodayQuery,
  useLogHydrationMutation,
  useRemoveHydrationMutation,
} from '@/lib/services/hydrationApi';

export function useHydration() {
  const { showToast } = useToast();
  const query = useGetHydrationTodayQuery();
  const [logWater, logState] = useLogHydrationMutation();
  const [removeWater, removeState] = useRemoveHydrationMutation();

  // Entries arrive oldest first.
  const latest = query.data?.logs?.at(-1);
  const lastEntry = latest?.id
    ? { id: latest.id, amountMl: latest.amountMl }
    : null;

  const add = useCallback(
    async (amountMl: number) => {
      try {
        await logWater(amountMl).unwrap();
        showToast(`Added ${amountMl}ml water.`);
        return true;
      } catch (error) {
        showToast(
          getApiErrorMessage(error, 'Failed to log water.'),
          'error',
        );
        return false;
      }
    },
    [logWater, showToast],
  );

  const undoLast = async () => {
    if (!lastEntry) return;
    try {
      await removeWater(lastEntry.id).unwrap();
      showToast(`Removed ${lastEntry.amountMl}ml water.`);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to undo water.'), 'error');
    }
  };

  return {
    hydration: query.data,
    amountMl: query.data?.amountMl ?? 0,
    goalMl: query.data?.goalMl ?? 3500,
    percent: query.data?.percent ?? 0,
    remainingMl: query.data?.remainingMl ?? 3500,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    isLogging: logState.isLoading,
    add,
    lastEntry,
    isUndoing: removeState.isLoading,
    undoLast,
    refetch: query.refetch,
  };
}
