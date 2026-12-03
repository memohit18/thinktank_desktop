'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Bot, History, Loader2, ShieldCheck } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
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

const PULSE_POLL_MS = 2000;
const PULSE_POLL_TAIL_MS = 6000;

function formatReasonCounts(reasons: Record<string, number>) {
  return Object.entries(reasons)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([reason, count]) => `${reason}×${count}`)
    .join(' · ');
}

function isSyncInFlight(status?: string | null) {
  const value = (status || '').toLowerCase();
  return value === 'pending' || value === 'queued' || value === 'running';
}

export default function CareerSourcesPage() {
  const router = useRouter();
  const { showToast } = useToast();
  /** Polling off until Sync — then only while this tab is focused. */
  const [pollAfterSync, setPollAfterSync] = useState(false);
  /** Done AI / validation stay in History; live work shows by default. */
  const [showPulseHistory, setShowPulseHistory] = useState(false);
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

  const [descriptionText, setDescriptionText] = useState('');
  const [importTitle, setImportTitle] = useState('');
  const [importCompany, setImportCompany] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  const connections = sourcesQuery.data ?? [];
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

  // Connect UI: only sources not already added. Manual is paste-import, not a connect row.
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

  async function onImport() {
    if (!descriptionText.trim()) {
      showToast('Paste a job description first', 'error');
      return;
    }
    try {
      await importJob({
        descriptionText: descriptionText.trim(),
        title: importTitle.trim() || undefined,
        companyName: importCompany.trim() || undefined,
        sourceUrl: sourceUrl.trim() || undefined,
        applyUrl: sourceUrl.trim() || undefined,
      }).unwrap();
      setDescriptionText('');
      setImportTitle('');
      setImportCompany('');
      setSourceUrl('');
      showToast('Job imported into your feed', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Import failed'), 'error');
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

  return (
    <CareerModuleShell activeNav="sources">
      <div className="space-y-8">
        <header>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Discovery
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Sources & sync health
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Only your connected sources appear below. Add open boards here,
                sync, then review eligible matches in Jobs.
              </p>
            </div>
            <Button
              variant="secondary"
              className="shrink-0 self-start"
              loading={clearState.isLoading}
              onClick={async () => {
                if (
                  !window.confirm(
                    'Clear matched jobs, applications, and sync history? Profile, resume, preferences, and source connections stay.',
                  )
                ) {
                  return;
                }
                try {
                  const result = await clearFeed().unwrap();
                  showToast(
                    `Cleared ${result.deletedMatches} matches — sync again to rebuild`,
                    'success',
                  );
                  void sourcesQuery.refetch();
                  void syncRunsQuery.refetch();
                } catch (error) {
                  showToast(
                    getApiErrorMessage(error, 'Could not clear job feed'),
                    'error',
                  );
                }
              }}
            >
              {clearState.isLoading ? 'Clearing…' : 'Clear job feed'}
            </Button>
          </div>

          <div className="mt-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1">
                  <span
                    className={`size-1.5 rounded-full ${
                      pulseFetching
                        ? 'animate-pulse bg-sky-500'
                        : aiActive || syncInFlight
                          ? 'bg-sky-500'
                          : 'bg-muted-foreground/50'
                    }`}
                  />
                  {aiActive || syncInFlight
                    ? `Live · poll ${Math.round(PULSE_POLL_MS / 1000)}s (this tab)`
                    : pollAfterSync
                      ? 'Finishing…'
                      : 'Idle · poll starts on Sync'}
                  {pulseFetching ? ' · syncing' : ''}
                </span>
                {aiActive ? (
                  <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-accent">
                    {pulse?.ai.workLabel ?? 'AI Worker'}
                  </span>
                ) : null}
                {syncInFlight ? (
                  <span className="rounded-full border border-border bg-muted/60 px-2.5 py-1">
                    Sync in flight
                  </span>
                ) : null}
                <Button
                  variant="none"
                  debounce={false}
                  type="button"
                  aria-pressed={showPulseHistory}
                  onClick={() => setShowPulseHistory((open) => !open)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    showPulseHistory
                      ? 'border-accent/40 bg-accent/10 text-accent'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <History className="size-3.5" />
                  {showPulseHistory ? 'Hide history' : 'History'}
                </Button>
              </div>

              {aiActive ? (
                <div className="flex items-start gap-3 rounded-2xl border border-accent/40 bg-accent/5 px-4 py-3">
                  <Bot className="mt-0.5 size-4 shrink-0 animate-pulse text-accent" />
                  <div className="min-w-0 text-sm">
                    <p className="font-medium text-foreground">
                      {pulse?.ai.workLabel ?? 'AI Worker'} is working
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {[
                        pulse?.ai.provider,
                        pulse?.ai.model,
                        pulse?.ai.startedAt
                          ? `since ${new Date(pulse.ai.startedAt).toLocaleTimeString()}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Calling model…'}
                    </p>
                  </div>
                </div>
              ) : null}

              {showPulseHistory ? (
                <>
                  {pulse?.ai.lastWorkLabel ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
                      <Bot className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 text-sm">
                        <p className="font-medium text-foreground">
                          Last AI: {pulse.ai.lastWorkLabel}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {[
                            pulse.ai.lastProvider,
                            pulse.ai.lastModel,
                            pulse.ai.lastCompletedAt
                              ? `finished ${new Date(pulse.ai.lastCompletedAt).toLocaleTimeString()}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="px-1 text-xs text-muted-foreground">
                      No finished AI work yet.
                    </p>
                  )}

                  {pulse?.validation ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3">
                      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 text-sm">
                        <p className="font-medium text-foreground">
                          Feed validation gate
                          {pulse.validation.sourceKey
                            ? ` · ${pulse.validation.sourceKey}`
                            : ''}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          fetched {pulse.validation.fetched} · accepted{' '}
                          {pulse.validation.accepted} · rejected{' '}
                          {pulse.validation.rejected}
                          {pulse.validation.at
                            ? ` · ${new Date(pulse.validation.at).toLocaleString()}`
                            : ''}
                        </p>
                        {Object.keys(pulse.validation.reasons).length > 0 ? (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Rejected:{' '}
                            {formatReasonCounts(pulse.validation.reasons)}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <p className="px-1 text-xs text-muted-foreground">
                      No validation runs yet.
                    </p>
                  )}
                </>
              ) : null}
            </div>
        </header>

        {loading ? (
          <div className="flex min-h-[180px] items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : definitionsQuery.isError || sourcesQuery.isError ? (
          <CareerApiErrorState
            title="Could not load discovery"
            message="Source definitions or connections failed to load."
            onRetry={() => {
              void definitionsQuery.refetch();
              void sourcesQuery.refetch();
              void syncRunsQuery.refetch();
            }}
          />
        ) : (
          <>
            <section className="space-y-3">
              <h2 className="text-base font-semibold">Your connections</h2>
              {connections.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No sources added yet. Connect an open board below or paste a
                  single listing.
                </p>
              ) : (
                <ul className="space-y-3">
                  {connections.map((source) => (
                    <li
                      key={source.id}
                      className="rounded-2xl border border-border bg-card p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="font-semibold text-foreground">
                            {source.sourceDefinition?.name ?? source.name}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            health: {source.healthStatus} · discovered:{' '}
                            {source.discoveredCount}
                            {source.lastSuccessAt
                              ? ` · last success ${new Date(source.lastSuccessAt).toLocaleString()}`
                              : ''}
                          </p>
                          {source.lastError ? (
                            <p className="mt-1 text-xs text-red-500">
                              {source.lastError}
                            </p>
                          ) : null}
                          {source.latestSyncRun ? (
                            <p className="mt-1 text-xs text-muted-foreground">
                              latest sync: {source.latestSyncRun.status}
                              {source.latestSyncRun.listingsUpserted != null
                                ? ` · upserted ${source.latestSyncRun.listingsUpserted}`
                                : ''}
                            </p>
                          ) : null}
                        </div>
                        <Button
                          variant="secondary"
                          disabled={!source.enabled}
                          loading={syncState.isLoading}
                          onClick={async () => {
                            try {
                              setPollAfterSync(true);
                              await syncSource(source.id).unwrap();
                              showToast('Sync enqueued', 'success');
                              void syncRunsQuery.refetch();
                              void sourcesQuery.refetch();
                              void pulseQuery.refetch();
                              router.push('/career/tasks');
                            } catch (error) {
                              showToast(
                                getApiErrorMessage(error, 'Sync failed'),
                                'error',
                              );
                            }
                          }}
                        >
                          {syncState.isLoading ? 'Syncing…' : 'Sync now'}
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div>
                <h2 className="text-base font-semibold">Add a source</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Shows open connectors you have not added yet (no duplicate
                  Gmail / board rows).
                </p>
              </div>
              {availableDefinitions.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Every available connector is already connected.
                </p>
              ) : (
                <>
                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Definition
                    </span>
                    <Select
                      fullWidth
                      value={definitionId}
                      onChange={setDefinitionId}
                      options={[
                        { value: '', label: 'Select…' },
                        ...availableDefinitions.map((item) => ({
                          value: item.id,
                          label: `${item.name} (${item.key})`,
                        })),
                      ]}
                    />
                  </label>

                  {selected?.key === 'greenhouse' ? (
                    <Field
                      label="Greenhouse board token"
                      value={boardToken}
                      onChange={setBoardToken}
                    />
                  ) : null}
                  {selected?.key === 'lever' ? (
                    <Field
                      label="Lever site slug"
                      value={site}
                      onChange={setSite}
                    />
                  ) : null}
                  {selected?.key === 'ashby' ? (
                    <Field
                      label="Ashby board name"
                      value={boardName}
                      onChange={setBoardName}
                    />
                  ) : null}
                  {selected &&
                  ['greenhouse', 'lever', 'ashby'].includes(selected.key) ? (
                    <Field
                      label="Company display name (optional)"
                      value={companyName}
                      onChange={setCompanyName}
                    />
                  ) : null}

                  {selected?.key === 'gmail_alerts' ? (
                    <div className="rounded-xl border border-border bg-muted/20 px-3 py-3 text-xs text-muted-foreground">
                      Uses your connected Gmail (read + send scopes). Sync pulls
                      recent job-alert emails into discovery.
                      {!gmailQuery.data?.connected ? (
                        <p className="mt-2 text-amber-600 dark:text-amber-400">
                          Gmail is not connected.{' '}
                          <Link
                            href="/career/outreach"
                            className="font-medium text-accent hover:underline"
                          >
                            Connect Gmail in Outreach
                          </Link>{' '}
                          first.
                        </p>
                      ) : gmailQuery.data?.needsReconnectForAlerts ? (
                        <p className="mt-2 text-amber-600 dark:text-amber-400">
                          Reconnect Gmail in Outreach to grant{' '}
                          <span className="font-mono">gmail.readonly</span>.
                        </p>
                      ) : (
                        <p className="mt-2 text-foreground">
                          Ready — {gmailQuery.data.connection?.email}.
                        </p>
                      )}
                    </div>
                  ) : null}

                  <Button
                    variant="primary"
                    size="lg"
                    disabled={!definitionId}
                    loading={createState.isLoading}
                    onClick={() => onCreate()}
                  >
                    {createState.isLoading ? 'Connecting…' : 'Connect source'}
                  </Button>
                </>
              )}
            </section>

            <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div>
                <h2 className="text-base font-semibold">Paste a listing</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  One-off JD import when a board is not connected yet. Matching
                  still applies your India / remote rules.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Title (optional)"
                  value={importTitle}
                  onChange={setImportTitle}
                  placeholder="Senior Backend Engineer"
                />
                <Field
                  label="Company (optional)"
                  value={importCompany}
                  onChange={setImportCompany}
                  placeholder="Acme"
                />
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Source / apply URL (optional)
                  </span>
                  <input
                    value={sourceUrl}
                    onChange={(event) => setSourceUrl(event.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Job description
                </span>
                <textarea
                  rows={6}
                  value={descriptionText}
                  onChange={(event) => setDescriptionText(event.target.value)}
                  className="w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                  placeholder="Paste JD text here"
                />
              </label>
              <Button
                variant="secondary"
                size="lg"
                className="font-semibold"
                loading={importState.isLoading}
                onClick={() => onImport()}
              >
                {importState.isLoading ? 'Importing…' : 'Import into Jobs'}
              </Button>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold">Recent sync runs</h2>
              {(syncRunsQuery.data ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No sync runs yet</p>
              ) : (
                <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                  {(syncRunsQuery.data ?? []).slice(0, 12).map((run) => (
                    <li key={run.id} className="px-4 py-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-foreground">
                          {run.connection?.sourceDefinition?.name ??
                            run.connection?.name ??
                            'Source'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {run.status} · fetched {run.listingsFetched} ·
                          upserted {run.listingsUpserted}
                        </span>
                      </div>
                      {run.error ? (
                        <p className="mt-1 text-xs text-red-500">{run.error}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </CareerModuleShell>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
    </label>
  );
}
