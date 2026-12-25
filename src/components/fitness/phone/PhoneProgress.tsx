'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ImagePlus, Plus } from 'lucide-react';
import PhoneProgressPhotos, {
  PROGRESS_PHOTOS_HREF,
  type PhotoActions,
} from '@/components/fitness/phone/PhoneProgressPhotos';
import PhoneTrend from '@/components/fitness/phone/PhoneTrend';
import {
  Bar,
  Card,
  Chips,
  Field,
  Hero,
  PhoneButton,
  PhonePage,
  SectionTitle,
  SMALL_CLASS,
  Stats,
  TITLE_CLASS,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { signed } from '@/lib/phoneFormat';
import { toChartPoints } from '@/lib/fitness/progress/progressResponse';
import type {
  AddProgressPayload,
  ChartPoint,
  ProgressAnalytics,
  ProgressEntry,
  ProgressInsights,
} from '@/lib/fitness/progress/types';

const kg = (value?: number | null) =>
  value == null ? '–' : `${Number(value.toFixed(1))} kg`;

type PhoneProgressProps = {
  analytics: ProgressAnalytics | null;
  insights?: ProgressInsights | null;
  entries: ProgressEntry[];
  weightPoints: ChartPoint[];
  bodyFatPoints: ChartPoint[];
  currentWeightHint?: string;
  isSaving: boolean;
  onSave: (payload: AddProgressPayload) => Promise<unknown>;
  photos: PhotoActions;
};

/** Fitness, Progress tab. ProgressPage loads the data and has the desktop version. */
export default function PhoneProgress({
  analytics,
  insights,
  entries,
  weightPoints,
  bodyFatPoints,
  currentWeightHint,
  isSaving,
  onSave,
  photos,
}: PhoneProgressProps) {
  const showsPhotos = useSearchParams().get('view') === 'photos';
  const [isAdding, setIsAdding] = useState(false);

  if (showsPhotos) return <PhoneProgressPhotos {...photos} />;

  const remaining = analytics?.remainingWeightKg;
  const weeksLeft = analytics?.estimatedWeeksRemaining;
  const summary =
    insights?.paceLine || insights?.summary || analytics?.insightMessage;
  const bodyFat = bodyFatPoints.at(-1)?.value;
  const urls = photos.photos.flatMap(
    (set) =>
      set.frontImageUrl ?? set.sideImageUrl ?? set.backImageUrl ?? [],
  );

  return (
    <PhonePage>
      <Hero label="Weight">
        <div className="flex items-end justify-between gap-4">
          <p>
            <span className={`block ${SMALL_CLASS}`}>Current weight</span>
            <span className="block text-[38px] font-bold leading-[42px] tracking-[-1px]">
              {kg(analytics?.currentWeightKg)}
            </span>
          </p>
          <p className="pb-1">
            <span className={`block ${SMALL_CLASS}`}>Target</span>
            <span className={`block ${TITLE_CLASS}`}>
              {kg(analytics?.targetWeightKg)}
            </span>
          </p>
        </div>
        <div className="mt-3.5">
          <Bar
            on="accent"
            label="Way to your target"
            value={analytics?.goalCompletionPercent ?? 0}
          />
        </div>
        <p className={`mt-3 ${SMALL_CLASS}`}>
          {remaining != null && weeksLeft != null && Math.round(weeksLeft) > 0
            ? `${kg(Math.abs(remaining))} left, about ${Math.round(weeksLeft)} ${
                Math.round(weeksLeft) === 1 ? 'week' : 'weeks'
              } at this pace.`
            : (currentWeightHint ?? 'Add your weight to see your progress.')}
        </p>
      </Hero>

      <PhoneButton
        tone="ink"
        icon={Plus}
        debounce={false}
        onClick={() => setIsAdding(true)}
      >
        Add progress
      </PhoneButton>

      {summary ? (
        <Card>
          <h2 className="text-base font-semibold leading-[22px]">
            {insights?.headline ?? 'How it is going'}
          </h2>
          <p className="mt-1 text-sm leading-[21px] text-muted-foreground">
            {summary}
          </p>
        </Card>
      ) : null}

      <TrendCard
        title="Weight"
        value={weightPoints.length ? kg(weightPoints.at(-1)?.value) : null}
        points={weightPoints}
      />
      <TrendCard
        title="Body fat"
        value={bodyFat != null ? `${Number(bodyFat.toFixed(1))}%` : null}
        points={bodyFatPoints}
      />
      <Measurements
        entries={entries}
        trends={analytics?.measurementTrends ?? null}
      />

      <Stats
        on="card"
        columns={2}
        items={[
          {
            label: 'Weight change',
            value:
              analytics?.weightChangeKg == null
                ? '–'
                : `${signed(analytics.weightChangeKg)} kg`,
          },
          {
            label: 'Weekly average',
            value:
              analytics?.weeklyAverageWeightChangeKg == null
                ? '–'
                : `${signed(analytics.weeklyAverageWeightChangeKg)} kg`,
          },
          {
            label: 'Consistency',
            value:
              analytics?.consistencyPercent == null
                ? '–'
                : `${Math.round(analytics.consistencyPercent)}%`,
          },
          {
            label: 'Current streak',
            value:
              analytics?.currentStreakDays == null
                ? '–'
                : `${Math.round(analytics.currentStreakDays)} days`,
          },
          {
            label: 'Plan followed',
            value:
              analytics?.compliancePercent == null
                ? '–'
                : `${Math.round(analytics.compliancePercent)}%`,
          },
          {
            label: 'Weeks done',
            value:
              analytics?.weeksElapsed == null
                ? '–'
                : analytics.plannedEtaWeeks
                  ? `${Math.round(analytics.weeksElapsed)} of ${Math.round(analytics.plannedEtaWeeks)}`
                  : Math.round(analytics.weeksElapsed),
          },
        ]}
      />

      <section className="flex flex-col gap-3">
        <SectionTitle title="Photos">
          {urls.length ? (
            <Link
              href={PROGRESS_PHOTOS_HREF}
              className="font-semibold text-foreground underline underline-offset-[3px]"
            >
              See all
            </Link>
          ) : null}
        </SectionTitle>
        {urls.length ? (
          <Link
            href={PROGRESS_PHOTOS_HREF}
            aria-label="Open progress photos"
            className="grid grid-cols-3 gap-2.5"
          >
            {urls.slice(0, 3).map((url) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={url}
                src={url}
                alt=""
                className="aspect-[3/4] w-full rounded-2xl bg-muted object-cover"
              />
            ))}
          </Link>
        ) : (
          <Link
            href={PROGRESS_PHOTOS_HREF}
            className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-[1.375rem] border border-dashed border-input text-sm font-semibold"
          >
            <ImagePlus className="size-5" aria-hidden />
            Add your first photos
          </Link>
        )}
      </section>

      {isAdding ? (
        <AddProgressSheet
          isSaving={isSaving}
          onClose={() => setIsAdding(false)}
          onSave={onSave}
        />
      ) : null}
    </PhonePage>
  );
}

