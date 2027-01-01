'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ImagePlus } from 'lucide-react';
import LineChart from '@/components/fitness/phone/LineChart';
import { FitnessPage, PageHeader } from '@/components/fitness/phone/page';
import PhoneProgressPhotos, {
  PROGRESS_PHOTOS_HREF,
  type PhotoActions,
} from '@/components/fitness/phone/PhoneProgressPhotos';
import {
  Bar,
  Card,
  CARD_TITLE_CLASS,
  Field,
  PhoneButton,
  SMALL_CLASS,
  Stats,
  TextButton,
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

const short = (value: number) => String(Number(value.toFixed(1)));
const kg = (value?: number | null) =>
  value == null ? '–' : `${short(value)} kg`;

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

  const change = analytics?.weightChangeKg;
  const weeks = analytics?.weeksElapsed ? Math.round(analytics.weeksElapsed) : 0;
  const remaining = analytics?.remainingWeightKg;
  const weeksLeft = Math.round(analytics?.estimatedWeeksRemaining ?? 0);
  const summary =
    insights?.paceLine || insights?.summary || analytics?.insightMessage;
  const urls = photos.photos.flatMap(
    (set) =>
      set.frontImageUrl ?? set.sideImageUrl ?? set.backImageUrl ?? [],
  );
  const percent = (value?: number | null) =>
    value == null ? '–' : `${Math.round(value)}%`;

  return (
    <FitnessPage>
      <PageHeader
        title={
          change && Math.abs(change) >= 0.05
            ? `${short(Math.abs(change))} kg ${change < 0 ? 'down' : 'up'}${
                weeks ? ` in ${weeks} ${weeks === 1 ? 'week' : 'weeks'}` : ''
              }`
            : analytics?.currentWeightKg
              ? `${kg(analytics.currentWeightKg)} now`
              : 'Your progress'
        }
        hint={
          remaining != null && weeksLeft > 0
            ? `${kg(Math.abs(remaining))} left, about ${weeksLeft} ${
                weeksLeft === 1 ? 'week' : 'weeks'
              } at this pace.`
            : (currentWeightHint ?? 'Add your weight to see your progress.')
        }
      />

      <Metrics
        series={{
          weight: weightPoints,
          bodyFat: bodyFatPoints,
          ...pickMeasurements(entries, analytics?.measurementTrends),
        }}
        currentWeightKg={analytics?.currentWeightKg}
        targetWeightKg={analytics?.targetWeightKg}
        goalPercent={analytics?.goalCompletionPercent}
      />

      <WeighIn
        // Starts again from the new weight after saving.
        key={analytics?.currentWeightKg ?? 'none'}
        currentKg={analytics?.currentWeightKg ?? null}
        isSaving={isSaving}
        onSave={onSave}
        onAddMore={() => setIsAdding(true)}
      />

      {summary ? (
        <Card>
          <h2 className={CARD_TITLE_CLASS}>
            {insights?.headline ?? 'How it is going'}
          </h2>
          <p className="mt-1 text-sm leading-[21px] text-muted-foreground">
            {summary}
          </p>
        </Card>
      ) : null}

      <Stats
        on="card"
        items={[
          {
            label: 'A week',
            value:
              analytics?.weeklyAverageWeightChangeKg == null
                ? '–'
                : `${signed(analytics.weeklyAverageWeightChangeKg)} kg`,
          },
          {
            label: 'Consistency',
            value: percent(analytics?.consistencyPercent),
          },
          {
            label: 'Plan followed',
            value: percent(analytics?.compliancePercent),
          },
          {
            label: 'Day streak',
            value:
              analytics?.currentStreakDays == null
                ? '–'
                : Math.round(analytics.currentStreakDays),
          },
          {
            label: 'Weeks done',
            value:
              analytics?.weeksElapsed == null
                ? '–'
                : analytics.plannedEtaWeeks
                  ? `${weeks} of ${Math.round(analytics.plannedEtaWeeks)}`
                  : weeks,
          },
          { label: 'Target', value: kg(analytics?.targetWeightKg) },
        ]}
      />

      <Card className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className={CARD_TITLE_CLASS}>Photos</h2>
          {urls.length ? (
            <Link
              href={PROGRESS_PHOTOS_HREF}
              className="text-[13px] font-semibold text-foreground underline underline-offset-[3px]"
            >
              See all
            </Link>
          ) : null}
        </div>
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
      </Card>

      {isAdding ? (
        <AddProgressSheet
          isSaving={isSaving}
          onClose={() => setIsAdding(false)}
          onSave={onSave}
        />
      ) : null}
    </FitnessPage>
  );
}

const METRICS = [
  { id: 'weight', label: 'Weight', unit: ' kg' },
  { id: 'bodyFat', label: 'Body fat', unit: '%' },
  { id: 'waist', label: 'Waist', unit: ' cm' },
  { id: 'chest', label: 'Chest', unit: ' cm' },
  { id: 'arm', label: 'Arms', unit: ' cm' },
  { id: 'thigh', label: 'Thighs', unit: ' cm' },
] as const;

type MetricId = (typeof METRICS)[number]['id'];

const MEASUREMENTS = [
  { id: 'waist', field: 'waistCm' },
  { id: 'chest', field: 'chestCm' },
  { id: 'arm', field: 'armCm' },
  { id: 'thigh', field: 'thighCm' },
] as const;

/** The server's trend, or one made from the entries. */
function pickMeasurements(
  entries: ProgressEntry[],
  trends?: ProgressAnalytics['measurementTrends'] | null,
) {
  return Object.fromEntries(
    MEASUREMENTS.map(({ id, field }) => [
      id,
      trends?.[id]?.length ? trends[id] : toChartPoints(entries, field),
    ]),
  ) as Record<(typeof MEASUREMENTS)[number]['id'], ChartPoint[]>;
}

