'use client';
import Button from '@/components/ui/Button';

import { useMemo, useRef, useState, type TouchEvent } from 'react';
import FitnessApiErrorState from '@/components/fitness/FitnessApiErrorState';
import FitnessModuleShell from '@/components/fitness/FitnessModuleShell';
import DailyScore from '@/components/fitness/execution/DailyScore';
import HydrationWidget from '@/components/fitness/execution/HydrationWidget';
import MealExecutionCard from '@/components/fitness/execution/MealExecutionCard';
import {
  AddMealSheet,
  AteSomethingElseSheet,
} from '@/components/fitness/meals/EatenFoodSheet';
import HistoryDrawer from '@/components/fitness/meals/HistoryDrawer';
import LoadingSkeleton from '@/components/fitness/meals/LoadingSkeleton';
import MealHero from '@/components/fitness/meals/MealHero';
import MealTabs from '@/components/fitness/meals/MealTabs';
import NutritionSummary from '@/components/fitness/meals/NutritionSummary';
import WeeklyCalendar from '@/components/fitness/meals/WeeklyCalendar';
import PhoneMeals from '@/components/fitness/phone/PhoneMeals';
import { LoadingCards } from '@/components/phone/kit';
import { useDailyCheckin } from '@/hooks/useDailyCheckin';
import { useHydration } from '@/hooks/useHydration';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { useMealExecution } from '@/hooks/useMealExecution';
import { useMeals } from '@/hooks/useMeals';
import { useOnceLoader } from '@/hooks/useOnceLoader';
import { MEAL_TYPE_ORDER } from '@/lib/fitness/meals/constants';
import { filterMealsByType } from '@/lib/fitness/meals/mealResponse';
import type { MealDayKey, MealType } from '@/lib/fitness/meals/types';

/** Prefer check-in macros only when that source has a real goal; else use meal summary. */
function pickGoal(
  checkinGoal?: number | null,
  summaryGoal?: number | null,
) {
  if (checkinGoal != null && checkinGoal > 0) return checkinGoal;
  return summaryGoal ?? 0;
}

function pickMacro(
  checkinCurrent?: number | null,
  summaryCurrent?: number | null,
  checkinGoal?: number | null,
) {
  if (checkinGoal != null && checkinGoal > 0) {
    return checkinCurrent ?? 0;
  }
  return summaryCurrent ?? checkinCurrent ?? 0;
}

