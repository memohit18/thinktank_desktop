import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import DietDashboard from '@/components/fitness/diet/DietDashboard';
import { ToastProvider } from '@/components/ui/Toast';
import type { DietPlan, DietPlanner } from '@/lib/fitness/diet/types';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

// jsdom has no ResizeObserver.
vi.stubGlobal('matchMedia', () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
}));
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
);

const diet = { id: 'd1', days: [] } as unknown as DietPlan;
const plannerFor = (date: string) => ({ date }) as DietPlanner;

const dashboard = (planner: DietPlanner | null) => (
  <ToastProvider>
    <DietDashboard
      diet={diet}
      planner={planner}
      history={[]}
      isHistoryOpen={false}
      onOpenHistory={() => {}}
      onCloseHistory={() => {}}
      onRegenerate={() => {}}
      onSelectPlannerDate={() => {}}
    />
  </ToastProvider>
);

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** The first paint: a server render never runs effects. */
function firstPaint(planner: DietPlanner | null) {
  const page = document.createElement('div');
  page.innerHTML = renderToString(dashboard(planner));
  return page.textContent;
}

test("shows the planner's day from the first paint", () => {
  expect(firstPaint(plannerFor('2026-12-25'))).toContain('Friday meals');
});

test('shows today when there is no planner', () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 26, 0, 30) });
  expect(firstPaint(null)).toContain('Saturday meals');
});

test('keeps the day the user picked when the planner reloads', () => {
  const { rerender } = render(dashboard(plannerFor('2026-12-25')));
  fireEvent.click(screen.getByText('Tue'));
  screen.getByText(/Tuesday meals/);
  rerender(dashboard(plannerFor('2026-12-26')));
  screen.getByText(/Tuesday meals/);
});
