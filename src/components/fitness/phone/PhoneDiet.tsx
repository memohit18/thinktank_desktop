'use client';

import Link from 'next/link';
import {
  Download,
  History,
  Info,
  Replace,
  Salad,
  ShoppingBasket,
} from 'lucide-react';
import type { DietDashboardProps } from '@/components/fitness/diet/DietDashboard';
import PlanHistorySheet from '@/components/fitness/phone/PlanHistorySheet';
import {
  Card,
  DayPills,
  Hero,
  IconTile,
  KeyValues,
  LIST_CLASS,
  MetricBar,
  PhoneButton,
  PhonePage,
  ROW_CLASS,
  RowText,
  SectionTitle,
  SMALL_CLASS,
  Stats,
  TextButton,
} from '@/components/phone/kit';
import { DIET_DAY_FULL_LABELS, DIET_MEAL_LABELS } from '@/lib/fitness/diet/constants';
import type { DietDayKey, DietHistoryItem, DietMeal } from '@/lib/fitness/diet/types';
import { buildWeek, MEAL_ICONS } from '@/lib/fitness/phoneFormat';
import { formatDay, sentenceCase } from '@/lib/phoneFormat';

type PhoneDietProps = DietDashboardProps & {
  activeDay: DietDayKey;
  meals: DietMeal[];
  onDayChange: (day: DietDayKey) => void;
  onDownload: () => void;
};

