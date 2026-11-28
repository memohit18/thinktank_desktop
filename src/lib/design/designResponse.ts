import { normalizeDesignDocument, toDesignListItem } from '@/lib/design/schema';
import type { DesignDocument, DesignListItem } from '@/lib/design/types';

export type DesignApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

export function unwrapDesignData<T>(response: unknown): T | null {
  if (!response || typeof response !== 'object') {
    return null;
  }

  if ('success' in response) {
    const envelope = response as DesignApiEnvelope<T>;
    if (!envelope.success) return null;
    if ('data' in envelope) return envelope.data ?? null;
    return null;
  }

  return response as T;
}

export function unwrapDesignList(response: unknown): DesignListItem[] {
  const data = unwrapDesignData<unknown>(response);
  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .map((item) => {
      const doc = normalizeDesignDocument(item);
      return doc ? toDesignListItem(doc) : null;
    })
    .filter((item): item is DesignListItem => item !== null);
}

export function unwrapDesignDocument(response: unknown): DesignDocument | null {
  const data = unwrapDesignData<unknown>(response);
  return normalizeDesignDocument(data);
}

export function unwrapDesignDeleted(
  response: unknown,
): { id: string } | null {
  const data = unwrapDesignData<{ id?: string }>(response);
  if (!data?.id) {
    return null;
  }
  return { id: data.id };
}
