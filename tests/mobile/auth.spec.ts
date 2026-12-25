import { expect, test, type Page } from '@playwright/test';
import { fakeToken } from './shell';

test.use({ viewport: { width: 390, height: 844 } });

/** Answers sign-in locally: "practice" works, anything else is refused. */
async function mockAuth(page: Page) {
  await page.route('https://api.dicebear.com/**', (route) => route.abort());
  await page.route('**/api/**', (route) => {
    const request = route.request();
    if (!/\/auth\/(login|signup)$/.test(new URL(request.url()).pathname)) {
      return route.fulfill({ status: 404, json: { message: 'Not found' } });
    }
    return request.postDataJSON().password === 'practice'
      ? route.fulfill({
          json: { accessToken: fakeToken(), refreshToken: fakeToken() },
        })
      : route.fulfill({
          status: 401,
          json: { message: 'Invalid email or password' },
        });
  });
}

const tiles = (page: Page) => page.locator('[data-layout]');

test('welcome leads to sign in, and a wrong password can be fixed', async ({
  page,
}) => {
  await mockAuth(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Train, build/ })).toBeVisible();
  await page.getByRole('button', { name: 'I already have an account' }).click();

  const password = page.getByLabel('Password', { exact: true });
  await page.getByLabel('Email address').fill('jane@example.com');
  await password.fill('wrong');
  await expect(tiles(page)).toHaveAttribute('data-shut', 'true');
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(tiles(page)).not.toHaveAttribute('data-shut');

  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Invalid email or password')).toBeVisible();
  await expect(tiles(page)).toHaveAttribute('data-fallen', 'true');

  await password.fill('practice');
  await expect(tiles(page)).not.toHaveAttribute('data-fallen');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByRole('navigation', { name: 'Quick access' })).toBeVisible();
});

test('an expired session opens the form and returns to its page', async ({
  page,
}) => {
  await mockAuth(page);
  await page.goto('/?redirect=%2Fsettings');
  await page.getByLabel('Email address').fill('jane@example.com');
  await page.getByLabel('Password', { exact: true }).fill('practice');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/settings');
});

test('each answer lights a tile when creating an account', async ({ page }) => {
  await mockAuth(page);
  await page.goto('/?mode=signup');
  const unlit = page.locator('[data-layout] > [data-off]');
  await expect(unlit).toHaveCount(4);
  await page.getByLabel('Full name').fill('Jane Doe');
  await page.getByLabel('Email address').fill('jane@example.com');
  await expect(unlit).toHaveCount(2);
  await page.getByLabel('Password', { exact: true }).fill('practice');
  await page.getByLabel('Repeat password').fill('different');
  await expect(unlit).toHaveCount(1);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Passwords do not match.')).toBeVisible();
  await page.getByLabel('Repeat password').fill('practice');
  await expect(unlit).toHaveCount(0);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL('/dashboard');
});

for (const height of [568, 667]) {
  test(`every step fits a phone ${height} tall`, async ({ page }) => {
    await mockAuth(page);
    await page.setViewportSize({ width: 320, height });
    await page.goto('/');
    const create = page.getByRole('button', { name: 'Create account' });
    await expect(create).toBeInViewport({ ratio: 1 });
    const link = page.getByRole('button', { name: 'I already have an account' });
    await expect(link).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
}

test('desktop keeps its own sign-in form', async ({ page }) => {
  await mockAuth(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();
  await expect(tiles(page)).toHaveCount(0);
});
