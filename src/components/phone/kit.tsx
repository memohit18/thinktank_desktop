'use client';

import Link from 'next/link';
import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Search,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react';
import Button, { type ButtonProps } from '@/components/ui/Button';

/**
 * Building blocks for the phone screens. Sizes follow the Figma file: cards
 * have a 22px radius, hero cards 28px, buttons are 50px or 40px tall.
 */

export const TITLE_CLASS = 'text-xl font-bold leading-[26px] tracking-[-0.3px]';
export const CARD_TITLE_CLASS = 'text-base font-semibold leading-[22px]';
export const SMALL_CLASS = 'text-[13px] leading-[18px]';
export const LIST_CLASS =
  'divide-y divide-border rounded-[1.375rem] bg-card px-4';
export const ROW_CLASS =
  'flex min-h-16 w-full items-center gap-3 py-3 text-left';

const HERO_TONE = {
  accent: 'bg-accent text-accent-foreground',
  ink: 'bg-inverse text-inverse-foreground',
  sky: 'bg-pastel-sky text-foreground',
  lavender: 'bg-pastel-lavender text-foreground',
  peach: 'bg-pastel-peach text-foreground',
  danger: 'bg-difficulty-hard-bg text-difficulty-hard-text',
};

/** The column every phone page sits in. */
export function PhonePage({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
      {children}
    </div>
  );
}

export function Hero({
  tone = 'accent',
  label,
  className = '',
  children,
}: {
  tone?: keyof typeof HERO_TONE;
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className={`rounded-[1.75rem] p-5 ${HERO_TONE[tone]} ${className}`}
    >
      {children}
    </section>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-[1.375rem] bg-card p-4 ${className}`}>
      {children}
    </section>
  );
}

export function SectionTitle({
  title,
  children,
}: {
  title: string;
  /** A note or an action on the right. */
  children?: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className={TITLE_CLASS}>{title}</h2>
      {children ? (
        <div className={`shrink-0 text-muted-foreground ${SMALL_CLASS}`}>
          {children}
        </div>
      ) : null}
    </div>
  );
}

const TONE_CLASS = {
  accent: 'bg-accent text-accent-foreground',
  ink: 'bg-foreground text-background',
  soft: 'bg-muted text-foreground',
  card: 'bg-card text-foreground',
  sky: 'bg-pastel-sky text-foreground',
  lavender: 'bg-pastel-lavender text-foreground',
  peach: 'bg-pastel-peach text-foreground',
  outline: 'border border-input bg-card text-foreground',
  /** For buttons on an ink hero. */
  onInk: 'bg-inverse-foreground/10 text-inverse-foreground',
  /** A button in the colors of an ink hero, whatever it sits on. */
  inkCard: 'bg-inverse text-inverse-foreground',
  danger: 'bg-difficulty-hard-bg text-difficulty-hard-text',
  plain: 'text-foreground',
};

export type PhoneButtonTone = keyof typeof TONE_CLASS;

const BUTTON_SIZE = {
  md: 'min-h-[50px] rounded-2xl px-4 text-[15px]',
  sm: 'min-h-10 rounded-[13px] px-3.5 text-[13px]',
};

export function phoneButtonClass(
  tone: PhoneButtonTone,
  size: keyof typeof BUTTON_SIZE = 'md',
) {
  return `inline-flex items-center justify-center gap-2 font-semibold transition-opacity active:opacity-80 ${BUTTON_SIZE[size]} ${TONE_CLASS[tone]}`;
}

export function PhoneButton({
  tone = 'accent',
  size = 'md',
  icon: Icon,
  className = '',
  children,
  ...rest
}: Omit<ButtonProps, 'variant' | 'size'> & {
  tone?: PhoneButtonTone;
  size?: keyof typeof BUTTON_SIZE;
  icon?: LucideIcon;
}) {
  return (
    <Button
      variant="none"
      className={`${phoneButtonClass(tone, size)} ${className}`}
      {...rest}
    >
      {Icon ? (
        <Icon
          className={size === 'md' ? 'size-[18px]' : 'size-4'}
          aria-hidden
        />
      ) : null}
      {children}
    </Button>
  );
}

/** Underlined text action, e.g. "See all". */
export function TextButton({ className = '', ...rest }: ButtonProps) {
  return (
    <Button
      variant="none"
      className={`text-[13px] font-semibold leading-[18px] text-foreground underline underline-offset-[3px] ${className}`}
      {...rest}
    />
  );
}

export function RoundButton({
  icon: Icon,
  label,
  tone = 'soft',
  ...rest
}: Omit<ButtonProps, 'variant' | 'size'> & {
  icon: LucideIcon;
  label: string;
  tone?: PhoneButtonTone;
}) {
  return (
    <Button
      variant="none"
      aria-label={label}
      className={`grid size-11 shrink-0 place-items-center rounded-full ${TONE_CLASS[tone]}`}
      {...rest}
    >
      <Icon className="size-[19px]" aria-hidden />
    </Button>
  );
}

export function IconTile({
  icon: Icon,
  tone = 'soft',
  large = false,
}: {
  icon: LucideIcon;
  tone?: 'accent' | 'soft' | 'sky' | 'lavender' | 'peach' | 'card' | 'danger';
  large?: boolean;
}) {
  return (
    <span
      className={`grid shrink-0 place-items-center ${
        large ? 'size-[52px] rounded-2xl' : 'size-11 rounded-[0.875rem]'
      } ${TONE_CLASS[tone]}`}
    >
      <Icon className={large ? 'size-[23px]' : 'size-5'} aria-hidden />
    </span>
  );
}

/** Title and hint of a list row. */
export function RowText({ title, hint }: { title: string; hint?: ReactNode }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-semibold leading-5">{title}</span>
      {hint ? (
        <span className={`mt-0.5 block text-muted-foreground ${SMALL_CLASS}`}>
          {hint}
        </span>
      ) : null}
    </span>
  );
}

export function Tag({
  tone = 'soft',
  children,
}: {
  tone?:
    | 'accent'
    | 'soft'
    | 'good'
    | 'medium'
    | 'sky'
    | 'lavender'
    | 'peach'
    | 'card'
    | 'ink'
    | 'danger';
  children: ReactNode;
}) {
  const color =
    tone === 'good'
      ? 'bg-difficulty-easy-bg text-difficulty-easy-text'
      : tone === 'medium'
        ? 'bg-difficulty-medium-bg text-difficulty-medium-text'
        : TONE_CLASS[tone];
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center rounded-[8px] px-2 text-xs font-semibold ${color}`}
    >
      {children}
    </span>
  );
}

