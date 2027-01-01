'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  ChevronRight,
  Undo2,
  X,
} from 'lucide-react';
import { PhoneButton, SMALL_CLASS } from '@/components/phone/kit';
import type { MealStop } from '@/lib/fitness/dashboard/dayStops';
import { formatMealAmount } from '@/lib/fitness/meals/mealAmount';
import type { MealItem } from '@/lib/fitness/meals/types';
import { MEAL_ICONS } from '@/lib/fitness/phoneFormat';

type MealCarouselProps = {
  meals: MealStop[];
  /** Other days can be read, not logged. */
  isToday: boolean;
  isActing: boolean;
  onAte: (foods: MealItem[]) => Promise<boolean>;
  onUndo: (foods: MealItem[]) => Promise<boolean>;
  onSwap: (food: MealItem) => void;
  onOpenFood: (food: MealItem) => void;
};

/** The meals of a day to swipe through, from the next open one. */
export default function MealCarousel({ meals, ...rest }: MealCarouselProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const nextId = rest.isToday
    ? meals.find(({ status }) => status === 'todo')?.id
    : undefined;

  useEffect(() => {
    const list = listRef.current;
    const card = nextId
      ? list?.querySelector<HTMLElement>(`[data-meal="${nextId}"]`)
      : list?.querySelector<HTMLElement>('[data-meal]');
    if (!list || !card) return;
    list.scrollLeft = card.offsetLeft - (list.clientWidth - card.offsetWidth) / 2;
  }, [nextId]);

  return (
    <ul
      ref={listRef}
      aria-label="Meals"
      className="relative -mx-5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {meals.map((meal) => (
        <li
          key={meal.id}
          data-meal={meal.id}
          className={`flex shrink-0 snap-center ${meals.length > 1 ? 'w-[88%]' : 'w-full'} md:w-auto`}
        >
          <MealCard meal={meal} {...rest} />
        </li>
      ))}
    </ul>
  );
}

const total = (foods: MealItem[], key: 'calories' | 'protein') =>
  Math.round(foods.reduce((sum, food) => sum + food[key], 0));

function MealCard({
  meal,
  isToday,
  isActing,
  onAte,
  onUndo,
  onSwap,
  onOpenFood,
}: Omit<MealCarouselProps, 'meals'> & { meal: MealStop }) {
  const { foods, pending } = meal;
  const isSettled = isToday && meal.status !== 'todo';
  const isDone = isToday && meal.status === 'done';
  const Icon = isDone
    ? Check
    : isSettled
      ? X
      : MEAL_ICONS[meal.id];
  // Undoing an extra food deletes it, so that needs its own tap.
  const undoable = foods.filter((food) => !food.isExtra);
  const swappable =
    pending.length === 1 && pending[0].canSwap !== false ? pending[0] : null;

  return (
    <section
      aria-label={meal.label}
      className={`flex w-full min-w-0 flex-col gap-3 rounded-[1.75rem] p-4 ${
        isDone
          ? 'bg-[color-mix(in_srgb,var(--accent)_32%,var(--card))]'
          : 'bg-card'
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`grid size-12 shrink-0 place-items-center rounded-2xl ${
            isSettled && !isDone ? 'bg-muted' : 'bg-accent text-accent-foreground'
          }`}
        >
          <Icon className="size-[22px]" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-6 tracking-[-0.3px]">
            {meal.label}
            {meal.time ? (
              <span className="font-medium text-muted-foreground">
                {' '}
                {meal.time}
              </span>
            ) : null}
          </h2>
          <p className={`text-foreground/75 ${SMALL_CLASS}`}>
            {total(foods, 'calories')} kcal, {total(foods, 'protein')} g protein
          </p>
        </div>
      </div>

      <ul className="flex flex-1 flex-col gap-1.5">
        {foods.map((food) => (
          <li key={food.id}>
            <FoodRow
              food={food}
              isToday={isToday}
              onOpen={() => onOpenFood(food)}
            />
          </li>
        ))}
      </ul>

      {!isToday ? null : isSettled ? (
        <div className="flex min-h-[50px] items-center justify-between gap-3">
          <p className="text-sm font-semibold">{isDone ? 'Logged' : 'Skipped'}</p>
          {undoable.length ? (
            <PhoneButton
              tone="card"
              size="sm"
              icon={Undo2}
              className="min-h-11"
              disabled={isActing}
              aria-label={`Undo ${meal.label.toLowerCase()}`}
              onClick={() => void onUndo(undoable)}
            >
              Undo
            </PhoneButton>
          ) : null}
        </div>
      ) : (
        <div className="flex gap-2.5">
          <PhoneButton
            icon={Check}
            className="flex-[2]"
            disabled={isActing}
            onClick={async () => {
              await onAte(pending);
            }}
          >
            {pending.length > 1 ? `Ate all ${pending.length}` : 'Ate it'}
          </PhoneButton>
          {swappable ? (
            <PhoneButton
              tone="soft"
              icon={ArrowLeftRight}
              className="flex-1"
              debounce={false}
              disabled={isActing}
              aria-label={`Swap, I ate something else for ${meal.label.toLowerCase()}`}
              onClick={() => onSwap(swappable)}
            >
              Swap
            </PhoneButton>
          ) : null}
        </div>
      )}
    </section>
  );
}

const STATUS: Record<string, string> = {
  completed: 'eaten',
  partial: 'partly eaten',
  skipped: 'skipped',
  replaced: 'swapped',
};

function FoodRow({
  food,
  isToday,
  onOpen,
}: {
  food: MealItem;
  isToday: boolean;
  onOpen: () => void;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const status = isToday ? STATUS[food.status] : undefined;
  const content = (
    <>
      {food.imageUrl && food.imageUrl !== failedUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={food.imageUrl}
          alt=""
          title={food.imageCredit ?? undefined}
          className="size-12 shrink-0 rounded-xl object-cover"
          onError={() => setFailedUrl(food.imageUrl ?? null)}
        />
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-[15px] font-semibold leading-5">
          {food.name}
        </span>
        <span className={`block text-foreground/70 ${SMALL_CLASS}`}>
          {[
            formatMealAmount(food.quantity ?? 1, food.servingSize),
            `${Math.round(food.calories)} kcal`,
            status,
          ]
            .filter(Boolean)
            .join(', ')}
        </span>
      </span>
    </>
  );
  const className =
    'flex min-h-14 w-full items-center gap-3 rounded-2xl bg-foreground/[0.05] px-3 py-2 text-left';
  return isToday ? (
    <button type="button" onClick={onOpen} className={className}>
      {content}
      <ChevronRight className="size-5 shrink-0 opacity-60" aria-hidden />
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
}
