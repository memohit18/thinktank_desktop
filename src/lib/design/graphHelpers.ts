import type {
  DesignEdge,
  DesignEdgeData,
  DesignNode,
} from '@/lib/design/types';

export const GROUP_DEFAULT_SIZE = { width: 460, height: 280 };
export const NOTE_DEFAULT_SIZE = { width: 240, height: 120 };

export function isGroupNode(node: Pick<DesignNode, 'data'>): boolean {
  return node.data.componentType === 'boundary';
}

/**
 * React Flow needs a parent before its children in the nodes array.
 * Stable: keeps the existing order otherwise.
 */
export function sortParentsFirst(nodes: DesignNode[]): DesignNode[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const depth = (node: DesignNode, seen = new Set<string>()): number => {
    if (!node.parentId || seen.has(node.id)) return 0;
    seen.add(node.id);
    const parent = byId.get(node.parentId);
    return parent ? depth(parent, seen) + 1 : 0;
  };
  return nodes
    .map((node, index) => ({ node, index, depth: depth(node) }))
    .sort((a, b) => a.depth - b.depth || a.index - b.index)
    .map(({ node }) => node);
}

/** Drop `parentId` links that point at nodes which no longer exist. */
export function dropMissingParents(nodes: DesignNode[]): DesignNode[] {
  const ids = new Set(nodes.map((node) => node.id));
  return nodes.map((node) => {
    if (!node.parentId || ids.has(node.parentId)) return node;
    const { parentId: _drop, ...rest } = node;
    void _drop;
    return rest as DesignNode;
  });
}

/** The node plus everything nested inside it (for deleting a group). */
export function withDescendants(nodes: DesignNode[], id: string): Set<string> {
  const out = new Set<string>([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const node of nodes) {
      if (node.parentId && out.has(node.parentId) && !out.has(node.id)) {
        out.add(node.id);
        grew = true;
      }
    }
  }
  return out;
}

const DASH = '6 4';

/** Read the line style, including boards saved before `data.lineStyle`. */
export function edgeLineStyle(
  edge: DesignEdge,
): NonNullable<DesignEdgeData['lineStyle']> {
  if (edge.data?.lineStyle) return edge.data.lineStyle;
  if (edge.animated) return 'animated';
  const dash = (edge.style as { strokeDasharray?: string } | undefined)
    ?.strokeDasharray;
  return dash ? 'dashed' : 'solid';
}

/** What the canvas draws: step number in the label, style from `data`. */
export function toDisplayEdge(edge: DesignEdge): DesignEdge {
  const lineStyle = edgeLineStyle(edge);
  const step = edge.data?.step;
  const base = String(edge.label ?? '').trim();
  const label = step ? (base ? `${step} · ${base}` : String(step)) : base;
  const { strokeDasharray: _ignored, ...style } = (edge.style ?? {}) as {
    strokeDasharray?: string;
  } & Record<string, unknown>;
  void _ignored;
  return {
    ...edge,
    label,
    animated: lineStyle === 'animated',
    style: {
      strokeWidth: 1.5,
      ...style,
      ...(lineStyle === 'dashed' ? { strokeDasharray: DASH } : {}),
    },
  };
}
