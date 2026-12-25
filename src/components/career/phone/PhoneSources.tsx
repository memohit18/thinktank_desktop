'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Clock,
  History,
  Radar,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  Card,
  EmptyCard,
  Field,
  Hero,
  IconTile,
  KeyValues,
  LIST_CLASS,
  PhoneButton,
  PhonePage,
  RoundButton,
  ROW_CLASS,
  RowText,
  SectionTitle,
  SelectField,
  SMALL_CLASS,
  Tag,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import {
  canSyncSource,
  type DiscoverySources,
} from '@/hooks/useDiscoverySources';
import type { JobSourceConnection } from '@/lib/job-agent/types';
import { formatDayTime, sentenceCase, timeAgo } from '@/lib/phoneFormat';

type OpenSheet = 'history' | 'paste' | 'clear' | null;

/** Career, Discovery tab. The desktop version is CareerSourcesPage. */
export default function PhoneSources({
  sources,
}: {
  sources: DiscoverySources;
}) {
  const [sheet, setSheet] = useState<OpenSheet>(null);
  const { connections, syncRuns } = sources;
  const isLive = sources.aiActive || sources.syncInFlight;
  const closeSheet = () => setSheet(null);

  return (
    <PhonePage>
      <Hero tone="sky">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
              {connections
                .reduce((sum, item) => sum + (item.discoveredCount || 0), 0)
                .toLocaleString()}{' '}
              jobs
            </h1>
            <p className={SMALL_CLASS}>
              {isLive
                ? sources.aiActive
                  ? `${sources.pulse?.ai.workLabel ?? 'AI'} is working`
                  : 'Syncing now'
                : lastSync(connections)}
            </p>
          </div>
          <RoundButton
            tone="card"
            icon={History}
            label="What happened last"
            debounce={false}
            onClick={() => setSheet('history')}
          />
        </div>
        {connections.some(canSyncSource) ? (
          <PhoneButton
            tone="ink"
            icon={RefreshCw}
            className="mt-4 w-full"
            disabled={sources.isSyncing}
            onClick={sources.syncAll}
          >
            {sources.isSyncing ? 'Starting' : 'Sync all sources'}
          </PhoneButton>
        ) : null}
      </Hero>

      <section className="flex flex-col gap-3">
        <SectionTitle title="Your sources" />
        {connections.length ? (
          connections.map((source) => (
            <SourceCard key={source.id} source={source} sources={sources} />
          ))
        ) : (
          <EmptyCard
            icon={Radar}
            tone="sky"
            title="No sources yet"
            message="Connect a job board below, or paste a job yourself."
          />
        )}
      </section>

      <AddSource sources={sources} />

      {syncRuns.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Recent syncs" />
          <ul className={LIST_CLASS}>
            {syncRuns.slice(0, 12).map((run) => {
              const failed = Boolean(run.error) || run.status === 'failed';
              const done = ['succeeded', 'success', 'completed'].includes(
                run.status,
              );
              return (
                <li key={run.id} className={ROW_CLASS}>
                  <IconTile
                    icon={failed ? X : done ? Check : Clock}
                    tone={failed ? 'danger' : 'soft'}
                  />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <RowText
                      title={
                        run.connection?.sourceDefinition?.name ??
                        run.connection?.name ??
                        'Source'
                      }
                      hint={[
                        timeAgo(run.createdAt),
                        run.error ??
                          (done
                            ? `${run.listingsUpserted} saved`
                            : sentenceCase(run.status).toLowerCase()),
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <PhoneButton
        tone="outline"
        icon={ClipboardPaste}
        debounce={false}
        onClick={() => setSheet('paste')}
      >
        Paste a job yourself
      </PhoneButton>
      <PhoneButton
        tone="danger"
        icon={Trash2}
        debounce={false}
        onClick={() => setSheet('clear')}
      >
        Clear job feed
      </PhoneButton>

      {sheet === 'history' ? (
        <HistorySheet sources={sources} onClose={closeSheet} />
      ) : null}
      {sheet === 'paste' ? (
        <PasteSheet sources={sources} onClose={closeSheet} />
      ) : null}
      {sheet === 'clear' ? (
        <PhoneSheet
          title="Clear job feed?"
          onClose={closeSheet}
          footer={
            <>
              <PhoneButton
                tone="danger"
                disabled={sources.isClearing}
                onClick={async () => {
                  if (await sources.clear()) closeSheet();
                }}
              >
                {sources.isClearing ? 'Clearing' : 'Clear job feed'}
              </PhoneButton>
              <PhoneButton tone="plain" debounce={false} onClick={closeSheet}>
                Keep it
              </PhoneButton>
            </>
          }
        >
          <p className="text-sm leading-[21px] text-muted-foreground">
            This removes your matched jobs, applications and sync history. Your
            profile, resume, preferences and sources stay.
          </p>
        </PhoneSheet>
      ) : null}
    </PhonePage>
  );
}

function lastSync(connections: JobSourceConnection[]) {
  const latest = connections
    .map((item) => item.lastSuccessAt)
    .filter((value): value is string => Boolean(value))
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];
  const when = timeAgo(latest);
  return when ? `Last synced ${when.toLowerCase()}` : 'Not synced yet';
}

function health(source: JobSourceConnection) {
  const status = (source.healthStatus || '').toLowerCase();
  if (['error', 'unhealthy', 'degraded', 'failed'].includes(status)) {
    return { label: 'Needs you', tone: 'danger' } as const;
  }
  if (['healthy', 'ok'].includes(status)) {
    return { label: 'Healthy', tone: 'good' } as const;
  }
  return { label: 'Not checked', tone: 'soft' } as const;
}

function SourceCard({
  source,
  sources,
}: {
  source: JobSourceConnection;
  sources: DiscoverySources;
}) {
  const { label, tone } = health(source);
  const added = source.latestSyncRun?.listingsUpserted;
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <IconTile icon={Radar} tone="sky" />
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <RowText
            title={source.sourceDefinition?.name ?? source.name}
            hint={
              source.lastError ??
              `${source.discoveredCount.toLocaleString()} jobs${
                added != null ? `, ${added} in the last sync` : ''
              }`
            }
          />
        </span>
        <Tag tone={tone}>{label}</Tag>
      </div>
      {canSyncSource(source) ? (
        <PhoneButton
          tone="soft"
          icon={RefreshCw}
          disabled={sources.isSyncing}
          onClick={() => sources.syncOne(source.id)}
        >
          Sync now
        </PhoneButton>
      ) : (
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>
          This one cannot sync by itself. Use the Chrome extension on your
          computer, or paste a job.
        </p>
      )}
    </Card>
  );
}

function AddSource({ sources }: { sources: DiscoverySources }) {
  const { form, gmail } = sources;
  const key = form.selected?.key;
  const board =
    key === 'greenhouse'
      ? {
          label: 'Greenhouse board token',
          value: form.boardToken,
          onChange: form.setBoardToken,
        }
      : key === 'lever'
        ? { label: 'Lever site name', value: form.site, onChange: form.setSite }
        : key === 'ashby'
          ? {
              label: 'Ashby board name',
              value: form.boardName,
              onChange: form.setBoardName,
            }
          : null;

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle title="Add a source" />
      <Card className="flex flex-col gap-3">
        {form.availableDefinitions.length ? (
          <>
            <SelectField
              label="Source"
              value={form.definitionId}
              onChange={form.setDefinitionId}
              options={[
                { value: '', label: 'Pick a source' },
                ...form.availableDefinitions.map((item) => ({
                  value: item.id,
                  label: item.supportsSync
                    ? item.name
                    : `${item.name}, extension or email`,
                })),
              ]}
            />
            {board ? (
              <>
                <Field {...board} />
                <Field
                  label="Company name (optional)"
                  value={form.companyName}
                  onChange={form.setCompanyName}
                />
              </>
            ) : null}
            {key === 'gmail_alerts' ? (
              <p className={`text-muted-foreground ${SMALL_CLASS}`}>
                Reads job alert emails from the last 3 days.{' '}
                {gmail?.connected && !gmail.needsReconnectForAlerts ? (
                  `Uses ${gmail.connection?.email ?? 'your Gmail'}.`
                ) : (
                  <Link
                    href="/career/outreach"
                    className="font-semibold text-foreground underline underline-offset-[3px]"
                  >
                    {gmail?.connected
                      ? 'Reconnect Gmail in Outreach first'
                      : 'Connect Gmail in Outreach first'}
                  </Link>
                )}
              </p>
            ) : null}
            <PhoneButton
              disabled={!form.definitionId || form.isConnecting}
              onClick={form.connect}
            >
              {form.isConnecting ? 'Connecting' : 'Connect source'}
            </PhoneButton>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Every source we support is already connected.
          </p>
        )}
      </Card>
    </section>
  );
}

function PasteSheet({
  sources,
  onClose,
}: {
  sources: DiscoverySources;
  onClose: () => void;
}) {
  const [link, setLink] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [text, setText] = useState('');
  return (
    <PhoneSheet
      title="Paste a job"
      onClose={onClose}
      footer={
        <PhoneButton
          disabled={sources.isImporting || !text.trim()}
          onClick={async () => {
            const added = await sources.importListing({
              descriptionText: text.trim(),
              title: title.trim() || undefined,
              companyName: company.trim() || undefined,
              sourceUrl: link.trim() || undefined,
            });
            if (added) onClose();
          }}
        >
          {sources.isImporting ? 'Adding' : 'Add to my jobs'}
        </PhoneButton>
      }
    >
      <Field
        label="Link (optional)"
        value={link}
        placeholder="https://"
        onChange={setLink}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Job title" value={title} onChange={setTitle} />
        <Field label="Company" value={company} onChange={setCompany} />
      </div>
      <Field
        label="Job description"
        rows={4}
        value={text}
        placeholder="Paste the full text here"
        onChange={setText}
      />
    </PhoneSheet>
  );
}

function HistorySheet({
  sources,
  onClose,
}: {
  sources: DiscoverySources;
  onClose: () => void;
}) {
  const { pulse } = sources;
  const check = pulse?.validation;
  const reasons = Object.entries(check?.reasons ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  return (
    <PhoneSheet title="What happened last" onClose={onClose}>
      {pulse?.ai.lastWorkLabel ? (
        <KeyValues
          items={[
            { label: 'Last AI work', value: pulse.ai.lastWorkLabel },
            {
              label: 'Model',
              value:
                [pulse.ai.lastProvider, pulse.ai.lastModel]
                  .filter(Boolean)
                  .join(', ') || 'Unknown',
            },
            {
              label: 'Finished',
              value: formatDayTime(pulse.ai.lastCompletedAt) ?? 'Unknown',
            },
          ]}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          No finished AI work yet.
        </p>
      )}
      <hr className="border-border" />
      {check ? (
        <KeyValues
          items={[
            {
              label: 'Last check of new jobs',
              value: formatDayTime(check.at) ?? 'Unknown',
            },
            { label: 'Found', value: check.fetched },
            { label: 'Kept', value: check.accepted },
            { label: 'Left out', value: check.rejected },
            ...reasons.map(([reason, count]) => ({
              label: sentenceCase(reason),
              value: count,
            })),
          ]}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          New jobs have not been checked yet.
        </p>
      )}
    </PhoneSheet>
  );
}