function TrendCard({
  title,
  value,
  points,
}: {
  title: string;
  value: string | null;
  points: ChartPoint[];
}) {
  return (
    <Card>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold leading-[22px]">{title}</h2>
        {value ? <p className={TITLE_CLASS}>{value}</p> : null}
      </div>
      <PhoneTrend label={title} points={points} />
    </Card>
  );
}

const MEASUREMENTS = [
  { value: 'waist', label: 'Waist', field: 'waistCm' },
  { value: 'chest', label: 'Chest', field: 'chestCm' },
  { value: 'arm', label: 'Arms', field: 'armCm' },
  { value: 'thigh', label: 'Thighs', field: 'thighCm' },
] as const;

type Measurement = (typeof MEASUREMENTS)[number];

function Measurements({
  entries,
  trends,
}: {
  entries: ProgressEntry[];
  trends: ProgressAnalytics['measurementTrends'] | null;
}) {
  const [selected, setSelected] = useState<Measurement['value']>('waist');
  const { field } = MEASUREMENTS.find((item) => item.value === selected)!;
  const points = trends?.[selected]?.length
    ? trends[selected]
    : toChartPoints(entries, field);
  const latest = points.at(-1)?.value;
  const change = latest != null ? latest - points[0].value : 0;

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-base font-semibold leading-[22px]">Measurements</h2>
      <Chips
        label="Measurement"
        options={MEASUREMENTS}
        value={selected}
        onChange={setSelected}
      />
      <PhoneTrend label="Measurement" points={points} />
      {latest != null ? (
        <p className="flex items-baseline justify-between gap-3">
          <span className={`text-muted-foreground ${SMALL_CLASS}`}>
            {change === 0
              ? 'No change so far'
              : `${change < 0 ? 'Down' : 'Up'} ${Number(Math.abs(change).toFixed(1))} cm since you started`}
          </span>
          <span className="text-sm font-semibold">
            {Number(latest.toFixed(1))} cm
          </span>
        </p>
      ) : null}
    </Card>
  );
}

const ENTRY_FIELDS = [
  { key: 'weightKg', label: 'Weight (kg)' },
  { key: 'bodyFatPercentage', label: 'Body fat (%)' },
  { key: 'waistCm', label: 'Waist (cm)' },
  { key: 'chestCm', label: 'Chest (cm)' },
  { key: 'armCm', label: 'Arm (cm)' },
  { key: 'thighCm', label: 'Thigh (cm)' },
] as const;

type EntryKey = (typeof ENTRY_FIELDS)[number]['key'];

function AddProgressSheet({
  isSaving,
  onClose,
  onSave,
}: {
  isSaving: boolean;
  onClose: () => void;
  onSave: PhoneProgressProps['onSave'];
}) {
  const [values, setValues] = useState<Partial<Record<EntryKey, string>>>({});
  const [notes, setNotes] = useState('');

  const payload: AddProgressPayload = { notes: notes.trim() || undefined };
  for (const { key } of ENTRY_FIELDS) {
    const text = values[key]?.trim();
    if (text && Number.isFinite(Number(text))) payload[key] = Number(text);
  }
  const isEmpty = Object.values(payload).every((value) => value === undefined);

  return (
    <PhoneSheet
      title="Add progress"
      onClose={onClose}
      footer={
        <PhoneButton
          disabled={isSaving || isEmpty}
          onClick={async () => {
            if (await onSave(payload)) onClose();
          }}
        >
          {isSaving ? 'Saving' : 'Save progress'}
        </PhoneButton>
      }
    >
      <p className="text-sm leading-[21px] text-muted-foreground">
        One entry a day. Saving again today updates it.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {ENTRY_FIELDS.map(({ key, label }) => (
          <Field
            key={key}
            type="number"
            label={label}
            value={values[key] ?? ''}
            onChange={(value) =>
              setValues((current) => ({ ...current, [key]: value }))
            }
          />
        ))}
      </div>
      <Field
        label="Notes"
        placeholder="Feeling strong"
        value={notes}
        onChange={setNotes}
      />
    </PhoneSheet>
  );
}
