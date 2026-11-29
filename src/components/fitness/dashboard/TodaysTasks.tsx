'use client';

import Link from 'next/link';
import { CheckCircle2, Circle } from 'lucide-react';
import type { DashboardTask } from '@/lib/fitness/dashboard/types';

type TodaysTasksProps = {
  tasks: DashboardTask[];
};

export default function TodaysTasks({ tasks }: TodaysTasksProps) {
  const doneCount = tasks.filter((task) => task.done).length;

  return (
    <section className="rounded-xl border border-border bg-card p-3">
      <div className="mb-2">
        <h3 className="text-sm font-semibold text-foreground">
          Today&apos;s Tasks
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {tasks.length
            ? `${doneCount}/${tasks.length} complete`
            : 'No tasks yet — generate a plan to get started.'}
        </p>
      </div>
      <ul className="space-y-1.5">
        {tasks.map((task) => (
          <li key={task.id}>
            <Link
              href={task.href}
              className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/20 px-2.5 py-2 transition hover:bg-muted/40"
            >
              {task.done ? (
                <CheckCircle2 className="size-3.5 shrink-0 text-accent" />
              ) : (
                <Circle className="size-3.5 shrink-0 text-muted-foreground" />
              )}
              <span
                className={`text-xs sm:text-sm ${
                  task.done
                    ? 'text-muted-foreground line-through'
                    : 'text-foreground'
                }`}
              >
                {task.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
