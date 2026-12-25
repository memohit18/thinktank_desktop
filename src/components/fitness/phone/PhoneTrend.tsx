import type { ChartPoint } from '@/lib/fitness/progress/types';

const WIDTH = 320;
const HEIGHT = 110;
const PAD = 8;

/** Line over time with the latest point marked. */
export default function PhoneTrend({
  label,
  points,
}: {
  label: string;
  points: ChartPoint[];
}) {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) {
    return (
      <p className="text-sm leading-[21px] text-muted-foreground">
        Nothing yet. Add progress to start this chart.
      </p>
    );
  }
  if (points.length === 1) {
    return (
      <p className="text-sm leading-[21px] text-muted-foreground">
        One entry so far, on {first.label}. The line starts with the next one.
      </p>
    );
  }

  const values = points.map((point) => point.value);
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const coords = points.map((point, index) => ({
    x: PAD + (index / (points.length - 1)) * (WIDTH - PAD * 2),
    y: HEIGHT - PAD * 2 - ((point.value - min) / range) * (HEIGHT - PAD * 4),
  }));
  const line = coords.map(({ x, y }) => `${x},${y}`).join(' ');
  const end = coords[coords.length - 1];

  return (
    <figure>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${label}: ${first.value} on ${first.label}, ${last.value} on ${last.label}`}
        className="w-full"
      >
        <polygon
          points={`${PAD},${HEIGHT} ${line} ${WIDTH - PAD},${HEIGHT}`}
          className="fill-muted"
        />
        <polyline
          points={line}
          className="fill-none stroke-foreground [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.5]"
        />
        <circle
          cx={end.x}
          cy={end.y}
          r="6"
          className="fill-accent stroke-foreground [stroke-width:2.5]"
        />
      </svg>
      <figcaption className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{first.label}</span>
        <span>{last.label}</span>
      </figcaption>
    </figure>
  );
}
