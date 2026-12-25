'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import TodoRow from '@/components/todos/TodoRow';
import Button from '@/components/ui/Button';
import ComponentLoadingFallback from '@/components/ui/ComponentLoadingFallback';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useCreateTodoMutation,
  useGetTodosQuery,
} from '@/lib/services/todosApi';

type Filter = 'open' | 'done' | 'all';

const EMPTY_TEXT: Record<Filter, [title: string, hint: string]> = {
  open: ['Nothing to do', 'Add something above when it comes to mind.'],
  done: ['Nothing finished yet', 'Todos you tick off will show up here.'],
  all: ['No todos yet', 'Add your first one above.'],
};

export default function TodoPage() {
  const { data: todos, error, isFetching, refetch } = useGetTodosQuery();
  const [createTodo, { isLoading: adding }] = useCreateTodoMutation();
  const [filter, setFilter] = useState<Filter>('open');
  const [title, setTitle] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const attempt = useCallback(
    async (change: Promise<unknown>, fallback: string) => {
      setActionError(null);
      try {
        await change;
        return true;
      } catch (reason) {
        setActionError(getApiErrorMessage(reason, fallback));
        return false;
      }
    },
    [],
  );

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || adding) return;
    const added = await attempt(
      createTodo({ title: trimmed }).unwrap(),
      'Could not add the todo. Try again.',
    );
    if (added) {
      setTitle('');
      setFilter((current) => (current === 'done' ? 'open' : current));
    }
  };

  const doneCount =
    todos?.filter((todo) => todo.status === 'done').length ?? 0;
  const openCount = (todos?.length ?? 0) - doneCount;
  const visible = todos?.filter(
    (todo) =>
      filter === 'all' || (todo.status === 'done') === (filter === 'done'),
  );
  const [emptyTitle, emptyHint] = EMPTY_TEXT[filter];

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 sm:p-2 dark:scheme-dark">
      {/* The phone top bar already shows the title. */}
      <header className="max-lg:sr-only">
        <h1 className="text-2xl font-bold text-foreground">Todo</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overdue and high priority come first.
        </p>
      </header>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          aria-label="New todo"
          placeholder="What needs doing?"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          enterKeyHint="done"
          className="min-w-0 flex-1 rounded-xl border border-border bg-card px-4 py-2.5 text-base text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 sm:text-sm"
        />
        <Button variant="primary" size="lg" type="submit" loading={adding}>
          <Plus aria-hidden className="size-4" />
          Add
        </Button>
      </form>

      {actionError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {actionError}
        </p>
      ) : null}

      {visible ? (
        <>
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'open', label: `Open (${openCount})` },
              { value: 'done', label: `Done (${doneCount})` },
              { value: 'all', label: 'All' },
            ]}
          />
          {visible.length > 0 ? (
            <ul className="space-y-2">
              {visible.map((todo) => (
                <TodoRow key={todo.id} todo={todo} attempt={attempt} />
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center">
              <p className="font-semibold text-foreground">{emptyTitle}</p>
              <p className="mt-1 text-sm text-muted-foreground">{emptyHint}</p>
            </div>
          )}
        </>
      ) : error && !isFetching ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-12 text-center"
        >
          <p className="text-sm text-foreground">
            {getApiErrorMessage(error, 'Could not load your todos.')}
          </p>
          <Button onClick={() => void refetch()}>Try again</Button>
        </div>
      ) : (
        <ComponentLoadingFallback label="Loading todos…" />
      )}
    </main>
  );
}
