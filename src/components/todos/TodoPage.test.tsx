import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import TodoPage from '@/components/todos/TodoPage';
import { makeStore } from '@/lib/store';
import type { Todo } from '@/lib/todos/types';

vi.mock('@/lib/auth/refreshToken', () => ({
  getValidAccessToken: async () => 'token',
  hasStoredSession: () => true,
  refreshAccessToken: async () => null,
  shouldAttemptTokenRefresh: () => false,
}));

type Call = { method: string; path: string; body: unknown };

let todos: Todo[];
let changes: Call[];
/** Set to make the matching method fail. */
let failing: string | null;

const todo = (overrides: Partial<Todo>): Todo => ({
  id: 't1',
  title: 'Pay rent',
  notes: null,
  status: 'todo',
  priority: 'normal',
  dueDate: null,
  isOverdue: false,
  completedAt: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  ...overrides,
});

const NodeRequest = globalThis.Request;

beforeEach(() => {
  todos = [];
  changes = [];
  failing = null;

  // Browsers accept a relative URL here; Node does not.
  vi.stubGlobal(
    'Request',
    class extends NodeRequest {
      constructor(input: string, init: RequestInit) {
        super(new URL(input, 'http://localhost'), { ...init, signal: null });
      }
    },
  );
  vi.stubGlobal('fetch', async (request: Request) => {
    const path = new URL(request.url).pathname;
    const text = await request.text();
    const body = text ? JSON.parse(text) : undefined;
    if (failing === request.method) {
      return Response.json({ message: 'Server is down' }, { status: 500 });
    }
    if (request.method === 'GET') {
      return Response.json({ success: true, data: todos });
    }
    changes.push({ method: request.method, path, body });
    const id = path.split('/')[3];
    let data: unknown = { id };
    if (request.method === 'POST') {
      data = todo({ id: 'new', ...body });
      todos = [...todos, data as Todo];
    } else if (request.method === 'PATCH') {
      todos = todos.map((item) =>
        item.id === id ? { ...item, ...body } : item,
      );
      data = todos.find((item) => item.id === id);
    } else {
      todos = todos.filter((item) => item.id !== id);
    }
    return Response.json({ success: true, data });
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const show = () =>
  render(
    <Provider store={makeStore()}>
      <TodoPage />
    </Provider>,
  );
const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole('button', { name }));
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

test('shows open todos in the order the server sent, without done ones', async () => {
  todos = [
    todo({ id: 'a', title: 'Late', isOverdue: true, dueDate: '2026-01-01' }),
    todo({ id: 'b', title: 'Next', status: 'in_progress', priority: 'high' }),
    todo({ id: 'c', title: 'Finished', status: 'done' }),
  ];
  show();
  await screen.findByText('Late');
  const rows = screen.getAllByRole('listitem');
  expect(rows).toHaveLength(2);
  expect(within(rows[0]).getByText(/Overdue/)).toBeTruthy();
  expect(within(rows[1]).getByText('In progress')).toBeTruthy();
  expect(within(rows[1]).getByText('High')).toBeTruthy();

  click(/^Done/);
  expect(screen.getByText('Finished')).toBeTruthy();
  expect(screen.queryByText('Late')).toBeNull();
});

test('adds a todo and empties the box', async () => {
  show();
  await screen.findByText('Nothing to do');
  type('New todo', '  Call the bank ');
  click('Add');
  await screen.findByText('Call the bank');
  expect(changes).toEqual([
    { method: 'POST', path: '/api/todos', body: { title: 'Call the bank' } },
  ]);
  expect(screen.getByLabelText('New todo')).toHaveProperty('value', '');
});

test('does not send a blank todo', async () => {
  show();
  await screen.findByText('Nothing to do');
  type('New todo', '   ');
  fireEvent.submit(screen.getByLabelText('New todo'));
  expect(changes).toEqual([]);
});

test('keeps what was typed when adding fails', async () => {
  show();
  await screen.findByText('Nothing to do');
  failing = 'POST';
  type('New todo', 'Call the bank');
  click('Add');
  expect((await screen.findByRole('alert')).textContent).toBe('Server is down');
  expect(screen.getByLabelText('New todo')).toHaveProperty(
    'value',
    'Call the bank',
  );
});

test('ticking a todo moves it to Done', async () => {
  todos = [todo({})];
  show();
  fireEvent.click(await screen.findByRole('checkbox', { name: 'Pay rent' }));
  await screen.findByText('Nothing to do');
  await waitFor(() =>
    expect(changes).toEqual([
      { method: 'PATCH', path: '/api/todos/t1', body: { status: 'done' } },
    ]),
  );
  click(/^Done/);
  expect(screen.getByRole('checkbox', { name: 'Pay rent' })).toHaveProperty(
    'checked',
    true,
  );
});

test('a tick that fails comes back with the reason', async () => {
  todos = [todo({})];
  show();
  const box = await screen.findByRole('checkbox', { name: 'Pay rent' });
  failing = 'PATCH';
  fireEvent.click(box);
  expect((await screen.findByRole('alert')).textContent).toBe('Server is down');
  expect(screen.getByRole('checkbox', { name: 'Pay rent' })).toHaveProperty(
    'checked',
    false,
  );
});

test('edits a todo, and an emptied date is removed', async () => {
  todos = [todo({ dueDate: '2026-12-31', notes: 'By UPI' })];
  show();
  await screen.findByText('Pay rent');
  click('Edit Pay rent');
  expect(screen.getByLabelText('Notes')).toHaveProperty('value', 'By UPI');
  type('Title', 'Pay the rent');
  type('Priority', 'high');
  type('Due date', '');
  click('Save');
  await screen.findByText('Pay the rent');
  expect(changes[0].body).toEqual({
    title: 'Pay the rent',
    notes: 'By UPI',
    status: 'todo',
    priority: 'high',
    dueDate: null,
  });
  await waitFor(() => expect(screen.queryByLabelText('Title')).toBeNull());
});

test('a failed save keeps the form open', async () => {
  todos = [todo({})];
  show();
  await screen.findByText('Pay rent');
  click('Edit Pay rent');
  failing = 'PATCH';
  type('Title', 'Changed');
  click('Save');
  await screen.findByRole('alert');
  expect(screen.getByLabelText('Title')).toHaveProperty('value', 'Changed');
});

test('deletes only after a yes', async () => {
  todos = [todo({})];
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  show();
  await screen.findByText('Pay rent');
  fireEvent.click(screen.getByRole('button', { name: 'Delete Pay rent' }));
  await waitFor(() => expect(confirm).toHaveBeenCalled());
  expect(changes).toEqual([]);

  confirm.mockReturnValue(true);
  await waitFor(() =>
    expect(
      screen.getByRole('button', { name: 'Delete Pay rent' }),
    ).toHaveProperty('disabled', false),
  );
  click('Delete Pay rent');
  await screen.findByText('Nothing to do');
  expect(changes[0].method).toBe('DELETE');
});

test('a failed load offers a retry instead of saying there is nothing to do', async () => {
  failing = 'GET';
  show();
  await screen.findByRole('alert');
  expect(screen.queryByText('Nothing to do')).toBeNull();
  failing = null;
  todos = [todo({})];
  click('Try again');
  await screen.findByText('Pay rent');
});
