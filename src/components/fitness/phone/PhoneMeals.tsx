'use client';

import { useState } from 'react';
import { History, Plus, Sparkles, UtensilsCrossed } from 'lucide-react';
import {
  AddMealSheet,
  AteSomethingElseSheet,
} from '@/components/fitness/meals/EatenFoodSheet';
import MealCarousel from '@/components/fitness/phone/eat/MealCarousel';
import FuelCard from '@/components/fitness/phone/FuelCard';
import MealFoodSheet from '@/components/fitness/phone/MealFoodSheet';
import { FitnessPage, PageHeader } from '@/components/fitness/phone/page';
import PlanHistorySheet from '@/components/fitness/phone/PlanHistorySheet';
import WaterCard from '@/components/fitness/phone/WaterCard';
import {
  Card,
  DayPills,
  EmptyCard,
  PhoneButton,
  RoundButton,
} from '@/components/phone/kit';
import type { useDailyCheckin } from '@/hooks/useDailyCheckin';
import type { useHydration } from '@/hooks/useHydration';
import type { useMealExecution } from '@/hooks/useMealExecution';
import type { useMeals } from '@/hooks/useMeals';
import { buildDayStops } from '@/lib/fitness/dashboard/dayStops';
import { MEAL_DAY_FULL_LABELS } from '@/lib/fitness/meals/constants';
import type { MealDayKey, MealHistoryItem } from '@/lib/fitness/meals/types';
import { buildWeek } from '@/lib/fitness/phoneFormat';
import { formatDay, sentenceCase } from '@/lib/phoneFormat';

type PhoneMealsProps = {
  plan: ReturnType<typeof useMeals>;
  execution: ReturnType<typeof useMealExecution>;
  checkin: ReturnType<typeof useDailyCheckin>;
  hydration: ReturnType<typeof useHydration>;
  calories: { current: number; goal: number };
  protein: { current: number; goal: number };
  onRefresh: () => Promise<void>;
};

const left = ({ current, goal }: { current: number; goal: number }) =>
  Math.max(0, Math.round(goal - current)).toLocaleString();

/** Fitness, Eat tab. MealsPage loads the data and has the desktop version. */
export default function PhoneMeals({
  plan,
  execution,
  checkin,
  hydration,
  calories,
  protein,
  onRefresh,
}: PhoneMealsProps) {
  const { today, meals, schedule, history, active, summary } = plan;
  const week = buildWeek(today?.date);
  const [selectedDay, setSelectedDay] = useState<MealDayKey | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [openFoodId, setOpenFoodId] = useState<string | null>(null);

  const day = selectedDay ?? week.todayKey;
  const isToday = day === week.todayKey;
  const dayMeals = isToday
    ? meals
    : (schedule?.days.find((entry) => entry.day === day)?.meals ?? []);
  const stops = buildDayStops(dayMeals, null, false).filter(
    (stop) => stop.kind === 'meal',
  );
  const openFood = meals.find((meal) => meal.id === openFoodId);
  const replaceMeal = meals.find((meal) => meal.id === plan.replaceMealId);
  const activePlanId = active?.id ?? today?.mealPlanId;

  /** Runs a change, then updates the score. */
  const run = async (change: Promise<boolean>) => {
    const ok = await change;
    if (ok) void checkin.refresh();
    return ok;
  };
  const runAndClose = async (change: Promise<boolean>) => {
    if (await run(change)) setOpenFoodId(null);
  };

  return (
    <FitnessPage>
      <PageHeader
        title={
          isToday
            ? calories.goal > 0
              ? `${left(calories)} kcal left to eat`
              : "Today's meals"
            : `${MEAL_DAY_FULL_LABELS[day]}'s meals`
        }
        hint={
          !isToday
            ? 'You can log meals on the day itself.'
            : protein.goal > 0
              ? `${left(protein)} g of protein to go today.`
              : null
        }
      >
        {history.length ? (
          <RoundButton
            icon={History}
            label="Plan history"
            tone="card"
            debounce={false}
            onClick={() => plan.setIsHistoryOpen(true)}
          />
        ) : null}
      </PageHeader>

      {isToday ? (
        <FuelCard
          isWide
          calories={calories}
          protein={protein}
          carbs={summary?.carbs}
          fats={summary?.fats}
        />
      ) : null}

      <DayPills
        days={week.days}
        value={day}
        todayKey={week.todayKey}
        onChange={setSelectedDay}
      />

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
      ) : stops.length === 0 ? (
        <Card>
          <p className="text-sm text-muted-foreground">
            No meals planned for {MEAL_DAY_FULL_LABELS[day]}.
          </p>
        </Card>
      ) : (
        <MealCarousel
          // A new day starts at its first meal.
          key={day}
          meals={stops}
          isToday={isToday}
          isActing={execution.isActing}
          onAte={(foods) =>
            run(execution.ateWholeMeal(foods.map(({ id }) => id)))
          }
          onUndo={(foods) =>
            run(execution.undoWholeMeal(foods.map(({ id }) => id)))
          }
          onSwap={(food) => plan.setReplaceMealId(food.id)}
          onOpenFood={(food) => setOpenFoodId(food.id)}
        />
      )}

      {isToday ? (
        <>
          <PhoneButton
            tone="ink"
            icon={Plus}
            debounce={false}
            onClick={() => setIsAdding(true)}
          >
            Add a meal you ate
          </PhoneButton>
          <WaterCard
            currentMl={hydration.amountMl}
            goalMl={hydration.goalMl}
            onChange={() => void checkin.refresh()}
          />
        </>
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

      {openFood ? (
        <MealFoodSheet
          key={openFood.id}
          food={openFood}
          isActing={execution.isActing}
          onClose={() => setOpenFoodId(null)}
          onSave={(portion, notes) =>
            runAndClose(execution.logPortion(openFood.id, portion, notes))
          }
          onSkip={() => runAndClose(execution.skip(openFood.id))}
          onUndo={() => runAndClose(execution.undo(openFood.id))}
          onSomethingElse={() => {
            setOpenFoodId(null);
            plan.setReplaceMealId(openFood.id);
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
    </FitnessPage>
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
