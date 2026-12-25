'use client';

import Link from 'next/link';
import CodeWorkspace from '@/components/code/CodeWorkspace';
import PhoneProblem from '@/components/code/phone/PhoneProblem';
import { useCodeRunner } from '@/hooks/useCodeRunner';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import type { CodeQuestion } from '@/lib/code/questions';

type CodeSolveClientProps = {
  question: CodeQuestion;
};

export default function CodeSolveClient({ question }: CodeSolveClientProps) {
  // Kept here so that turning a tablet does not lose the code.
  const runner = useCodeRunner(question);
  const isPhone = useIsMobileNav();

  if (isPhone) return <PhoneProblem question={question} runner={runner} />;

  return (
    <main className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex shrink-0 items-center gap-2 border-b border-border bg-card px-3 py-2 lg:px-4">
        <BookIcon className="size-4 text-muted-foreground" />
        <Link
          href="/code"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-accent"
        >
          Problems
        </Link>
        <ChevronIcon className="size-3.5 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">
          {question.number}. {question.title}
        </span>
      </div>
      <CodeWorkspace question={question} runner={runner} />
    </main>
  );
}

function BookIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
