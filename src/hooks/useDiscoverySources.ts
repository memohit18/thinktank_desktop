'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import type {
  ImportJobPayload,
  JobSourceConnection,
} from '@/lib/job-agent/types';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useClearJobFeedMutation,
  useCreateJobSourceMutation,
  useGetDiscoveryPulseQuery,
  useGetGmailStatusQuery,
  useGetJobSourceDefinitionsQuery,
  useGetJobSourcesQuery,
  useGetJobSyncRunsQuery,
  useImportJobMutation,
  useSyncJobSourceMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';

export const PULSE_POLL_MS = 2000;
const PULSE_POLL_TAIL_MS = 6000;

function isSyncInFlight(status?: string | null) {
  const value = (status || '').toLowerCase();
  return value === 'pending' || value === 'queued' || value === 'running';
}

export const canSyncSource = (source: JobSourceConnection) =>
  source.enabled !== false && source.supportsSync !== false;

/** Job sources, their sync runs, and the form that connects a new one. */
export function useDiscoverySources() {
  const router = useRouter();
  const { showToast } = useToast();
  /** Polling off until Sync — then only while this tab is focused. */
  const [pollAfterSync, setPollAfterSync] = useState(false);

  const definitionsQuery = useGetJobSourceDefinitionsQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const sourcesQuery = useGetJobSourcesQuery(undefined, {
    ...RTK_QUERY_FRESH_CACHE,
    pollingInterval: pollAfterSync ? PULSE_POLL_MS : 0,
    skipPollingIfUnfocused: true,
  });
  const syncRunsQuery = useGetJobSyncRunsQuery(undefined, {
    ...RTK_QUERY_FRESH_CACHE,
    pollingInterval: pollAfterSync ? PULSE_POLL_MS : 0,
    skipPollingIfUnfocused: true,
  });
  const pulseQuery = useGetDiscoveryPulseQuery(undefined, {
    ...RTK_QUERY_FRESH_CACHE,
    pollingInterval: pollAfterSync ? PULSE_POLL_MS : 0,
    skipPollingIfUnfocused: true,
  });
  const gmailQuery = useGetGmailStatusQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [createSource, createState] = useCreateJobSourceMutation();
  const [syncSource, syncState] = useSyncJobSourceMutation();
  const [importJob, importState] = useImportJobMutation();
  const [clearFeed, clearState] = useClearJobFeedMutation();

  const [definitionId, setDefinitionId] = useState('');
  const [boardToken, setBoardToken] = useState('');
  const [site, setSite] = useState('');
  const [boardName, setBoardName] = useState('');
  const [companyName, setCompanyName] = useState('');

  // Only real job sources (boards / gmail). Hide manual + apollo (not job fetchers).
  const connections = useMemo(
    () =>
      (sourcesQuery.data ?? []).filter((item) => {
        const key = item.sourceDefinition?.key;
        return key !== 'manual' && key !== 'apollo';
      }),
    [sourcesQuery.data],
  );
  const connectedKeys = useMemo(
    () =>
      new Set(
        connections
          .map((item) => item.sourceDefinition?.key)
          .filter((key): key is string => Boolean(key)),
      ),
    [connections],
  );
  const connectedDefinitionIds = useMemo(
    () =>
      new Set(
        connections
          .map(
            (item) => item.sourceDefinitionId || item.sourceDefinition?.id,
          )
          .filter((id): id is string => Boolean(id)),
      ),
    [connections],
  );

  // Connect UI: only integrated connectors not already added (API already filters).
  const availableDefinitions = useMemo(
    () =>
      (definitionsQuery.data ?? []).filter((item) => {
        if (!item.isActive) return false;
        if (item.key === 'manual') return false;
        if (connectedDefinitionIds.has(item.id)) return false;
        if (connectedKeys.has(item.key)) return false;
        return true;
      }),
    [connectedDefinitionIds, connectedKeys, definitionsQuery.data],
  );

  const selected = useMemo(
    () =>
      availableDefinitions.find((item) => item.id === definitionId) ?? null,
    [availableDefinitions, definitionId],
  );

  async function onCreate() {
    if (!definitionId) {
      showToast('Pick a source definition', 'error');
      return;
    }

    const configJson: Record<string, unknown> = {};
    if (selected?.key === 'greenhouse' && boardToken.trim()) {
      configJson.boardToken = boardToken.trim();
      if (companyName.trim()) configJson.companyName = companyName.trim();
    }
    if (selected?.key === 'lever' && site.trim()) {
      configJson.site = site.trim();
      if (companyName.trim()) configJson.companyName = companyName.trim();
    }
    if (selected?.key === 'ashby' && boardName.trim()) {
      configJson.boardName = boardName.trim();
      if (companyName.trim()) configJson.companyName = companyName.trim();
    }

    try {
      await createSource({
        sourceDefinitionId: definitionId,
        configJson:
          Object.keys(configJson).length > 0 ? configJson : undefined,
      }).unwrap();
      showToast('Source connected', 'success');
      setDefinitionId('');
      setBoardToken('');
      setSite('');
      setBoardName('');
      setCompanyName('');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not connect source'), 'error');
    }
  }

  const pulse = pulseQuery.data;
  const aiActive = Boolean(pulse?.ai.active);
  const syncInFlight = useMemo(
    () =>
      (syncRunsQuery.data ?? []).some((run) => isSyncInFlight(run.status)) ||
      (sourcesQuery.data ?? []).some((source) =>
        isSyncInFlight(source.latestSyncRun?.status),
      ),
    [sourcesQuery.data, syncRunsQuery.data],
  );
  const pulseLive = aiActive || syncInFlight;
  const pulseFetching =
    pulseQuery.isFetching ||
    syncRunsQuery.isFetching ||
    sourcesQuery.isFetching;

  useEffect(() => {
    if (!pollAfterSync) return;
    if (pulseLive) return;
    const timer = window.setTimeout(() => {
      setPollAfterSync(false);
    }, PULSE_POLL_TAIL_MS);
    return () => window.clearTimeout(timer);
  }, [pollAfterSync, pulseLive]);

  const loading =
    definitionsQuery.isLoading ||
    sourcesQuery.isLoading ||
    syncRunsQuery.isLoading;

  function refetchAll() {
    void sourcesQuery.refetch();
    void syncRunsQuery.refetch();
    void pulseQuery.refetch();
  }

  async function syncAll() {
    try {
      setPollAfterSync(true);
      let enqueued = 0;
      for (const source of connections) {
        if (!canSyncSource(source)) continue;
        await syncSource(source.id).unwrap();
        enqueued += 1;
      }
      refetchAll();
      showToast(
        `Synced ${enqueued} source${enqueued === 1 ? '' : 's'}`,
        'success',
      );
      if (enqueued > 0) router.push('/career/tasks');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Sync failed'), 'error');
    }
  }

  async function syncOne(id: string) {
    try {
      setPollAfterSync(true);
      await syncSource(id).unwrap();
      showToast('Sync started', 'success');
      refetchAll();
      router.push('/career/tasks');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Sync failed'), 'error');
    }
  }

  async function clear() {
    try {
      const result = await clearFeed().unwrap();
      showToast(
        `Cleared ${result.deletedMatches} matches. Sync again to rebuild`,
        'success',
      );
      void sourcesQuery.refetch();
      void syncRunsQuery.refetch();
      return true;
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not clear job feed'), 'error');
      return false;
    }
  }

  async function importListing(
    input: Pick<
      ImportJobPayload,
      'descriptionText' | 'title' | 'companyName' | 'sourceUrl'
    >,
  ) {
    try {
      if (!input.descriptionText.trim()) {
        showToast('Paste a job description', 'error');
        return false;
      }
      await importJob({
        descriptionText: input.descriptionText,
        title: input.title,
        companyName: input.companyName,
        sourceUrl: input.sourceUrl,
        applyUrl: input.sourceUrl,
      }).unwrap();
      showToast('Job imported into your feed', 'success');
      return true;
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Import failed'), 'error');
      return false;
    }
  }

  return {
    connections,
    syncRuns: syncRunsQuery.data ?? [],
    gmail: gmailQuery.data,
    isLoading: loading,
    isError: definitionsQuery.isError || sourcesQuery.isError,
    refetch: () => {
      void definitionsQuery.refetch();
      void sourcesQuery.refetch();
      void syncRunsQuery.refetch();
    },
    pulse,
    aiActive,
    syncInFlight,
    pulseFetching,
    pollAfterSync,
    syncAll,
    syncOne,
    isSyncing: syncState.isLoading,
    clear,
    isClearing: clearState.isLoading,
    importListing,
    isImporting: importState.isLoading,
    /** The "add a source" form. */
    form: {
      availableDefinitions,
      selected,
      definitionId,
      setDefinitionId,
      boardToken,
      setBoardToken,
      site,
      setSite,
      boardName,
      setBoardName,
      companyName,
      setCompanyName,
      isConnecting: createState.isLoading,
      connect: onCreate,
    },
  };
}

export type DiscoverySources = ReturnType<typeof useDiscoverySources>;
