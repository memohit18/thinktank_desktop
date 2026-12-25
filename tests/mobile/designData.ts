import type { Request } from '@playwright/test';

const NODES = [
  ['app', 'Mobile app', 'client', 'mobile', 0, 0],
  ['gateway', 'Gateway', 'api', 'rest', 0, 130],
  ['orders', 'Orders', 'service', 'nestjs', -130, 270],
  ['payments', 'Payments', 'service', 'nestjs', 130, 270],
  ['database', 'PostgreSQL', 'database', 'postgresql', -130, 410],
] as const;

const EDGES = [
  ['app', 'gateway', 'HTTPS'],
  ['gateway', 'orders', ''],
  ['gateway', 'payments', ''],
  ['orders', 'database', ''],
] as const;

export const BOARD = {
  schemaVersion: 1,
  id: 'design-1',
  name: 'Payments platform',
  kind: 'HLD',
  createdAt: '2026-12-01T09:00:00Z',
  updatedAt: '2026-12-20T09:00:00Z',
  graph: {
    nodes: NODES.map(([id, label, componentType, resourceId, x, y]) => ({
      id,
      type: 'design',
      position: { x, y },
      data: { label, componentType, resourceId },
    })),
    edges: EDGES.map(([source, target, label]) => ({
      id: `${source}-${target}`,
      source,
      target,
      label,
    })),
    viewport: { x: 900, y: 900, zoom: 1 },
  },
};

const summary = (changes: object) => {
  const { graph, ...rest } = BOARD;
  return {
    ...rest,
    nodeCount: graph.nodes.length,
    edgeCount: graph.edges.length,
    ...changes,
  };
};

export const DESIGN_RESPONSES: Record<string, unknown> = {
  '/api/design': (request: Request) =>
    request.method() === 'POST'
      ? BOARD
      : [
          summary({}),
          summary({
            id: 'design-2',
            name: 'Job queue tables',
            kind: 'LLD',
            nodeCount: 0,
            edgeCount: 0,
          }),
        ],
  '/api/design/design-1': (request: Request) =>
    request.method() === 'DELETE' ? { id: BOARD.id } : BOARD,
};
