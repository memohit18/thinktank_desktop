import { Check, LoaderCircle } from 'lucide-react';

const RADIUS = 81;
const LENGTH = 2 * Math.PI * RADIUS;

type PhoneBuildingProps = {
  title: string;
  message: string;
  percent: number;
  steps?: { id: string; label: string }[];
  doneCount?: number;
};

/** Progress ring for a plan that is being made. Sits on an ink surface. */
export default function PhoneBuilding({
  title,
  message,
  percent,
  steps = [],
  doneCount = 0,
}: PhoneBuildingProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-6">
      <div
        role="progressbar"
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="relative grid size-44 place-items-center"
      >
        <svg
          aria-hidden
          viewBox="0 0 176 176"
          className="absolute inset-0 -rotate-90 fill-none [stroke-linecap:round] [stroke-width:14]"
        >
          <circle cx="88" cy="88" r={RADIUS} className="stroke-current opacity-10" />
          <circle
            cx="88"
            cy="88"
            r={RADIUS}
            className="stroke-accent transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - percent / 100)}
          />
        </svg>
        <span className="text-[30px] font-bold tracking-[-0.8px]">
          {percent}%
        </span>
      </div>
      <h1 className="mt-6 text-center text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
        {title}
      </h1>
      <p role="status" className="mt-2 max-w-xs text-center text-sm leading-[21px] opacity-70">
        {message}
      </p>
      {steps.length ? (
        <ul className="mt-10 flex w-full flex-col gap-6">
          {steps.map((step, index) => {
            const isDone = index < doneCount;
            return (
              <li
                key={step.id}
                className={`flex items-center gap-3 text-sm font-semibold ${
                  index > doneCount ? 'opacity-70' : ''
                }`}
              >
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full ${
                    isDone
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-inverse-foreground/10'
                  }`}
                >
                  {isDone ? (
                    <Check className="size-4" aria-hidden />
                  ) : index === doneCount ? (
                    <LoaderCircle
                      className="size-4 animate-spin motion-reduce:animate-none"
                      aria-hidden
                    />
                  ) : null}
                </span>
                {step.label}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
