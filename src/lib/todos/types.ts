export type TodoStatus = 'todo' | 'in_progress' | 'done';
export type TodoPriority = 'low' | 'normal' | 'high';

export type Todo = {
  id: string;
  title: string;
  notes: string | null;
  status: TodoStatus;
  priority: TodoPriority;
  /** A calendar day, YYYY-MM-DD. */
  dueDate: string | null;
  isOverdue: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** What can be written; null empties an optional field. */
export type TodoInput = Pick<
  Todo,
  'title' | 'notes' | 'status' | 'priority' | 'dueDate'
>;
