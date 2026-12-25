'use client';

import { useId, type FormEvent } from 'react';
import Button from '@/components/ui/Button';
import type {
  Todo,
  TodoInput,
  TodoPriority,
  TodoStatus,
} from '@/lib/todos/types';

const FIELD_CLASS =
  'mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-base text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 sm:text-sm';
const LABEL_CLASS = 'block text-xs font-medium text-muted-foreground';

type TodoFormProps = {
  todo: Todo;
  saving: boolean;
  onSave: (input: TodoInput) => void;
  onCancel: () => void;
};

export default function TodoForm({
  todo,
  saving,
  onSave,
  onCancel,
}: TodoFormProps) {
  const id = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    if (saving || !text('title')) return;

    onSave({
      title: text('title'),
      notes: text('notes') || null,
      status: text('status') as TodoStatus,
      priority: text('priority') as TodoPriority,
      dueDate: text('dueDate') || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor={`${id}-title`} className={LABEL_CLASS}>
          Title
        </label>
        <input
          id={`${id}-title`}
          name="title"
          defaultValue={todo.title}
          required
          maxLength={200}
          autoFocus
          className={FIELD_CLASS}
        />
      </div>

      <div>
        <label htmlFor={`${id}-notes`} className={LABEL_CLASS}>
          Notes
        </label>
        <textarea
          id={`${id}-notes`}
          name="notes"
          defaultValue={todo.notes ?? ''}
          rows={3}
          maxLength={5000}
          className={FIELD_CLASS}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-status`} className={LABEL_CLASS}>
            Status
          </label>
          <select
            id={`${id}-status`}
            name="status"
            defaultValue={todo.status}
            className={FIELD_CLASS}
          >
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-priority`} className={LABEL_CLASS}>
            Priority
          </label>
          <select
            id={`${id}-priority`}
            name="priority"
            defaultValue={todo.priority}
            className={FIELD_CLASS}
          >
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-due`} className={LABEL_CLASS}>
            Due date
          </label>
          <input
            id={`${id}-due`}
            name="dueDate"
            type="date"
            defaultValue={todo.dueDate ?? ''}
            className={FIELD_CLASS}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" loading={saving}>
          Save
        </Button>
      </div>
    </form>
  );
}
