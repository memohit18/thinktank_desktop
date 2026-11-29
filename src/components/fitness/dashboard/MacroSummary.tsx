'use client';

import ProgressRing from '@/components/fitness/meals/ProgressRing';
import type { DashboardMacro } from '@/lib/fitness/dashboard/types';

type MacroSummaryProps = {
  calories: DashboardMacro;
  protein: DashboardMacro;
};

export default function MacroSummary({ calories, protein }: MacroSummaryProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
      <MacroCard
        label="Calories"
        macro={calories}
        unit=" kcal"
        displayGoal={Math.round(calories.goal)}
      />
      <MacroCard
        label="Protein"
        macro={protein}
        unit="g"
        displayGoal={`${Math.round(protein.goal)}g`}
      />
    </div>
  );
}

function MacroCard({
  label,
  macro,
  unit,
  displayGoal,
}: {
  label: string;
  macro: DashboardMacro;
  unit: string;
  displayGoal: string | number;
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-2.5 sm:p-3">
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className="mt-0.5 truncate text-base font-bold text-foreground sm:text-lg">
            {displayGoal}
          </p>
        </div>
        <ProgressRing
          current={macro.current}
          goal={macro.goal}
          unit={unit}
          size={52}
          showCaption={false}
        />
      </div>
      <p className="text-[10px] text-muted-foreground">
        {Math.round(macro.current)}
        {unit} logged · {Math.round(macro.remaining)}
        {unit} left
      </p>
    </section>
  );
}
