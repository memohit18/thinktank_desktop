'use client';

import { memo, useEffect, useRef } from 'react';
import { Minus, Plus } from 'lucide-react';
import { RoundButton } from '@/components/phone/kit';
import { stepValue } from '@/lib/fitness/workout/training';

/** Width of one step on the ruler, in px. */
const TICK = 14;
/** The ruler counts as still once no scroll event came for this long, in ms. */
const SETTLE_MS = 140;

type DialProps = {
  label: string;
  /** For the buttons, e.g. "Less weight". */
  name: string;
  unit: string;
  step: number;
  min?: number;
  max: number;
  /** A longer line every so many steps. */
  major: number;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
};

/** A number to drag, tap up and down, or type. */
export default function Dial({
  label,
  name,
  unit,
  step,
  min = 0,
  max,
  major,
  value,
  disabled,
  onChange,
}: DialProps) {
  return (
    <div className="flex items-center gap-1.5">
      <RoundButton
        icon={Minus}
        label={`Less ${name}`}
        tone="onInk"
        debounce={false}
        disabled={disabled}
        onClick={() => onChange(stepValue(value, -step, min))}
      />
      <div className="min-w-0 flex-1">
        <label className="flex items-baseline justify-center gap-1">
          <span className="sr-only">{label}</span>
          <input
            type="number"
            inputMode="decimal"
            min={min}
            step="any"
            placeholder="0"
            value={value}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
            style={{ width: `${Math.max(value.length, 1)}ch` }}
            className="min-w-0 max-w-full rounded-lg bg-transparent text-right text-[42px] font-bold leading-[44px] tracking-[-1.5px] outline-none [appearance:textfield] placeholder:text-inverse-foreground/40 focus-visible:bg-inverse-foreground/10 md:text-[56px] md:leading-[60px] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span aria-hidden className="text-sm opacity-70">
            {unit}
          </span>
        </label>
        <Ruler
          value={Number(value) || 0}
          step={step}
          min={min}
          max={max}
          major={major}
          disabled={disabled}
          onChange={onChange}
        />
      </div>
      <RoundButton
        icon={Plus}
        label={`More ${name}`}
        tone="onInk"
        debounce={false}
        disabled={disabled}
        onClick={() => onChange(stepValue(value, step, min))}
      />
    </div>
  );
}

/**
 * The number field above does the same for keyboards and screen readers, so the
 * ruler is hidden from them.
 */
function Ruler({
  value,
  step,
  min,
  max,
  major,
  disabled,
  onChange,
}: Pick<DialProps, 'step' | 'max' | 'major' | 'disabled' | 'onChange'> & {
  value: number;
  min: number;
}) {
  const rulerRef = useRef<HTMLDivElement>(null);
  /** Scrolling the user did, unlike the scrolling that follows the value. */
  const isHeldRef = useRef(false);
  const settleRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Where a mouse took hold. Touch scrolls by itself. */
  const mouseRef = useRef<{ x: number; left: number } | null>(null);
  /** A finger may rest on the ruler without scrolling it. */
  const isTouchedRef = useRef(false);
  const valueRef = useRef(value);

  useEffect(() => {
    valueRef.current = value;
    const ruler = rulerRef.current;
    if (ruler && !isHeldRef.current) ruler.scrollLeft = (value / step) * TICK;
  }, [value, step]);

  useEffect(() => () => clearTimeout(settleRef.current), []);

  const settleSoon = () => {
    clearTimeout(settleRef.current);
    settleRef.current = setTimeout(() => {
      if (mouseRef.current || isTouchedRef.current) return;
      isHeldRef.current = false;
      const ruler = rulerRef.current;
      if (ruler) ruler.scrollLeft = (valueRef.current / step) * TICK;
    }, SETTLE_MS);
  };

  const release = () => {
    mouseRef.current = null;
    settleSoon();
  };

  return (
    <div className="relative">
      <div
        ref={rulerRef}
        aria-hidden
        tabIndex={-1}
        data-ruler
        className={`flex h-8 touch-pan-x select-none overflow-y-hidden px-[50%] [mask-image:linear-gradient(90deg,transparent,black_30%,black_70%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          disabled
            ? 'pointer-events-none overflow-x-hidden opacity-50'
            : 'cursor-grab overflow-x-auto'
        }`}
        onPointerDown={(event) => {
          isHeldRef.current = true;
          if (event.pointerType !== 'mouse') return;
          mouseRef.current = {
            x: event.clientX,
            left: event.currentTarget.scrollLeft,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const from = mouseRef.current;
          if (from) {
            event.currentTarget.scrollLeft = from.left + from.x - event.clientX;
          }
        }}
        onPointerUp={release}
        onPointerCancel={release}
        // Pointer events end once the browser scrolls; touch events do not.
        onTouchStart={() => {
          isTouchedRef.current = true;
        }}
        onTouchEnd={() => {
          isTouchedRef.current = false;
          settleSoon();
        }}
        onTouchCancel={() => {
          isTouchedRef.current = false;
          settleSoon();
        }}
        onWheel={() => {
          isHeldRef.current = true;
          settleSoon();
        }}
        onScroll={(event) => {
          if (!isHeldRef.current) return;
          settleSoon();
          const steps = Math.round(event.currentTarget.scrollLeft / TICK);
          const next = Math.min(Math.max(steps * step, min), max);
          if (next !== valueRef.current) {
            valueRef.current = next;
            onChange(String(next));
          }
        }}
      >
        <Ticks count={Math.round(max / step)} major={major} />
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-1/2 h-[30px] w-1 -translate-x-1/2 rounded-full bg-accent"
      />
    </div>
  );
}

const Ticks = memo(function Ticks({
  count,
  major,
}: {
  count: number;
  major: number;
}) {
  return Array.from({ length: count + 1 }, (_, index) => (
    <span
      key={index}
      style={{
        width: TICK,
        // The first and last line sit under the marker at the ends.
        marginLeft: index === 0 ? -TICK / 2 : undefined,
        marginRight: index === count ? -TICK / 2 : undefined,
      }}
      className="flex shrink-0 items-end justify-center"
    >
      <span
        className={`w-0.5 rounded-full bg-current ${
          index % major === 0 ? 'h-[22px] opacity-75' : 'h-3 opacity-40'
        }`}
      />
    </span>
  ));
});
