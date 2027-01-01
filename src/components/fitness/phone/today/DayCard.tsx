'use client';

import { useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Dumbbell,
  Undo2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { Hero, PhoneButton, PhoneLink, SMALL_CLASS } from '@/components/phone/kit';
import {
  findNextStop,
  type DayStop,
  type MealStop,
  type WorkoutStop,
} from '@/lib/fitness/dashboard/dayStops';
import type { MealItem } from '@/lib/fitness/meals/types';
import { MEAL_ICONS } from '@/lib/fitness/phoneFormat';

type DayCardProps = {
  stops: DayStop[];
  isActing: boolean;
  onAte: (foods: MealItem[]) => Promise<boolean>;
  onUndo: (foods: MealItem[]) => Promise<boolean>;
  onSwap: (food: MealItem) => void;
};

/** The day as a row of stops, with the chosen one below it. */
export default function DayCard({
  stops,
  isActing,
  onAte,
  onUndo,
  onSwap,
}: DayCardProps) {
  // Null follows the day: the next stop that is still open.
  const [pickedId, setPickedId] = useState<DayStop['id'] | null>(null);
  const next = findNextStop(stops);
  const shown =
    stops.find((stop) => stop.id === pickedId) ?? next ?? stops.at(-1);

  if (!shown) {
    return (
      <Hero tone="ink" label="Your day">
        <p className="text-lg font-bold leading-6">No meals or workout yet</p>
        <p className={`mt-1 opacity-70 ${SMALL_CLASS}`}>
          Make a meal plan and your day shows up here.
        </p>
        <PhoneLink href="/fitness/meals" className="mt-4 w-full">
          <UtensilsCrossed className="size-[18px]" aria-hidden />
          Open meals
        </PhoneLink>
      </Hero>
    );
  }

  return (
    <Hero tone="ink" label="Your day">
      <StopRow
        stops={stops}
        shownId={shown.id}
        nextId={next?.id}
        onPick={setPickedId}
      />
      <div className="mt-3 border-t border-inverse-foreground/15 pt-3 md:mt-4 md:pt-4">
        {shown.kind === 'meal' ? (
          <MealDetail
            stop={shown}
            isActing={isActing}
            onAte={async () => {
              if (await onAte(shown.pending)) setPickedId(null);
            }}
            onUndo={onUndo}
            onSwap={onSwap}
          />
        ) : (
          <WorkoutDetail stop={shown} />
        )}
      </div>
    </Hero>
  );
}

function StopRow({
  stops,
  shownId,
  nextId,
  onPick,
}: {
  stops: DayStop[];
  shownId: DayStop['id'];
  nextId?: DayStop['id'];
  onPick: (id: DayStop['id']) => void;
}) {
  const openIndex = stops.findIndex((stop) => stop.status === 'todo');
  const settled = openIndex === -1 ? stops.length : openIndex;
  const gaps = Math.max(stops.length - 1, 1);
  const filled = Math.min(Math.max(settled - 0.5, 0) / gaps, 1) * 100;
  const inset = `${50 / stops.length}%`;

  return (
    <div className="relative -mx-2">
      <div
        aria-hidden
        className="absolute top-[18px] h-1.5 overflow-hidden rounded-full bg-inverse-foreground/15 md:top-6"
        style={{ left: inset, right: inset }}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${filled}%` }}
        />
      </div>
      <ol className="relative flex">
        {stops.map((stop) => {
          const isShown = stop.id === shownId;
          const Icon =
            stop.status === 'done'
              ? Check
              : stop.status === 'skipped'
                ? X
                : stop.kind === 'meal'
                  ? MEAL_ICONS[stop.id]
                  : Dumbbell;
          return (
            <li key={stop.id} className="min-w-0 flex-1">
              <button
                type="button"
                aria-pressed={isShown}
                onClick={() => onPick(stop.id)}
                className="flex w-full flex-col items-center text-xs font-semibold leading-4"
              >
                <span
                  className={`grid size-[42px] place-items-center rounded-full ring-4 ring-inverse md:size-[54px] ${
                    stop.status === 'done'
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-[color-mix(in_srgb,var(--inverse),var(--inverse-foreground)_14%)]'
                  } ${
                    stop.id === nextId
                      ? 'outline-[3px] outline-offset-4 outline-accent [outline-style:solid]'
                      : ''
                  }`}
                >
                  <Icon className="size-[18px] md:size-5" aria-hidden />
                </span>
                <span
                  className={`relative mt-3 whitespace-nowrap rounded-full px-1.5 py-0.5 md:text-sm ${
                    isShown ? 'bg-inverse-foreground text-inverse' : ''
                  }`}
                >
                  {stop.label}
                  {stop.status === 'todo' ? null : (
                    <span className="sr-only">
                      {stop.status === 'done' ? ' done' : ' skipped'}
                    </span>
                  )}
                </span>
                {stop.time ? (
                  <span className="mt-0.5 font-medium opacity-70">{stop.time}</span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const sum = (foods: MealItem[], key: 'calories' | 'protein' | 'carbs' | 'fats') =>
  Math.round(foods.reduce((total, food) => total + food[key], 0));

function MealDetail({
  stop,
  isActing,
  onAte,
  onUndo,
  onSwap,
}: {
  stop: MealStop;
  isActing: boolean;
  onAte: () => Promise<void>;
  onUndo: (foods: MealItem[]) => Promise<boolean>;
  onSwap: (food: MealItem) => void;
}) {
  const isOpen = stop.status === 'todo';
  const foods = isOpen ? stop.pending : stop.foods;
  // Undoing an extra food would delete it, so that stays on the Meals page.
  const undoable = stop.foods.filter((food) => !food.isExtra);
  const swappable = stop.pending.find((food) => food.canSwap !== false);
  const isPartlyLogged = isOpen && stop.pending.length < stop.foods.length;

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      <StopTitle
        hint={[
          stop.time ? `${stop.label} at ${stop.time}` : stop.label,
          isPartlyLogged
            ? `${stop.pending.length} of ${stop.foods.length} foods left`
            : null,
        ]
          .filter(Boolean)
          .join(', ')}
        title={foods.map(({ name }) => name).join(', ')}
      />
      {isOpen ? (
        <>
          <dl className="flex justify-between gap-3 md:justify-start md:gap-8">
            {[
              { label: 'kcal', value: sum(foods, 'calories') },
              { label: 'protein', value: `${sum(foods, 'protein')} g` },
              { label: 'carbs', value: `${sum(foods, 'carbs')} g` },
              { label: 'fats', value: `${sum(foods, 'fats')} g` },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className={`opacity-70 ${SMALL_CLASS}`}>{label}</dt>
                <dd className="text-base font-bold leading-5">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex gap-2.5">
            <PhoneButton
              icon={Check}
              className="flex-[2]"
              disabled={isActing}
              onClick={onAte}
            >
              Ate it
            </PhoneButton>
            {swappable ? (
              <PhoneButton
                tone="onInk"
                icon={ArrowLeftRight}
                className="flex-1"
                debounce={false}
                disabled={isActing}
                onClick={() => onSwap(swappable)}
              >
                Swap
              </PhoneButton>
            ) : null}
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">
            {stop.status === 'skipped' ? 'Skipped' : 'Logged'}
          </p>
          {undoable.length ? (
            <PhoneButton
              tone="onInk"
              icon={Undo2}
              disabled={isActing}
              aria-label={`Undo ${stop.label.toLowerCase()}`}
              onClick={() => onUndo(undoable)}
            >
              Undo
            </PhoneButton>
          ) : null}
        </div>
      )}
    </div>
  );
}

function WorkoutDetail({ stop }: { stop: WorkoutStop }) {
  const exercises = stop.workout?.exercises ?? [];
  const isStarted = exercises.some((exercise) => exercise.loggedSets.length);
  const minutes = stop.workout?.estimatedMinutes;
  const action =
    stop.status === 'done'
      ? 'See workout'
      : isStarted
        ? 'Continue workout'
        : 'Start workout';

  return (
    <div className="flex flex-col gap-4">
      <StopTitle
        hint={minutes ? `Workout, about ${minutes} min` : 'Workout'}
        title={
          stop.workout?.label || stop.workout?.focus || "Today's workout"
        }
      />
      {exercises.length ? (
        <ul className={`flex flex-col gap-1 ${SMALL_CLASS}`}>
          {exercises.slice(0, 3).map((exercise) => (
            <li key={exercise.id} className="flex justify-between gap-3">
              <span className="min-w-0 truncate font-semibold">
                {exercise.name}
              </span>
              <span className="shrink-0 opacity-70">
                {exercise.loggedSets.length} of {exercise.targetSets} sets
              </span>
            </li>
          ))}
          {exercises.length > 3 ? (
            <li className="opacity-70">and {exercises.length - 3} more</li>
          ) : null}
        </ul>
      ) : null}
      <PhoneLink href="/fitness/workout" className="w-full">
        <Dumbbell className="size-[18px]" aria-hidden />
        {action}
      </PhoneLink>
    </div>
  );
}

function StopTitle({ hint, title }: { hint: string; title: string }) {
  return (
    <div>
      <p className={`opacity-70 ${SMALL_CLASS}`}>{hint}</p>
      <h2 className="mt-0.5 line-clamp-2 text-[19px] font-bold leading-6 tracking-[-0.3px]">
        {title}
      </h2>
    </div>
  );
}
