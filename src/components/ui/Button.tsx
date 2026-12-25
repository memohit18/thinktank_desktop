'use client';

import {
  forwardRef,
  useCallback,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  /** Keep caller className only (sidebar chips, calendar cells, icon buttons). */
  | 'none';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASS: Record<Exclude<ButtonVariant, 'none'>, string> = {
  primary:
    'bg-accent text-accent-foreground font-semibold dark:text-black hover:opacity-95',
  secondary:
    'border border-border bg-card text-foreground font-medium hover:bg-muted',
  ghost:
    'border border-transparent text-muted-foreground font-medium hover:bg-muted hover:text-foreground',
  danger:
    'border border-border text-red-600 font-medium hover:bg-red-500/10 dark:text-red-400',
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: 'rounded-lg px-2.5 py-1.5 text-xs max-lg:px-3.5 max-lg:text-[13px]',
  md: 'rounded-xl px-3 py-2 text-sm',
  lg: 'rounded-xl px-4 py-2.5 text-sm max-lg:min-h-[3.125rem] max-lg:text-[15px]',
};

export type ButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onClick'
> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /**
   * Prevent double-submit / duplicate API calls.
   * Default true. Set false for pure UI toggles (tabs, expand/collapse).
   */
  debounce?: boolean;
  /** Cooldown after the action finishes before another click is accepted. */
  cooldownMs?: number;
  loading?: boolean;
  children?: ReactNode;
  onClick?: (
    event: MouseEvent<HTMLButtonElement>,
  ) => void | Promise<unknown>;
};

/**
 * Shared project button. Debounce/exclusive-click is on by default so every
 * consumer gets double-submit protection without per-page wiring.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    debounce: debounceProp,
    cooldownMs = 500,
    loading = false,
    disabled,
    className = '',
    type = 'button',
    onClick,
    children,
    ...rest
  },
  ref,
) {
  // Default on — blocks double API submits. Pass debounce={false} for tabs/toggles.
  const debounce = debounceProp ?? true;
  const { isLocked, runExclusive } = useExclusiveAction({ cooldownMs });

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      if (!onClick) return;
      if (disabled || loading) return;

      if (!debounce) {
        void onClick(event);
        return;
      }

      void runExclusive(async () => {
        await onClick(event);
      });
    },
    [debounce, disabled, loading, onClick, runExclusive],
  );

  const isDisabled = Boolean(disabled || loading || (debounce && isLocked));
  const styled = variant !== 'none';

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      onClick={handleClick}
      className={[
        styled
          ? 'inline-flex items-center justify-center gap-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60'
          : 'disabled:cursor-not-allowed disabled:opacity-60',
        styled ? VARIANT_CLASS[variant] : '',
        styled ? SIZE_CLASS[size] : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
});

export default Button;
