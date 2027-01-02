import { exerciseSteps } from '@/lib/fitness/workout/exerciseSteps';

/** How to do the exercise, in a few numbered steps. */
export default function ExerciseSteps({ name }: { name: string }) {
  const steps = exerciseSteps(name);
  if (!steps.length) return null;
  return (
    <ol aria-label={`How to do ${name}`} className="flex flex-col gap-3">
      {steps.map((step, index) => (
        <li key={step} className="flex gap-3 text-[15px] leading-[22px]">
          <span
            aria-hidden
            className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-[13px] font-semibold text-background"
          >
            {index + 1}
          </span>
          <span className="min-w-0 pt-0.5">{step}</span>
        </li>
      ))}
    </ol>
  );
}
