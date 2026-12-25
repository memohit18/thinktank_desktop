'use client';

import { Undo2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useHydration } from '@/hooks/useHydration';

type UndoWaterButtonProps = {
  disabled?: boolean;
  className?: string;
};

/** Removes today's latest water entry. Hidden when there is nothing to undo. */
export default function UndoWaterButton({
  disabled = false,
  className = '',
}: UndoWaterButtonProps) {
  const { lastEntry, isUndoing, undoLast } = useHydration();
  if (!lastEntry) return null;

  return (
    <Button
      variant="none"
      type="button"
      disabled={disabled || isUndoing}
      onClick={() => void undoLast()}
      className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground disabled:opacity-50 ${className}`}
    >
      <Undo2 className="size-3.5 shrink-0" />
      {isUndoing ? 'Removing…' : `Undo ${lastEntry.amountMl}ml`}
    </Button>
  );
}
