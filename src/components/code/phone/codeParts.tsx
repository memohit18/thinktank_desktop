import { Tag } from '@/components/phone/kit';
import type { CodeQuestion } from '@/lib/code/questions';

const DIFFICULTY_TONE = {
  Easy: 'good',
  Medium: 'medium',
  Hard: 'danger',
} as const;

export function DifficultyTag({
  difficulty,
}: {
  difficulty: CodeQuestion['difficulty'];
}) {
  return <Tag tone={DIFFICULTY_TONE[difficulty]}>{difficulty}</Tag>;
}

const CODE_TONE = {
  soft: 'bg-background',
  good: 'bg-difficulty-easy-bg',
  danger: 'bg-difficulty-hard-bg',
};

/** Code or a value. Long lines scroll sideways, unless it is a message. */
export function CodeBlock({
  label,
  tone = 'soft',
  isMessage = false,
  children,
}: {
  label?: string;
  tone?: keyof typeof CODE_TONE;
  isMessage?: boolean;
  children: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {label ? (
        <p className="text-[13px] font-semibold leading-[18px]">{label}</p>
      ) : null}
      <pre
        tabIndex={0}
        aria-label={label}
        className={`max-h-72 overflow-auto rounded-2xl px-3.5 py-3 font-mono text-[13px] leading-5 ${isMessage ? 'whitespace-pre-wrap break-words' : ''} ${CODE_TONE[tone]}`}
      >
        {children}
      </pre>
    </div>
  );
}

export function ErrorList({ errors }: { errors: string[] }) {
  return errors.length ? (
    <ul
      role="alert"
      className="flex list-disc flex-col gap-1 rounded-2xl bg-difficulty-hard-bg py-3 pl-8 pr-4 text-[13px] leading-[18px] text-difficulty-hard-text"
    >
      {errors.map((error) => (
        <li key={error}>{error}</li>
      ))}
    </ul>
  ) : null;
}
