'use client';

import { useState } from 'react';
import {
  Check,
  Ellipsis,
  History,
  Plus,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import {
  AddMealSheet,
  AteSomethingElseSheet,
} from '@/components/fitness/meals/EatenFoodSheet';
import { PortionSheet } from '@/components/fitness/phone/MealSheets';
import PlanHistorySheet from '@/components/fitness/phone/PlanHistorySheet';
import {
  Bar,
  Card,
  DayPills,
  EmptyCard,
  Hero,
  IconTile,
  LIST_CLASS,
  PhoneButton,
  PhonePage,
  ROW_CLASS,
  RowText,
  SectionTitle,
  SMALL_CLASS,
  Tag,
  TextButton,
} from '@/components/phone/kit';
import type { useDailyCheckin } from '@/hooks/useDailyCheckin';
import type { useMealExecution } from '@/hooks/useMealExecution';
import type { useMeals } from '@/hooks/useMeals';
import { MEAL_DAY_FULL_LABELS, MEAL_TYPE_LABELS } from '@/lib/fitness/meals/constants';
import { formatMealAmount } from '@/lib/fitness/meals/mealAmount';
import type { MealDayKey, MealHistoryItem, MealItem } from '@/lib/fitness/meals/types';
import { buildWeek, MEAL_ICONS } from '@/lib/fitness/phoneFormat';
import { formatDay, sentenceCase } from '@/lib/phoneFormat';

type PhoneMealsProps = {
  plan: ReturnType<typeof useMeals>;
  execution: ReturnType<typeof useMealExecution>;
  checkin: ReturnType<typeof useDailyCheckin>;
  calories: { current: number; goal: number };
  protein: { current: number; goal: number };
  onRefresh: () => Promise<void>;
};

/** Fitness, Meals tab. MealsPage loads the data and has the desktop version. */
export default function PhoneMeals({
  plan,
  execution,
  checkin,
  calories,
  protein,
  onRefresh,
}: PhoneMealsProps) {
  const { today, meals, schedule, history, active } = plan;
  const week = buildWeek(today?.date);
  const [selectedDay, setSelectedDay] = useState<MealDayKey | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [portionMealId, setPortionMealId] = useState<string | null>(null);

  const day = selectedDay ?? week.todayKey;
  const isToday = day === week.todayKey;
  const dayMeals = isToday
    ? meals
    : (schedule?.days.find((entry) => entry.day === day)?.meals ?? []);
  const portionMeal = meals.find((meal) => meal.id === portionMealId);
  const replaceMeal = meals.find((meal) => meal.id === plan.replaceMealId);
  const activePlanId = active?.id ?? today?.mealPlanId;
  const activePlan = history.find((item) => item.id === activePlanId);

  /** Runs a change, then updates the score. */
  const run = async (change: Promise<boolean>) => {
    const ok = await change;
    if (ok) void checkin.refresh();
    return ok;
  };

  return (
    <PhonePage>
      <DayPills
        days={week.days}
        value={day}
        todayKey={week.todayKey}
        onChange={setSelectedDay}
      />

      {isToday ? (
        <>
          <Hero label="Left today">
            <div className="flex justify-between gap-4">
              <BigNumber
                label="Left today"
                value={`${Math.max(0, Math.round(calories.goal - calories.current)).toLocaleString()} kcal`}
              />
              <BigNumber
                label="Protein left"
                value={`${Math.max(0, Math.round(protein.goal - protein.current))} g`}
              />
            </div>
            <div className="mt-3.5">
              <Bar
                on="accent"
                label="Calories eaten"
                value={calories.current}
                max={calories.goal}
              />
            </div>
          </Hero>
          <PhoneButton
            tone="ink"
            icon={Plus}
            debounce={false}
            onClick={() => setIsAdding(true)}
          >
            Add a meal you ate
          </PhoneButton>
        </>
      ) : null}

      {!plan.hasMealPlan && meals.length === 0 ? (
        <EmptyCard
          icon={UtensilsCrossed}
          title="No meal plan yet"
          message="Make a week of meals from your diet plan, then log them here."
        >
          <PhoneButton
            icon={Sparkles}
            disabled={plan.isGenerating}
            onClick={async () => {
              await plan.generate();
            }}
          >
            {plan.isGenerating ? 'Generating' : 'Generate meal plan'}
          </PhoneButton>
        </EmptyCard>
      ) : dayMeals.length === 0 ? (
        <Card>
          <p className="text-sm text-muted-foreground">
            No meals planned for {MEAL_DAY_FULL_LABELS[day]}.
          </p>
        </Card>
      ) : isToday ? (
        <ul className="flex flex-col gap-3">
          {dayMeals.map((meal) => (
            <li key={meal.id}>
              <MealCard
                meal={meal}
                isActing={
                  execution.isActing && execution.pendingMealId === meal.id
                }
                onLog={(portion) => run(execution.logPortion(meal.id, portion))}
                onSkip={() => run(execution.skip(meal.id))}
                onUndo={() => run(execution.undo(meal.id))}
                onMore={() => setPortionMealId(meal.id)}
                onSomethingElse={() => plan.setReplaceMealId(meal.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <ul className={LIST_CLASS}>
          {dayMeals.map((meal) => (
            <li key={meal.id} className={ROW_CLASS}>
              <IconTile icon={MEAL_ICONS[meal.type]} tone="accent" />
              <RowText
                title={meal.name}
                hint={`${MEAL_TYPE_LABELS[meal.type]}, ${Math.round(meal.calories)} kcal`}
              />
            </li>
          ))}
        </ul>
      )}

      {history.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Plan history">
            <TextButton
              debounce={false}
              onClick={() => plan.setIsHistoryOpen(true)}
            >
              See all
            </TextButton>
          </SectionTitle>
          <div className={LIST_CLASS}>
            <div className={ROW_CLASS}>
              <IconTile icon={History} />
              <RowText
                title={planTitle(activePlan ?? history[0])}
                hint={planDates(activePlan ?? history[0])}
              />
              {activePlan ? <Tag tone="accent">Active</Tag> : null}
            </div>
          </div>
        </section>
      ) : null}

      {isAdding ? (
        <AddMealSheet
          meals={meals}
          isSubmitting={execution.isAddingMeal}
          onClose={() => setIsAdding(false)}
          onConfirm={async (input) => {
            const ok = await execution.addMeal(input);
            if (ok) {
              setIsAdding(false);
              void onRefresh();
            }
            return ok;
          }}
        />
      ) : null}

      {portionMeal ? (
        <PortionSheet
          key={portionMeal.id}
          meal={portionMeal}
          isSubmitting={execution.isActing}
          onClose={() => setPortionMealId(null)}
          onSave={async (portion, notes) => {
            const ok = await run(
              execution.logPortion(portionMeal.id, portion, notes),
            );
            if (ok) setPortionMealId(null);
          }}
        />
      ) : null}

      {replaceMeal ? (
        <AteSomethingElseSheet
          key={replaceMeal.id}
          meal={replaceMeal}
          meals={meals}
          isSubmitting={execution.isReplacing}
          onClose={() => plan.setReplaceMealId(null)}
          onConfirm={async (input) => {
            const ok = await run(execution.replace(replaceMeal.id, input));
            if (ok) plan.setReplaceMealId(null);
            return ok;
          }}
        />
      ) : null}

      {plan.isHistoryOpen ? (
        <PlanHistorySheet
          title="Plan history"
          icon={UtensilsCrossed}
          rows={history.map((item) => ({
            id: item.id,
            title: planTitle(item),
            hint: planDates(item),
            isActive: item.id === activePlanId,
          }))}
          isLoading={plan.isHistoryLoading}
          isBusy={plan.isActivating}
          onClose={() => plan.setIsHistoryOpen(false)}
          onActivate={(id) => void plan.activate(id)}
        />
      ) : null}
    </PhonePage>
  );
}

function planTitle(item: MealHistoryItem) {
  const name = item.label?.trim() || item.goal?.trim();
  return name ? sentenceCase(name) : 'Meal plan';
}

function planDates(item: MealHistoryItem) {
  const start = formatDay(item.startDate ?? item.createdAt);
  return start ? `Started ${start}` : undefined;
}

function BigNumber({ label, value }: { label: string; value: string }) {
  return (
    <p>
      <span className={`block ${SMALL_CLASS}`}>{label}</span>
      <span className="block text-3xl font-bold leading-[34px] tracking-[-0.8px]">
        {value}
      </span>
    </p>
  );
}

const DONE_LABELS: Record<string, string> = {
  completed: 'Eaten',
  partial: 'Partly eaten',
  skipped: 'Skipped',
  replaced: 'Ate something else',
};

function MealCard({
  meal,
  isActing,
  onLog,
  onSkip,
  onUndo,
  onMore,
  onSomethingElse,
}: {
  meal: MealItem;
  isActing: boolean;
  onLog: (portion: number) => Promise<boolean>;
  onSkip: () => Promise<boolean>;
  onUndo: () => Promise<boolean>;
  onMore: () => void;
  onSomethingElse: () => void;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const doneLabel = DONE_LABELS[meal.status];
  const wasEaten = Boolean(doneLabel) && meal.status !== 'skipped';
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        {meal.imageUrl && meal.imageUrl !== failedUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={meal.imageUrl}
            alt=""
            title={meal.imageCredit ?? undefined}
            className="size-[52px] shrink-0 rounded-2xl object-cover"
            onError={() => setFailedUrl(meal.imageUrl ?? null)}
          />
        ) : (
          <IconTile large icon={MEAL_ICONS[meal.type]} tone="accent" />
        )}
        <div className="min-w-0">
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            {[MEAL_TYPE_LABELS[meal.type], meal.scheduledTime]
              .filter(Boolean)
              .join(', ')}
          </p>
          <h2 className="text-base font-semibold leading-[22px]">{meal.name}</h2>
          {meal.insteadOf ? (
            <p className={`text-muted-foreground ${SMALL_CLASS}`}>
              Instead of {meal.insteadOf}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Tag>{formatMealAmount(meal.quantity ?? 1, meal.servingSize)}</Tag>
        <Tag>{Math.round(meal.calories)} kcal</Tag>
        <Tag>{Math.round(meal.protein)} g protein</Tag>
        <Tag>{Math.round(meal.carbs)} g carbs</Tag>
        <Tag>{Math.round(meal.fats)} g fats</Tag>
      </div>
      {doneLabel ? (
        <div className="flex items-center justify-between">
          <Tag tone={wasEaten ? 'good' : 'soft'}>{doneLabel}</Tag>
          <TextButton
            className="-my-2 py-2"
            disabled={isActing}
            onClick={async () => {
              await onUndo();
            }}
          >
            {meal.isExtra ? 'Remove' : 'Undo'}
          </TextButton>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <PhoneButton
              size="sm"
              icon={Check}
              disabled={isActing}
              onClick={async () => {
                await onLog(1);
              }}
            >
              Ate it
            </PhoneButton>
            <PhoneButton
              tone="soft"
              size="sm"
              disabled={isActing}
              onClick={async () => {
                await onLog(0.5);
              }}
            >
              Half
            </PhoneButton>
            <PhoneButton
              tone="soft"
              size="sm"
              disabled={isActing}
              onClick={async () => {
                await onSkip();
              }}
            >
              Skip
            </PhoneButton>
            <PhoneButton
              tone="soft"
              size="sm"
              icon={Ellipsis}
              debounce={false}
              disabled={isActing}
              aria-label={`More for ${meal.name}`}
              onClick={onMore}
            />
          </div>
          {meal.canSwap !== false ? (
            <TextButton
              debounce={false}
              className="-mb-2 self-start py-2"
              disabled={isActing}
              onClick={onSomethingElse}
            >
              I ate something else
            </TextButton>
          ) : null}
        </>
      )}
    </Card>
  );
}