/** Progress bar. On a hero card it takes the hero's text color. */
export function Bar({
  value,
  max = 100,
  label,
  on = 'card',
}: {
  value: number;
  max?: number;
  label: string;
  on?: 'card' | 'accent' | 'ink';
}) {
  const percent = max > 0 ? Math.min(Math.max((value / max) * 100, 0), 100) : 0;
  const track =
    on === 'accent'
      ? 'bg-accent-foreground/[0.14]'
      : on === 'ink'
        ? 'bg-inverse-foreground/10'
        : 'bg-foreground/10';
  const fill =
    on === 'accent'
      ? 'bg-accent-foreground'
      : on === 'ink'
        ? 'bg-accent'
        : 'bg-foreground';
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={`h-2 overflow-hidden rounded ${track}`}
    >
      <div
        className={`h-full rounded transition-[width] duration-500 motion-reduce:transition-none ${fill}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

/** "Protein, 96 of 148 g" with its bar. */
export function MetricBar({
  label,
  current,
  goal,
  unit,
}: {
  label: string;
  current: number;
  goal: number;
  unit: string;
}) {
  const now = Math.round(current).toLocaleString();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold leading-5">{label}</span>
        <span className={`text-muted-foreground ${SMALL_CLASS}`}>
          {goal > 0
            ? `${now} of ${Math.round(goal).toLocaleString()} ${unit}`
            : `${now} ${unit}`}
        </span>
      </div>
      <Bar label={label} value={current} max={goal} />
    </div>
  );
}

const STAT_SURFACE = {
  accent: 'bg-card/55',
  ink: 'bg-inverse-foreground/[0.08]',
  card: 'bg-card',
  soft: 'bg-background',
};

export function Stats({
  items,
  on,
  columns = 3,
}: {
  items: { label: string; value: ReactNode }[];
  on: keyof typeof STAT_SURFACE;
  columns?: 2 | 3;
}) {
  return (
    <dl
      className={`grid gap-2 ${columns === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}
    >
      {items.map(({ label, value }) => (
        <div
          key={label}
          className={`flex min-w-0 flex-col-reverse justify-end gap-0.5 rounded-[1.125rem] px-2.5 py-3 ${STAT_SURFACE[on]}`}
        >
          <dt className="text-xs leading-4 opacity-70">{label}</dt>
          <dd className="text-xl font-bold leading-6 tracking-[-0.3px]">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const RING_RADIUS = 50.5;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** Score out of 100. Colors come from the hero, or the page (`field`), it sits in. */
export function ScoreRing({
  score,
  on,
}: {
  score: number | null;
  on: 'accent' | 'ink' | 'field';
}) {
  const progress = Math.min(Math.max(score ?? 0, 0), 100) / 100;
  return (
    <div
      className={`relative grid shrink-0 place-items-center text-center ${
        on === 'field' ? 'size-36' : 'size-28'
      }`}
    >
      <svg
        aria-hidden
        viewBox="0 0 112 112"
        className="absolute inset-0 -rotate-90 fill-none [stroke-linecap:round] [stroke-width:11]"
      >
        <circle
          cx="56"
          cy="56"
          r={RING_RADIUS}
          className={
            on === 'field'
              ? 'stroke-card'
              : `stroke-current ${on === 'accent' ? 'opacity-[0.14]' : 'opacity-10'}`
          }
        />
        {progress > 0 ? (
          <circle
            cx="56"
            cy="56"
            r={RING_RADIUS}
            className={`transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none ${
              on === 'ink' ? 'stroke-accent' : 'stroke-current'
            }`}
            strokeDasharray={RING_LENGTH}
            strokeDashoffset={RING_LENGTH * (1 - progress)}
          />
        ) : null}
      </svg>
      <p>
        <span
          className={`block font-bold tracking-[-0.8px] ${
            on === 'field' ? 'text-[42px] leading-[44px]' : 'text-3xl leading-[34px]'
          }`}
        >
          {score == null ? '–' : Math.round(score)}
        </span>
        <span className="block text-xs opacity-70">of 100</span>
      </p>
    </div>
  );
}

type Option<T extends string | number> = { value: T; label: string };

/** Pill choices. `on` is the surface behind them. */
export function Chips<T extends string | number>({
  label,
  options,
  value,
  onChange,
  on = 'card',
  scroll = false,
}: {
  label: string;
  options: readonly Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  on?: 'card' | 'page';
  scroll?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={
        scroll
          ? '-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          : 'flex flex-wrap gap-2'
      }
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <Button
            variant="none"
            debounce={false}
            key={option.value}
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`inline-flex h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-full px-[15px] text-[13px] font-semibold transition-colors ${
              isActive
                ? 'bg-foreground text-background'
                : `${on === 'card' ? 'bg-muted' : 'bg-card'} text-foreground/75`
            }`}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}

/** Two to four choices that fill the width. */
export function Segments<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex rounded-2xl bg-foreground/[0.07] p-1"
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <Button
            variant="none"
            debounce={false}
            key={option.value}
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`min-h-10 flex-1 rounded-xl px-1 text-[13px] font-semibold transition-colors ${
              isActive
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground'
            }`}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}

export type DayPill<T extends string> = {
  key: T;
  weekday: string;
  date?: number;
};

/** A week of days. The strip bleeds to the screen edge when it is too wide. */
export function DayPills<T extends string>({
  days,
  value,
  todayKey,
  onChange,
}: {
  days: DayPill<T>[];
  value: T;
  todayKey?: T | null;
  onChange: (day: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Day"
      className="-mx-5 flex justify-between gap-1 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:gap-2 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {days.map((day) => {
        const isActive = day.key === value;
        return (
          <Button
            variant="none"
            debounce={false}
            key={day.key}
            aria-pressed={isActive}
            onClick={() => onChange(day.key)}
            className={`flex h-[62px] min-w-9 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
              isActive ? 'bg-foreground text-background' : 'bg-card'
            }`}
          >
            <span className="text-xs leading-4 opacity-70">{day.weekday}</span>
            {day.date ? (
              <span className="text-base font-semibold leading-[22px]">
                {day.date}
              </span>
            ) : null}
            {day.key === todayKey ? (
              <span className="sr-only">, today</span>
            ) : null}
          </Button>
        );
      })}
    </div>
  );
}

const INPUT_CLASS =
  'w-full rounded-[15px] border border-border px-[15px] text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground sm:text-sm';

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  autoComplete,
  rows,
  disabled,
  error,
  on = 'card',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'number' | 'tel' | 'password';
  placeholder?: string;
  autoComplete?: string;
  /** Makes it a text area. */
  rows?: number;
  disabled?: boolean;
  error?: string;
  /** The surface behind it. */
  on?: 'card' | 'page';
}) {
  const [isShown, setIsShown] = useState(false);
  const surface = on === 'card' ? 'bg-background' : 'bg-card';
  const input = (
    <input
      type={isShown ? 'text' : type}
      // The eye button is inside the label and would join its name.
      aria-label={type === 'password' ? label : undefined}
      inputMode={type === 'number' ? 'decimal' : undefined}
      min={type === 'number' ? 0 : undefined}
      step={type === 'number' ? 'any' : undefined}
      value={value}
      placeholder={placeholder}
      autoComplete={autoComplete}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      className={`h-[50px] ${surface} ${INPUT_CLASS} ${
        type === 'password' ? 'pr-12' : ''
      }`}
    />
  );
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[13px] font-semibold leading-[18px]">{label}</span>
      {rows ? (
        <textarea
          rows={rows}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className={`py-3 ${surface} ${INPUT_CLASS}`}
        />
      ) : type === 'password' ? (
        <span className="relative block">
          {input}
          <button
            type="button"
            aria-label={isShown ? 'Hide password' : 'Show password'}
            onClick={() => setIsShown(!isShown)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted-foreground"
          >
            {isShown ? (
              <EyeOff className="size-[18px]" aria-hidden />
            ) : (
              <Eye className="size-[18px]" aria-hidden />
            )}
          </button>
        </span>
      ) : (
        input
      )}
      <FieldError message={error} />
    </label>
  );
}

