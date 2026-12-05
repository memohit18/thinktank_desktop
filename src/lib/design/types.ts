import type { Edge, Node, Viewport } from '@xyflow/react';

/** Bump when the persisted document shape changes. */
export const DESIGN_SCHEMA_VERSION = 1 as const;

export type DesignKind = 'HLD' | 'LLD';

export type DesignComponentType =
  | 'client'
  | 'api'
  | 'service'
  | 'messaging'
  | 'auth'
  | 'compute'
  | 'loadBalancer'
  | 'cdn'
  | 'dns'
  | 'database'
  | 'cache'
  | 'queue'
  | 'search'
  | 'storage'
  | 'monitoring'
  | 'external'
  | 'boundary'
  /** LLD building blocks: controller, class, function, handler, repository… */
  | 'code'
  /** Flow steps: human approval, decision, start / end. */
  | 'flow'
  /** Free-text sticky note (no connections). */
  | 'note';

export type DesignNodeData = {
  label: string;
  componentType: DesignComponentType;
  resourceId?: string;
  description?: string;
};

export type DesignNode = Node<DesignNodeData, 'design'>;

export type DesignEdgeLineStyle = 'solid' | 'dashed' | 'animated';

/** Extra per-connection settings, stored on `edge.data`. */
export type DesignEdgeData = {
  lineStyle?: DesignEdgeLineStyle;
  /** Step number shown before the label, e.g. "2 · enqueue". */
  step?: number;
};

export type DesignEdge = Edge<DesignEdgeData>;

/** Canvas payload — what the whiteboard edits. */
export type DesignGraph = {
  nodes: DesignNode[];
  edges: DesignEdge[];
  viewport?: Viewport;
};

/**
 * Canonical stored design document.
 * Ready for API persistence: metadata + versioned graph.
 */
export type DesignDocument = {
  schemaVersion: typeof DESIGN_SCHEMA_VERSION;
  id: string;
  name: string;
  kind: DesignKind;
  createdAt: string;
  updatedAt: string;
  graph: DesignGraph;
};

export type DesignListItem = {
  id: string;
  name: string;
  kind: DesignKind;
  createdAt: string;
  updatedAt: string;
  nodeCount: number;
  edgeCount: number;
  schemaVersion: number;
};

export type CreateDesignInput = {
  name?: string;
  kind?: DesignKind;
};

export type UpdateDesignInput = {
  name?: string;
  kind?: DesignKind;
  graph?: Partial<DesignGraph>;
};

/** Wire DTO shapes for a future `/api/design` backend. */
export type DesignDocumentDto = DesignDocument;
export type DesignListItemDto = DesignListItem;
export type CreateDesignDto = CreateDesignInput;
export type UpdateDesignDto = UpdateDesignInput;
