import { expect, test, type Page } from '@playwright/test';
import { CODE_RESPONSES, fakePython, SOLUTION } from './codeData';
import { cutOffTexts, openSignedIn, recordWrites } from './shell';

const PHONE = { width: 390, height: 844 };
const SMALL_PHONE = { width: 360, height: 640 };
const DESKTOP = { width: 1440, height: 900 };

const options = { responses: CODE_RESPONSES };
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' });
const editor = (page: Page) => page.getByLabel('Code', { exact: true });

test.describe('phone', () => {
  test.use({ viewport: PHONE });

  test('every screen fits a small phone', async ({ context, page }) => {
    await page.setViewportSize(SMALL_PHONE);
    await fakePython(page);
    await openSignedIn(context, page, '/code', options);
    await expect(page.getByText('84 solved')).toBeVisible();
    expect(await cutOffTexts(page)).toEqual([]);

    for (const [opener, title] of [
      ['Filters', 'Filters'],
      ['Roadmaps', 'Roadmaps'],
    ]) {
      await button(page, opener).click();
      await expect(page.getByRole('dialog', { name: title })).toBeVisible();
      expect(await cutOffTexts(page)).toEqual([]);
      if (title === 'Filters') await button(page, 'Close').click();
    }
    await button(page, 'Create new').click();
    await expect(button(page, 'Add LRU cache')).toBeVisible();
    expect(await cutOffTexts(page)).toEqual([]);

    await page.goto('/code/2');
    for (const tab of ['Question', 'Code', 'Tests', 'Tries']) {
      await button(page, tab).click();
      expect(await cutOffTexts(page)).toEqual([]);
    }
  });

  test('filters narrow the list and keep the total', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/code', options);
    const problems = page.getByRole('list', { name: 'Problems' });
    await expect(problems.getByRole('listitem')).toHaveCount(6);

    await button(page, 'Filters').click();
    await button(page, 'Hard').click();
    await button(page, 'Show 1').click();
    await expect(problems.getByRole('listitem')).toHaveText([
      /Merge k sorted lists/,
    ]);
    await expect(page.getByText('of 240 in Remote SDE-2')).toBeVisible();

    // A second tap takes the choice off.
    await button(page, 'Filters, 1 on').click();
    await button(page, 'Hard').click();
    await button(page, 'Show 240').click();

    // Difficulty and search also work on lists by progress.
    await button(page, 'Solved').click();
    await expect(problems.getByRole('listitem')).toHaveCount(2);
    await page.getByPlaceholder('Search by title').fill('valid');
    await expect(problems.getByRole('listitem')).toHaveText([
      /Valid parentheses/,
    ]);
  });

  test('header buttons belong to their own page', async ({ context, page }) => {
    await openSignedIn(context, page, '/code', options);
    await expect(button(page, 'Open a random problem')).toBeVisible();
    await page.getByRole('link', { name: 'Career' }).click();
    await expect(button(page, 'Open a random problem')).toHaveCount(0);
  });

  test('a roadmap keeps the order of its questions', async ({
    context,
    page,
  }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/code', options);
    await button(page, 'Roadmaps').click();
    await button(page, 'Activate Blind 75').click();
    await expect
      .poll(() => writes.map(({ call }) => call))
      .toContain('PUT /api/roadmaps/roadmap-2/activate');

    await button(page, 'Create new').click();
    await page.getByLabel('Name', { exact: true }).fill('My week');
    await page.getByLabel('Description').fill('Two problems a day');
    await button(page, 'Add LRU cache').click();
    await button(page, 'Add Two Sum').click();
    await button(page, 'Create roadmap').click();
    await expect(page.getByRole('dialog', { name: 'Roadmaps' })).toBeVisible();
    expect(writes.at(-1)).toMatchObject({
      call: 'POST /api/roadmaps',
      body: {
        slug: 'my-week',
        questions: [
          { questionId: 4, order: 1 },
          { questionId: 1, order: 2 },
        ],
      },
    });
  });

  test('bulk upload names what is wrong', async ({ context, page }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/code', options);
    await button(page, 'Roadmaps').click();
    await button(page, 'Upload questions').click();
    await page.getByLabel('Questions as JSON').fill('{ "questions": ');
    await button(page, 'Upload').click();
    await expect(page.getByRole('dialog').getByRole('alert')).toBeVisible();
    expect(writes).toEqual([]);
  });

  test('code runs, is submitted and leads to the next problem', async ({
    context,
    page,
  }) => {
    const writes = recordWrites(page);
    await fakePython(page);
    await openSignedIn(context, page, '/code/2', options);
    await button(page, 'Start coding').click();
    await button(page, 'Run').click();
    await expect(page.getByText('3 of 3 tests failed')).toBeVisible();
    expect(writes).toEqual([]);

    await button(page, 'Back to code').click();
    await editor(page).fill(SOLUTION);
    await button(page, 'Run').click();
    await expect(page.getByText('All 3 tests passed')).toBeVisible();
    await button(page, 'Submit').click();
    await expect(page.getByText('All 4 tests passed')).toBeVisible();
    expect(writes).toEqual([
      {
        call: 'POST /api/questions/2/submissions',
        body: { language: 'python', code: SOLUTION },
      },
    ]);
    await expect(
      page.getByRole('link', { name: 'Next problem' }),
    ).toHaveAttribute('href', '/code/3');
  });

  test('keys help with typing and can be undone', async ({ context, page }) => {
    await fakePython(page);
    await openSignedIn(context, page, '/code/2', options);
    await button(page, 'Code').click();
    await editor(page).fill('def f(x):');
    await editor(page).press('End');
    await editor(page).press('Enter');
    await page.keyboard.type('return max');
    await button(page, '( )').click();
    await page.keyboard.type('x');
    await expect(editor(page)).toHaveValue('def f(x):\n    return max(x)');
    await button(page, 'Undo').click();
    await expect(editor(page)).not.toHaveValue('def f(x):\n    return max(x)');
  });

  test('an earlier try goes back into the editor', async ({
    context,
    page,
  }) => {
    await fakePython(page);
    await openSignedIn(context, page, '/code/2', options);
    await button(page, 'Tries').click();
    await expect(page.getByText('Wrong answer')).toBeVisible();
    await button(page, 'Load in editor').first().click();
    await expect(editor(page)).toHaveValue(SOLUTION);
  });

  test('turning a tablet keeps the code', async ({ context, page }) => {
    await fakePython(page);
    await openSignedIn(context, page, '/code/2', options);
    await button(page, 'Code').click();
    await editor(page).fill('answer = 42');
    await page.setViewportSize(DESKTOP);
    await expect(
      page.getByRole('heading', { name: '2. Two Sum II' }),
    ).toBeVisible();
    await page.setViewportSize(PHONE);
    await button(page, 'Code').click();
    await expect(editor(page)).toHaveValue('answer = 42');
  });
});

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP });

  test('keeps its table and three-part workspace', async ({
    context,
    page,
  }) => {
    await fakePython(page);
    await openSignedIn(context, page, '/code', options);
    await expect(
      page.getByRole('heading', { name: 'Coding Challenges' }),
    ).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(7);
    await page.goto('/code/2');
    await button(page, 'Submit').click();
    await button(page, 'Test Results').click();
    await expect(page.getByText('4/4 test cases passed')).toBeVisible();
  });
});
