import { Check, X } from 'lucide-react';
import { WEEKDAYS } from '@/lib/fitness/workout/trainingWeek';
import type { TodayWorkout } from '@/lib/fitness/workout/types';

/** The training days of the week. Any workout can be done today. */
export default function PlanDays({
  schedule,
  shownId,
  doneIds,
  onPick,
}: {
  schedule: TodayWorkout;
  shownId: string;
  /** Plan days already trained this week. */
  doneIds: Set<string>;
  onPick: (dayId: string) => void;
}) {
  const days = schedule.week.filter(
    ({ workoutPlanDayId, isMissed }) => workoutPlanDayId || isMissed,
  );
  if (days.length < 2) return null;
  return (
    <div role="group" aria-label="Workouts this week" className="flex gap-2">
      {days.map(({ weekday, workoutPlanDayId, title, isMissed }) => {
        if (isMissed) {
          return (
            <div
              key={weekday}
              className="flex min-h-[58px] min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[13px] font-semibold leading-4 text-muted-foreground"
            >
              <X className="size-[18px]" aria-hidden />
              <span aria-hidden>{WEEKDAYS[weekday - 1].slice(0, 3)}</span>
              <span className="sr-only">{WEEKDAYS[weekday - 1]}, skipped</span>
            </div>
          );
        }
        const id = workoutPlanDayId ?? '';
        const isShown = id === shownId;
        const isDone = doneIds.has(id);
        const isToday = weekday === schedule.weekday;
        const name = WEEKDAYS[weekday - 1];
        return (
          <button
            key={weekday}
            type="button"
            aria-pressed={isShown}
            aria-label={`${title || 'Workout'}, ${isToday ? 'today' : name}${isDone ? ', done' : ''}`}
            onClick={() => onPick(id)}
            className={`flex min-h-[58px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[1.25rem] text-[13px] font-semibold leading-4 transition-colors ${
              isShown ? 'bg-foreground text-background' : 'bg-card/65'
            }`}
          >
            <span
              className={`grid size-[18px] place-items-center rounded-full ${
                isDone
                  ? 'bg-accent text-accent-foreground'
                  : 'border-2 border-current opacity-60'
              }`}
            >
              {isDone ? <Check className="size-3" strokeWidth={4} /> : null}
            </span>
            {isToday ? 'Today' : name.slice(0, 3)}
          </button>
        );
      })}
    </div>
  );
}
