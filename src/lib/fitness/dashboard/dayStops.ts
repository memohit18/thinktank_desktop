import { MEAL_TYPE_LABELS, MEAL_TYPE_ORDER } from '@/lib/fitness/meals/constants';
import type { MealItem, MealType } from '@/lib/fitness/meals/types';
import type { WorkoutDay } from '@/lib/fitness/workout/types';

type StopStatus = 'todo' | 'done' | 'skipped';

export type MealStop = {
  kind: 'meal';
  id: MealType;
  label: string;
  time: string | null;
  status: StopStatus;
  /** A meal can hold several foods, each logged on its own. */
  foods: MealItem[];
  pending: MealItem[];
};

export type WorkoutStop = {
  kind: 'workout';
  id: 'workout';
  label: string;
  time: null;
  status: StopStatus;
  workout: WorkoutDay | null;
};

export type DayStop = MealStop | WorkoutStop;

/** "8:00" and "08:00:00" become "08:00". Anything else has no time to show. */
function clockTime(value?: string | null) {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value?.trim() ?? '');
  return match ? `${match[1].padStart(2, '0')}:${match[2]}` : null;
}

function mealStop(type: MealType, foods: MealItem[]): MealStop {
  const pending = foods.filter((food) => food.status === 'pending');
  const status = pending.length
    ? 'todo'
    : foods.every((food) => food.status === 'skipped')
      ? 'skipped'
      : 'done';
  return {
    kind: 'meal',
    id: type,
    label: MEAL_TYPE_LABELS[type],
    time: foods.map((food) => clockTime(food.scheduledTime)).find(Boolean) ?? null,
    status,
    foods,
    pending,
  };
}

/**
 * Today's meals in order, then the workout. The server gives a workout no time,
 * so it goes last: an open workout must not hold back the next meal.
 */
export function buildDayStops(
  meals: MealItem[],
  workout: WorkoutDay | null,
  workoutDone: boolean,
): DayStop[] {
  const stops: DayStop[] = MEAL_TYPE_ORDER.flatMap((type) => {
    const foods = meals.filter((meal) => meal.type === type);
    return foods.length ? [mealStop(type, foods)] : [];
  });
  if (workout?.exercises.length || workoutDone) {
    stops.push({
      kind: 'workout',
      id: 'workout',
      label: 'Workout',
      time: null,
      status: workoutDone ? 'done' : 'todo',
      workout,
    });
  }
  return stops;
}

export function findNextStop(stops: DayStop[]) {
  return stops.find((stop) => stop.status === 'todo') ?? null;
}

export function dayHeadline(stops: DayStop[]) {
  if (!stops.length) return 'Nothing planned today';
  const next = findNextStop(stops);
  if (!next) return 'All done for today';
  return next.time
    ? `${next.label} is next at ${next.time}`
    : `${next.label} is next`;
}
