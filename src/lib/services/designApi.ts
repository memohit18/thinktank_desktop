import { localDesignRepository } from '@/lib/design/localRepository';
import type {
  CreateDesignInput,
  DesignDocument,
  DesignListItem,
  UpdateDesignInput,
} from '@/lib/design/types';
import { apiSlice } from '@/lib/services/apiSlice';
import { invalidateTagsOnSuccess } from '@/lib/services/rtkQueryDefaults';
import { designService } from '@/lib/services/design.service';

/**
 * Design API layer.
 * Currently backed by `localDesignRepository` (browser storage).
 * Swap queryFns to `designService` HTTP calls when the backend is ready.
 */
export const designApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDesigns: builder.query<DesignListItem[], void>({
      async queryFn() {
        try {
          // Future: const result = await baseQuery(designService.list());
          void designService.list;
          return { data: localDesignRepository.list() };
        } catch (error) {
          return {
            error: {
              status: 500,
              data: error instanceof Error ? error.message : 'Failed to list designs',
            },
          };
        }
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Design' as const, id })),
              { type: 'Design', id: 'LIST' },
            ]
          : [{ type: 'Design', id: 'LIST' }],
    }),

    getDesignById: builder.query<DesignDocument, string>({
      async queryFn(designId) {
        try {
          void designService.byId;
          const doc = localDesignRepository.getById(designId);
          if (!doc) {
            return {
              error: {
                status: 404,
                data: 'Design not found',
              },
            };
          }
          return { data: doc };
        } catch (error) {
          return {
            error: {
              status: 500,
              data: error instanceof Error ? error.message : 'Failed to load design',
            },
          };
        }
      },
      providesTags: (_result, _error, id) => [{ type: 'Design', id }],
    }),

    createDesign: builder.mutation<DesignDocument, CreateDesignInput | void>({
      async queryFn(input) {
        try {
          void designService.create;
          return { data: localDesignRepository.create(input ?? undefined) };
        } catch (error) {
          return {
            error: {
              status: 500,
              data: error instanceof Error ? error.message : 'Failed to create design',
            },
          };
        }
      },
      invalidatesTags: invalidateTagsOnSuccess([{ type: 'Design', id: 'LIST' }]),
    }),

    updateDesign: builder.mutation<
      DesignDocument,
      { id: string; patch: UpdateDesignInput }
    >({
      async queryFn({ id, patch }) {
        try {
          void designService.update;
          const updated = localDesignRepository.update(id, patch);
          if (!updated) {
            return {
              error: {
                status: 404,
                data: 'Design not found',
              },
            };
          }
          return { data: updated };
        } catch (error) {
          return {
            error: {
              status: 500,
              data: error instanceof Error ? error.message : 'Failed to update design',
            },
          };
        }
      },
      invalidatesTags: invalidateTagsOnSuccess((_result, arg) => [
        { type: 'Design', id: 'LIST' },
        { type: 'Design', id: (arg as { id: string }).id },
      ]),
    }),

    deleteDesign: builder.mutation<{ id: string }, string>({
      async queryFn(id) {
        try {
          void designService.remove;
          const ok = localDesignRepository.remove(id);
          if (!ok) {
            return {
              error: {
                status: 404,
                data: 'Design not found',
              },
            };
          }
          return { data: { id } };
        } catch (error) {
          return {
            error: {
              status: 500,
              data: error instanceof Error ? error.message : 'Failed to delete design',
            },
          };
        }
      },
      invalidatesTags: invalidateTagsOnSuccess((_result, id) => [
        { type: 'Design', id: 'LIST' },
        { type: 'Design', id: id as string },
      ]),
    }),
  }),
});

export const {
  useGetDesignsQuery,
  useGetDesignByIdQuery,
  useCreateDesignMutation,
  useUpdateDesignMutation,
  useDeleteDesignMutation,
} = designApi;
