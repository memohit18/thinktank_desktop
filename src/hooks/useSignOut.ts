'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { clearAuthTokens } from '@/lib/auth/cookies';
import { clearRefreshTimer } from '@/lib/auth/refreshToken';

export function useSignOut() {
  const router = useRouter();

  return useCallback(() => {
    clearAuthTokens();
    clearRefreshTimer();
    router.push('/');
  }, [router]);
}
