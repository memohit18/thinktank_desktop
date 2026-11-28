import type {
  CreatePermissionPayload,
  UpdatePermissionPayload,
} from '@/lib/permissions/types';

/** HTTP path helpers for Permissions APIs (`/api/permissions` → services). */
export const permissionsService = {
  list() {
    return '/permissions';
  },
  byId(permissionId: string) {
    return `/permissions/${encodeURIComponent(permissionId)}`;
  },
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
