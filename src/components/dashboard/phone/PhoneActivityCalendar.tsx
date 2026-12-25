'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatMonthKey,
  shiftMonthKey,
  toDateKey,
} from '@/components/code/DailyActivityCalendar';
import Button from '@/components/ui/Button';
import { useGetDailyActivityQuery } from '@/lib/services/userProgressApi';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Days with coding practice are filled; today is outlined. */
export default function PhoneActivityCalendar() {
  const [monthKey, setMonthKey] = useState(() => formatMonthKey(new Date()));
  const { data, isFetching, isError, refetch } = useGetDailyActivityQuery({
    month: monthKey,
  });

  const [year, month] = monthKey.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const monthName = firstDay.toLocaleDateString('en-GB', { month: 'long' });
  const dayCount = new Date(year, month, 0).getDate();
  const offset = (firstDay.getDay() + 6) % 7;
  const today = toDateKey(new Date());
  const practised = new Set(
    data?.monthKey === monthKey
      ? data.days.filter((day) => day.attempted).map((day) => day.date)
      : [],
  );

  let summary = `${practised.size} active ${practised.size === 1 ? 'day' : 'days'} in ${monthName}`;
  if (isFetching && !practised.size) summary = `Loading ${monthName}`;
  else if (isError) summary = `${monthName} did not load`;

  return (
    <section className="flex flex-col gap-3 rounded-[1.375rem] bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold leading-[22px]">
            Coding activity
          </h2>
          <p
            aria-live="polite"
            className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground"
          >
            {summary}
            {isError && !isFetching ? (
              <button
                type="button"
                onClick={() => void refetch()}
                className="ml-2 font-semibold text-foreground underline underline-offset-2"
              >
                Try again
              </button>
            ) : null}
          </p>
        </div>
        <div className="flex gap-1">
          {[
            { label: 'Previous month', step: -1, Icon: ChevronLeft },
            { label: 'Next month', step: 1, Icon: ChevronRight },
          ].map(({ label, step, Icon }) => (
            <Button
              key={label}
              variant="none"
              debounce={false}
              aria-label={label}
              onClick={() =>
                setMonthKey((current) => shiftMonthKey(current, step))
              }
              className="grid size-11 place-items-center rounded-full bg-muted"
            >
              <Icon className="size-5" aria-hidden />
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
        {WEEKDAYS.map((label, index) => (
          <span key={index} aria-hidden className="pb-1 text-muted-foreground">
            {label}
          </span>
        ))}
        {Array.from({ length: dayCount }, (_, index) => {
          const date = `${monthKey}-${String(index + 1).padStart(2, '0')}`;
          const active = practised.has(date);
          return (
            <span
              key={date}
              aria-current={date === today ? 'date' : undefined}
              style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={`grid h-9 place-items-center rounded-[0.6875rem] ${
                active ? 'bg-pastel-lavender font-semibold' : 'bg-muted'
              } ${
                date === today ? 'outline-2 -outline-offset-2 outline-foreground' : ''
              }`}
            >
              {index + 1}
              {active ? <span className="sr-only"> practised</span> : null}
            </span>
          );
        })}
      </div>
    </section>
  );
}
