import { toDesignListItem } from '@/lib/design/schema';
import {
  DESIGN_SCHEMA_VERSION,
  type DesignDocument,
  type DesignKind,
  type DesignListItem,
} from '@/lib/design/types';

export const LOCAL_DESIGN_ID_PREFIX = 'local-';
const LOCAL_DRAFTS_KEY = 'veyron.design.local-drafts';

export function isLocalDesignId(id: string): boolean {
  return id.startsWith(LOCAL_DESIGN_ID_PREFIX);
}

function emptyDoc(
  id: string,
  name: string,
  kind: DesignKind,
): DesignDocument {
  const now = new Date().toISOString();
  return {
    schemaVersion: DESIGN_SCHEMA_VERSION,
    id,
    name,
    kind,
    createdAt: now,
    updatedAt: now,
    graph: {
      nodes: [],
      edges: [],
      viewport: { x: 0, y: 0, zoom: 1 },
    },
  };
}

/** Fired on this tab after every draft write, so mounted lists can refresh. */
const DRAFTS_CHANGED_EVENT = 'veyron:design-drafts-changed';

function parseDrafts(raw: string | null): Record<string, DesignDocument> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, DesignDocument>;
  } catch {
    return {};
  }
}

/** Raw stored value. A string is stable between calls, as useSyncExternalStore requires. */
export function getLocalDraftsSnapshot(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(LOCAL_DRAFTS_KEY);
  } catch {
    return null;
  }
}

/** Notifies on draft changes from this tab (custom event) and other tabs (storage event). */
export function subscribeLocalDrafts(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LOCAL_DRAFTS_KEY) onChange();
  };
  window.addEventListener(DRAFTS_CHANGED_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(DRAFTS_CHANGED_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

function readAll(): Record<string, DesignDocument> {
  return parseDrafts(getLocalDraftsSnapshot());
}

function writeAll(map: Record<string, DesignDocument>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(map));
  } catch {
    // ignore quota / private mode
  }
  window.dispatchEvent(new Event(DRAFTS_CHANGED_EVENT));
}

export function createLocalDraft(input?: {
  name?: string;
  kind?: DesignKind;
}): DesignDocument {
  const id = `${LOCAL_DESIGN_ID_PREFIX}${crypto.randomUUID()}`;
  const doc = emptyDoc(
    id,
    input?.name?.trim() || 'Untitled design',
    input?.kind === 'LLD' ? 'LLD' : 'HLD',
  );
  const map = readAll();
  map[id] = doc;
  writeAll(map);
  return doc;
}

export function readLocalDraft(id: string): DesignDocument | null {
  if (!isLocalDesignId(id)) return null;
  return readAll()[id] ?? null;
}

export function writeLocalDraft(doc: DesignDocument): DesignDocument {
  if (!isLocalDesignId(doc.id)) {
    return doc;
  }
  const next: DesignDocument = {
    ...doc,
    updatedAt: new Date().toISOString(),
  };
  const map = readAll();
  map[doc.id] = next;
  writeAll(map);
  return next;
}

export function deleteLocalDraft(id: string) {
  if (!isLocalDesignId(id)) return;
  const map = readAll();
  if (!(id in map)) return;
  delete map[id];
  writeAll(map);
}

export function parseLocalDraftItems(raw: string | null): DesignListItem[] {
  return Object.values(parseDrafts(raw))
    .map(toDesignListItem)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
