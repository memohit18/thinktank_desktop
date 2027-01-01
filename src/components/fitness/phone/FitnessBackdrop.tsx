/** Width, height, line width and opacity of each running-track lane. */
const LANES = [
  [150, 420, 3, 1],
  [230, 500, 3, 1],
  [310, 580, 3, 1],
  [350, 620, 37, 0.45],
  [390, 660, 3, 1],
  [470, 740, 3, 1],
  [510, 780, 37, 0.45],
  [550, 820, 3, 1],
  [630, 900, 3, 1],
] as const;

/** The lanes turn with each tab. */
const TURN = {
  today: '-rotate-[32deg]',
  train: 'rotate-[18deg]',
  eat: 'rotate-[64deg]',
  plan: 'rotate-[112deg]',
  progress: 'rotate-[158deg]',
};

export type FitnessField = keyof typeof TURN;

/**
 * Running-track lanes behind a fitness page, still while it scrolls. Phones and
 * tablets only. `data-fitness-field` also switches
 * the page color, see globals.css.
 */
export default function FitnessBackdrop({ field }: { field: FitnessField }) {
  return (
    <div
      aria-hidden
      data-fitness-field={field}
      className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(transparent,black_3rem,black_calc(100%-3rem),transparent)] sm:[mask-composite:intersect] sm:[mask-image:linear-gradient(transparent,black_3rem,black_calc(100%-3rem),transparent),linear-gradient(90deg,transparent,black_3rem,black_calc(100%-3rem),transparent)] lg:hidden"
    >
      <svg
        viewBox="0 0 1000 1000"
        className={`absolute left-1/2 top-[38%] w-[max(135vw,120vh)] max-w-none -translate-x-1/2 -translate-y-1/2 fill-none stroke-white opacity-[var(--field-lanes)] ${TURN[field]}`}
      >
        {LANES.map(([width, height, strokeWidth, strokeOpacity]) => (
          <rect
            key={width}
            x={500 - width / 2}
            y={500 - height / 2}
            width={width}
            height={height}
            rx={width / 2}
            strokeWidth={strokeWidth}
            strokeOpacity={strokeOpacity}
          />
        ))}
      </svg>
    </div>
  );
}
