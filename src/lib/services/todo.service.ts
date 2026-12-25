import type { TodoInput } from '@/lib/todos/types';

/** Requests for the Todo API (`/api/todos` → services). */
export const todoService = {
  list() {
    return '/todos';
  },
  create(body: Pick<TodoInput, 'title'> & Partial<TodoInput>) {
    return { url: '/todos', method: 'POST' as const, body };
  },
  update(id: string, body: Partial<TodoInput>) {
    return {
      url: `/todos/${encodeURIComponent(id)}`,
      method: 'PATCH' as const,
      body,
    };
  },
  remove(id: string) {
    return {
      url: `/todos/${encodeURIComponent(id)}`,
      method: 'DELETE' as const,
    };
  },
};
