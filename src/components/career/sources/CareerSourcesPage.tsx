'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Bot, History, Loader2, ShieldCheck } from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import PhoneSources from '@/components/career/phone/PhoneSources';
import { LoadingCards } from '@/components/phone/kit';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import ManualImportDialog from '@/components/career/sources/ManualImportDialog';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import {
  canSyncSource,
  PULSE_POLL_MS,
  useDiscoverySources,
} from '@/hooks/useDiscoverySources';

function formatReasonCounts(reasons: Record<string, number>) {
  return Object.entries(reasons)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([reason, count]) => `${reason}×${count}`)
    .join(' · ');
}

export default function CareerSourcesPage() {
  const isPhone = useIsMobileNav();
  const sources = useDiscoverySources();
  const { connections, form, pulse, aiActive, syncInFlight } = sources;
  /** Done AI / validation stay in History; live work shows by default. */
  const [showPulseHistory, setShowPulseHistory] = useState(false);
  const [manualImportOpen, setManualImportOpen] = useState(false);

  if (isPhone && !sources.isError) {
    return (
      <CareerModuleShell activeNav="sources">
        {sources.isLoading ? (
          <LoadingCards label="Loading sources" />
        ) : (
          <PhoneSources sources={sources} />
        )}
      </CareerModuleShell>
    );
  }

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
                ATS boards sync via API; LinkedIn / Naukri / Instahyre / Indeed
                use Chrome extension or Gmail alerts. Manual import for one-offs.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 self-start">
              <Button
                variant="primary"
                onClick={() => setManualImportOpen(true)}
              >
                Manual import
              </Button>
              <Button
                variant="secondary"
                loading={sources.isClearing}
                onClick={async () => {
                  if (
                    !window.confirm(
                      'Clear matched jobs, applications, and sync history? Profile, resume, preferences, and source connections stay.',
                    )
                  ) {
                    return;
                  }
                  await sources.clear();
                }}
              >
                {sources.isClearing ? 'Clearing…' : 'Clear job feed'}
              </Button>
            </div>
          </div>
        </header>

        {sources.isLoading ? (
          <div className="flex min-h-[180px] items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : sources.isError ? (
          <CareerApiErrorState
            title="Could not load discovery"
            message="Source definitions or connections failed to load."
            onRetry={sources.refetch}
          />
        ) : (
          <>
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold">Your connections</h2>
                {connections.length > 0 ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={sources.isSyncing}
                    onClick={sources.syncAll}
                  >
                    Sync all
                  </Button>
                ) : null}
              </div>
              {connections.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No sources added yet. Connect a board below or use Manual import.
                </p>
              ) : (
                <ul className="space-y-3">
                  {connections.map((source) => {
                    const canSync = canSyncSource(source);
                    const caps =
                      source.capabilities ??
                      source.sourceDefinition?.capabilities ??
                      [];
                    return (
                      <li
                        key={source.id}
                        className="rounded-2xl border border-border bg-card p-4"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-foreground">
                              {source.sourceDefinition?.name ?? source.name}
                            </p>
                            {caps.length > 0 ? (
                              <p className="mt-1 text-xs text-muted-foreground">
                                capabilities: {caps.join(', ')}
                              </p>
                            ) : null}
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
                            {!canSync ? (
                              <p className="mt-1 text-xs text-muted-foreground">
                                Sync not available — use Chrome extension or Manual
                                import.
                              </p>
                            ) : null}
                          </div>
                          {canSync ? (
                            <Button
                              variant="secondary"
                              className="shrink-0 self-start"
                              loading={sources.isSyncing}
                              onClick={() => sources.syncOne(source.id)}
                            >
                              {sources.isSyncing ? 'Syncing…' : 'Sync now'}
                            </Button>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div>
                <h2 className="text-base font-semibold">Add a source</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  API boards sync automatically. Extension/email boards are
                  capability stubs until you import from those channels.
                </p>
              </div>
              {form.availableDefinitions.length === 0 ? (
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
                      value={form.definitionId}
                      onChange={form.setDefinitionId}
                      options={[
                        { value: '', label: 'Select…' },
                        ...form.availableDefinitions.map((item) => ({
                          value: item.id,
                          label: item.supportsSync
                            ? `${item.name} (${item.key})`
                            : `${item.name} (${item.key}) · extension/email`,
                        })),
                      ]}
                    />
                  </label>

                  {form.selected?.key === 'greenhouse' ? (
                    <Field
                      label="Greenhouse board token"
                      value={form.boardToken}
                      onChange={form.setBoardToken}
                    />
                  ) : null}
                  {form.selected?.key === 'lever' ? (
                    <Field
                      label="Lever site slug"
                      value={form.site}
                      onChange={form.setSite}
                    />
                  ) : null}
                  {form.selected?.key === 'ashby' ? (
                    <Field
                      label="Ashby board name"
                      value={form.boardName}
                      onChange={form.setBoardName}
                    />
                  ) : null}
                  {form.selected &&
                  ['greenhouse', 'lever', 'ashby'].includes(form.selected.key) ? (
                    <Field
                      label="Company display name (optional)"
                      value={form.companyName}
                      onChange={form.setCompanyName}
                    />
                  ) : null}

                  {form.selected?.key === 'gmail_alerts' ? (
                    <div className="rounded-xl border border-border bg-muted/20 px-3 py-3 text-xs text-muted-foreground">
                      Uses your connected Gmail (read + send scopes). Sync pulls
                      job-alert emails from the last 3 days into discovery.
                      {!sources.gmail?.connected ? (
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
                      ) : sources.gmail?.needsReconnectForAlerts ? (
                        <p className="mt-2 text-amber-600 dark:text-amber-400">
                          Reconnect Gmail in Outreach to grant{' '}
                          <span className="font-mono">gmail.readonly</span>.
                        </p>
                      ) : (
                        <p className="mt-2 text-foreground">
                          Ready — {sources.gmail.connection?.email}.
                        </p>
                      )}
                    </div>
                  ) : null}

                  <Button
                    variant="primary"
                    size="lg"
                    disabled={!form.definitionId}
                    loading={form.isConnecting}
                    onClick={form.connect}
                  >
                    {form.isConnecting ? 'Connecting…' : 'Connect source'}
                  </Button>
                </>
              )}
            </section>

            <section className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1">
                  <span
                    className={`size-1.5 rounded-full ${
                      sources.pulseFetching
                        ? 'animate-pulse bg-sky-500'
                        : aiActive || syncInFlight
                          ? 'bg-sky-500'
                          : 'bg-muted-foreground/50'
                    }`}
                  />
                  {aiActive || syncInFlight
                    ? `Live · poll ${Math.round(PULSE_POLL_MS / 1000)}s (this tab)`
                    : sources.pollAfterSync
                      ? 'Finishing…'
                      : 'Idle · poll starts on Sync'}
                  {sources.pulseFetching ? ' · syncing' : ''}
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
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold">Recent sync runs</h2>
              {sources.syncRuns.length === 0 ? (
                <p className="text-sm text-muted-foreground">No sync runs yet</p>
              ) : (
                <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                  {sources.syncRuns.slice(0, 12).map((run) => (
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

      <ManualImportDialog
        open={manualImportOpen}
        submitting={sources.isImporting}
        onClose={() => setManualImportOpen(false)}
        onImport={async (input) => {
          if (await sources.importListing(input)) setManualImportOpen(false);
        }}
      />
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
