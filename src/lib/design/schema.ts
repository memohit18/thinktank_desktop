import {
  DESIGN_SCHEMA_VERSION,
  type DesignDocument,
  type DesignEdge,
  type DesignGraph,
  type DesignKind,
  type DesignListItem,
  type DesignNode,
} from '@/lib/design/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asKind(value: unknown): DesignKind {
  return value === 'LLD' ? 'LLD' : 'HLD';
}

function asNodes(value: unknown): DesignNode[] {
  return Array.isArray(value) ? (value as DesignNode[]) : [];
}

function asEdges(value: unknown): DesignEdge[] {
  return Array.isArray(value) ? (value as DesignEdge[]) : [];
}

function asViewport(value: unknown): DesignGraph['viewport'] {
  if (!isRecord(value)) {
    return undefined;
  }
  const x = Number(value.x);
  const y = Number(value.y);
  const zoom = Number(value.zoom);
  if (![x, y, zoom].every((n) => Number.isFinite(n))) {
    return undefined;
  }
  return { x, y, zoom };
}

function emptyGraph(): DesignGraph {
  return {
    nodes: [],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
  };
}

/**
 * Normalize any stored/API payload into the current DesignDocument shape.
 * Supports legacy flat `{ nodes, edges, viewport }` docs from v0 localStorage.
 */
export function normalizeDesignDocument(
  raw: unknown,
  fallbackId?: string,
): DesignDocument | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id
      : fallbackId?.trim() || null;
  if (!id) {
    return null;
  }

  const createdAt =
    typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString();
  const updatedAt =
    typeof raw.updatedAt === 'string' ? raw.updatedAt : createdAt;
  const name =
    typeof raw.name === 'string' && raw.name.trim()
      ? raw.name.trim()
      : 'Untitled design';
  const kind = asKind(raw.kind);

  let graph: DesignGraph;

  if (isRecord(raw.graph)) {
    graph = {
      nodes: asNodes(raw.graph.nodes),
      edges: asEdges(raw.graph.edges),
      viewport: asViewport(raw.graph.viewport) ?? { x: 0, y: 0, zoom: 1 },
    };
  } else if ('nodes' in raw || 'edges' in raw) {
    // Legacy flat document
    graph = {
      nodes: asNodes(raw.nodes),
      edges: asEdges(raw.edges),
      viewport: asViewport(raw.viewport) ?? { x: 0, y: 0, zoom: 1 },
    };
  } else {
    graph = emptyGraph();
  }

  return {
    schemaVersion: DESIGN_SCHEMA_VERSION,
    id,
    name,
    kind,
    createdAt,
    updatedAt,
    graph,
  };
}

export function toDesignListItem(doc: DesignDocument): DesignListItem {
  return {
    id: doc.id,
    name: doc.name,
    kind: doc.kind,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    nodeCount: doc.graph.nodes.length,
    edgeCount: doc.graph.edges.length,
    schemaVersion: doc.schemaVersion,
  };
}

export function serializeDesignDocument(doc: DesignDocument): DesignDocument {
  return normalizeDesignDocument(doc, doc.id) ?? doc;
}
