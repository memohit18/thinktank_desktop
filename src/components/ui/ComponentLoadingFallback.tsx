import { Loader2 } from 'lucide-react';

type ComponentLoadingFallbackProps = {
  label?: string;
  className?: string;
};

export default function ComponentLoadingFallback({
  label = 'Loading…',
  className = '',
}: ComponentLoadingFallbackProps) {
  return (
    <div
      className={`flex min-h-[12rem] flex-1 items-center justify-center gap-2 text-sm text-muted-foreground ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="size-4 animate-spin" />
      <span>{label}</span>
    </div>
  );
}
