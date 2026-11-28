import type { DesignDocument, DesignNode } from '@/lib/design/types';
import { DESIGN_SCHEMA_VERSION } from '@/lib/design/types';

export function createSampleDesignDocument(id: string): DesignDocument {
  const createdAt = new Date().toISOString();
  const nodes: DesignNode[] = [
    {
      id: 'n-client',
      type: 'design',
      position: { x: 40, y: 180 },
      data: {
        label: 'Web Browser',
        componentType: 'client',
        resourceId: 'web',
        description: 'Client sends request',
      },
    },
    {
      id: 'n-lb',
      type: 'design',
      position: { x: 300, y: 180 },
      data: {
        label: 'Application LB (ALB)',
        componentType: 'loadBalancer',
        resourceId: 'alb',
        description: 'Picks a healthy server by load',
      },
    },
    {
      id: 'n-server-a',
      type: 'design',
      position: { x: 580, y: 80 },
      data: {
        label: 'App Server A',
        componentType: 'compute',
        resourceId: 'ec2',
        description: 'Available instance',
      },
    },
    {
      id: 'n-server-b',
      type: 'design',
      position: { x: 580, y: 260 },
      data: {
        label: 'App Server B',
        componentType: 'compute',
        resourceId: 'ec2',
        description: 'Available instance',
      },
    },
    {
      id: 'n-db',
      type: 'design',
      position: { x: 860, y: 180 },
      data: {
        label: 'PostgreSQL',
        componentType: 'database',
        resourceId: 'postgres',
        description: 'Shared data store',
      },
    },
  ];

  return {
    schemaVersion: DESIGN_SCHEMA_VERSION,
    id,
    name: 'Sample HLD — Client → LB → Servers',
    kind: 'HLD',
    createdAt,
    updatedAt: createdAt,
    graph: {
      nodes,
      edges: [
        {
          id: 'e-client-lb',
          source: 'n-client',
          target: 'n-lb',
          label: 'HTTPS request',
          animated: true,
        },
        {
          id: 'e-lb-a',
          source: 'n-lb',
          target: 'n-server-a',
          label: 'route if healthy',
        },
        {
          id: 'e-lb-b',
          source: 'n-lb',
          target: 'n-server-b',
          label: 'route if healthy',
        },
        {
          id: 'e-a-db',
          source: 'n-server-a',
          target: 'n-db',
          label: 'query',
        },
        {
          id: 'e-b-db',
          source: 'n-server-b',
          target: 'n-db',
          label: 'query',
        },
        {
          id: 'e-a-lb-res',
          source: 'n-server-a',
          target: 'n-lb',
          label: 'response',
          style: { strokeDasharray: '4 4' },
        },
        {
          id: 'e-lb-client-res',
          source: 'n-lb',
          target: 'n-client',
          label: 'HTTPS response',
          style: { strokeDasharray: '4 4' },
        },
      ],
      viewport: { x: 20, y: 20, zoom: 0.85 },
    },
  };
}
