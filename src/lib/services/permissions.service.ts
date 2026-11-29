import type {
  CreatePermissionPayload,
  UpdatePermissionPayload,
} from '@/lib/permissions/types';

/**
 * Desktop → services permission routes
 * Proxied as `/api/permissions/*` → `SERVICE_API_URL/permissions/*`
 *
 * GET  /permissions/me
 * GET  /permissions
 * GET  /permissions/:id
 * POST /permissions          (upsert)
 * PATCH /permissions/:id
 */
export const permissionsService = {
  me() {
    return '/permissions/me';
  },
  list() {
    return '/permissions';
  },
  byId(permissionId: string) {
    return `/permissions/${encodeURIComponent(permissionId)}`;
  },
  /** Upsert current (or target) user permission record. */
  create(body: CreatePermissionPayload) {
    return {
      url: '/permissions',
      method: 'POST' as const,
      body,
    };
  },
  update(permissionId: string, body: UpdatePermissionPayload) {
    return {
      url: `/permissions/${encodeURIComponent(permissionId)}`,
      method: 'PATCH' as const,
      body,
    };
  },
};
