import type { JobAgentEnvelope } from '@/lib/job-agent/types';

export function unwrapJobAgentData<T>(response: unknown): T | null {
  if (!response || typeof response !== 'object') return null;
  if ('success' in response) {
    const envelope = response as JobAgentEnvelope<T>;
    if (!envelope.success) return null;
    return envelope.data ?? null;
  }
  return response as T;
}

export function unwrapJobAgentList<T>(response: unknown): T[] {
  const data = unwrapJobAgentData<T[] | { items: T[] }>(response);
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (typeof data === 'object' && Array.isArray(data.items)) return data.items;
  return [];
}

export function unwrapJobAgentPage<T>(response: unknown): {
  items: T[];
  total: number;
  page: number;
  limit: number;
} {
  const data = unwrapJobAgentData<{
    items?: T[];
    meta?: { total?: number; page?: number; limit?: number };
  }>(response);

  if (!data) {
    return { items: [], total: 0, page: 1, limit: 20 };
  }

  return {
    items: Array.isArray(data.items) ? data.items : [],
    total: data.meta?.total ?? 0,
    page: data.meta?.page ?? 1,
    limit: data.meta?.limit ?? 20,
  };
}
