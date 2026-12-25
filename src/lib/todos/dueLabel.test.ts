import { expect, test } from 'vitest';
import { dueLabel } from '@/lib/todos/dueLabel';

test.each([
  ['2026-12-25', 'Today'],
  ['2026-12-26', 'Tomorrow'],
  ['2026-12-24', 'Yesterday'],
  ['2026-12-31', '31 Dec'],
  ['2027-01-02', '2 Jan 2027'],
])('%s reads as %s on 25 Dec 2026', (dueDate, label) => {
  // Just after midnight: a UTC date would still be the 24th in India.
  expect(dueLabel(dueDate, new Date(2026, 11, 25, 0, 30))).toBe(label);
});
