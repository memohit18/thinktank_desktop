import { Card, CARD_TITLE_CLASS, MetricBar } from '@/components/phone/kit';

type Amount = { current: number; goal: number };

/** Calories and macros eaten against the goal of the day. */
export default function FuelCard({
  title = 'Fuel',
  calories,
  protein,
  carbs,
  fats,
  fiber,
  isWide = false,
  className = '',
}: {
  title?: string;
  calories: Amount;
  protein: Amount;
  carbs?: Amount | null;
  fats?: Amount | null;
  fiber?: Amount | null;
  /** Two columns on tablets. */
  isWide?: boolean;
  className?: string;
}) {
  const rows = [
    { label: 'Calories', amount: calories, unit: 'kcal' },
    { label: 'Protein', amount: protein, unit: 'g' },
    { label: 'Carbs', amount: carbs, unit: 'g' },
    { label: 'Fats', amount: fats, unit: 'g' },
    { label: 'Fibre', amount: fiber, unit: 'g' },
  ];
  return (
    <Card className={`flex flex-col justify-between gap-3 ${className}`}>
      <h2 className={CARD_TITLE_CLASS}>{title}</h2>
      <div
        className={`flex flex-1 flex-col justify-between gap-3 ${
          isWide ? 'md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-4' : ''
        }`}
      >
        {rows.map(({ label, amount, unit }) =>
          amount ? (
            <MetricBar
              key={label}
              label={label}
              current={amount.current}
              goal={amount.goal}
              unit={unit}
            />
          ) : null,
        )}
      </div>
    </Card>
  );
}
