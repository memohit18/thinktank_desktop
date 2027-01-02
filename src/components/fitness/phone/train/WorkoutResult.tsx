import { Check } from 'lucide-react';
import ExercisePicture from '@/components/fitness/phone/train/ExercisePicture';
import { PhoneButton, SMALL_CLASS } from '@/components/phone/kit';
import type { useWorkoutExecution } from '@/hooks/useWorkoutExecution';
import {
  compareExercise,
  findLastSets,
  formatDifference,
  formatTotal,
  type ExerciseResult,
} from '@/lib/fitness/workout/training';
import type {
  WorkoutExercise,
  WorkoutSession,
} from '@/lib/fitness/workout/types';

/** What was done, exercise by exercise, next to the last time. */
export default function WorkoutResult({
  workout,
  lastSession,
  onSave,
  onDone,
  onOpenExercise,
}: {
  workout: ReturnType<typeof useWorkoutExecution>;
  lastSession: WorkoutSession | null;
  onSave: () => Promise<unknown>;
  /** Leaves the result of a saved workout. */
  onDone: () => void;
  /** To correct a set before saving. */
  onOpenExercise: (id: string) => void;
}) {
  const { exercises, analytics } = workout;
  const isSaved = workout.status === 'finished';
  const results = exercises.map((exercise) =>
    compareExercise(exercise, findLastSets(lastSession, exercise)),
  );
  const compared = results.filter(({ last, today }) => last > 0 && today > 0);
  const improved = compared.filter(({ last, today }) => today > last).length;
  const kg = Math.round(analytics.volumeKg);
  const lastKg = lastSession?.volumeKg ?? 0;

  return (
    <>
      <div>
        <p className="text-[56px] font-bold leading-[60px] tracking-[-2.5px] tabular-nums md:text-[88px] md:leading-[92px]">
          {kg ? formatTotal(kg, 'kg') : formatTotal(analytics.setsCompleted, 'sets')}
        </p>
        <p className="text-[15px] leading-5 text-foreground/80 md:text-lg">
          {kg && lastKg
            ? describeChange(kg - Math.round(lastKg))
            : kg
              ? 'Lifted in total'
              : 'Done today'}
          {compared.length
            ? `, ${improved} of ${compared.length} improved`
            : ''}
        </p>
      </div>

      <ul
        aria-label="Results"
        className="grid flex-1 auto-rows-fr grid-cols-2 gap-2.5 md:gap-4"
      >
        {exercises.map((exercise, index) => (
          <li key={exercise.id} className="flex min-w-0 last:odd:col-span-2">
            <ResultTile
              exercise={exercise}
              result={results[index]}
              // Without the last session nobody knows whether it was the first.
              hasLastSession={Boolean(lastSession?.exercises?.length)}
              onOpen={isSaved ? null : () => onOpenExercise(exercise.id)}
            />
          </li>
        ))}
      </ul>

      <div className="sticky bottom-0 grid">
        <PhoneButton
          icon={Check}
          className="min-h-14 !rounded-[1.25rem] !text-base"
          debounce={!isSaved}
          disabled={workout.isEnding}
          onClick={isSaved ? onDone : onSave}
        >
          {isSaved ? 'Done' : workout.isEnding ? 'Saving' : 'Save workout'}
        </PhoneButton>
      </div>
    </>
  );
}

function describeChange(kg: number) {
  if (!kg) return 'The same as last time';
  return `${formatTotal(Math.abs(kg), 'kg')} ${kg > 0 ? 'more' : 'less'} than last time`;
}

function ResultTile({
  exercise,
  result,
  hasLastSession,
  onOpen,
}: {
  exercise: WorkoutExercise;
  result: ExerciseResult;
  hasLastSession: boolean;
  onOpen: (() => void) | null;
}) {
  const { today, last, unit } = result;
  const max = Math.max(today, last, 1);
  const note = !today
    ? 'Skipped'
    : last
      ? formatDifference(result)
      : hasLastSession
        ? 'First time'
        : null;
  const content = (
    <>
      <span className="flex w-full items-center gap-2.5">
        <ExercisePicture
          exercise={exercise}
          iconClassName="size-5"
          className="size-11 shrink-0 rounded-xl md:size-24 md:rounded-2xl"
        />
        <span className="line-clamp-2 min-w-0 text-sm font-semibold leading-[18px] md:text-lg md:leading-6">
          {exercise.name}
        </span>
      </span>
      <span className="mt-auto block w-full">
        <span className="flex flex-wrap items-baseline justify-between gap-x-2">
          <span className="text-lg font-bold leading-6 tracking-[-0.3px] tabular-nums md:text-[26px] md:leading-8">
            {today ? formatTotal(today, unit) : '–'}
          </span>
          {note ? (
            <span
              className={`tabular-nums ${SMALL_CLASS} ${
                today > last && last ? 'font-bold' : 'text-muted-foreground'
              }`}
            >
              {note}
            </span>
          ) : null}
        </span>
        {/* Last time above, today below. The numbers say the same. */}
        <span aria-hidden className="mt-1.5 flex flex-col gap-1">
          {last ? (
            <span
              className="block h-2 rounded-full bg-foreground/15 md:h-3"
              style={{ width: `${(last / max) * 100}%` }}
            />
          ) : null}
          <span className="block h-2.5 rounded-full bg-foreground/[0.06] md:h-3.5">
            <span
              className="block h-full rounded-full bg-accent"
              style={{ width: `${(today / max) * 100}%` }}
            />
          </span>
        </span>
      </span>
    </>
  );
  const className =
    'flex min-h-32 w-full min-w-0 flex-col gap-3 rounded-[1.375rem] bg-card p-3 text-left md:p-4';
  return onOpen ? (
    <button type="button" onClick={onOpen} className={className}>
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
}
