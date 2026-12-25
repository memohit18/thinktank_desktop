import { expect, test, type Page } from '@playwright/test';
import { IMAGES, PROFILE } from './settingsData';
import { cutOffTexts, openSignedIn, recordWrites } from './shell';

test.use({ viewport: { width: 390, height: 844 } });

const RESPONSES = {
  '/api/profile': PROFILE,
  '/api/images': {
    items: IMAGES,
    meta: { page: 1, limit: 50, total: 2, totalPages: 1 },
  },
  '/api/job-agent/outreach/gmail/status': {
    configured: true,
    connected: true,
    connection: { email: 'test@example.com', status: 'active' },
  },
};

const quickAccess = (page: Page) =>
  page.getByRole('navigation', { name: 'Quick access' }).getByRole('link');

test('lists every section and what is set', async ({ context, page }) => {
  await openSignedIn(context, page, '/settings', { responses: RESPONSES });
  await expect(page.getByRole('link', { name: /^Theme/ })).toContainText(
    'Studio',
  );
  await expect(page.getByRole('link', { name: /shortcuts/ })).toContainText(
    '9 shown on Home',
  );
  await expect(page.getByRole('link', { name: /images/ })).toContainText(
    '2 uploads',
  );
  await expect(page.getByRole('link', { name: /Gmail/ })).toContainText(
    'Connected',
  );
  await expect(page.locator('[data-bottom-nav]')).toBeHidden();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/');
});

test('back returns to the tab it was opened from', async ({
  context,
  page,
}) => {
  await openSignedIn(context, page, '/code', { responses: RESPONSES });
  await page.getByRole('link', { name: 'Open settings' }).click();
  await page.getByRole('link', { name: /^Theme/ }).click();
  await page.getByRole('link', { name: 'Back to settings' }).click();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL('/code');
  await expect(page.locator('[data-bottom-nav]')).toBeVisible();
});

test('saves the profile without touching the password', async ({
  context,
  page,
}) => {
  await openSignedIn(context, page, '/settings/profile', {
    responses: RESPONSES,
  });
  const writes = recordWrites(page);
  const save = page.getByRole('button', { name: 'Save changes' });
  await expect(page.getByLabel('Phone number')).toHaveValue('98765 43210');
  await expect(save).toBeDisabled();
  await page.getByLabel('Full name').fill('New Name');
  await page.getByLabel('Code').selectOption('+44');
  await save.click();
  await expect(page).toHaveURL('/settings');
  expect(writes).toEqual([
    {
      call: 'PATCH /api/profile',
      body: {
        name: 'New Name',
        phone: '+44 98765 43210',
        avatar: PROFILE.avatar,
      },
    },
  ]);
});

test('checks a new password before sending it', async ({ context, page }) => {
  await openSignedIn(context, page, '/settings/profile', {
    responses: RESPONSES,
  });
  const writes = recordWrites(page);
  const field = (name: string) => page.getByLabel(name, { exact: true });
  await field('Current password').fill('old-test-value');
  await field('New password').fill('new-test-value');
  await field('Confirm new password').fill('something else');
  await page.getByRole('button', { name: 'Show password' }).nth(1).click();
  await expect(field('New password')).toHaveAttribute('type', 'text');

  const save = page.getByRole('button', { name: 'Save changes' });
  await save.click();
  await expect(
    page.getByText('New password and confirmation do not match.'),
  ).toBeVisible();
  expect(writes).toEqual([]);

  await field('Confirm new password').fill('new-test-value');
  await save.click();
  await expect(page).toHaveURL('/settings');
  expect(writes[0].body).toEqual({
    currentPassword: 'old-test-value',
    newPassword: 'new-test-value',
  });
});

test('a picked photo is saved with the profile', async ({ context, page }) => {
  await openSignedIn(context, page, '/settings/profile', {
    responses: RESPONSES,
  });
  const writes = recordWrites(page);
  await page.getByRole('button', { name: 'Change photo' }).click();
  await page.getByRole('button', { name: 'desk.jpg' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page).toHaveURL('/settings');
  expect(writes[0].body).toMatchObject({
    avatar: IMAGES[1].images.medium.jpeg,
  });
});

test('the theme applies at once and stays', async ({ context, page }) => {
  await openSignedIn(context, page, '/settings/theme', {
    responses: RESPONSES,
  });
  const html = page.locator('html');
  await page.getByRole('button', { name: /Shades/ }).click();
  await expect(html).toHaveAttribute('data-color-theme', 'shades');
  await page.reload();
  await expect(html).toHaveAttribute('data-color-theme', 'shades');
  await expect(page.getByRole('button', { name: /Shades/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('Home shortcuts can be switched off and stay off', async ({
  context,
  page,
}) => {
  await openSignedIn(context, page, '/settings/shortcuts', {
    responses: RESPONSES,
  });
  await page.getByRole('switch', { name: 'Show Workout on Home' }).uncheck();
  await page.getByRole('switch', { name: 'Show Progress on Home' }).check();
  await page.goto('/dashboard');
  await expect(quickAccess(page)).toHaveCount(9);
  await expect(quickAccess(page).filter({ hasText: 'Workout' })).toHaveCount(0);
  await expect(quickAccess(page).last()).toHaveText('Progress');
});

test('Home shortcuts can be dragged and moved with keys', async ({
  context,
  page,
}) => {
  await openSignedIn(context, page, '/settings/shortcuts', {
    responses: RESPONSES,
  });
  const labels = page.getByRole('listitem');
  const handle = page.getByRole('button', { name: 'Move Log a meal' });
  const box = (await handle.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 150, { steps: 15 });
  await page.mouse.up();
  await expect(labels.nth(2)).toHaveText('Log a meal');

  await handle.press('ArrowUp');
  await expect(labels.nth(1)).toHaveText('Log a meal');
  await expect(handle).toBeFocused();
  await page.goto('/dashboard');
  await expect(quickAccess(page).nth(1)).toHaveText('Log a meal');
});

test('an image becomes the photo or is deleted after asking', async ({
  context,
  page,
}) => {
  await openSignedIn(context, page, '/settings/images', {
    responses: { ...RESPONSES, '/api/images/by-path': { success: true } },
  });
  const writes = recordWrites(page);
  await expect(page.getByText('Used as your photo')).toHaveCount(1);
  await page.getByRole('button', { name: 'Open desk.jpg' }).click();
  await page.getByRole('button', { name: 'Use as my photo' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(writes).toEqual([
    {
      call: 'PATCH /api/profile',
      body: { avatar: IMAGES[1].images.medium.jpeg },
    },
  ]);

  await page.getByRole('button', { name: 'Open desk.jpg' }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('dialog')).toContainText('Delete this image?');
  expect(writes).toHaveLength(1);
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect.poll(() => writes.length).toBe(2);
  expect(writes[1].call).toMatch(/^DELETE /);
});

test('rejects a file that is not an image', async ({ context, page }) => {
  await openSignedIn(context, page, '/settings/images', {
    responses: RESPONSES,
  });
  await page.getByRole('button', { name: 'Upload an image' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[type=file]').setInputFiles({
    name: 'notes.html',
    mimeType: 'text/html',
    buffer: Buffer.from('<p>hi</p>'),
  });
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(
    dialog.getByRole('button', { name: 'Upload', exact: true }),
  ).toBeDisabled();
});

for (const section of ['', '/profile', '/theme', '/shortcuts', '/images']) {
  test(`settings${section} fits a 320px phone`, async ({ context, page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openSignedIn(context, page, `/settings${section}`, {
      responses: RESPONSES,
    });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await cutOffTexts(page)).toEqual([]);
  });
}
