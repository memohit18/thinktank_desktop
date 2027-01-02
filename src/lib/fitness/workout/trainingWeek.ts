import type { TodayWorkout } from '@/lib/fitness/workout/types';

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

/** The first workout after today, looking up to a week ahead. */
export function nextWorkout({ week, weekday }: TodayWorkout) {
  for (let ahead = 1; ahead <= 7; ahead += 1) {
    const item = week.find(
      (day) => day.weekday === ((weekday - 1 + ahead) % 7) + 1,
    );
    // A weekday skipped this week has a workout again next week.
    if (item?.workoutPlanDayId || item?.isMissed) {
      return {
        title: item.title,
        day: ahead === 1 ? 'tomorrow' : `on ${WEEKDAYS[item.weekday - 1]}`,
      };
    }
  }
  return null;
}
