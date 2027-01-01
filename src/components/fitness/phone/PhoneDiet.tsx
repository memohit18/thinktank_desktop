'use client';

import Link from 'next/link';
import { Download, History, Info, Replace, Salad } from 'lucide-react';
import type { DietDashboardProps } from '@/components/fitness/diet/DietDashboard';
import FuelCard from '@/components/fitness/phone/FuelCard';
import { FitnessPage, PageHeader } from '@/components/fitness/phone/page';
import PlanHistorySheet from '@/components/fitness/phone/PlanHistorySheet';
import {
  Card,
  CARD_TITLE_CLASS,
  DayPills,
  Hero,
  IconTile,
  KeyValues,
  RoundButton,
  SMALL_CLASS,
  Stats,
  TextButton,
} from '@/components/phone/kit';
import { MEAL_TYPE_ORDER } from '@/lib/fitness/meals/constants';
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

  const groups = MEAL_TYPE_ORDER.flatMap((type) => {
    const foods = meals.filter((meal) => meal.type === type);
    return foods.length ? [{ type, foods }] : [];
  });

  return (
    <FitnessPage>
      <PageHeader
        title={label ? sentenceCase(label) : 'Your diet plan'}
        hint={`${diet.mealsPerDay} meals a day, ${diet.durationWeeks} weeks`}
      >
        <RoundButton
          icon={Download}
          label="Save plan"
          tone="card"
          onClick={onDownload}
        />
        <RoundButton
          icon={History}
          label="Diet history"
          tone="card"
          debounce={false}
          onClick={onOpenHistory}
        />
      </PageHeader>

      <Hero tone="ink" label="Diet plan">
        <Stats
          on="ink"
          items={[
            {
              label: 'kcal a day',
              value: Math.round(diet.dailyCalories).toLocaleString(),
            },
            { label: 'Protein', value: `${Math.round(diet.dailyProtein)} g` },
            {
              label: 'Followed',
              value: compliance == null ? '–' : `${Math.round(compliance)}%`,
            },
          ]}
        />
      </Hero>

      <section className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className={CARD_TITLE_CLASS}>Weekly plan</h2>
          <TextButton
            className="-my-2 py-2"
            disabled={isRegenerating}
            onClick={async () => onRegenerate()}
          >
            {isRegenerating ? 'Regenerating' : 'Regenerate'}
          </TextButton>
        </div>
        <DayPills days={week.days} value={activeDay} onChange={onDayChange} />
      </section>

      {groups.length ? (
        <ul className="grid grid-cols-2 gap-2.5 md:gap-4">
          {groups.map(({ type, foods }, index) => {
            const Icon = MEAL_ICONS[type];
            const isLastOdd =
              groups.length % 2 === 1 && index === groups.length - 1;
            return (
              <li key={type} className={`flex ${isLastOdd ? 'col-span-2' : ''}`}>
                <section
                  aria-label={DIET_MEAL_LABELS[type]}
                  className="flex w-full min-w-0 flex-col gap-2.5 rounded-[1.375rem] bg-card p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <IconTile icon={Icon} tone="accent" />
                    {foods.some((food) => food.canSwap) ? (
                      <Link
                        href="/fitness/meals"
                        aria-label={`Change ${DIET_MEAL_LABELS[type].toLowerCase()} in Eat`}
                        className="-mr-1 grid size-11 place-items-center rounded-full text-muted-foreground"
                      >
                        <Replace className="size-[18px]" aria-hidden />
                      </Link>
                    ) : null}
                  </div>
                  <p className={`text-muted-foreground ${SMALL_CLASS}`}>
                    {DIET_MEAL_LABELS[type]},{' '}
                    {Math.round(
                      foods.reduce((sum, food) => sum + food.calories, 0),
                    )}{' '}
                    kcal
                  </p>
                  <ul className="-mt-1.5 flex flex-col gap-1 text-[15px] font-semibold leading-5">
                    {foods.map((food) => (
                      <li key={food.id}>{food.name}</li>
                    ))}
                  </ul>
                </section>
              </li>
            );
          })}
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
        <FuelCard
          isWide
          title="Daily targets"
          calories={nutrition.calories}
          protein={nutrition.protein}
          carbs={nutrition.carbs}
          fats={nutrition.fats}
          fiber={fiber}
        />
      ) : null}
      {vitals.length ? (
        <Card>
          <KeyValues items={vitals} />
        </Card>
      ) : null}

      {notes.map((note) => (
        <p
          key={note}
          className="flex gap-3 rounded-[1.375rem] bg-difficulty-medium-bg p-4 text-[13px] font-semibold leading-[18px] text-difficulty-medium-text"
        >
          <Info className="size-[18px] shrink-0" aria-hidden />
          {note}
        </p>
      ))}

      {grocery?.items.length ? (
        <Card className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className={CARD_TITLE_CLASS}>Grocery list</h2>
            {typeof grocery.estimatedWeeklyCost === 'number' ? (
              <p className={`text-muted-foreground ${SMALL_CLASS}`}>
                about{' '}
                <span className="font-semibold text-foreground">
                  {!grocery.currency || grocery.currency === 'INR'
                    ? '₹'
                    : `${grocery.currency} `}
                  {Math.round(grocery.estimatedWeeklyCost).toLocaleString()}
                </span>{' '}
                a week
              </p>
            ) : null}
          </div>
          <ul className="flex flex-wrap gap-2">
            {grocery.items.map((item, index) => (
              <li
                key={item.id ?? `${item.name}-${index}`}
                className="rounded-2xl bg-muted px-3.5 py-2 text-sm font-semibold leading-5"
              >
                {item.name}
                {item.quantity ? (
                  <span className="font-medium text-muted-foreground">
                    {' '}
                    {item.quantity}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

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
    </FitnessPage>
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
