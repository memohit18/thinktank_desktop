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

function readAll(): Record<string, DesignDocument> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, DesignDocument>;
  } catch {
    return {};
  }
}

function writeAll(map: Record<string, DesignDocument>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(map));
  } catch {
    // ignore quota / private mode
  }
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

export function listLocalDraftItems(): DesignListItem[] {
  return Object.values(readAll())
    .map(toDesignListItem)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
