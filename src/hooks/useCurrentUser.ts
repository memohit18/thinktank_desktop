'use client';

import { getAccessToken } from '@/lib/auth/cookies';
import { decodeTokenPayload } from '@/lib/auth/token';
import { useGetProfileQuery } from '@/lib/services/profileApi';

/** Name, email and avatar for the shell, with the token as a fallback. */
export function useCurrentUser() {
  const { data: profile, isLoading } = useGetProfileQuery();

  const token = getAccessToken();
  const tokenPayload = token ? decodeTokenPayload(token) : null;

  return {
    name: profile?.name || (tokenPayload?.email?.split('@')[0] ?? 'User'),
    email: profile?.email ?? tokenPayload?.email ?? 'user@veyron.com',
    avatar: profile?.avatar ?? null,
    isLoading: isLoading && !profile,
  };
}
