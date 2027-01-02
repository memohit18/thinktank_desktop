import { ChevronRight, Moon } from 'lucide-react';
import ExercisePicture from '@/components/fitness/phone/train/ExercisePicture';
import { movementOf } from '@/lib/fitness/movement';
import { CARD_TITLE_CLASS, Hero, SMALL_CLASS } from '@/components/phone/kit';
import { nextWorkout, WEEKDAYS } from '@/lib/fitness/workout/trainingWeek';
import type { TodayWorkout, WorkoutDay } from '@/lib/fitness/workout/types';

/** Nothing planned today: the week at a glance, and any workout to do anyway. */
export default function RestDay({
  schedule,
  days,
  onPick,
}: {
  schedule: TodayWorkout;
  /** Every workout of the plan. */
  days: WorkoutDay[];
  onPick: (dayId: string) => void;
}) {
  const next = nextWorkout(schedule);
  return (
    <>
      <Hero tone="ink" label="Your week">
        {/* Not text-accent: the studio theme darkens that for light cards. */}
        <Moon className="size-8 text-[var(--accent)]" aria-hidden />
        <p className="mt-3 text-[26px] font-bold leading-8 tracking-[-0.6px]">
          Rest day
        </p>
        <p className="mt-1 text-sm leading-[21px] opacity-75">
          Muscles grow while you rest.
          {next ? ` Next is ${next.title || 'your workout'} ${next.day}.` : ''}
        </p>
        <ol className="mt-5 grid grid-cols-7 gap-1.5">
          {schedule.week.map((item) => {
            const isToday = item.weekday === schedule.weekday;
            const name = WEEKDAYS[item.weekday - 1];
            return (
              <li
                key={item.weekday}
                aria-current={isToday ? 'date' : undefined}
                className={`flex min-h-12 items-center justify-center rounded-xl text-[13px] font-semibold ${
                  item.workoutPlanDayId
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-inverse-foreground/10'
                } ${isToday ? 'ring-2 ring-inverse-foreground' : ''}`}
              >
                <span aria-hidden>{name.slice(0, 2)}</span>
                <span className="sr-only">
                  {name}:{' '}
                  {item.isMissed
                    ? 'skipped'
                    : item.workoutPlanDayId
                      ? item.title || 'workout'
                      : 'rest'}
                </span>
              </li>
            );
          })}
        </ol>
      </Hero>

      {days.length ? (
        <section className="flex flex-col gap-2.5">
          <h2 className={CARD_TITLE_CLASS}>Train anyway</h2>
          <ul className="grid grid-cols-2 gap-2.5 md:gap-4">
            {days.map((day) => (
              <li key={day.id}>
                <button
                  type="button"
                  onClick={() => onPick(day.id)}
                  className="flex h-full w-full flex-col gap-2.5 rounded-[1.375rem] bg-card p-2 text-left"
                >
                  {day.exercises[0] ? (
                    <ExercisePicture
                      exercise={
                        // The first with a picture stands for the workout.
                        day.exercises.find(
                          ({ name, imageUrl }) => movementOf(name) ?? imageUrl,
                        ) ?? day.exercises[0]
                      }
                      className="h-32 w-full rounded-2xl md:h-44"
                    />
                  ) : null}
                  <span className="flex items-end justify-between gap-2 px-1.5 pb-1.5">
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-[15px] font-semibold leading-5">
                        {day.label || `Day ${day.dayNumber}`}
                      </span>
                      <span
                        className={`mt-0.5 block text-muted-foreground ${SMALL_CLASS}`}
                      >
                        {day.exercises.length} exercises
                      </span>
                    </span>
                    <ChevronRight className="size-5 shrink-0" aria-hidden />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
