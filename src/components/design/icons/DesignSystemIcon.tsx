'use client';

import type { LucideIcon } from 'lucide-react';
import {
  Box,
  Boxes,
  Braces,
  Cable,
  Cloud,
  Cpu,
  Database,
  FileCode,
  Flag,
  GitBranch,
  Globe,
  HardDrive,
  KeyRound,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Monitor,
  Network,
  Package,
  Play,
  Radio,
  Route,
  Rows3,
  Search,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  SquareFunction,
  StickyNote,
  Table,
  Timer,
  UserCheck,
  Webhook,
  Workflow,
} from 'lucide-react';
import type { DesignComponentType } from '@/lib/design/types';

const FILE_ICON_IDS = new Set([
  'postgres',
  'mysql',
  'mongodb',
  'redis',
  'kafka',
  'rabbitmq',
  'docker',
  'eks',
  'nginx',
  'elasticsearch',
  'prometheus',
  'grafana',
  'sentry',
  'cloudflare',
  'graphql',
  'neo4j',
  'sqlite',
  'cassandra',
  'datadog',
  'traefik',
  'auth0',
  'keycloak',
  'algolia',
  'solr',
  'haproxy',
  'envoy',
  'jaeger',
  'opensearch',
  'gcs',
  'fastly',
  'akamai',
  'payment',
  'maps',
  'ai-api',
  'aws',
  'ec2',
  'lambda',
  's3',
  'aurora',
  'dynamodb',
  'gmail',
  'gemini',
  'nextjs',
  'nestjs',
  'chrome',
  'prisma',
  'jwt',
  'google',
  'pubsub',
  'godaddy',
  'kong',
]);

/** Palette resource ids that reuse another on-disk SVG. */
const RESOURCE_FILE_ALIASES: Record<string, string> = {
  'redis-stream': 'redis',
  'cloudflare-dns': 'cloudflare',
  r2: 'cloudflare',
  'pg-boss': 'postgres',
  'browser-extension': 'chrome',
  'google-oauth': 'google',
  // Shared AWS mark for services without a distinct brand asset
  alb: 'aws',
  nlb: 'aws',
  clb: 'aws',
  ecs: 'aws',
  batch: 'aws',
  sqs: 'aws',
  sns: 'aws',
  kinesis: 'aws',
  eventbridge: 'aws',
  cloudfront: 'aws',
  route53: 'aws',
  cloudwatch: 'aws',
  elasticache: 'aws',
  ebs: 'aws',
  efs: 'aws',
  cognito: 'aws',
  iam: 'aws',
};

const TYPE_FALLBACK: Record<DesignComponentType, LucideIcon> = {
  client: Globe,
  api: Cable,
  service: Boxes,
  messaging: Workflow,
  auth: KeyRound,
  compute: Cpu,
  loadBalancer: Network,
  cdn: Cloud,
  dns: Radio,
  database: Database,
  cache: HardDrive,
  queue: MessageSquare,
  search: Search,
  storage: HardDrive,
  monitoring: Timer,
  external: Layers,
  boundary: Shield,
  code: Braces,
  flow: GitBranch,
  note: StickyNote,
};

const RESOURCE_LUCIDE: Record<string, LucideIcon> = {
  web: Globe,
  mobile: Smartphone,
  desktop: Monitor,
  both: Layers,
  iot: Cpu,
  rest: Cable,
  gateway: Network,
  grpc: Cable,
  websocket: Radio,
  sse: Radio,
  'webhook-endpoint': Webhook,
  microservice: Boxes,
  monolith: Server,
  bff: Layers,
  cron: Timer,
  worker: Workflow,
  consumer: Workflow,
  producer: Workflow,
  subscriber: Workflow,
  'webhook-sender': Webhook,
  'webhook-receiver': Webhook,
  'websocket-server': Radio,
  'websocket-client': Radio,
  'event-bus': Workflow,
  'dead-letter': MessageSquare,
  oauth: KeyRound,
  jwt: KeyRound,
  email: Mail,
  sms: MessageSquare,
  'third-party-api': Cable,
  region: Cloud,
  vpc: Network,
  az: Cloud,
  subnet: Network,
  namespace: Boxes,
  'security-group': Shield,
  payment: Sparkles,
  maps: MapPin,
  'ai-api': Sparkles,
  'azure-blob': HardDrive,
  'cdn-cache': Cloud,
  'internal-dns': Radio,
  godaddy: Globe,
  memcached: HardDrive,
  controller: Route,
  class: Box,
  function: SquareFunction,
  handler: Workflow,
  repository: Database,
  module: Package,
  dto: FileCode,
  approval: UserCheck,
  decision: GitBranch,
  start: Play,
  end: Flag,
  note: StickyNote,
  table: Table,
  process: Server,
  lane: Rows3,
};

type DesignSystemIconProps = {
  resourceId?: string | null;
  componentType?: DesignComponentType;
  abbr?: string;
  className?: string;
  /** When true, SVG brand icons use currentColor (for colored backgrounds). */
  invertBrand?: boolean;
};

export default function DesignSystemIcon({
  resourceId,
  componentType,
  abbr = '?',
  className = 'size-4',
  invertBrand = true,
}: DesignSystemIconProps) {
  const fileId = resourceId
    ? (RESOURCE_FILE_ALIASES[resourceId] ?? resourceId)
    : null;

  if (fileId && FILE_ICON_IDS.has(fileId)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/design/icons/${fileId}.svg`}
        alt=""
        aria-hidden
        className={className}
        style={
          invertBrand
            ? {
                filter: 'brightness(0) invert(1)',
              }
            : undefined
        }
        draggable={false}
      />
    );
  }

  const Lucide =
    (resourceId ? RESOURCE_LUCIDE[resourceId] : undefined) ??
    (componentType ? TYPE_FALLBACK[componentType] : undefined) ??
    Server;

  return <Lucide className={className} aria-hidden strokeWidth={2} />;
}

type DesignIconBadgeProps = {
  resourceId?: string | null;
  componentType: DesignComponentType;
  abbr: string;
  accent: string;
  size?: 'sm' | 'md';
};

export function DesignIconBadge({
  resourceId,
  componentType,
  abbr,
  accent,
  size = 'md',
}: DesignIconBadgeProps) {
  const box = size === 'sm' ? 'size-6 rounded' : 'size-8 rounded-lg';
  const hasFile =
    !!resourceId &&
    FILE_ICON_IDS.has(RESOURCE_FILE_ALIASES[resourceId] ?? resourceId);
  // Brand logos are slightly larger and keep their own colour on a light tile
  // so PostgreSQL, MongoDB, Redis… are recognisable at a glance.
  const icon = hasFile
    ? size === 'sm'
      ? 'size-4'
      : 'size-5'
    : size === 'sm'
      ? 'size-3.5'
      : 'size-4';

  return (
    <span
      className={`flex shrink-0 items-center justify-center ${box} ${
        hasFile ? 'border border-black/10 shadow-sm' : ''
      }`}
      style={{ backgroundColor: hasFile ? '#ffffff' : accent }}
      title={abbr}
    >
      {hasFile || resourceId || componentType ? (
        <DesignSystemIcon
          resourceId={resourceId}
          componentType={componentType}
          abbr={abbr}
          className={`${icon} text-white`}
          invertBrand={!hasFile}
        />
      ) : (
        <span className="text-[10px] font-bold uppercase tracking-wide text-white">
          {abbr.slice(0, 2)}
        </span>
      )}
    </span>
  );
}
