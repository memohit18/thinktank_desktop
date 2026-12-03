'use client';

import { useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useCreateJobSourceMutation,
  useGetGmailStatusQuery,
  useGetJobSourceDefinitionsQuery,
  useGetJobSourcesQuery,
  useGetJobSyncRunsQuery,
  useSyncJobSourceMutation,
} from '@/lib/services/jobAgentApi';
import { RTK_QUERY_FRESH_CACHE } from '@/lib/services/rtkQueryDefaults';
import Link from 'next/link';

export default function CareerSourcesPage() {
  const { showToast } = useToast();
  const definitionsQuery = useGetJobSourceDefinitionsQuery(
    undefined,
    RTK_QUERY_FRESH_CACHE,
  );
  const sourcesQuery = useGetJobSourcesQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const syncRunsQuery = useGetJobSyncRunsQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const gmailQuery = useGetGmailStatusQuery(undefined, RTK_QUERY_FRESH_CACHE);
  const [createSource, createState] = useCreateJobSourceMutation();
  const [syncSource, syncState] = useSyncJobSourceMutation();

  const [definitionId, setDefinitionId] = useState('');
  const [boardToken, setBoardToken] = useState('');
  const [site, setSite] = useState('');
  const [boardName, setBoardName] = useState('');
  const [companyName, setCompanyName] = useState('');

  const selected = useMemo(
    () =>
      (definitionsQuery.data ?? []).find((item) => item.id === definitionId) ??
      null,
    [definitionId, definitionsQuery.data],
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
      setBoardToken('');
      setSite('');
      setBoardName('');
      setCompanyName('');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not connect source'), 'error');
    }
  }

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
          <h1 className="mt-2 text-2xl font-bold text-foreground">
            Sources & sync health
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Connect approved sources, trigger syncs, and inspect health /
            discovered counts.
          </p>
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
            <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <h2 className="text-base font-semibold">Connect a source</h2>
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Definition
                </span>
                <select
                  value={definitionId}
                  onChange={(event) => setDefinitionId(event.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent"
                >
                  <option value="">Select…</option>
                  {(definitionsQuery.data ?? []).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.key})
                    </option>
                  ))}
                </select>
              </label>

              {selected?.key === 'greenhouse' ? (
                <Field
                  label="Greenhouse board token"
                  value={boardToken}
                  onChange={setBoardToken}
                />
              ) : null}
              {selected?.key === 'lever' ? (
                <Field label="Lever site slug" value={site} onChange={setSite} />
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
                      first (includes read access for alerts).
                    </p>
                  ) : gmailQuery.data?.needsReconnectForAlerts ? (
                    <p className="mt-2 text-amber-600 dark:text-amber-400">
                      Gmail is connected for send only. Disconnect and Connect
                      again in{' '}
                      <Link
                        href="/career/outreach"
                        className="font-medium text-accent hover:underline"
                      >
                        Outreach
                      </Link>{' '}
                      to grant <span className="font-mono">gmail.readonly</span>.
                    </p>
                  ) : (
                    <p className="mt-2 text-foreground">
                      Ready — connected as {gmailQuery.data.connection?.email}.
                    </p>
                  )}
                </div>
              ) : null}

              <button
                type="button"
                disabled={createState.isLoading}
                onClick={() => void onCreate()}
                className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground disabled:opacity-60 dark:text-black"
              >
                {createState.isLoading ? 'Connecting…' : 'Connect source'}
              </button>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold">Your connections</h2>
              {(sourcesQuery.data ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No connections yet. Manual import still works from Jobs.
                </p>
              ) : (
                <ul className="space-y-3">
                  {(sourcesQuery.data ?? []).map((source) => (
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
                        <button
                          type="button"
                          disabled={syncState.isLoading || !source.enabled}
                          onClick={async () => {
                            try {
                              await syncSource(source.id).unwrap();
                              showToast('Sync enqueued', 'success');
                              void syncRunsQuery.refetch();
                            } catch (error) {
                              showToast(
                                getApiErrorMessage(error, 'Sync failed'),
                                'error',
                              );
                            }
                          }}
                          className="rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
                        >
                          Sync now
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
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
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}
