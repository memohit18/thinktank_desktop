'use client';

import { Check, Flag, RefreshCw } from 'lucide-react';
import {
  Card,
  Hero,
  IconTile,
  KeyValues,
  LIST_CLASS,
  PhoneButton,
  PhonePage,
  ROW_CLASS,
  RowText,
  SectionTitle,
  Stats,
  Tag,
} from '@/components/phone/kit';
import type { TransformationDashboardProps } from '@/components/fitness/transformation/TransformationDashboard';
import { formatDay, sentenceCase } from '@/lib/phoneFormat';
import {
  BODY_METRICS,
  TRANSFORMATION_TIPS,
} from '@/lib/fitness/transformation/constants';

const kg = (value: number) =>
  value > 0 ? `${Number(value.toFixed(1))} kg` : '–';

/** Fitness, Plan tab. The desktop version is TransformationDashboard. */
export default function PhonePlan({
  transformation,
  history,
  workoutDaysPerWeek,
  isRegenerating,
  onRegenerate,
}: TransformationDashboardProps) {
  const { currentWeightKg, targetWeightKg, estimatedWeeks } = transformation;
  const milestones = [...(transformation.milestones ?? [])].sort(
    (a, b) => a.weekNumber - b.weekNumber,
  );
  const next = milestones.find((item) => item.status === 'pending');
  const goal = transformation.targetPhysique ?? transformation.goal;
  const metrics = BODY_METRICS.filter(({ id }) =>
    ['bmi', 'bmr', 'tdee'].includes(id),
  );
  const { currentBodyFat, targetBodyFat } = transformation;

  return (
    <PhonePage>
      <Hero label="Your plan">
        <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
          {goal ? sentenceCase(goal) : 'Your plan'}
          {estimatedWeeks > 0 ? ` in ${estimatedWeeks} weeks` : ''}
        </h1>
        <div className="mt-4">
          <Stats
            on="accent"
            items={[
              { label: 'Start', value: kg(currentWeightKg) },
              { label: 'Goal', value: kg(targetWeightKg) },
              {
                label: 'A week',
                value:
                  currentWeightKg > 0 && targetWeightKg > 0 && estimatedWeeks > 0
                    ? `${((targetWeightKg - currentWeightKg) / estimatedWeeks)
                        .toFixed(1)
                        .replace('-', '−')} kg`
                    : '–',
              },
            ]}
          />
        </div>
      </Hero>

      {milestones.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Milestones">
            {next ? `Next is week ${next.weekNumber}` : null}
          </SectionTitle>
          <ul className={LIST_CLASS}>
            {milestones.map((item) => {
              const isDone = item.status === 'completed';
              const Icon = isDone ? Check : Flag;
              return (
                <li key={item.id ?? item.weekNumber} className={ROW_CLASS}>
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-full ${
                      isDone
                        ? 'bg-accent text-accent-foreground'
                        : item === next
                          ? 'bg-foreground text-background'
                          : 'bg-muted'
                    }`}
                  >
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <RowText
                    title={`Week ${item.weekNumber}, ${kg(item.targetWeightKg)}`}
                    hint={
                      isDone
                        ? 'Reached'
                        : item.targetBodyFat
                          ? `Body fat around ${item.targetBodyFat}%`
                          : undefined
                    }
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {currentBodyFat || targetBodyFat ? (
        <Card className="flex flex-col gap-3">
          <h2 className="text-base font-semibold leading-[22px]">Body fat</h2>
          <Stats
            on="soft"
            columns={2}
            items={[
              {
                label: 'Now',
                value: currentBodyFat ? `${currentBodyFat}%` : '–',
              },
              {
                label: 'Target',
                value: targetBodyFat ? `${targetBodyFat}%` : '–',
              },
            ]}
          />
        </Card>
      ) : null}

      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-semibold leading-[22px]">Every day</h2>
        <KeyValues
          items={[
            {
              label: 'Calories',
              value: `${Math.round(transformation.dailyCalories).toLocaleString()} kcal`,
            },
            {
              label: 'Protein',
              value: `${Math.round(transformation.dailyProtein)} g`,
            },
            ...(workoutDaysPerWeek
              ? [{ label: 'Workout days', value: `${workoutDaysPerWeek} a week` }]
              : []),
          ]}
        />
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-semibold leading-[22px]">
          Your body in numbers
        </h2>
        <ul className="flex flex-col gap-3">
          {metrics.map((metric) => (
            <li key={metric.id} className="flex items-center gap-3">
              <RowText title={metric.label} hint={metric.description} />
              <span className="shrink-0 text-right">
                <span className="block text-sm font-semibold">
                  {metric.getValue(transformation)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {metric.getBadge?.(transformation)?.label}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <section className="flex flex-col gap-3">
        <SectionTitle title="Focus this week" />
        <ul className={LIST_CLASS}>
          {TRANSFORMATION_TIPS.map((tip) => (
            <li key={tip.id} className={ROW_CLASS}>
              <IconTile icon={tip.icon} />
              <RowText title={tip.title} hint={tip.description} />
            </li>
          ))}
        </ul>
      </section>

      {history.length > 1 ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Earlier plans" />
          <ul className={LIST_CLASS}>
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
        </section>
      ) : null}

      <PhoneButton
        tone="outline"
        icon={RefreshCw}
        disabled={isRegenerating}
        onClick={onRegenerate}
      >
        {isRegenerating ? 'Regenerating' : 'Regenerate plan'}
      </PhoneButton>
    </PhonePage>
  );
}