export function FieldError({ message }: { message?: string }) {
  return message ? (
    <span
      role="alert"
      className={`font-medium text-difficulty-hard-text ${SMALL_CLASS}`}
    >
      {message}
    </span>
  ) : null;
}

export function SearchField({
  value,
  onChange,
  placeholder,
  autoFocus,
  on = 'card',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** For a field that a tap just opened. */
  autoFocus?: boolean;
  /** The surface behind it. */
  on?: 'card' | 'page';
}) {
  return (
    <label className="relative block shrink-0">
      <span className="sr-only">{placeholder}</span>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <input
        type="search"
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`h-[50px] w-full rounded-[15px] border border-border pl-11 pr-4 text-base outline-none placeholder:text-muted-foreground focus:border-foreground sm:text-sm ${
          on === 'card' ? 'bg-background' : 'bg-card'
        }`}
      />
    </label>
  );
}

/** Range input with its value on the right. */
export function Slider({
  label,
  hint,
  unit,
  value,
  min,
  max,
  step = 1,
  onChange,
  error,
}: {
  label: string;
  hint?: string;
  unit: string;
  /** Null until the person has picked a value. */
  value: number | null;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  error?: string;
}) {
  const position = Math.min(Math.max(value ?? min, min), max);
  const percent = ((position - min) / (max - min)) * 100;
  return (
    <Card>
      <label className="flex flex-col gap-2.5">
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-base font-semibold leading-[22px]">
            {label}
          </span>
          <span className={TITLE_CLASS}>
            {value == null ? 'Not set' : `${value} ${unit}`}
          </span>
        </span>
        {hint ? (
          <span className={`text-muted-foreground ${SMALL_CLASS}`}>{hint}</span>
        ) : null}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={position}
          aria-valuetext={value == null ? 'Not set' : `${value} ${unit}`}
          onChange={(event) => onChange(Number(event.target.value))}
          className="phone-slider"
          style={{ '--slider-fill': `${percent}%` } as CSSProperties}
        />
      </label>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>
          {min} {unit}
        </span>
        <span>
          {max} {unit}
        </span>
      </div>
      <FieldError message={error} />
    </Card>
  );
}

