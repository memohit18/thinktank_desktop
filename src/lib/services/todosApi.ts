import { apiSlice } from '@/lib/services/apiSlice';
import {
  RTK_QUERY_FRESH_CACHE,
  invalidateTagsOnSuccess,
  withQueryDefaults,
} from '@/lib/services/rtkQueryDefaults';
import { todoService } from '@/lib/services/todo.service';
import type { Todo, TodoInput } from '@/lib/todos/types';

const unwrap = (response: { data: Todo[] }) => response.data;

// The server sorts the list, so every change loads it again.
const refreshList = invalidateTagsOnSuccess(['Todo'] as const);

export const todosApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTodos: builder.query<Todo[], void>({
      query: todoService.list,
      transformResponse: unwrap,
      providesTags: ['Todo'],
    }),

    createTodo: builder.mutation<
      unknown,
      Pick<TodoInput, 'title'> & Partial<TodoInput>
    >({
      query: todoService.create,
      invalidatesTags: refreshList,
    }),

    updateTodo: builder.mutation<
      unknown,
      { id: string; changes: Partial<TodoInput> }
    >({
      query: ({ id, changes }) => todoService.update(id, changes),
      // Show the change at once, and take it back if the server refuses.
      async onQueryStarted({ id, changes }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          todosApi.util.updateQueryData('getTodos', undefined, (todos) => {
            const todo = todos.find((item) => item.id === id);
            if (todo) Object.assign(todo, changes);
          }),
        );
        queryFulfilled.catch(patch.undo);
      },
      invalidatesTags: refreshList,
    }),

    deleteTodo: builder.mutation<unknown, string>({
      query: todoService.remove,
      invalidatesTags: refreshList,
    }),
  }),
});

export const {
  useCreateTodoMutation,
  useUpdateTodoMutation,
  useDeleteTodoMutation,
} = todosApi;

export const useGetTodosQuery = withQueryDefaults(todosApi.useGetTodosQuery, {
  refetchOnMountOrArgChange: RTK_QUERY_FRESH_CACHE.refetchOnMountOrArgChange,
});
