export type PermissionEntry = {
  name: string;
  permission: boolean | string;
};

export type UserPermissionRecord = {
  id: string;
  userId: string;
  permissions: PermissionEntry[];
  createdAt: string;
  updatedAt: string;
};

export type CreatePermissionPayload = {
  userId?: string;
  permissions: PermissionEntry[];
};

export type UpdatePermissionPayload = {
  permissions: PermissionEntry[];
};