/** One chart, and a tile for each thing it can show. */
function Metrics({
  series,
  currentWeightKg,
  targetWeightKg,
  goalPercent,
}: {
  series: Record<MetricId, ChartPoint[]>;
  currentWeightKg?: number | null;
  targetWeightKg?: number | null;
  goalPercent?: number | null;
}) {
  const [metricId, setMetricId] = useState<MetricId>('weight');
  // Null stays on the newest entry.
  const [picked, setPicked] = useState<number | null>(null);
  const metric = METRICS.find(({ id }) => id === metricId)!;
  const points = series[metricId];
  const last = points.length - 1;
  const index = Math.min(picked ?? last, last);
  const point = points[index];
  const ticks = [...new Set([0, Math.round(last / 2), last])]
    .filter((x) => x >= 0)
    .map((x) => ({ x, label: points[x]?.label ?? '' }));

  return (
    <>
      <Card className="p-5">
        {point ? (
          <>
            <div className="flex items-start justify-between gap-4">
              <p className="flex flex-col-reverse">
                <span className={`text-muted-foreground ${SMALL_CLASS}`}>
                  {metric.label}, {point.label}
                </span>
                <span className="text-[30px] font-bold leading-9 tracking-[-0.8px]">
                  {short(point.value)}
                  {metric.unit}
                </span>
              </p>
              {metricId === 'weight' && targetWeightKg ? (
                <p className="flex flex-col-reverse text-right">
                  <span className={`text-muted-foreground ${SMALL_CLASS}`}>
                    target
                  </span>
                  <span className="text-xl font-bold leading-9 tracking-[-0.3px]">
                    {kg(targetWeightKg)}
                  </span>
                </p>
              ) : null}
            </div>
            {points.length > 1 ? (
              <LineChart
                label={`${metric.label} over time`}
                line={points.map(({ value }, x) => ({ x, y: value }))}
                from={0}
                to={last}
                ticks={ticks}
                selected={index}
                selectedText={`${point.label}, ${short(point.value)}${metric.unit}`}
                onSelect={setPicked}
              />
            ) : (
              <p className="mt-3 text-sm leading-[21px] text-muted-foreground">
                One entry so far. The line starts with the next one.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm leading-[21px] text-muted-foreground">
            No {metric.label.toLowerCase()} yet. Add progress to start this
            chart.
          </p>
        )}
        {metricId === 'weight' && goalPercent != null ? (
          <div className="mt-3 flex flex-col gap-1.5">
            <p className={`flex justify-between ${SMALL_CLASS}`}>
              <span>Way to your target</span>
              <span className="font-semibold">{Math.round(goalPercent)}%</span>
            </p>
            <Bar label="Way to your target" value={goalPercent} />
          </div>
        ) : null}
      </Card>

      <div
        role="group"
        aria-label="Show in the chart"
        className="grid grid-cols-3 gap-2 md:grid-cols-6"
      >
        {METRICS.map(({ id, label, unit }) => {
          const values = series[id];
          const latest =
            values.at(-1)?.value ?? (id === 'weight' ? currentWeightKg : null);
          const change =
            latest != null && values.length > 1 ? latest - values[0].value : null;
          const isShown = id === metricId;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isShown}
              onClick={() => {
                setMetricId(id);
                setPicked(null);
              }}
              className={`flex min-w-0 flex-col rounded-[1.125rem] p-3 text-left transition-colors ${
                isShown
                  ? 'bg-inverse text-inverse-foreground dark:ring-2 dark:ring-inset dark:ring-accent'
                  : 'bg-card'
              }`}
            >
              <span className="text-[13px] leading-[18px] opacity-70">
                {label}
              </span>
              <span className="whitespace-nowrap text-[17px] font-bold leading-6 tracking-[-0.3px]">
                {latest == null ? '–' : `${short(latest)}${unit}`}
              </span>
              <span className="text-xs leading-4 opacity-70">
                {change == null || Math.abs(change) < 0.05
                  ? 'no change yet'
                  : `${signed(change)} so far`}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** The one number most people add, without opening a sheet. */
function WeighIn({
  currentKg,
  isSaving,
  onSave,
  onAddMore,
}: {
  currentKg: number | null;
  isSaving: boolean;
  onSave: PhoneProgressProps['onSave'];
  onAddMore: () => void;
}) {
  const [weight, setWeight] = useState(currentKg == null ? '' : short(currentKg));
  const isValid = Number(weight) > 0;
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={CARD_TITLE_CLASS}>Weigh in</h2>
        <TextButton debounce={false} className="-my-3 py-3" onClick={onAddMore}>
          Add progress
        </TextButton>
      </div>
      <form
        className="flex gap-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          if (isValid && !isSaving) void onSave({ weightKg: Number(weight) });
        }}
      >
        <label className="flex h-[50px] min-w-0 flex-1 items-center gap-1.5 rounded-2xl bg-background px-4 focus-within:ring-2 focus-within:ring-foreground">
          <span className="sr-only">Weight today</span>
          <input
            type="number"
            inputMode="decimal"
            step="any"
            min={0}
            placeholder="0"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            className="w-full min-w-0 bg-transparent text-xl font-bold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span aria-hidden className="text-sm text-muted-foreground">
            kg
          </span>
        </label>
        <PhoneButton
          type="submit"
          className="shrink-0"
          disabled={!isValid || isSaving}
        >
          {isSaving ? 'Saving' : 'Save weight'}
        </PhoneButton>
      </form>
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
