'use client';

import { useState, type ReactNode } from 'react';
import { Check, Flag, RefreshCw } from 'lucide-react';
import LineChart from '@/components/fitness/phone/LineChart';
import { FitnessPage, PageHeader } from '@/components/fitness/phone/page';
import {
  Card,
  CARD_TITLE_CLASS,
  Hero,
  PhoneButton,
  ROW_CLASS,
  RowText,
  SMALL_CLASS,
  Stats,
  Tag,
} from '@/components/phone/kit';
import type { TransformationDashboardProps } from '@/components/fitness/transformation/TransformationDashboard';
import {
  BODY_METRICS,
  TRANSFORMATION_TIPS,
} from '@/lib/fitness/transformation/constants';
import {
  currentWeek,
  plannedBodyFat,
  plannedWeight,
  valueAt,
  weighInLine,
  weighInOfWeek,
} from '@/lib/fitness/transformation/planLine';
import { formatDay, sentenceCase } from '@/lib/phoneFormat';
import { useGetProgressHistoryQuery } from '@/lib/services/progressApi';

const short = (value: number) => String(Number(value.toFixed(1)));
const kg = (value?: number | null) =>
  value && value > 0 ? `${short(value)} kg` : '–';

const TIP_TONES = [
  'bg-card',
  'bg-accent text-accent-foreground',
  'bg-pastel-lavender',
  'bg-pastel-peach',
];

