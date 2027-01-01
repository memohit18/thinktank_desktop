import type { ProgressEntry } from '@/lib/fitness/progress/types';
import type { Transformation } from '@/lib/fitness/transformation/types';
import { toDate } from '@/lib/phoneFormat';

/** A value at a moment of the plan, counted in weeks from its start. */
export type WeekPoint = { x: number; y: number };

const WEEK_MS = 7 * 86_400_000;

/** From the start through the milestones to the target. */
function buildLine(
  plan: Transformation,
  start: number | null,
  target: number | null,
  pick: (item: NonNullable<Transformation['milestones']>[number]) =>
    | number
    | null
    | undefined,
): WeekPoint[] {
  if (!start || !target || plan.estimatedWeeks <= 0) return [];
  const between = (plan.milestones ?? [])
    .map((item) => ({ x: item.weekNumber, y: pick(item) ?? 0 }))
    .filter(({ x, y }) => x > 0 && x < plan.estimatedWeeks && y > 0)
    .sort((a, b) => a.x - b.x);
  return [
    { x: 0, y: start },
    ...between,
    { x: plan.estimatedWeeks, y: target },
  ];
}

export const plannedWeight = (plan: Transformation) =>
  buildLine(
    plan,
    plan.currentWeightKg,
    plan.targetWeightKg,
    (item) => item.targetWeightKg,
  );

export const plannedBodyFat = (plan: Transformation) =>
  buildLine(
    plan,
    plan.currentBodyFat,
    plan.targetBodyFat,
    (item) => item.targetBodyFat,
  );

/** Value of a line at `x`, straight between its points. */
export function valueAt(line: WeekPoint[], x: number): number | null {
  const after = line.findIndex((point) => point.x >= x);
  if (after === -1) return line.at(-1)?.y ?? null;
  const b = line[after];
  const a = line[after - 1];
  if (!a || b.x === a.x) return b.y;
  return a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y);
}

/** The running week, from 1. Null without a start date. */
export function currentWeek(plan: Transformation, now = new Date()) {
  const start = plan.createdAt ? toDate(plan.createdAt).getTime() : NaN;
  if (Number.isNaN(start) || plan.estimatedWeeks <= 0) return null;
  const week = Math.floor((now.getTime() - start) / WEEK_MS) + 1;
  return Math.min(Math.max(week, 1), plan.estimatedWeeks);
}

/** Weigh-ins since the plan started, oldest first. */
export function weighInLine(
  plan: Transformation,
  entries: ProgressEntry[],
): WeekPoint[] {
  const start = plan.createdAt ? toDate(plan.createdAt) : null;
  if (!start || Number.isNaN(start.getTime())) return [];
  // A weigh-in on the first day counts, whatever the time was.
  start.setHours(0, 0, 0, 0);
  return entries
    .flatMap(({ recordedAt, weightKg }) => {
      const x = (toDate(recordedAt).getTime() - start.getTime()) / WEEK_MS;
      return weightKg && x >= 0 && x <= plan.estimatedWeeks
        ? [{ x, y: weightKg }]
        : [];
    })
    .sort((a, b) => a.x - b.x);
}

/** The last weigh-in of a week. Week 1 is the first seven days. */
export function weighInOfWeek(line: WeekPoint[], week: number) {
  return (
    line.filter(({ x }) => Math.floor(x) + 1 === week).at(-1)?.y ?? null
  );
}
