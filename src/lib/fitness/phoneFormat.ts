import { Apple, Salad, Soup, Sunrise, type LucideIcon } from 'lucide-react';
import type { DayPill } from '@/components/phone/kit';
import { MEAL_DAY_LABELS, MEAL_DAY_ORDER } from '@/lib/fitness/meals/constants';
import { toDate } from '@/lib/phoneFormat';
import type { MealDayKey, MealType } from '@/lib/fitness/meals/types';

export const MEAL_ICONS: Record<MealType, LucideIcon> = {
  breakfast: Sunrise,
  lunch: Salad,
  snack: Apple,
  dinner: Soup,
};

/** Monday to Sunday of the week that holds `anchor`. */
export function buildWeek(anchor?: string | null) {
  const parsed = anchor ? toDate(anchor) : new Date();
  const base = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const todayIndex = (base.getDay() + 6) % 7;
  const days: DayPill<MealDayKey>[] = MEAL_DAY_ORDER.map((key, index) => {
    const date = new Date(base);
    date.setDate(base.getDate() - todayIndex + index);
    return { key, weekday: MEAL_DAY_LABELS[key], date: date.getDate() };
  });
  return { days, todayKey: MEAL_DAY_ORDER[todayIndex] };
}