/** Fitness, Plan tab. The desktop version is TransformationDashboard. */
export default function PhonePlan({
  transformation,
  history,
  workoutDaysPerWeek,
  isRegenerating,
  onRegenerate,
}: TransformationDashboardProps) {
  const { currentWeightKg, targetWeightKg, estimatedWeeks } = transformation;
  // The same page of entries as the Progress tab, so both share one request.
  const { data: progress } = useGetProgressHistoryQuery({ page: 1, limit: 50 });
  const thisWeek = currentWeek(transformation);
  const [pickedWeek, setPickedWeek] = useState<number | null>(null);
  const week = pickedWeek ?? thisWeek ?? 0;

  const weightLine = plannedWeight(transformation);
  const bodyFat = valueAt(plannedBodyFat(transformation), week);
  const weighIns = weighInLine(transformation, progress?.items ?? []);
  const weekLabel = week === 0 ? 'Start' : `Week ${week}`;
  const milestones = [...(transformation.milestones ?? [])].sort(
    (a, b) => a.weekNumber - b.weekNumber,
  );
  const goal = transformation.targetPhysique ?? transformation.goal;
  const hasWeights = currentWeightKg > 0 && targetWeightKg > 0;
  const title = [
    hasWeights
      ? `${short(currentWeightKg)} to ${short(targetWeightKg)} kg`
      : goal
        ? sentenceCase(goal)
        : 'Your plan',
    estimatedWeeks > 0 ? `in ${estimatedWeeks} weeks` : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <FitnessPage>
      <PageHeader
        title={title}
        hint={
          thisWeek
            ? `You are in week ${thisWeek}. Drag along the plan to see any week.`
            : goal
              ? sentenceCase(goal)
              : null
        }
      />

      {weightLine.length ? (
        <Hero tone="ink" label="Your plan by week">
          <dl className="mb-4 flex flex-wrap justify-between gap-x-3 gap-y-2 max-[359px]:grid max-[359px]:grid-cols-2">
            <Reading value={weekLabel} label={week === thisWeek ? 'now' : 'of the plan'} />
            <Reading value={kg(valueAt(weightLine, week))} label="planned" />
            <Reading
              value={kg(weighInOfWeek(weighIns, week))}
              label="you weighed"
            />
            {bodyFat ? (
              <Reading value={`${short(bodyFat)}%`} label="body fat goal" />
            ) : null}
          </dl>
          <LineChart
            on="ink"
            label="Planned weight by week"
            line={weighIns}
            planned={weightLine}
            from={0}
            to={estimatedWeeks}
            ticks={weekTicks(estimatedWeeks)}
            selected={week}
            selectedText={`${weekLabel}, ${kg(valueAt(weightLine, week))} planned`}
            onSelect={setPickedWeek}
          />
          <p className={`mt-1 opacity-70 ${SMALL_CLASS}`}>
            {weighIns.length
              ? 'Dashed is the plan, the line is your weight.'
              : 'Dashed is the plan. Your weight joins it after a weigh-in.'}
          </p>
        </Hero>
      ) : null}

      {milestones.length ? (
        <section className="flex flex-col gap-2.5">
          <h2 className={CARD_TITLE_CLASS}>Milestones</h2>
          <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden">
            {milestones.map((item) => {
              const isDone = item.status === 'completed';
              const isShown = item.weekNumber === week;
              const Icon = isDone ? Check : Flag;
              return (
                <li
                  key={item.id ?? item.weekNumber}
                  className="flex min-w-[6.25rem] flex-1"
                >
                  <button
                    type="button"
                    aria-pressed={isShown}
                    onClick={() => setPickedWeek(item.weekNumber)}
                    className={`flex w-full flex-col gap-2 rounded-[1.375rem] p-3 text-left transition-colors ${
                      isShown ? 'bg-accent text-accent-foreground' : 'bg-card'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2 text-[13px]">
                      Week {item.weekNumber}
                      <Icon className="size-4" aria-hidden />
                      {isDone ? <span className="sr-only">, reached</span> : null}
                    </span>
                    <span className="text-lg font-bold leading-6 tracking-[-0.3px]">
                      {kg(item.targetWeightKg)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <Card className="flex flex-col gap-3">
        <h2 className={CARD_TITLE_CLASS}>Every day</h2>
        <Stats
          on="soft"
          items={[
            {
              label: 'kcal',
              value: Math.round(transformation.dailyCalories).toLocaleString(),
            },
            {
              label: 'Protein',
              value: `${Math.round(transformation.dailyProtein)} g`,
            },
            { label: 'Workouts a week', value: workoutDaysPerWeek || '–' },
          ]}
        />
      </Card>

      <div className="grid gap-3.5 md:grid-cols-2 md:gap-4">
        <Card className="flex flex-col gap-3">
          <h2 className={CARD_TITLE_CLASS}>Your body in numbers</h2>
          <Stats
            on="soft"
            items={BODY_METRICS.filter(({ id }) =>
              ['bmi', 'bmr', 'tdee'].includes(id),
            ).map((metric) => ({
              label:
                metric.getBadge?.(transformation)?.label ??
                (metric.id === 'bmr' ? 'kcal at rest' : 'kcal burned a day'),
              value: (
                <>
                  <span className="block text-xs font-semibold leading-4 tracking-normal opacity-70">
                    {metric.label}
                  </span>
                  {metric.getValue(transformation)}
                </>
              ),
            }))}
          />
        </Card>
        {transformation.currentBodyFat || transformation.targetBodyFat ? (
          <Card className="flex flex-col gap-3">
            <h2 className={CARD_TITLE_CLASS}>Body fat</h2>
            <Stats
              on="soft"
              columns={2}
              items={[
                {
                  label: 'At the start',
                  value: transformation.currentBodyFat
                    ? `${transformation.currentBodyFat}%`
                    : '–',
                },
                {
                  label: 'Target',
                  value: transformation.targetBodyFat
                    ? `${transformation.targetBodyFat}%`
                    : '–',
                },
              ]}
            />
          </Card>
        ) : null}
      </div>

      <section className="flex flex-col gap-2.5">
        <h2 className={CARD_TITLE_CLASS}>Focus this week</h2>
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {TRANSFORMATION_TIPS.map((tip, index) => (
            <li
              key={tip.id}
              className={`flex flex-col gap-2 rounded-[1.375rem] p-3.5 ${TIP_TONES[index % TIP_TONES.length]}`}
            >
              <tip.icon className="size-6" aria-hidden />
              <h3 className="text-[15px] font-semibold leading-5">{tip.title}</h3>
              <p className={SMALL_CLASS}>{tip.description}</p>
            </li>
          ))}
        </ul>
      </section>

      {history.length > 1 ? (
        <Card className="pb-1">
          <h2 className={CARD_TITLE_CLASS}>Earlier plans</h2>
          <ul className="divide-y divide-border">
            {history.map((item) => (
              <li key={item.id} className={ROW_CLASS}>
                <RowText
                  title={`${kg(item.currentWeightKg)} to ${kg(item.targetWeightKg)}`}
                  hint={[
                    `${item.estimatedWeeks} weeks`,
                    formatDay(item.createdAt),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                />
                {item.id === transformation.id ? (
                  <Tag tone="accent">Active</Tag>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <PhoneButton
        tone="card"
        icon={RefreshCw}
        disabled={isRegenerating}
        onClick={onRegenerate}
      >
        {isRegenerating ? 'Regenerating' : 'Regenerate plan'}
      </PhoneButton>
    </FitnessPage>
  );
}

function Reading({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="flex min-w-0 flex-col-reverse justify-end">
      <dt className="text-xs leading-4 opacity-70">{label}</dt>
      <dd className="whitespace-nowrap text-[17px] font-bold leading-6 tracking-[-0.3px] md:text-2xl md:leading-8">
        {value}
      </dd>
    </div>
  );
}

/** At most seven week numbers under the chart. */
function weekTicks(weeks: number) {
  const step = Math.max(Math.ceil(weeks / 6), 1);
  return Array.from({ length: Math.floor(weeks / step) + 1 }, (_, index) => ({
    x: index * step,
    label: String(index * step),
  }));
}
