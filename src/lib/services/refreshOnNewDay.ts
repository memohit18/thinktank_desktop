import { formatLocalYmd } from '@/lib/fitness/meals/mealResponse';

const CHECK_EVERY_MS = 60_000;

/** Calls `onNewDay` when the date changes while the app is open or in the background. */
export function watchForNewDay(onNewDay: () => void): () => void {
  let currentDay = formatLocalYmd(new Date());

  const check = () => {
    if (document.visibilityState !== 'visible') return;
    const today = formatLocalYmd(new Date());
    if (today === currentDay) return;
    currentDay = today;
    onNewDay();
  };

  document.addEventListener('visibilitychange', check);
  const timer = window.setInterval(check, CHECK_EVERY_MS);

  return () => {
    document.removeEventListener('visibilitychange', check);
    window.clearInterval(timer);
  };
}
