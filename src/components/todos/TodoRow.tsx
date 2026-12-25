'use client';

import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import TodoForm from '@/components/todos/TodoForm';
import Button from '@/components/ui/Button';
import {
  useDeleteTodoMutation,
  useUpdateTodoMutation,
} from '@/lib/services/todosApi';
import { dueLabel } from '@/lib/todos/dueLabel';
import type { Todo, TodoInput } from '@/lib/todos/types';

const BADGE_CLASS = 'rounded-md px-2 py-0.5 text-[11px] font-semibold';
const ICON_BUTTON_CLASS =
  'flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted';

type TodoRowProps = {
  todo: Todo;
  /** Runs a change and shows its error, if any. Resolves to true on success. */
  attempt: (change: Promise<unknown>, fallback: string) => Promise<boolean>;
};

export default function TodoRow({ todo, attempt }: TodoRowProps) {
  const [editing, setEditing] = useState(false);
  const [updateTodo, { isLoading: saving }] = useUpdateTodoMutation();
  const [deleteTodo, { isLoading: deleting }] = useDeleteTodoMutation();
  const done = todo.status === 'done';

  const save = (changes: Partial<TodoInput>) =>
    attempt(
      updateTodo({ id: todo.id, changes }).unwrap(),
      'Could not save the todo. Try again.',
    );

  const handleDelete = async () => {
    if (!window.confirm(`Delete “${todo.title}”? This cannot be undone.`)) {
      return;
    }
    await attempt(
      deleteTodo(todo.id).unwrap(),
      'Could not delete the todo. Try again.',
    );
  };

  if (editing) {
    return (
      <li className="rounded-2xl border border-accent/40 bg-card p-4">
        <TodoForm
          todo={todo}
          saving={saving}
          onCancel={() => setEditing(false)}
          onSave={async (input) => {
            if (await save(input)) setEditing(false);
          }}
        />
      </li>
    );
  }

  return (
    <li className="flex items-start gap-1 rounded-2xl border border-border bg-card p-2">
      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 p-2">
        <input
          type="checkbox"
          aria-label={todo.title}
          checked={done}
          disabled={saving}
          onChange={() => void save({ status: done ? 'todo' : 'done' })}
          className="mt-0.5 size-5 shrink-0 accent-accent"
        />
        <span className="min-w-0 flex-1">
          <span
            className={`block break-words text-sm font-medium ${
              done ? 'text-muted-foreground line-through' : 'text-foreground'
            }`}
          >
            {todo.title}
          </span>
          {todo.notes ? (
            <span className="mt-1 line-clamp-2 whitespace-pre-line break-words text-xs text-muted-foreground">
              {todo.notes}
            </span>
          ) : null}
          <TodoBadges todo={todo} />
        </span>
      </label>

      <Button
        variant="none"
        debounce={false}
        aria-label={`Edit ${todo.title}`}
        onClick={() => setEditing(true)}
        className={`${ICON_BUTTON_CLASS} hover:text-foreground`}
      >
        <Pencil className="size-4" />
      </Button>
      <Button
        variant="none"
        aria-label={`Delete ${todo.title}`}
        loading={deleting}
        onClick={handleDelete}
        className={`${ICON_BUTTON_CLASS} hover:text-red-500`}
      >
        <Trash2 className="size-4" />
      </Button>
    </li>
  );
}

function TodoBadges({ todo }: { todo: Todo }) {
  if (todo.status === 'done') return null;

  const badges = [
    todo.dueDate && {
      text: `${todo.isOverdue ? 'Overdue · ' : ''}${dueLabel(todo.dueDate)}`,
      color: todo.isOverdue
        ? 'bg-red-500/10 text-red-700 dark:text-red-300'
        : 'bg-muted text-muted-foreground',
    },
    todo.status === 'in_progress' && {
      text: 'In progress',
      color: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    },
    todo.priority === 'high' && {
      text: 'High',
      color: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
    },
    todo.priority === 'low' && {
      text: 'Low',
      color: 'bg-muted text-muted-foreground',
    },
  ].filter((badge) => !!badge);
  if (badges.length === 0) return null;

  return (
    <span className="mt-2 flex flex-wrap gap-1.5">
      {badges.map(({ text, color }) => (
        <span key={text} className={`${BADGE_CLASS} ${color}`}>
          {text}
        </span>
      ))}
    </span>
  );
}
