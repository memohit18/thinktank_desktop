import { expect, test, type Page } from '@playwright/test';
import { FITNESS_RESPONSES } from './fitnessData';
import { openSignedIn } from './shell';

// Chromium without a window has no 3D hardware, and the app then shows its drawings:
// that is what every other test sees. Here it may use the graphics card.
test.use({
  launchOptions: {
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    ],
  },
});

const clip = (page: Page) =>
  page.locator('[data-movement="Incline dumbbell press"]').first();

for (const viewport of [
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
]) {
  test(`the 3D man moves and fills the picture at ${viewport.width}`, async ({
    context,
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openSignedIn(context, page, '/fitness/workout', {
      responses: FITNESS_RESPONSES,
    });
    const man = clip(page).locator('canvas[data-man="shown"]');
    await expect(man).toBeVisible();
    await expect(clip(page).locator('svg')).toHaveCount(0);
    expect((await man.boundingBox())?.height).toBeGreaterThan(200);
    const picture = () =>
      man.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
    const before = await picture();
    await expect.poll(picture).not.toBe(before);
  });
}

test('the drawing moves where the 3D man does not load', async ({
  context,
  page,
}) => {
  await page.route('**/fitness/man.glb', (route) =>
    route.fulfill({ status: 404 }),
  );
  await openSignedIn(context, page, '/fitness/workout', {
    responses: FITNESS_RESPONSES,
  });
  const drawing = clip(page).locator('svg');
  await expect(drawing).toBeVisible();
  const before = await drawing.innerHTML();
  await expect.poll(() => drawing.innerHTML()).not.toBe(before);
});
