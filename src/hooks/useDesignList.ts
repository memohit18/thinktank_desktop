'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  createLocalDraft,
  deleteLocalDraft,
  getLocalDraftsSnapshot,
  isLocalDesignId,
  parseLocalDraftItems,
  subscribeLocalDrafts,
} from '@/lib/design/localDrafts';
import {
  useDeleteDesignMutation,
  useGetDesignsQuery,
} from '@/lib/services/designApi';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';

/** Drafts from this browser followed by the designs saved to the account. */
export function useDesignList() {
  const router = useRouter();
  const { data, isLoading, isFetching, isError, refetch } = useGetDesignsQuery(
    undefined,
    { refetchOnMountOrArgChange: false },
  );
  const [deleteDesign, { isLoading: deleting }] = useDeleteDesignMutation();
  const [actionError, setActionError] = useState<string | null>(null);
  // This page stays mounted (RouteKeepAlive), so follow localStorage instead of
  // reading it once: a draft saved to the account disappears without a reload.
  // The server snapshot is null, so drafts appear right after hydration.
  const draftsRaw = useSyncExternalStore(
    subscribeLocalDrafts,
    getLocalDraftsSnapshot,
    () => null,
  );
  const localItems = useMemo(
    () => parseLocalDraftItems(draftsRaw),
    [draftsRaw],
  );

  const items = useMemo(() => {
    const remoteItems = data ?? [];
    const remoteIds = new Set(remoteItems.map((item) => item.id));
    const drafts = localItems.filter((item) => !remoteIds.has(item.id));
    return [...drafts, ...remoteItems];
  }, [localItems, data]);

  const create = () => {
    setActionError(null);
    const draft = createLocalDraft({
      name: 'Untitled design',
      kind: 'HLD',
    });
    router.push(`/design/board/${draft.id}`);
  };

  const remove = async (id: string) => {
    setActionError(null);

    if (isLocalDesignId(id)) {
      deleteLocalDraft(id);
      return;
    }

    try {
      await deleteDesign(id).unwrap();
    } catch (error) {
      setActionError(
        getApiErrorMessage(error, 'Could not delete design. Try again.'),
      );
    }
  };

  return {
    items,
    isLoading,
    isFetching,
    hasLoaded: data !== undefined,
    /** Drafts still show when the account's designs did not load. */
    isError: isError && localItems.length === 0,
    refetch,
    create,
    remove,
    isDeleting: deleting,
    actionError,
  };
}

export type DesignList = ReturnType<typeof useDesignList>;
