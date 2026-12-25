'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useGetCodeSessionQuery } from '@/lib/services/codeApi';

type CodeModuleGateProps = {
  children: ReactNode;
};

export default function CodeModuleGate({ children }: CodeModuleGateProps) {
  const { isLoading, isError } = useGetCodeSessionQuery();

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
        Loading code practice session...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-sm">
        <p className="text-red-500">
          Could not start code practice session. Please log in again.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-xl border border-border bg-card px-4 font-medium text-foreground"
        >
          Go to Home
        </Link>
      </div>
    );
  }

  return children;
}