export default function MealsPage() {
  const isPhone = useIsMobileNav();
  const plan = useMeals();
  const {
    active,
    today,
    meals,
    summary,
    schedule,
    history,
    hasMealPlan,
    isLoading,
    isFetching,
    isError,
    refetch,
    isHistoryLoading,
    isHistoryOpen,
    setIsHistoryOpen,
    replaceMealId,
    setReplaceMealId,
    generate,
    activate,
    isGenerating,
    isActivating,
  } = plan;

  const execution = useMealExecution();
  const checkin = useDailyCheckin();
  const hydration = useHydration();

  const [mealType, setMealType] = useState<MealType | 'all'>('all');
  const [selectedDay, setSelectedDay] = useState<MealDayKey | undefined>();
  const [addEatenOpen, setAddEatenOpen] = useState(false);
  const pullStartY = useRef<number | null>(null);
  const [pullDistance, setPullDistance] = useState(0);

  const filteredMeals = useMemo(
    () => filterMealsByType(meals, mealType),
    [mealType, meals],
  );

  const counts = useMemo(() => {
    const result: Partial<Record<MealType | 'all', number>> = {
      all: meals.length,
    };
    for (const type of MEAL_TYPE_ORDER) {
      result[type] = meals.filter((meal) => meal.type === type).length;
    }
    return result;
  }, [meals]);

  const replaceTarget = meals.find((meal) => meal.id === replaceMealId) ?? null;

  const refreshAll = async () => {
    await Promise.all([
      refetch(),
      checkin.refetch(),
      hydration.refetch(),
      checkin.refresh(),
    ]);
  };

  const handleTouchStart = (event: TouchEvent) => {
    const scroller = (event.currentTarget as HTMLElement).closest(
      '[data-fitness-scroll]',
    );
    if (scroller && scroller.scrollTop > 0) return;
    pullStartY.current = event.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (event: TouchEvent) => {
    if (pullStartY.current == null) return;
    const currentY = event.touches[0]?.clientY ?? 0;
    const distance = Math.max(0, Math.min(80, currentY - pullStartY.current));
    setPullDistance(distance);
  };

  const handleTouchEnd = () => {
    if (pullDistance > 56) {
      void refreshAll();
    }
    pullStartY.current = null;
    setPullDistance(0);
  };

  const showLoader = useOnceLoader(
    'fitness-meals',
    isLoading,
    Boolean(today) || meals.length > 0 || hasMealPlan,
  );

  if (showLoader) {
    return (
      <FitnessModuleShell activeNav="meals">
        {isPhone ? (
          <LoadingCards label="Loading meals" />
        ) : (
          <LoadingSkeleton />
        )}
      </FitnessModuleShell>
    );
  }

  if (isError) {
    return (
      <FitnessModuleShell activeNav="meals">
        <FitnessApiErrorState
          title="Could not load meal plan"
          message="Meal planner data could not be loaded from the server. Retry when your connection is available."
          onRetry={() => void refreshAll()}
        />
      </FitnessModuleShell>
    );
  }

  const pickProgress = (key: 'calories' | 'protein') => {
    const fromCheckin = checkin.checkin?.[key];
    const fromSummary = summary?.[key];
    return {
      current: pickMacro(
        fromCheckin?.current,
        fromSummary?.current,
        fromCheckin?.goal,
      ),
      goal: pickGoal(fromCheckin?.goal, fromSummary?.goal),
    };
  };
  const calories = pickProgress('calories');
  const protein = pickProgress('protein');

  if (isPhone) {
    return (
      <FitnessModuleShell activeNav="meals">
        <PhoneMeals
          plan={plan}
          execution={execution}
          checkin={checkin}
          hydration={hydration}
          calories={calories}
          protein={protein}
          onRefresh={refreshAll}
        />
      </FitnessModuleShell>
    );
  }

  return (
    <FitnessModuleShell activeNav="meals">
      <div
        className="space-y-6"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {pullDistance > 0 ? (
          <div
            className="overflow-hidden text-center text-xs font-semibold text-accent transition-all"
            style={{ height: pullDistance }}
          >
            {pullDistance > 56 ? 'Release to refresh' : 'Pull to refresh'}
          </div>
        ) : null}

        <DailyScore checkin={checkin.checkin} isLoading={checkin.isLoading} />

        <MealHero
          today={today}
          active={active}
          calories={calories.current}
          protein={protein.current}
          calorieGoal={calories.goal}
          proteinGoal={protein.goal}
          mealsRemaining={
            today?.mealsRemaining ??
            summary?.mealsRemaining ??
            meals.filter(
              (meal) =>
                meal.status !== 'completed' &&
                meal.status !== 'skipped' &&
                meal.status !== 'partial',
            ).length
          }
          isRefreshing={isFetching || checkin.isFetching}
          onRefresh={() => void refreshAll()}
          onOpenHistory={() => setIsHistoryOpen(true)}
          onGenerate={!hasMealPlan ? () => void generate() : undefined}
          isGenerating={isGenerating}
        />

        <HydrationWidget
          compact
          amountMl={hydration.amountMl || checkin.checkin?.water.currentMl || 0}
          goalMl={hydration.goalMl || checkin.checkin?.water.goalMl || 3500}
          isLogging={hydration.isLogging}
          onAdd={async (amount) => {
            const ok = await hydration.add(amount);
            if (ok) void checkin.refresh();
            return ok;
          }}
        />

        {!hasMealPlan && meals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-foreground">
              No active meal plan
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Generate a weekly meal plan from your active diet to start tracking
              today&apos;s meals.
            </p>
            <Button variant="none"
              type="button"
              disabled={isGenerating}
              onClick={() => void generate()}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-[0_0_24px_var(--neon-glow)] transition-opacity hover:opacity-90 disabled:opacity-60 dark:text-black"
            >
              {isGenerating ? 'Generating…' : 'Generate Meal Plan'}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)]">
            <section className="space-y-4">
              <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Today&apos;s Meals
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Log ate, half portion, skip, replace, or add a note. Undo if you tapped the wrong one.
                    </p>
                  </div>
                  <Button variant="none"
                    type="button"
                    onClick={() => setAddEatenOpen(true)}
                    className="inline-flex shrink-0 items-center justify-center rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent/15"
                  >
                    Add a meal you ate
                  </Button>
                </div>
                <MealTabs
                  activeType={mealType}
                  onChange={setMealType}
                  counts={counts}
                />
              </div>

              {filteredMeals.length === 0 ? (
                <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 text-center text-sm text-muted-foreground">
                  No meals available for this filter.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredMeals.map((meal) => (
                    <MealExecutionCard
                      key={meal.id}
                      meal={meal}
                      isActing={
                        execution.isActing &&
                        execution.pendingMealId === meal.id
                      }
                      onLogPortion={(id, quantity, notes) =>
                        execution.logPortion(id, quantity, notes).then((ok) => {
                          if (ok) void checkin.refresh();
                          return ok;
                        })
                      }
                      onHalf={(id) =>
                        execution.halfPortion(id).then((ok) => {
                          if (ok) void checkin.refresh();
                          return ok;
                        })
                      }
                      onSkip={(id) =>
                        execution.skip(id).then((ok) => {
                          if (ok) void checkin.refresh();
                          return ok;
                        })
                      }
                      onUndo={(id) =>
                        execution.undo(id).then((ok) => {
                          if (ok) void checkin.refresh();
                          return ok;
                        })
                      }
                      onReplace={(id) => setReplaceMealId(id)}
                    />
                  ))}
                </div>
              )}
            </section>

            <aside className="space-y-4">
              <div className="hidden lg:block">
                <HydrationWidget
                  amountMl={
                    hydration.amountMl || checkin.checkin?.water.currentMl || 0
                  }
                  goalMl={
                    hydration.goalMl || checkin.checkin?.water.goalMl || 3500
                  }
                  isLogging={hydration.isLogging}
                  onAdd={async (amount) => {
                    const ok = await hydration.add(amount);
                    if (ok) void checkin.refresh();
                    return ok;
                  }}
                />
              </div>
              <NutritionSummary summary={summary} />
              <WeeklyCalendar
                schedule={schedule}
                selectedDay={selectedDay}
                onSelectDay={setSelectedDay}
                highlightDate={today?.date}
              />
            </aside>
          </div>
        )}

        <HistoryDrawer
          open={isHistoryOpen}
          items={history}
          activeId={active?.id ?? today?.mealPlanId}
          isLoading={isHistoryLoading}
          isActivating={isActivating}
          onClose={() => setIsHistoryOpen(false)}
          onActivate={(id) => void activate(id)}
        />

        {replaceTarget ? (
          <AteSomethingElseSheet
            key={replaceTarget.id}
            meal={replaceTarget}
            meals={meals}
            isSubmitting={execution.isReplacing}
            onClose={() => setReplaceMealId(null)}
            onConfirm={async (input) => {
              const ok = await execution.replace(replaceTarget.id, input);
              if (ok) {
                setReplaceMealId(null);
                void checkin.refresh();
              }
              return ok;
            }}
          />
        ) : null}

        {addEatenOpen ? (
          <AddMealSheet
            meals={meals}
            isSubmitting={execution.isAddingMeal}
            onClose={() => setAddEatenOpen(false)}
            onConfirm={async (input) => {
              const ok = await execution.addMeal(input);
              if (ok) {
                setAddEatenOpen(false);
                void refreshAll();
              }
              return ok;
            }}
          />
        ) : null}
      </div>
    </FitnessModuleShell>
  );
}
