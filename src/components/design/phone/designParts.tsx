import type {
  DesignEdge,
  DesignGraph,
  DesignKind,
  DesignNode,
} from '@/lib/design/types';

export const KIND_LABEL: Record<DesignKind, string> = {
  HLD: 'High level',
  LLD: 'Low level',
};

type Box = { id: string; x: number; y: number; width: number; height: number };

function toBoxes(nodes: DesignNode[]): Map<string, Box & { node: DesignNode }> {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  // Inside a group, positions count from the group's corner.
  const place = (node: DesignNode, depth = 0): { x: number; y: number } => {
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (!parent || depth > 10) return node.position;
    const origin = place(parent, depth + 1);
    return { x: origin.x + node.position.x, y: origin.y + node.position.y };
  };
  return new Map(
    nodes.map((node) => [
      node.id,
      {
        id: node.id,
        node,
        ...place(node),
        width: node.width ?? node.measured?.width ?? 200,
        height: node.height ?? node.measured?.height ?? 72,
      },
    ]),
  );
}

/** Ids of the phone board's extra ends. They are for drawing, never stored. */
export const END = { top: 'top', bottom: 'bottom' } as const;

/**
 * Boards made on a phone grow downwards. A line to a component below runs from
 * the bottom to its top; all others go from side to side, as on a desktop.
 */
export function routeEdges(
  edges: DesignEdge[],
  nodes: DesignNode[],
): DesignEdge[] {
  const boxes = toBoxes(nodes);
  return edges.map((edge) => {
    const source = boxes.get(edge.source);
    const target = boxes.get(edge.target);
    const isBelow =
      source &&
      target &&
      target.y >= source.y + source.height &&
      Math.abs(target.x - source.x) <= source.width;
    return isBelow
      ? { ...edge, sourceHandle: END.bottom, targetHandle: END.top }
      : edge;
  });
}

const MIN_VIEW = { width: 760, height: 260 };

/** The board in small: boxes and lines where they are on the board. */
export function DesignThumbnail({ graph }: { graph: DesignGraph }) {
  const boxes = toBoxes(graph.nodes);
  const all = [...boxes.values()];
  if (all.length === 0) return null;

  const left = Math.min(...all.map((box) => box.x));
  const top = Math.min(...all.map((box) => box.y));
  const right = Math.max(...all.map((box) => box.x + box.width));
  const bottom = Math.max(...all.map((box) => box.y + box.height));
  const width = Math.max(right - left, MIN_VIEW.width);
  const height = Math.max(bottom - top, MIN_VIEW.height);
  const x = (left + right - width) / 2;
  const y = (top + bottom - height) / 2;

  return (
    <svg
      aria-hidden
      viewBox={`${x} ${y} ${width} ${height}`}
      className="h-full w-full fill-card stroke-foreground [&_*]:[vector-effect:non-scaling-stroke]"
    >
      {graph.edges.map((edge) => {
        const source = boxes.get(edge.source);
        const target = boxes.get(edge.target);
        return source && target ? (
          <line
            key={edge.id}
            x1={source.x + source.width / 2}
            y1={source.y + source.height / 2}
            x2={target.x + target.width / 2}
            y2={target.y + target.height / 2}
          />
        ) : null;
      })}
      {all.map(({ id, node, ...box }) => (
        <rect
          key={id}
          {...box}
          rx={18}
          {...(node.data.componentType === 'boundary'
            ? { fill: 'none', strokeDasharray: '4 3' }
            : {})}
        />
      ))}
    </svg>
  );
}
