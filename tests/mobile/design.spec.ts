import { expect, test, type Page } from '@playwright/test';
import { DESIGN_RESPONSES } from './designData';
import { cutOffTexts, openSignedIn, recordWrites } from './shell';

const PHONE = { width: 390, height: 844 };
const SMALL_PHONE = { width: 360, height: 640 };
const DESKTOP = { width: 1440, height: 900 };

const options = { responses: DESIGN_RESPONSES };
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' });
const parts = (page: Page) => page.locator('.react-flow__node');
const lines = (page: Page) => page.locator('.react-flow__edge');

const storedDraft = (page: Page) =>
  page.evaluate(() => localStorage.getItem('veyron.design.local-drafts'));

async function addPart(page: Page, name: string) {
  await button(page, 'Add').click();
  await page.getByPlaceholder('Search components').fill(name);
  await page
    .getByRole('list', { name: 'Components' })
    .getByRole('button')
    .first()
    .click();
}

test.describe('phone', () => {
  test.use({ viewport: PHONE });

  test('every screen fits a small phone', async ({ context, page }) => {
    await page.setViewportSize(SMALL_PHONE);
    await openSignedIn(context, page, '/design', options);
    await expect(page.getByText('High level, edited')).toBeVisible();
    expect(await cutOffTexts(page)).toEqual([]);
    await page.getByRole('link', { name: 'Payments platform' }).click();
    await expect(parts(page)).toHaveCount(5);
    for (const tool of ['Add', 'Canvas']) {
      await button(page, tool).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      expect(await cutOffTexts(page)).toEqual([]);
      await button(page, 'Close').click();
    }
  });

  test('the list can be searched and filtered', async ({ context, page }) => {
    await openSignedIn(context, page, '/design', options);
    const designs = page.getByRole('list', { name: 'Designs' });
    await button(page, 'Low level').click();
    await expect(designs.getByRole('listitem')).toHaveText([
      /Job queue tables/,
    ]);
    await button(page, 'All').click();
    await button(page, 'Search designs').click();
    await page.getByPlaceholder('Search by name').fill('pay');
    await expect(designs.getByRole('listitem')).toHaveText([
      /Payments platform/,
    ]);
  });

  test('deleting takes two taps', async ({ context, page }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/design', options);
    await button(page, 'Delete Payments platform').click();
    expect(writes).toEqual([]);
    await button(page, 'Delete').click();
    await expect
      .poll(() => writes.map(({ call }) => call))
      .toEqual(['DELETE /api/design/design-1']);
  });

  test('a saved board opens with every part on the screen', async ({
    context,
    page,
  }) => {
    // The stored view, from a desktop, looks at an empty corner.
    await openSignedIn(context, page, '/design/board/design-1', options);
    await expect(parts(page)).toHaveCount(5);
    for (const part of await parts(page).all()) {
      await expect(part).toBeInViewport({ ratio: 0.99 });
    }
  });

  test('a board is drawn, connected, undone and saved', async ({
    context,
    page,
  }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/design', options);
    await button(page, 'Create design').click();
    await page.getByLabel('Design name').fill('Checkout');
    await addPart(page, 'Web Browser');
    await expect(parts(page)).toHaveCount(1);
    await addPart(page, 'Redis');
    await expect(parts(page)).toHaveCount(2);

    // New parts never cover each other.
    const [first, second] = await Promise.all(
      [0, 1].map((index) => parts(page).nth(index).boundingBox()),
    );
    expect(second!.y).toBeGreaterThan(first!.y + first!.height);

    await expect.poll(() => storedDraft(page)).toContain('Redis');
    await button(page, 'Connect').click();
    await parts(page).first().click();
    await expect(page.getByText('From Web Browser')).toBeVisible();
    await parts(page).nth(1).click();
    await expect(lines(page)).toHaveCount(1);

    // An edit becomes a step of its own once it is stored.
    await expect.poll(() => storedDraft(page)).toContain('"source"');
    await button(page, 'Undo').click();
    await expect(lines(page)).toHaveCount(0);
    await expect(parts(page)).toHaveCount(2);

    await button(page, 'Save').click();
    await expect(page).toHaveURL('/design/board/design-1');
    const saved = writes.find(({ call }) => call.startsWith('PATCH'));
    expect(saved?.body).toMatchObject({
      name: 'Checkout',
      graph: { nodes: [{}, {}], edges: [] },
    });
  });

  test('a component is renamed and deleted in its sheet', async ({
    context,
    page,
  }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/design/board/design-1', options);
    await expect(button(page, 'Edit')).toBeDisabled();
    await parts(page).filter({ hasText: 'Gateway' }).click();
    await button(page, 'Edit').click();
    await page.getByLabel('Name', { exact: true }).fill('Public API');
    await button(page, 'Done').click();
    await expect(parts(page).filter({ hasText: 'Public API' })).toBeVisible();
    await expect
      .poll(() => JSON.stringify(writes.at(-1)?.body ?? ''))
      .toContain('Public API');
    // How lines are drawn on a phone must not reach the stored board.
    expect(JSON.stringify(writes)).not.toContain('sourceHandle":"');

    await button(page, 'Edit').click();
    await button(page, 'Delete component').click();
    await expect(parts(page)).toHaveCount(4);
    await expect(lines(page)).toHaveCount(1);
    await button(page, 'Undo').click();
    await expect(parts(page)).toHaveCount(5);
    await expect(lines(page)).toHaveCount(4);
  });
});

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP });

  test('keeps its list and whiteboard', async ({ context, page }) => {
    await openSignedIn(context, page, '/design', options);
    await expect(
      page.getByRole('heading', { name: 'Architecture designs' }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'Open whiteboard' }).first().click();
    await expect(button(page, 'Open components')).toBeVisible();
    await expect(page.getByRole('toolbar', { name: 'Whiteboard' })).toHaveCount(
      0,
    );
  });
});
