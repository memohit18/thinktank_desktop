'use client';

import { Check, Salad } from 'lucide-react';
import {
  IconTile,
  ROW_CLASS,
  RowText,
  SearchField,
  TextButton,
} from '@/components/phone/kit';
import Button from '@/components/ui/Button';
import { useFoods } from '@/hooks/useFoods';
import type { Food } from '@/lib/fitness/food/types';

function describe(food: Food) {
  return [
    food.servingSize,
    food.calories != null ? `${Math.round(food.calories)} kcal` : null,
    food.protein != null ? `${Math.round(food.protein)} g protein` : null,
  ]
    .filter(Boolean)
    .join(', ');
}

/** Food search with one selected food. */
export default function FoodPicker({
  selected,
  onSelect,
}: {
  selected: Food | null;
  onSelect: (food: Food | null) => void;
}) {
  const { foods, search, setSearch, isLoading, isFetching, isError, refetch } =
    useFoods({ pageSize: 100 });

  return (
    <>
      <SearchField
        placeholder="Search foods"
        value={search}
        onChange={(value) => {
          setSearch(value);
          onSelect(null);
        }}
      />
      {isError ? (
        <p className="flex items-center justify-between py-3 text-sm text-muted-foreground">
          Foods did not load.
          <TextButton onClick={refetch}>Try again</TextButton>
        </p>
      ) : foods.length === 0 ? (
        <p role="status" className="py-3 text-sm text-muted-foreground">
          {isLoading || isFetching ? 'Loading foods' : 'No foods found.'}
        </p>
      ) : (
        <ul
          className={`max-h-56 shrink-0 divide-y divide-border overflow-y-auto ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {foods.map((food) => {
            const isSelected = food.id === selected?.id;
            return (
              <li key={food.id}>
                <Button
                  variant="none"
                  debounce={false}
                  aria-pressed={isSelected}
                  onClick={() => onSelect(food)}
                  className={ROW_CLASS}
                >
                  <IconTile icon={Salad} tone={isSelected ? 'accent' : 'soft'} />
                  <RowText title={food.name} hint={describe(food)} />
                  {isSelected ? (
                    <Check className="size-5 shrink-0" aria-hidden />
                  ) : null}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
