import type { DesignComponentType } from '@/lib/design/types';

export type PaletteResource = {
  id: string;
  label: string;
  description: string;
  abbr: string;
  accent?: string;
};

export type PaletteCategory =
  | 'Core'
  | 'LLD'
  | 'Compute'
  | 'Network'
  | 'Data'
  | 'Infra'
  | 'Other';

export type PaletteItem = {
  type: DesignComponentType;
  label: string;
  description: string;
  accent: string;
  category: PaletteCategory;
  resources: PaletteResource[];
};

export type PaletteSelection = {
  item: PaletteItem;
  resource: PaletteResource;
};

export const DESIGN_PALETTE: PaletteItem[] = [
  {
    type: 'client',
    label: 'Client',
    description: 'Web, mobile, or desktop client',
    accent: '#2563eb',
    category: 'Core',
    resources: [
      { id: 'web', label: 'Web Browser', description: 'SPA / browser app', abbr: 'Wb' },
      { id: 'mobile', label: 'Mobile', description: 'iOS / Android app', abbr: 'Mo' },
      { id: 'desktop', label: 'Desktop', description: 'Native desktop app', abbr: 'De' },
      { id: 'both', label: 'Mobile + Desktop', description: 'Cross-platform clients', abbr: 'MD' },
      { id: 'iot', label: 'IoT Device', description: 'Embedded / IoT client', abbr: 'Io' },
      { id: 'browser-extension', label: 'Browser Extension', description: 'Chrome / browser extension', abbr: 'Ex' },
    ],
  },
  {
    type: 'api',
    label: 'API / Gateway',
    description: 'REST, GraphQL, sockets, webhooks',
    accent: '#7c3aed',
    category: 'Core',
    resources: [
      { id: 'rest', label: 'REST API', description: 'HTTP JSON endpoints', abbr: 'RE' },
      { id: 'graphql', label: 'GraphQL', description: 'GraphQL API server', abbr: 'GQ' },
      { id: 'gateway', label: 'API Gateway', description: 'AWS / Kong / Apigee', abbr: 'GW' },
      { id: 'grpc', label: 'gRPC', description: 'High-performance RPC', abbr: 'gR' },
      { id: 'websocket', label: 'WebSocket Server', description: 'Realtime bidirectional API', abbr: 'WS' },
      { id: 'sse', label: 'SSE', description: 'Server-Sent Events stream', abbr: 'SE' },
      { id: 'webhook-endpoint', label: 'Webhook Endpoint', description: 'Receives inbound webhooks', abbr: 'WH' },
    ],
  },
  {
    type: 'service',
    label: 'Service',
    description: 'Application or microservice',
    accent: '#ea580c',
    category: 'Core',
    resources: [
      { id: 'microservice', label: 'Microservice', description: 'Independent service', abbr: 'MS' },
      { id: 'monolith', label: 'Monolith', description: 'Single deployable app', abbr: 'Mo' },
      { id: 'bff', label: 'BFF', description: 'Backend for frontend', abbr: 'BF' },
      { id: 'nextjs', label: 'Next.js', description: 'Next.js app / BFF / API routes', abbr: 'Nx' },
      { id: 'nestjs', label: 'NestJS', description: 'NestJS service', abbr: 'Ns' },
      { id: 'cron', label: 'Cron / Scheduler', description: 'Scheduled jobs', abbr: 'Cr' },
    ],
  },
  {
    type: 'messaging',
    label: 'Async / Messaging',
    description: 'Workers, consumers, webhooks, sockets',
    accent: '#d97706',
    category: 'Core',
    resources: [
      { id: 'worker', label: 'Worker', description: 'Background job worker', abbr: 'Wk' },
      { id: 'consumer', label: 'Consumer', description: 'Queue / stream consumer', abbr: 'Cn' },
      { id: 'producer', label: 'Producer', description: 'Publishes events / messages', abbr: 'Pr' },
      { id: 'subscriber', label: 'Subscriber', description: 'Pub/sub subscriber', abbr: 'Sb' },
      { id: 'webhook-sender', label: 'Webhook Sender', description: 'Outbound webhook calls', abbr: 'WS' },
      { id: 'webhook-receiver', label: 'Webhook Receiver', description: 'Inbound webhook handler', abbr: 'WR' },
      { id: 'websocket-server', label: 'WebSocket Server', description: 'Socket hub / gateway', abbr: 'WSs' },
      { id: 'websocket-client', label: 'WebSocket Client', description: 'Socket client connection', abbr: 'WSc' },
      { id: 'event-bus', label: 'Event Bus', description: 'Internal event bus', abbr: 'EB' },
      { id: 'dead-letter', label: 'Dead Letter Queue', description: 'Failed message sink', abbr: 'DL' },
    ],
  },
  {
    type: 'auth',
    label: 'Auth',
    description: 'Identity and access control',
    accent: '#db2777',
    category: 'Core',
    resources: [
      { id: 'oauth', label: 'OAuth 2.0', description: 'OAuth / OIDC provider', abbr: 'OA' },
      { id: 'jwt', label: 'JWT Auth', description: 'Token-based auth', abbr: 'JW' },
      { id: 'google-oauth', label: 'Google Sign-In', description: 'Google OAuth / OIDC', abbr: 'Go' },
      { id: 'cognito', label: 'Cognito', description: 'AWS Cognito', abbr: 'Cg' },
      { id: 'auth0', label: 'Auth0', description: 'Auth0 identity', abbr: 'A0' },
      { id: 'keycloak', label: 'Keycloak', description: 'Open-source IdP', abbr: 'Kc' },
      { id: 'iam', label: 'IAM / RBAC', description: 'Roles & permissions', abbr: 'IM' },
    ],
  },
  {
    type: 'compute',
    label: 'Compute',
    description: 'Servers, serverless, containers',
    accent: '#f59e0b',
    category: 'Compute',
    resources: [
      { id: 'ec2', label: 'EC2 / VM', description: 'Virtual machine', abbr: 'VM', accent: '#ff9900' },
      { id: 'lambda', label: 'Lambda / Function', description: 'Serverless function', abbr: 'λ', accent: '#ff9900' },
      { id: 'ecs', label: 'ECS / Fargate', description: 'Managed containers', abbr: 'EC', accent: '#ff9900' },
      { id: 'eks', label: 'Kubernetes / EKS', description: 'Container orchestration', abbr: 'K8', accent: '#326ce5' },
      { id: 'docker', label: 'Docker Host', description: 'Container host', abbr: 'Dk', accent: '#2496ed' },
      { id: 'batch', label: 'Batch Jobs', description: 'Batch / HPC compute', abbr: 'Ba' },
    ],
  },
  {
    type: 'loadBalancer',
    label: 'Load Balancer',
    description: 'Traffic distribution & health checks',
    accent: '#8b5cf6',
    category: 'Network',
    resources: [
      { id: 'alb', label: 'Application LB (ALB)', description: 'HTTP/HTTPS L7 balancer', abbr: 'AL', accent: '#8c4fff' },
      { id: 'nlb', label: 'Network LB (NLB)', description: 'TCP/UDP L4 balancer', abbr: 'NL', accent: '#8c4fff' },
      { id: 'clb', label: 'Classic LB', description: 'Legacy load balancer', abbr: 'CL' },
      { id: 'nginx', label: 'Nginx', description: 'Reverse proxy / LB', abbr: 'Nx', accent: '#009639' },
      { id: 'haproxy', label: 'HAProxy', description: 'High-availability proxy', abbr: 'HA' },
      { id: 'envoy', label: 'Envoy', description: 'Service-mesh proxy', abbr: 'En', accent: '#ac6199' },
      { id: 'traefik', label: 'Traefik', description: 'Cloud-native edge router', abbr: 'Tr', accent: '#24a1c1' },
    ],
  },
  {
    type: 'cdn',
    label: 'CDN',
    description: 'Edge delivery & static assets',
    accent: '#06b6d4',
    category: 'Network',
    resources: [
      { id: 'cloudfront', label: 'CloudFront', description: 'AWS CDN', abbr: 'CF', accent: '#8c4fff' },
      { id: 'cloudflare', label: 'Cloudflare CDN', description: 'Global edge network', abbr: 'CF', accent: '#f6821f' },
      { id: 'fastly', label: 'Fastly', description: 'Edge compute CDN', abbr: 'Fa' },
      { id: 'akamai', label: 'Akamai', description: 'Enterprise CDN', abbr: 'Ak' },
    ],
  },
  {
    type: 'dns',
    label: 'DNS',
    description: 'Domain name resolution',
    accent: '#0ea5e9',
    category: 'Network',
    resources: [
      { id: 'route53', label: 'Route 53', description: 'AWS DNS', abbr: 'R53', accent: '#8c4fff' },
      { id: 'cloudflare-dns', label: 'Cloudflare DNS', description: 'Managed DNS', abbr: 'CD', accent: '#f6821f' },
      { id: 'godaddy', label: 'Registrar DNS', description: 'Domain registrar DNS', abbr: 'RD' },
      { id: 'internal-dns', label: 'Internal DNS', description: 'Private / service discovery', abbr: 'ID' },
    ],
  },
  {
    type: 'database',
    label: 'Database',
    description: 'SQL or NoSQL datastore',
    accent: '#0d9488',
    category: 'Data',
    resources: [
      { id: 'postgres', label: 'PostgreSQL', description: 'Relational SQL', abbr: 'PG', accent: '#336791' },
      { id: 'mysql', label: 'MySQL', description: 'Relational SQL', abbr: 'MY', accent: '#00758f' },
      { id: 'mongodb', label: 'MongoDB', description: 'Document NoSQL', abbr: 'MG', accent: '#00ed64' },
      { id: 'dynamodb', label: 'DynamoDB', description: 'Key-value NoSQL', abbr: 'DY', accent: '#4053d6' },
      { id: 'cassandra', label: 'Cassandra', description: 'Wide-column NoSQL', abbr: 'CA', accent: '#1287b1' },
      { id: 'table', label: 'Table / Entity', description: 'One table or entity (LLD)', abbr: 'Tb' },
      { id: 'prisma', label: 'Prisma ORM', description: 'Prisma client / schema', abbr: 'Pr' },
      { id: 'sqlite', label: 'SQLite', description: 'Embedded SQL', abbr: 'SQ', accent: '#003b57' },
      { id: 'aurora', label: 'Aurora', description: 'Managed MySQL/Postgres', abbr: 'Au', accent: '#4053d6' },
      { id: 'neo4j', label: 'Neo4j', description: 'Graph database', abbr: 'N4', accent: '#008cc1' },
    ],
  },
  {
    type: 'cache',
    label: 'Cache',
    description: 'Redis, Memcached, CDN cache',
    accent: '#dc2626',
    category: 'Data',
    resources: [
      { id: 'redis', label: 'Redis', description: 'In-memory store', abbr: 'RD', accent: '#d82c20' },
      { id: 'memcached', label: 'Memcached', description: 'Distributed cache', abbr: 'MC' },
      { id: 'elasticache', label: 'ElastiCache', description: 'Managed Redis/Memcached', abbr: 'EC', accent: '#c925d1' },
      { id: 'cdn-cache', label: 'CDN Cache', description: 'Edge / CloudFront', abbr: 'CD' },
    ],
  },
  {
    type: 'queue',
    label: 'Queue / Stream',
    description: 'Message queue or event stream',
    accent: '#c026d3',
    category: 'Data',
    resources: [
      { id: 'sqs', label: 'Amazon SQS', description: 'Managed queue', abbr: 'SQ', accent: '#ff4f8b' },
      { id: 'sns', label: 'Amazon SNS', description: 'Pub/sub topics', abbr: 'SN', accent: '#ff4f8b' },
      { id: 'kafka', label: 'Kafka', description: 'Event streaming', abbr: 'KF', accent: '#231f20' },
      { id: 'rabbitmq', label: 'RabbitMQ', description: 'Message broker', abbr: 'RM', accent: '#ff6600' },
      { id: 'kinesis', label: 'Kinesis', description: 'AWS data streams', abbr: 'Ki', accent: '#ff4f8b' },
      { id: 'pubsub', label: 'Pub/Sub', description: 'GCP Pub/Sub', abbr: 'PS', accent: '#4285f4' },
      { id: 'eventbridge', label: 'EventBridge', description: 'Event bus / rules', abbr: 'EB', accent: '#ff9900' },
      { id: 'pg-boss', label: 'pg-boss', description: 'Job queue stored in PostgreSQL', abbr: 'PB' },
      { id: 'redis-stream', label: 'Redis Streams', description: 'Stream + consumer groups', abbr: 'RS', accent: '#d82c20' },
    ],
  },
  {
    type: 'search',
    label: 'Search',
    description: 'Full-text / analytics search',
    accent: '#f97316',
    category: 'Data',
    resources: [
      { id: 'elasticsearch', label: 'Elasticsearch', description: 'Search & analytics', abbr: 'ES', accent: '#fEC514' },
      { id: 'opensearch', label: 'OpenSearch', description: 'Open search suite', abbr: 'OS', accent: '#005eb8' },
      { id: 'algolia', label: 'Algolia', description: 'Hosted search API', abbr: 'Al', accent: '#5468ff' },
      { id: 'solr', label: 'Apache Solr', description: 'Enterprise search', abbr: 'So' },
    ],
  },
  {
    type: 'storage',
    label: 'Storage',
    description: 'Object, block, or file storage',
    accent: '#16a34a',
    category: 'Infra',
    resources: [
      { id: 's3', label: 'Amazon S3', description: 'AWS object storage', abbr: 'S3', accent: '#569a31' },
      { id: 'r2', label: 'Cloudflare R2', description: 'S3-compatible R2', abbr: 'R2', accent: '#f6821f' },
      { id: 'gcs', label: 'Google Cloud Storage', description: 'GCS buckets', abbr: 'GS', accent: '#4285f4' },
      { id: 'azure-blob', label: 'Azure Blob', description: 'Azure object storage', abbr: 'AB', accent: '#0078d4' },
      { id: 'efs', label: 'EFS / NFS', description: 'Shared file system', abbr: 'FS' },
      { id: 'ebs', label: 'EBS / Block', description: 'Block storage volume', abbr: 'BK' },
    ],
  },
  {
    type: 'monitoring',
    label: 'Monitoring',
    description: 'Logs, metrics, and tracing',
    accent: '#eab308',
    category: 'Infra',
    resources: [
      { id: 'cloudwatch', label: 'CloudWatch', description: 'AWS metrics & logs', abbr: 'CW', accent: '#ff4f8b' },
      { id: 'datadog', label: 'Datadog', description: 'APM & observability', abbr: 'DD', accent: '#632ca6' },
      { id: 'prometheus', label: 'Prometheus', description: 'Metrics & alerts', abbr: 'Pr', accent: '#e6522c' },
      { id: 'grafana', label: 'Grafana', description: 'Dashboards', abbr: 'Gr', accent: '#f46800' },
      { id: 'sentry', label: 'Sentry', description: 'Error tracking', abbr: 'Se', accent: '#362d59' },
      { id: 'jaeger', label: 'Jaeger / Tracing', description: 'Distributed tracing', abbr: 'Ja' },
    ],
  },
  {
    type: 'external',
    label: 'External',
    description: 'Third-party system',
    accent: '#64748b',
    category: 'Other',
    resources: [
      { id: 'payment', label: 'Payment Gateway', description: 'Stripe / Razorpay', abbr: 'Pay' },
      { id: 'email', label: 'Email Provider', description: 'SES / SendGrid', abbr: 'Em' },
      { id: 'gmail', label: 'Gmail API', description: 'Google Gmail API', abbr: 'Gm' },
      { id: 'gemini', label: 'Google Gemini', description: 'Gemini LLM API', abbr: 'Ge' },
      { id: 'sms', label: 'SMS Provider', description: 'Twilio / SNS SMS', abbr: 'SM' },
      { id: 'maps', label: 'Maps / Location', description: 'Google Maps / Mapbox', abbr: 'Mp' },
      { id: 'ai-api', label: 'AI / LLM API', description: 'OpenAI / Bedrock', abbr: 'AI' },
      { id: 'third-party-api', label: 'Third-party API', description: 'External HTTP API', abbr: 'API' },
    ],
  },
  {
    type: 'boundary',
    label: 'Group / Boundary',
    description: 'Resizable box — drop components inside to group them',
    accent: '#94a3b8',
    category: 'Other',
    resources: [
      { id: 'region', label: 'Cloud Region', description: 'AWS / GCP / Azure region', abbr: 'Rg' },
      { id: 'vpc', label: 'VPC / Network', description: 'Private network boundary', abbr: 'VP' },
      { id: 'az', label: 'Availability Zone', description: 'AZ / failure domain', abbr: 'AZ' },
      { id: 'subnet', label: 'Subnet', description: 'Public / private subnet', abbr: 'Sb' },
      { id: 'namespace', label: 'Namespace', description: 'Logical service group', abbr: 'NS' },
      { id: 'security-group', label: 'Security Group', description: 'Firewall rules', abbr: 'SG' },
      { id: 'process', label: 'Process / Deployable', description: 'One running process (API, worker)', abbr: 'Pc' },
      { id: 'lane', label: 'Lane', description: 'Swimlane for one flow', abbr: 'Ln' },
    ],
  },
  {
    type: 'code',
    label: 'Code (LLD)',
    description: 'Controllers, classes, functions, handlers',
    accent: '#0f766e',
    category: 'LLD',
    resources: [
      { id: 'controller', label: 'Controller', description: 'HTTP routes for one resource', abbr: 'Ct' },
      { id: 'class', label: 'Service / Class', description: 'Injectable service or class', abbr: 'Cl' },
      { id: 'function', label: 'Function / Step', description: 'One function or pipeline step', abbr: 'Fn' },
      { id: 'handler', label: 'Handler', description: 'Queue / event handler', abbr: 'Hd' },
      { id: 'repository', label: 'Repository', description: 'Data access layer', abbr: 'Rp' },
      { id: 'module', label: 'Module', description: 'Feature module / package', abbr: 'Md' },
      { id: 'dto', label: 'DTO / Model', description: 'Request, response or domain model', abbr: 'Dt' },
    ],
  },
  {
    type: 'flow',
    label: 'Flow step',
    description: 'Approval, decision, start / end',
    accent: '#b45309',
    category: 'LLD',
    resources: [
      { id: 'approval', label: 'Approval (human)', description: 'User must approve before it continues', abbr: 'Ap' },
      { id: 'decision', label: 'Decision', description: 'Branch: yes / no', abbr: 'If' },
      { id: 'start', label: 'Start', description: 'Flow entry point', abbr: 'St' },
      { id: 'end', label: 'End', description: 'Flow result / exit', abbr: 'En' },
    ],
  },
  {
    type: 'note',
    label: 'Note',
    description: 'Free-text sticky note',
    accent: '#ca8a04',
    category: 'Other',
    resources: [
      { id: 'note', label: 'Sticky note', description: 'Comment or explanation', abbr: 'Nt' },
    ],
  },
];

export function getPaletteItem(type: DesignComponentType): PaletteItem {
  return (
    DESIGN_PALETTE.find((item) => item.type === type) ?? DESIGN_PALETTE[0]
  );
}

export function getPaletteResource(
  type: DesignComponentType,
  resourceId?: string | null,
): PaletteResource | null {
  if (!resourceId) {
    return null;
  }
  return (
    getPaletteItem(type).resources.find((resource) => resource.id === resourceId) ??
    null
  );
}

export const PALETTE_CATEGORIES = [
  'Core',
  'LLD',
  'Compute',
  'Network',
  'Data',
  'Infra',
  'Other',
] as const;