/** Fitness, Diet tab. DietDashboard picks the day and has the desktop version. */
export default function PhoneDiet({
  diet,
  planner,
  history,
  isHistoryLoading = false,
  isHistoryOpen,
  isRegenerating,
  isActivating,
  isDeleting,
  isPlannerFetching,
  onOpenHistory,
  onCloseHistory,
  onRegenerate,
  onActivate,
  onDelete,
  activeDay,
  meals,
  onDayChange,
  onDownload,
}: PhoneDietProps) {
  const week = buildWeek(planner?.date);
  const nutrition = diet.nutrition ?? planner?.nutrition;
  const fiber = nutrition?.fiber ?? planner?.vitals?.fiber;
  const compliance = planner?.dietCompliance;
  const label = planner?.label ?? diet.label ?? diet.goal;
  const notes = [
    planner?.targetNote,
    planner?.swapSuggestion?.message,
    planner?.coachInsight?.message,
  ].filter(Boolean);
  const grocery = diet.grocery;
  const vitals = [
    {
      label: 'Sodium',
      value: planner?.vitals?.sodium?.label || planner?.vitals?.sodium?.status,
    },
    {
      label: 'Caffeine',
      value:
        planner?.vitals?.caffeine?.current != null
          ? `${Math.round(planner.vitals.caffeine.current)} mg`
          : planner?.vitals?.caffeine?.status,
    },
  ].filter((item) => item.value);

  return (
    <PhonePage>
      <Hero label="Diet plan">
        <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
          {label ? sentenceCase(label) : 'Your diet plan'}
        </h1>
        <p className={`mt-0.5 ${SMALL_CLASS}`}>
          {diet.mealsPerDay} meals a day, {diet.durationWeeks} weeks
        </p>
        <div className="mt-4">
          <Stats
            on="accent"
            items={[
              {
                label: 'kcal',
                value: Math.round(diet.dailyCalories).toLocaleString(),
              },
              { label: 'Protein', value: `${Math.round(diet.dailyProtein)} g` },
              {
                label: 'Followed',
                value: compliance == null ? '–' : `${Math.round(compliance)}%`,
              },
            ]}
          />
        </div>
      </Hero>

      {notes.map((note) => (
        <p
          key={note}
          className="flex gap-3 rounded-[1.125rem] bg-difficulty-medium-bg p-4 text-[13px] font-semibold leading-[18px] text-difficulty-medium-text"
        >
          <Info className="size-[18px] shrink-0" aria-hidden />
          {note}
        </p>
      ))}

      <section className="flex flex-col gap-3">
        <SectionTitle title="Weekly plan">
          <TextButton
            disabled={isRegenerating}
            onClick={async () => onRegenerate()}
          >
            {isRegenerating ? 'Regenerating' : 'Regenerate'}
          </TextButton>
        </SectionTitle>
        <DayPills
          days={week.days}
          value={activeDay}
          onChange={onDayChange}
        />
      </section>

      {meals.length ? (
        <ul className={LIST_CLASS}>
          {meals.map((meal) => (
            <li key={meal.id} className={ROW_CLASS}>
              <IconTile icon={MEAL_ICONS[meal.type]} tone="accent" />
              <RowText
                title={meal.name}
                hint={`${DIET_MEAL_LABELS[meal.type]}, ${Math.round(meal.calories)} kcal`}
              />
              {meal.canSwap ? (
                <Link
                  href="/fitness/meals"
                  aria-label={`Replace ${meal.name} in Meals`}
                  className="-mr-2 grid size-11 shrink-0 place-items-center text-muted-foreground"
                >
                  <Replace className="size-[18px]" aria-hidden />
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <p role="status" className="text-sm text-muted-foreground">
            {isPlannerFetching
              ? 'Loading meals'
              : `No meals planned for ${DIET_DAY_FULL_LABELS[activeDay]}.`}
          </p>
        </Card>
      )}

      {nutrition ? (
        <Card className="flex flex-col gap-3.5">
          <h2 className="text-base font-semibold leading-[22px]">
            Daily targets
          </h2>
          <MetricBar label="Calories" {...nutrition.calories} unit="kcal" />
          <MetricBar label="Protein" {...nutrition.protein} unit="g" />
          <MetricBar label="Carbs" {...nutrition.carbs} unit="g" />
          <MetricBar label="Fats" {...nutrition.fats} unit="g" />
          {fiber ? <MetricBar label="Fibre" {...fiber} unit="g" /> : null}
          {vitals.length ? <KeyValues items={vitals} /> : null}
        </Card>
      ) : null}

      {grocery?.items.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Grocery list" />
          <ul className={LIST_CLASS}>
            {grocery.items.map((item, index) => (
              <li key={item.id ?? `${item.name}-${index}`} className={ROW_CLASS}>
                <IconTile icon={ShoppingBasket} />
                <RowText title={item.name} hint={item.quantity} />
              </li>
            ))}
          </ul>
          {typeof grocery.estimatedWeeklyCost === 'number' ? (
            <p className="flex items-baseline justify-between text-sm">
              <span className={`text-muted-foreground ${SMALL_CLASS}`}>
                Estimated cost this week
              </span>
              <span className="font-semibold">
                {!grocery.currency || grocery.currency === 'INR'
                  ? '₹'
                  : `${grocery.currency} `}
                {Math.round(grocery.estimatedWeeklyCost).toLocaleString()}
              </span>
            </p>
          ) : null}
        </section>
      ) : null}

      <div className="flex gap-2">
        <PhoneButton
          tone="outline"
          icon={Download}
          className="flex-1"
          onClick={onDownload}
        >
          Save plan
        </PhoneButton>
        <PhoneButton
          tone="outline"
          icon={History}
          className="flex-1"
          debounce={false}
          onClick={onOpenHistory}
        >
          History
        </PhoneButton>
      </div>

      {isHistoryOpen ? (
        <PlanHistorySheet
          title="Diet history"
          icon={Salad}
          rows={history.map((item) => ({
            id: item.id,
            title: historyTitle(item),
            hint: historyHint(item),
            isActive: item.id === diet.id,
          }))}
          isLoading={isHistoryLoading}
          isBusy={Boolean(isActivating || isDeleting)}
          onClose={onCloseHistory}
          onActivate={onActivate}
          onDelete={onDelete}
        />
      ) : null}
    </PhonePage>
  );
}

function historyTitle(item: DietHistoryItem) {
  const name = item.label ?? item.goal;
  return name ? sentenceCase(name) : 'Diet plan';
}

function historyHint(item: DietHistoryItem) {
  const start = formatDay(item.createdAt);
  return start
    ? `Started ${start}`
    : `${Math.round(item.dailyCalories).toLocaleString()} kcal`;
}
