import type {
  PermissionEntry,
  UserPermissionRecord,
} from '@/lib/permissions/types';

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function unwrapPermissionsData<T>(response: unknown): T | null {
  if (!isRecord(response)) return null;
  if ('success' in response) {
    const envelope = response as ApiEnvelope<T>;
    if (envelope.success === false) return null;
    return (envelope.data ?? null) as T | null;
  }
  return response as T;
}

function asPermissionEntry(value: unknown): PermissionEntry | null {
  if (!isRecord(value)) return null;
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  if (!name) return null;

  const permission = value.permission;
  if (typeof permission === 'boolean' || typeof permission === 'string') {
    return { name, permission };
  }
  return { name, permission: Boolean(permission) };
}

export function unwrapPermissionEntries(
  value: unknown,
): PermissionEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(asPermissionEntry)
    .filter((entry): entry is PermissionEntry => entry !== null);
}

export function unwrapUserPermissionRecord(
  response: unknown,
): UserPermissionRecord | null {
  const data = unwrapPermissionsData<unknown>(response);
  if (data === null || data === undefined) return null;
  if (!isRecord(data)) return null;

  const id = typeof data.id === 'string' ? data.id : '';
  const userId = typeof data.userId === 'string' ? data.userId : '';
  if (!id || !userId) return null;

  return {
    id,
    userId,
    permissions: unwrapPermissionEntries(data.permissions),
    createdAt:
      typeof data.createdAt === 'string' ? data.createdAt : new Date(0).toISOString(),
    updatedAt:
      typeof data.updatedAt === 'string' ? data.updatedAt : new Date(0).toISOString(),
  };
}

export function unwrapUserPermissionList(
  response: unknown,
): UserPermissionRecord[] {
  const data = unwrapPermissionsData<unknown>(response);
  if (!Array.isArray(data)) return [];
  return data
    .map((item) => unwrapUserPermissionRecord({ success: true, data: item }))
    .filter((item): item is UserPermissionRecord => item !== null);
}
