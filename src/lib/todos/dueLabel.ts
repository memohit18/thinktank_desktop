/** "Today", "Tomorrow", "31 Dec", or "2 Jan 2027" outside this year. */
export function dueLabel(dueDate: string, now = new Date()): string {
  const [year, month, day] = dueDate.split('-').map(Number);
  // Both as UTC midnights of their local dates, so every day is 24 hours.
  const due = Date.UTC(year, month - 1, day);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  const daysAway = (due - today) / 86_400_000;
  if (daysAway === 0) return 'Today';
  if (daysAway === 1) return 'Tomorrow';
  if (daysAway === -1) return 'Yesterday';

  return new Date(due).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: year === now.getFullYear() ? undefined : 'numeric',
    timeZone: 'UTC',
  });
}
