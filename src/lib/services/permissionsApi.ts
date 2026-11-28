import type {
  CreatePermissionPayload,
  UpdatePermissionPayload,
  UserPermissionRecord,
} from '@/lib/permissions/types';
import { apiSlice } from '@/lib/services/apiSlice';
import { permissionsService } from '@/lib/services/permissions.service';
import {
  RTK_QUERY_FRESH_CACHE,
  invalidateTagsOnSuccess,
} from '@/lib/services/rtkQueryDefaults';

type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

function unwrapData<T>(response: unknown): T | null {
  if (!response || typeof response !== 'object') {
    return null;
  }
  if ('success' in response) {
    const envelope = response as ApiEnvelope<T>;
    if (!envelope.success) return null;
    return envelope.data ?? null;
  }
  return response as T;
}

const permissionsQueryOptions = {
  keepUnusedDataFor: RTK_QUERY_FRESH_CACHE.keepUnusedDataFor,
};

export const permissionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPermissions: builder.query<UserPermissionRecord[], void>({
      async queryFn(_arg, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(permissionsService.list());
        if (result.error) {
          return { error: result.error };
        }
        const data = unwrapData<UserPermissionRecord[]>(result.data) ?? [];
        return { data };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: 'UserPermission' as const,
                id,
              })),
              { type: 'UserPermission', id: 'LIST' },
            ]
          : [{ type: 'UserPermission', id: 'LIST' }],
      ...permissionsQueryOptions,
    }),

    createPermission: builder.mutation<
      UserPermissionRecord,
      CreatePermissionPayload
    >({
      async queryFn(body, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(permissionsService.create(body));
        if (result.error) {
          return { error: result.error };
        }
        const data = unwrapData<UserPermissionRecord>(result.data);
        if (!data) {
          return {
            error: { status: 500, data: 'Invalid create permission response' },
          };
        }
        return { data };
      },
      invalidatesTags: invalidateTagsOnSuccess([
        { type: 'UserPermission', id: 'LIST' },
      ]),
    }),

    updatePermission: builder.mutation<
      UserPermissionRecord,
      { id: string; patch: UpdatePermissionPayload }
    >({
      async queryFn({ id, patch }, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(permissionsService.update(id, patch));
        if (result.error) {
          return { error: result.error };
        }
        const data = unwrapData<UserPermissionRecord>(result.data);
        if (!data) {
          return {
            error: { status: 500, data: 'Invalid update permission response' },
          };
        }
        return { data };
      },
      invalidatesTags: invalidateTagsOnSuccess((_result, arg) => [
        { type: 'UserPermission', id: 'LIST' },
        { type: 'UserPermission', id: (arg as { id: string }).id },
      ]),
    }),
  }),
});

export const {
  useGetPermissionsQuery,
  useCreatePermissionMutation,
  useUpdatePermissionMutation,
} = permissionsApi;
