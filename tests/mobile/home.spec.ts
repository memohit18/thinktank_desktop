import { expect, test } from '@playwright/test';
import { openSignedIn } from './shell';

const PHONE = { width: 390, height: 844 };

test.use({ viewport: PHONE });

const DAY = {
  todayScore: 78,
  currentStreak: 12,
  meals: { completed: 3, assigned: 5, skipped: 0 },
  workout: { completed: true },
  water: { currentMl: 2400, targetMl: 3500, remainingMl: 1100, percent: 69 },
  protein: 96,
  proteinTarget: 148,
};

test('shows the day and what is left', async ({ context, page }) => {
  await openSignedIn(context, page, '/dashboard', {
    responses: { '/api/dashboard': DAY },
  });
  const score = page.getByRole('region', { name: "Today's score" });
  await expect(score).toContainText('78');
  await expect(score).toContainText('12 day streak');
  await expect(score).toContainText('2 meals and 1.1 L of water left today.');
  await expect(page.getByText('3 left')).toBeVisible();
});

test('quick access opens features in one tap', async ({ context, page }) => {
  await openSignedIn(context, page, '/dashboard');
  const quick = page.getByRole('navigation', { name: 'Quick access' });
  await expect(quick.getByRole('link')).toHaveCount(9);
  await quick.getByRole('link', { name: 'Ask AI' }).click();
  await expect(page).toHaveURL('/fitness/dashboard');
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('offers setup until fitness is ready', async ({ context, page }) => {
  await openSignedIn(context, page, '/dashboard', { fitnessSetupDone: false });
  await page.getByRole('link', { name: 'Set up fitness' }).click();
  await expect(page).toHaveURL('/fitness/setup');
});

test('phones start on Studio and keep their own theme', async ({
  context,
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('veyron.color-theme', 'black-white'),
  );
  await openSignedIn(context, page, '/settings');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-color-theme', 'studio');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(html).toHaveAttribute('data-color-theme', 'black-white');
});
