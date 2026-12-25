import { expect, test, type Page } from '@playwright/test';
import { FITNESS_RESPONSES } from './fitnessData';
import { openSignedIn } from './shell';

const PHONE = { width: 390, height: 844 };
const SMALL_PHONE = { width: 360, height: 640 };
const DESKTOP = { width: 1440, height: 900 };

const bottomNav = (page: Page) => page.locator('[data-bottom-nav]');
const sidebar = (page: Page) =>
  page.getByRole('complementary', { name: 'Primary navigation' });

test.describe('phone', () => {
  test.use({ viewport: PHONE });

  test('opens every area in one tap', async ({ context, page }) => {
    await openSignedIn(context, page, '/dashboard');
    await expect(bottomNav(page).getByRole('link')).toHaveText([
      'Home',
      'Todo',
      'Fitness',
      'Career',
      'Code',
      'Design',
    ]);

    for (const [label, path] of [
      ['Todo', '/todo'],
      ['Fitness', '/fitness/dashboard'],
      ['Career', '/career/dashboard'],
      ['Code', '/code'],
      ['Design', '/design'],
      ['Home', '/dashboard'],
    ]) {
      const link = bottomNav(page).getByRole('link', { name: label });
      await link.click();
      await expect(page).toHaveURL(path);
      await expect(link).toHaveAttribute('aria-current', 'page');
    }
    await expect(sidebar(page)).toBeHidden();
  });

  test('opens settings from the profile picture and signs out', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/dashboard');
    await page.getByRole('link', { name: 'Open settings' }).click();
    await expect(page).toHaveURL('/settings');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/');
    expect(await context.cookies()).toEqual([]);
  });

  for (const path of ['/code/1', '/design/board/test', '/fitness/setup']) {
    test(`hides the bar on ${path}`, async ({ context, page }) => {
      await openSignedIn(context, page, path, { fitnessSetupDone: false });
      await expect(page.locator('main, header, a').first()).toBeAttached();
      await expect(page.getByText('Picking up where you left off')).toBeHidden();
      await expect(bottomNav(page)).toBeHidden();
    });
  }

  test('a problem that fails to load has a way out', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/code/1');
    await page.getByRole('link', { name: /Go to Home|Back to problems/ }).click();
    await expect(bottomNav(page)).toBeVisible();
  });

  test('setup can be skipped', async ({ context, page }) => {
    await openSignedIn(context, page, '/fitness/setup', {
      fitnessSetupDone: false,
    });
    await page.getByRole('link', { name: 'Skip for now' }).click();
    await expect(page).toHaveURL('/dashboard');
  });
});

for (const path of [
  '/dashboard',
  '/todo',
  '/code',
  '/design',
  '/fitness/meals',
  '/fitness/workout',
  '/career/jobs',
  '/career/profile',
]) {
  test(`nothing ends under the bar on ${path}`, async ({ context, page }) => {
    await page.setViewportSize(SMALL_PHONE);
    await openSignedIn(context, page, path);
    await expect(bottomNav(page)).toBeVisible();
    await page.waitForLoadState('networkidle');

    const result = await page.evaluate(() => {
      const bar = document.querySelector('[data-bottom-nav] ul')!;
      const visible = [...document.querySelectorAll<HTMLElement>('body *')];
      window.scrollTo(0, document.documentElement.scrollHeight);
      for (const el of visible) el.scrollTop = el.scrollHeight;

      const top = bar.getBoundingClientRect().top;
      const covered = visible
        .filter((el) => !el.closest('[data-bottom-nav]'))
        .filter((el) => el.matches('a, button, input, p, h1, h2, h3'))
        .filter((el) => el.checkVisibility())
        .filter((el) => el.getBoundingClientRect().bottom > top + 1)
        .map((el) => el.textContent?.trim().slice(0, 40));
      return {
        covered,
        sideways: document.documentElement.scrollWidth - window.innerWidth,
      };
    });

    expect(result).toEqual({ covered: [], sideways: 0 });
  });
}

test('pop-ups open as a bottom sheet on phones only', async ({
  context,
  page,
}) => {
  await page.setViewportSize(PHONE);
  await openSignedIn(context, page, '/fitness/food-preferences', {
    responses: FITNESS_RESPONSES,
  });
  await page.getByRole('button', { name: 'Add food' }).click();
  const sheet = page.locator('.ui-sheet');

  // toPass: the sheet slides in before it settles.
  await expect(async () => {
    expect(await sheet.boundingBox()).toMatchObject({ x: 0, width: PHONE.width });
    const box = (await sheet.boundingBox())!;
    expect(Math.round(box.y + box.height)).toBe(PHONE.height);
  }).toPass({ timeout: 3000 });

  await page.setViewportSize(DESKTOP);
  expect((await sheet.boundingBox())!.width).toBeLessThan(DESKTOP.width * 0.6);
});

for (const path of ['/dashboard', '/todo', '/fitness/meals', '/career/sources', '/code']) {
  test(`rounded buttons are easy to tap on ${path}`, async ({
    context,
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await openSignedIn(context, page, path);
    await expect(bottomNav(page)).toBeVisible();
    await page.waitForLoadState('networkidle');
    const small = await page
      .locator('button:is(.rounded-lg, .rounded-xl, .rounded-2xl):visible')
      .evaluateAll((buttons) =>
        buttons
          .filter((button) => button.getBoundingClientRect().height < 44)
          .map((button) => button.textContent),
      );
    expect(small).toEqual([]);
  });
}

test('desktop keeps the sidebar and has no bottom bar', async ({
  context,
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await openSignedIn(context, page, '/dashboard');
  await expect(sidebar(page)).toBeVisible();
  await expect(bottomNav(page)).toBeHidden();
  await expect(page.getByRole('link', { name: 'Open settings' })).toBeHidden();
});