/** Label on the left, value on the right. */
export function KeyValues({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="flex flex-col gap-3">
      {items.map(({ label, value }) => (
        <div key={label} className="flex items-baseline justify-between gap-4">
          <dt className={`text-muted-foreground ${SMALL_CLASS}`}>{label}</dt>
          <dd className="text-right text-sm font-semibold leading-5">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function EmptyCard({
  icon: Icon,
  title,
  message,
  tone = 'accent',
  children,
}: {
  icon: LucideIcon;
  tone?: 'accent' | 'sky' | 'lavender' | 'peach';
  title: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <section className="flex flex-col items-center rounded-[1.375rem] border border-dashed border-input px-6 py-7 text-center">
      <span
        className={`grid size-16 place-items-center rounded-[1.25rem] ${TONE_CLASS[tone]}`}
      >
        <Icon className="size-7" aria-hidden />
      </span>
      <h2 className={`mt-4 ${TITLE_CLASS}`}>{title}</h2>
      <p className="mt-1.5 text-sm leading-[21px] text-muted-foreground">
        {message}
      </p>
      {children ? <div className="mt-4">{children}</div> : null}
    </section>
  );
}

/** Lime card with one big action, for a page that has nothing yet. */
export function StartHero({
  icon: Icon,
  title,
  message,
  children,
}: {
  icon: LucideIcon;
  title: string;
  message: string;
  children: ReactNode;
}) {
  return (
    <Hero>
      <Icon className="size-8" aria-hidden />
      <h1 className="mt-4 text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
        {title}
      </h1>
      <p className="mt-1.5 text-sm leading-[21px]">{message}</p>
      <div className="mt-4 grid">{children}</div>
    </Hero>
  );
}

export function LoadingCards({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="mx-auto flex w-full max-w-xl animate-pulse flex-col gap-5 motion-reduce:animate-none"
    >
      <span className="sr-only">{label}</span>
      <div className="h-52 rounded-[1.75rem] bg-foreground/[0.07]" />
      <div className="h-32 rounded-[1.375rem] bg-card" />
      <div className="h-32 rounded-[1.375rem] bg-card" />
    </div>
  );
}

/** Asks once more in place before it deletes. */
export function DeleteButton({
  label,
  disabled,
  onDelete,
}: {
  label: string;
  disabled?: boolean;
  onDelete: () => void | Promise<void>;
}) {
  const [asking, setAsking] = useState(false);
  if (asking) {
    return (
      <PhoneButton
        tone="danger"
        size="sm"
        autoFocus
        disabled={disabled}
        onBlur={() => setAsking(false)}
        onClick={onDelete}
      >
        Delete
      </PhoneButton>
    );
  }
  return (
    <Button
      variant="none"
      debounce={false}
      aria-label={label}
      disabled={disabled}
      onClick={() => setAsking(true)}
      className="grid size-11 shrink-0 place-items-center text-muted-foreground"
    >
      <Trash2 className="size-[18px]" aria-hidden />
    </Button>
  );
}

export function PhoneLink({
  href,
  tone = 'accent',
  size = 'md',
  className = '',
  children,
}: {
  href: string;
  tone?: PhoneButtonTone;
  size?: keyof typeof BUTTON_SIZE;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`${phoneButtonClass(tone, size)} ${className}`}
    >
      {children}
    </Link>
  );
}

/** A link that opens another site in a new tab. */
export function PhoneExternalLink({
  href,
  tone = 'soft',
  size = 'md',
  icon: Icon,
  label,
  download,
  onClick,
  className = '',
  children,
}: {
  href: string;
  tone?: PhoneButtonTone;
  size?: keyof typeof BUTTON_SIZE;
  icon?: LucideIcon;
  /** For links that only show an icon. */
  label?: string;
  download?: boolean;
  onClick?: () => void;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      download={download}
      aria-label={label}
      onClick={onClick}
      className={`${phoneButtonClass(tone, size)} ${className}`}
    >
      {Icon ? <Icon className="size-[18px]" aria-hidden /> : null}
      {children}
    </a>
  );
}

/** Back button and title of a screen that covers the app. */
export function BackHeader({
  href,
  onBack,
  backLabel,
  title,
  children,
}: {
  href?: string;
  /** For screens without an address of their own. */
  onBack?: () => void;
  backLabel: string;
  title?: ReactNode;
  /** Actions on the right. */
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      {href ? (
        <Link
          href={href}
          aria-label={backLabel}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-card"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </Link>
      ) : (
        <RoundButton
          icon={ChevronLeft}
          label={backLabel}
          tone="card"
          debounce={false}
          onClick={onBack}
        />
      )}
      {title ? (
        <h1 className={`min-w-0 flex-1 truncate ${TITLE_CLASS}`}>{title}</h1>
      ) : null}
      {children ? (
        <div className="ml-auto flex shrink-0 gap-3">{children}</div>
      ) : null}
    </div>
  );
}

/** Pill choices where any number can be on. */
export function MultiChips<T extends string>({
  label,
  options,
  values,
  onToggle,
  on = 'card',
}: {
  label: string;
  options: readonly Option<T>[];
  values: readonly T[];
  onToggle: (value: T) => void;
  on?: 'card' | 'sky';
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isActive = values.includes(option.value);
        return (
          <Button
            variant="none"
            debounce={false}
            key={option.value}
            aria-pressed={isActive}
            onClick={() => onToggle(option.value)}
            className={`inline-flex min-h-[38px] items-center justify-center rounded-full px-[15px] text-[13px] font-semibold transition-colors ${
              isActive
                ? 'bg-foreground text-background'
                : `${on === 'card' ? 'bg-muted' : 'bg-card'} text-foreground/75`
            }`}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}

/** A saved word, such as a skill, that a tap removes. */
export function RemovableChip({
  label,
  disabled,
  onRemove,
  on = 'card',
}: {
  label: string;
  disabled?: boolean;
  onRemove: () => void;
  on?: 'card' | 'page';
}) {
  return (
    <Button
      variant="none"
      aria-label={`Remove ${label}`}
      disabled={disabled}
      onClick={onRemove}
      className={`inline-flex min-h-[38px] max-w-full items-center gap-1.5 rounded-full px-[15px] text-[13px] font-semibold text-foreground/75 ${
        on === 'card' ? 'bg-muted' : 'bg-card'
      }`}
    >
      <span className="truncate">{label}</span>
      <X className="size-3.5 shrink-0" aria-hidden />
    </Button>
  );
}

function SwitchTrack() {
  return (
    <span
      aria-hidden
      className="flex h-7 w-12 shrink-0 items-center rounded-full bg-foreground/15 p-[3px] transition-colors after:size-[22px] after:rounded-full after:bg-card after:transition-transform peer-checked:bg-foreground peer-checked:after:translate-x-5 peer-checked:after:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground motion-reduce:after:transition-none"
    />
  );
}

/** The switch alone, for rows that have their own text. */
export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <span className="relative grid min-h-11 shrink-0 place-items-center">
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
      />
      <SwitchTrack />
    </span>
  );
}

export function Switch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-sm font-semibold leading-5">{label}</span>
        {hint ? (
          <span className={`mt-0.5 block text-muted-foreground ${SMALL_CLASS}`}>
            {hint}
          </span>
        ) : null}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <SwitchTrack />
    </label>
  );
}

export function SelectField({
  label,
  value,
  shown,
  options,
  disabled,
  onChange,
  on = 'card',
}: {
  label: string;
  value: string;
  /** Short text for a narrow field, in place of the option's own label. */
  shown?: string;
  options: readonly Option<string>[];
  disabled?: boolean;
  onChange: (value: string) => void;
  /** The surface behind it. */
  on?: 'card' | 'page';
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[13px] font-semibold leading-[18px]">{label}</span>
      <span className="relative block">
        <select
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className={`h-[50px] appearance-none pr-11 ${
            on === 'card' ? 'bg-background' : 'bg-card'
          } ${INPUT_CLASS} ${shown ? 'text-transparent!' : ''}`}
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="text-foreground"
            >
              {option.label}
            </option>
          ))}
        </select>
        {shown ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-base sm:text-sm"
          >
            {shown}
          </span>
        ) : null}
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </span>
    </label>
  );
}

/** "Step 2 of 4" as a row of short bars. */
export function StepBars({ done, total }: { done: number; total: number }) {
  return (
    <div aria-hidden className="flex gap-1">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-1.5 flex-1 rounded-sm ${
            index < done ? 'bg-foreground' : 'bg-foreground/10'
          }`}
        />
      ))}
    </div>
  );
}

/** Previous and Next with the page between them. */
export function Pager({
  page,
  totalPages,
  disabled,
  onChange,
}: {
  page: number;
  totalPages: number;
  disabled?: boolean;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3">
      <PhoneButton
        tone="card"
        size="sm"
        icon={ChevronLeft}
        debounce={false}
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </PhoneButton>
      <span className={`text-muted-foreground ${SMALL_CLASS}`}>
        {page} of {totalPages}
      </span>
      <PhoneButton
        tone="card"
        size="sm"
        debounce={false}
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
        <ChevronRight className="size-4" aria-hidden />
      </PhoneButton>
    </nav>
  );
}
