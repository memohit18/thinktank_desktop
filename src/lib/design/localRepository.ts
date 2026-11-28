import { createSampleDesignDocument } from '@/lib/design/sample';
import {
  normalizeDesignDocument,
  toDesignListItem,
} from '@/lib/design/schema';
import type { DesignRepository } from '@/lib/design/repository';
import {
  DESIGN_SCHEMA_VERSION,
  type CreateDesignInput,
  type DesignDocument,
  type DesignListItem,
  type UpdateDesignInput,
} from '@/lib/design/types';

const STORAGE_KEY = 'thinktank.design.documents.v2';
const LEGACY_STORAGE_KEY = 'thinktank.design.documents.v1';

function nowIso() {
  return new Date().toISOString();
}

function createId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `design-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readRaw(): unknown[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const current = window.localStorage.getItem(STORAGE_KEY);
    if (current) {
      const parsed = JSON.parse(current) as unknown;
      return Array.isArray(parsed) ? parsed : [];
    }

    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as unknown;
      const migrated = (Array.isArray(parsed) ? parsed : [])
        .map((item) => normalizeDesignDocument(item))
        .filter((item): item is DesignDocument => item !== null);

      if (migrated.length > 0) {
        writeAll(migrated);
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
        return migrated;
      }
    }

    return [];
  } catch {
    return [];
  }
}

function writeAll(documents: DesignDocument[]) {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
}

function readAll(): DesignDocument[] {
  const normalized = readRaw()
    .map((item) => normalizeDesignDocument(item))
    .filter((item): item is DesignDocument => item !== null);

  if (normalized.length === 0 && typeof window !== 'undefined') {
    const seeded = [createSampleDesignDocument(createId())];
    writeAll(seeded);
    return seeded;
  }

  return normalized;
}

export const localDesignRepository: DesignRepository = {
  list(): DesignListItem[] {
    return readAll()
      .map(toDesignListItem)
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  },

  getById(id: string): DesignDocument | null {
    return readAll().find((doc) => doc.id === id) ?? null;
  },

  create(input?: CreateDesignInput): DesignDocument {
    const createdAt = nowIso();
    const document: DesignDocument = {
      schemaVersion: DESIGN_SCHEMA_VERSION,
      id: createId(),
      name: input?.name?.trim() || 'Untitled design',
      kind: input?.kind ?? 'HLD',
      createdAt,
      updatedAt: createdAt,
      graph: {
        nodes: [],
        edges: [],
        viewport: { x: 0, y: 0, zoom: 1 },
      },
    };

    const all = readAll();
    all.unshift(document);
    writeAll(all);
    return document;
  },

  update(id: string, input: UpdateDesignInput): DesignDocument | null {
    const all = readAll();
    const index = all.findIndex((doc) => doc.id === id);
    if (index < 0) {
      return null;
    }

    const current = all[index];
    const updated: DesignDocument = {
      ...current,
      name: input.name?.trim() || current.name,
      kind: input.kind ?? current.kind,
      graph: {
        nodes: input.graph?.nodes ?? current.graph.nodes,
        edges: input.graph?.edges ?? current.graph.edges,
        viewport: input.graph?.viewport ?? current.graph.viewport,
      },
      schemaVersion: DESIGN_SCHEMA_VERSION,
      updatedAt: nowIso(),
    };

    all[index] = updated;
    writeAll(all);
    return updated;
  },

  remove(id: string): boolean {
    const all = readAll();
    const next = all.filter((doc) => doc.id !== id);
    if (next.length === all.length) {
      return false;
    }
    writeAll(next);
    return true;
  },
};
