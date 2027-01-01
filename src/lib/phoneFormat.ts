export function sentenceCase(text: string) {
  const words = text.replace(/_/g, ' ').trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** "2026-12-25" reads as that day in every time zone. */
export function toDate(value: string) {
  const day = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return day
    ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]))
    : new Date(value);
}

/** "25 December", with the year when it is not this one. */
export function formatDay(value?: string | null) {
  if (!value) return null;
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year:
      date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  });
}

export const signed = (value: number, digits = 1) =>
  `${value > 0 ? '+' : ''}${value.toFixed(digits)}`.replace('-', '−');

const DAY_MS = 86_400_000;

function daysAgo(date: Date) {
  const start = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  return Math.round((start(new Date()) - start(date)) / DAY_MS);
}

/** "20 minutes ago", "Yesterday" or "22 December". */
export function timeAgo(value?: string | null) {
  if (!value) return null;
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return null;
  const minutes = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const days = daysAgo(date);
  if (days === 1) return 'Yesterday';
  if (days > 1) return formatDay(value);
  const hours = Math.floor(minutes / 60);
  return `${hours} hour${hours === 1 ? '' : 's'} ago`;
}

/** "Today, 6:10 pm" */
export function formatDayTime(value?: string | null) {
  if (!value) return null;
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return null;
  const days = daysAgo(date);
  const day =
    days === 0 ? 'Today' : days === 1 ? 'Yesterday' : formatDay(value);
  const time = date.toLocaleTimeString('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${day}, ${time}`;
}

/** "18:05", or "1:02:05" from an hour on. */
export function formatClock(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return hours
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}

/** Total weight lifted, e.g. "850 kg" or "2.4 t". */
export function formatVolume(kg: number) {
  return kg >= 1000 ? `${(kg / 1000).toFixed(1)} t` : `${Math.round(kg)} kg`;
}
