import {
  unwrapDesignDeleted,
  unwrapDesignDocument,
  unwrapDesignList,
} from '@/lib/design/designResponse';
import type {
  CreateDesignInput,
  DesignDocument,
  DesignListItem,
  UpdateDesignInput,
} from '@/lib/design/types';
import { apiSlice } from '@/lib/services/apiSlice';
import { designService } from '@/lib/services/design.service';
import {
  RTK_QUERY_FRESH_CACHE,
  invalidateTagsOnSuccess,
} from '@/lib/services/rtkQueryDefaults';

const designQueryOptions = {
  keepUnusedDataFor: RTK_QUERY_FRESH_CACHE.keepUnusedDataFor,
};

export const designApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDesigns: builder.query<DesignListItem[], void>({
      async queryFn(_arg, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(designService.list());
        if (result.error) {
          return { error: result.error };
        }
        return { data: unwrapDesignList(result.data) };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Design' as const, id })),
              { type: 'Design', id: 'LIST' },
            ]
          : [{ type: 'Design', id: 'LIST' }],
      ...designQueryOptions,
    }),

    getDesignById: builder.query<DesignDocument, string>({
      async queryFn(designId, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(designService.byId(designId));
        if (result.error) {
          return { error: result.error };
        }
        const doc = unwrapDesignDocument(result.data);
        if (!doc) {
          return {
            error: {
              status: 404,
              data: 'Design not found',
            },
          };
        }
        return { data: doc };
      },
      providesTags: (_result, _error, id) => [{ type: 'Design', id }],
      ...designQueryOptions,
    }),

    /**
     * The same document for the thumbnails of the phone list. It has its own
     * cache, because a board must always open with the newest version.
     */
    getDesignPreview: builder.query<
      DesignDocument | null,
      { id: string; updatedAt: string }
    >({
      async queryFn({ id }, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(designService.byId(id));
        if (result.error) {
          return { error: result.error };
        }
        return { data: unwrapDesignDocument(result.data) };
      },
    }),

    createDesign: builder.mutation<DesignDocument, CreateDesignInput | void>({
      async queryFn(input, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(
          designService.create(input ?? {}),
        );
        if (result.error) {
          return { error: result.error };
        }
        const doc = unwrapDesignDocument(result.data);
        if (!doc) {
          return {
            error: {
              status: 500,
              data: 'Invalid create design response',
            },
          };
        }
        return { data: doc };
      },
      invalidatesTags: invalidateTagsOnSuccess([{ type: 'Design', id: 'LIST' }]),
    }),

    updateDesign: builder.mutation<
      DesignDocument,
      { id: string; patch: UpdateDesignInput }
    >({
      async queryFn({ id, patch }, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(designService.update(id, patch));
        if (result.error) {
          return { error: result.error };
        }
        const doc = unwrapDesignDocument(result.data);
        if (!doc) {
          return {
            error: {
              status: 500,
              data: 'Invalid update design response',
            },
          };
        }
        return { data: doc };
      },
      // Keep the open board cache intact during autosave; refresh list only.
      invalidatesTags: invalidateTagsOnSuccess([{ type: 'Design', id: 'LIST' }]),
    }),

    deleteDesign: builder.mutation<{ id: string }, string>({
      async queryFn(id, _queryApi, _extraOptions, baseQuery) {
        const result = await baseQuery(designService.remove(id));
        if (result.error) {
          return { error: result.error };
        }
        const deleted = unwrapDesignDeleted(result.data) ?? { id };
        return { data: deleted };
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
  useGetDesignPreviewQuery,
  useCreateDesignMutation,
  useUpdateDesignMutation,
  useDeleteDesignMutation,
} = designApi;
