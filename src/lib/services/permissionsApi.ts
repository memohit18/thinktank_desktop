import {
  unwrapUserPermissionList,
  unwrapUserPermissionRecord,
} from '@/lib/permissions/permissionsResponse';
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

const permissionsQueryOptions = {
  keepUnusedDataFor: RTK_QUERY_FRESH_CACHE.keepUnusedDataFor,
};

export const permissionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    /** GET /permissions/me */
    getMyPermissions: builder.query<UserPermissionRecord | null, void>({
      async queryFn(_arg, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(permissionsService.me());
        if (result.error) {
          return { error: result.error };
        }
        return { data: unwrapUserPermissionRecord(result.data) };
      },
      providesTags: (result) =>
        result
          ? [
              { type: 'UserPermission', id: result.id },
              { type: 'UserPermission', id: 'ME' },
            ]
          : [{ type: 'UserPermission', id: 'ME' }],
      ...permissionsQueryOptions,
    }),

    /** GET /permissions */
    getPermissions: builder.query<UserPermissionRecord[], void>({
      async queryFn(_arg, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(permissionsService.list());
        if (result.error) {
          return { error: result.error };
        }
        return { data: unwrapUserPermissionList(result.data) };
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

    /** GET /permissions/:id */
    getPermissionById: builder.query<UserPermissionRecord | null, string>({
      async queryFn(id, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(permissionsService.byId(id));
        if (result.error) {
          return { error: result.error };
        }
        return { data: unwrapUserPermissionRecord(result.data) };
      },
      providesTags: (_result, _error, id) => [
        { type: 'UserPermission', id },
      ],
      ...permissionsQueryOptions,
    }),

    /** POST /permissions (upsert) */
    savePermissions: builder.mutation<
      UserPermissionRecord,
      CreatePermissionPayload
    >({
      async queryFn(body, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(permissionsService.create(body));
        if (result.error) {
          return { error: result.error };
        }
        const data = unwrapUserPermissionRecord(result.data);
        if (!data) {
          return {
            error: { status: 500, data: 'Invalid save permission response' },
          };
        }
        return { data };
      },
      invalidatesTags: invalidateTagsOnSuccess([
        { type: 'UserPermission', id: 'LIST' },
        { type: 'UserPermission', id: 'ME' },
      ]),
    }),

    /** Alias for POST upsert */
    createPermission: builder.mutation<
      UserPermissionRecord,
      CreatePermissionPayload
    >({
      async queryFn(body, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(permissionsService.create(body));
        if (result.error) {
          return { error: result.error };
        }
        const data = unwrapUserPermissionRecord(result.data);
        if (!data) {
          return {
            error: { status: 500, data: 'Invalid create permission response' },
          };
        }
        return { data };
      },
      invalidatesTags: invalidateTagsOnSuccess([
        { type: 'UserPermission', id: 'LIST' },
        { type: 'UserPermission', id: 'ME' },
      ]),
    }),

    /** PATCH /permissions/:id */
    updatePermission: builder.mutation<
      UserPermissionRecord,
      { id: string; patch: UpdatePermissionPayload }
    >({
      async queryFn({ id, patch }, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(permissionsService.update(id, patch));
        if (result.error) {
          return { error: result.error };
        }
        const data = unwrapUserPermissionRecord(result.data);
        if (!data) {
          return {
            error: { status: 500, data: 'Invalid update permission response' },
          };
        }
        return { data };
      },
      invalidatesTags: invalidateTagsOnSuccess((_result, arg) => [
        { type: 'UserPermission', id: 'LIST' },
        { type: 'UserPermission', id: 'ME' },
        { type: 'UserPermission', id: (arg as { id: string }).id },
      ]),
    }),
  }),
});

export const {
  useGetMyPermissionsQuery,
  useGetPermissionsQuery,
  useGetPermissionByIdQuery,
  useSavePermissionsMutation,
  useCreatePermissionMutation,
  useUpdatePermissionMutation,
} = permissionsApi;
