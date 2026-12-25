'use client';
import Button from '@/components/ui/Button';

import { useEffect } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { useEatenMealForm, type EatenMealInput } from '@/hooks/useEatenMealForm';
import { useFoods } from '@/hooks/useFoods';
import { MEAL_TYPE_ORDER, MEAL_TYPE_LABELS } from '@/lib/fitness/meals/constants';

type AddEatenMealDialogProps = {
  open: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: (input: EatenMealInput) => void | Promise<boolean | void>;
};

export default function AddEatenMealDialog({
  open,
  isSubmitting = false,
  onClose,
  onConfirm,
}: AddEatenMealDialogProps) {
  const {
    foods,
    search,
    setSearch,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useFoods({ pageSize: 100 });
  const form = useEatenMealForm(onConfirm);
  const {
    mealType,
    setMealType,
    selectedFood,
    setSelectedFood,
    quantity,
    setQuantity,
    quantityValue,
    isOwnFood,
    setIsOwnFood,
    ownFood,
    setOwnFoodValue,
    total,
    error,
  } = form;

  useEffect(() => {
    if (!open) return;
    form.reset();
    setSearch('');
    // Start fresh each time the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const saving = isSubmitting || form.isCreatingFood;

  return (
    <div className="ui-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center">
      <Button variant="none"
        type="button"
        aria-label="Close add eaten meal dialog"
        className="absolute inset-0"
        onClick={onClose}
      />
      <div className="ui-sheet relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Add a meal you ate
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Amount is saved and used to calculate calories.
            </p>
          </div>
          <Button variant="none"
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Meal
            </p>
            <div className="flex flex-wrap gap-1.5">
              {MEAL_TYPE_ORDER.map((type) => {
                const active = mealType === type;
                return (
                  <Button variant="none"
                    key={type}
                    type="button"
                    onClick={() => setMealType(type)}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-border bg-muted/30 text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {MEAL_TYPE_LABELS[type]}
                  </Button>
                );
              })}
            </div>
          </div>

          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setSelectedFood(null);
                setIsOwnFood(false);
              }}
              placeholder="Search oats, paneer, rice…"
              className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-3 text-sm text-foreground outline-none ring-accent focus:ring-2"
            />
          </label>

          {!isOwnFood ? (
            <div className="min-h-32">
              {isLoading || isFetching ? (
                <div className="flex min-h-32 items-center justify-center text-muted-foreground">
                  <Loader2 className="size-5 animate-spin" />
                </div>
              ) : isError ? (
                <div className="flex min-h-32 flex-col items-center justify-center gap-3 text-center">
                  <p className="text-sm text-muted-foreground">
                    Could not load foods.
                  </p>
                  <Button variant="none"
                    type="button"
                    onClick={() => void refetch()}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    Retry
                  </Button>
                </div>
              ) : foods.length === 0 ? (
                <div className="flex min-h-24 items-center justify-center text-sm text-muted-foreground">
                  No foods found.
                </div>
              ) : (
                <ul className="max-h-48 space-y-2 overflow-y-auto">
                  {foods.map((food) => {
                    const isSelected = selectedFood?.id === food.id;
                    return (
                      <li key={food.id}>
                        <Button variant="none"
                          type="button"
                          onClick={() => {
                            setSelectedFood(food);
                            setIsOwnFood(false);
                          }}
                          className={`flex w-full items-start justify-between gap-3 rounded-xl border px-3 py-3 text-left transition-colors ${
                            isSelected
                              ? 'border-accent/40 bg-accent/10'
                              : 'border-border bg-card hover:border-accent/30'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {food.name}
                            </p>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              {food.calories != null
                                ? `${Math.round(food.calories)} kcal`
                                : '—'}
                              {food.servingSize
                                ? ` · ${food.servingSize}`
                                : ' per serving'}
                            </p>
                          </div>
                          {isSelected ? (
                            <span className="text-[10px] font-semibold uppercase text-accent">
                              Selected
                            </span>
                          ) : null}
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : null}

          <Button variant="none"
            type="button"
            onClick={() => {
              setIsOwnFood((value) => !value);
              setSelectedFood(null);
            }}
            className="text-xs font-semibold text-accent hover:underline"
          >
            {isOwnFood ? 'Use a listed food' : 'Can’t find it? Add the food'}
          </Button>

          {isOwnFood ? (
            <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
              <label className="block text-xs text-muted-foreground">
                Name
                <input
                  value={ownFood.name}
                  onChange={(event) => setOwnFoodValue('name', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground outline-none ring-accent focus:ring-2"
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                One serving
                <input
                  value={ownFood.servingSize}
                  onChange={(event) => setOwnFoodValue('servingSize', event.target.value)}
                  placeholder="1 bowl"
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground outline-none ring-accent focus:ring-2"
                />
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    ['Kcal', 'calories'],
                    ['Protein', 'protein'],
                    ['Carbs', 'carbs'],
                    ['Fats', 'fats'],
                  ] as const
                ).map(([label, key]) => (
                  <label
                    key={label}
                    className="block text-xs text-muted-foreground"
                  >
                    {label}
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={ownFood[key]}
                      onChange={(event) =>
                        setOwnFoodValue(key, event.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground outline-none ring-accent focus:ring-2"
                    />
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          <label className="block text-xs text-muted-foreground">
            Amount you ate
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground outline-none ring-accent focus:ring-2"
            />
          </label>

          {total ? (
            <p className="text-xs font-semibold text-accent">
              {quantityValue} × serving = {total.calories} kcal · P{' '}
              {total.protein}g · C {total.carbs}g · F {total.fats}g
            </p>
          ) : null}
          {error ? (
            <p className="text-xs font-semibold text-destructive">{error}</p>
          ) : null}
        </div>

        <div className="flex gap-2 border-t border-border px-5 py-4">
          <Button variant="none"
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            Cancel
          </Button>
          <Button variant="none"
            type="button"
            disabled={saving}
            onClick={() => void form.save()}
            className="flex-1 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground shadow-[0_0_16px_var(--neon-glow)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 dark:text-black"
          >
            {saving ? 'Saving…' : 'Save meal'}
          </Button>
        </div>
      </div>
    </div>
  );
}
