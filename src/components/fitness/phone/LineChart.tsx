'use client';

import type { CSSProperties } from 'react';

type Point = { x: number; y: number };

const STEPS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];

/** Round numbers around the values, at most six of them. */
function buildScale(values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = STEPS.find((size) => (max - min) / size <= 4) ?? 100;
  const low = Math.floor(min / step) * step;
  const high = Math.max(Math.ceil(max / step) * step, low + step);
  const ticks = Array.from(
    { length: Math.round((high - low) / step) + 1 },
    (_, index) => Number((low + index * step).toFixed(1)),
  );
  return { low, high, ticks };
}

/**
 * A line with a marker that a slider moves. `planned` is drawn dashed. Lines
 * are an SVG stretched to the box; dots and labels are HTML, so they keep
 * their shape.
 */
export default function LineChart({
  label,
  line,
  planned = [],
  from,
  to,
  ticks,
  selected,
  selectedText,
  onSelect,
  on = 'card',
}: {
  label: string;
  line: Point[];
  planned?: Point[];
  /** First and last position of the slider, which moves in steps of one. */
  from: number;
  to: number;
  ticks: { x: number; label: string }[];
  selected: number;
  /** What a screen reader says for the chosen position. */
  selectedText: string;
  onSelect: (x: number) => void;
  on?: 'card' | 'ink';
}) {
  const all = [...line, ...planned];
  if (!all.length) return null;
  const { low, high, ticks: levels } = buildScale(all.map(({ y }) => y));
  const start = Math.min(from, ...all.map(({ x }) => x));
  const end = Math.max(to, ...all.map(({ x }) => x));
  const left = (x: number) => ((x - start) / (end - start || 1)) * 100;
  const top = (y: number) => ((high - y) / (high - low)) * 100;
  const path = (points: Point[]) =>
    points.map(({ x, y }) => `${left(x)},${top(y)}`).join(' ');
  const isInk = on === 'ink';
  const stroke = isInk ? 'stroke-accent' : 'stroke-foreground';
  // The dot to enlarge: the last one up to the marker.
  const active = line.filter(({ x }) => x <= selected).at(-1);

  return (
    <div>
      <div
        role="img"
        aria-label={label}
        className="relative mb-7 ml-9 mr-3.5 mt-3 h-44 md:h-64"
      >
        {levels.map((level) => (
          <div
            key={level}
            className="absolute inset-x-0 border-t border-current/10"
            style={{ top: `${top(level)}%` }}
          >
            <span className="absolute right-full -translate-y-1/2 whitespace-nowrap pr-2.5 text-xs opacity-70">
              {level}
            </span>
          </div>
        ))}
        {ticks.map((tick) => (
          <span
            key={tick.x}
            className="absolute top-full mt-2.5 -translate-x-1/2 whitespace-nowrap text-xs opacity-70"
            style={{ left: `${left(tick.x)}%` }}
          >
            {tick.label}
          </span>
        ))}
        <span
          className={`absolute -inset-y-2 w-0 border-l-2 border-dotted ${isInk ? 'border-accent' : 'border-foreground'}`}
          style={{ left: `calc(${left(selected)}% - 1px)` }}
        />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible fill-none [stroke-linecap:round] [stroke-linejoin:round]"
        >
          <polyline
            points={path(planned)}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="5 6"
            className="stroke-current opacity-60 [stroke-width:2]"
          />
          <polyline
            points={path(line)}
            vectorEffect="non-scaling-stroke"
            className={`${stroke} [stroke-width:3.5]`}
          />
        </svg>
        {line.map((point) => (
          <span
            key={`${point.x}-${point.y}`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
              point === active
                ? `size-5 border-[3px] bg-accent ${isInk ? 'border-inverse-foreground' : 'border-foreground'}`
                : `size-2.5 border-2 ${isInk ? 'border-inverse bg-accent' : 'border-card bg-foreground'}`
            }`}
            style={{ left: `${left(point.x)}%`, top: `${top(point.y)}%` }}
          />
        ))}
      </div>
      {to > from ? (
        // Half a thumb wider than the plot, so the thumb sits on the marker.
        <div className={`ml-[1.375rem] ${isInk ? 'on-ink' : ''}`}>
          <input
            type="range"
            min={from}
            max={to}
            value={selected}
            aria-label={`Move along ${label.toLowerCase()}`}
            aria-valuetext={selectedText}
            onChange={(event) => onSelect(Number(event.target.value))}
            className="phone-slider"
            style={
              {
                '--slider-fill': `${((selected - from) / (to - from)) * 100}%`,
              } as CSSProperties
            }
          />
        </div>
      ) : null}
    </div>
  );
}
