import { expect, test, type Page } from '@playwright/test';
import { CAREER_PROFILE, CAREER_RESPONSES, RESUME_PREVIEW } from './careerData';
import { cutOffTexts, openSignedIn, recordWrites } from './shell';

const PHONE = { width: 390, height: 844 };
const SMALL_PHONE = { width: 360, height: 640 };
const DESKTOP = { width: 1440, height: 900 };

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' });

const answer = (page: Page, path: string, data: unknown) =>
  page.route(`**${path}`, (route) =>
    route.request().method() === 'GET'
      ? route.fallback()
      : route.fulfill({ json: { success: true, data } }),
  );

test.describe('phone', () => {
  test.use({ viewport: PHONE });

  for (const [path, text] of [
    ['', '4 things need you'],
    ['/jobs', 'Harbor Health'],
    ['/jobs/job-1', 'People at Northwind Labs'],
    ['/applications', 'Step 2 of 4, approve your answers'],
    ['/outreach', 'Gmail connected'],
    ['/sources', 'Recent syncs'],
    ['/tasks', 'In the queue'],
    ['/tasks?task=task-2', 'The site took too long'],
    ['/agents', 'What should the agent do?'],
    ['/profile', 'Example Studio, 2023 to now'],
    ['/profile?view=edit', 'Edit profile'],
    ['/preferences', 'Countries you can work in'],
    ['/resume', 'Tailor it to a job'],
  ]) {
    test(`career${path} fits a small phone`, async ({ context, page }) => {
      await page.setViewportSize(SMALL_PHONE);
      await openSignedIn(context, page, `/career${path}`, {
        responses: CAREER_RESPONSES,
      });
      await expect(
        page.getByText(text, { exact: true }).filter({ visible: true }).first(),
      ).toBeVisible();

      expect(await cutOffTexts(page)).toEqual([]);
    });
  }

  test('passing on a job asks why and saves the reason', async ({
    context,
    page,
  }) => {
    const writes = recordWrites(page);
    const job = (CAREER_RESPONSES['/api/job-agent/jobs'] as { items: object[] })
      .items[0];
    await openSignedIn(context, page, '/career/jobs', {
      responses: {
        ...CAREER_RESPONSES,
        '/api/job-agent/jobs/job-1/explore': job,
        '/api/job-agent/jobs/job-1/explore-feedback': {
          match: job,
          rematchedCount: 2,
          preferencesUpdated: true,
        },
      },
    });
    await button(page, 'Pass on Senior backend engineer').click();
    await page.getByText('Pay too low').click();
    await button(page, 'Save and update my feed').click();
    await expect
      .poll(() => writes.find(({ call }) => call.endsWith('/explore-feedback')))
      .toMatchObject({ body: { outcome: 'skipped', reason: 'low_pay' } });
  });

  test('an email goes out only after Approve and send', async ({
    context,
    page,
  }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/career/outreach', {
      responses: CAREER_RESPONSES,
    });
    await expect(button(page, 'Approve and send')).toBeVisible();
    expect(writes).toEqual([]);
    await button(page, 'Approve and send').click();
    await expect
      .poll(() => writes.map(({ call }) => call))
      .toEqual(['POST /api/job-agent/outreach/drafts/draft-1/approve-send']);
  });

  test('applications move on one step at a time', async ({ context, page }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/career/applications', {
      responses: CAREER_RESPONSES,
    });
    await button(page, 'Approve').click();
    await expect
      .poll(() => writes.map(({ call }) => call))
      .toEqual(['POST /api/job-agent/applications/app-1/approve']);
    await button(page, 'Submitted').click();
    await expect(page.getByText('Harbor Health')).toBeVisible();
  });

  test('edits the profile and returns to it', async ({ context, page }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/career/profile', {
      responses: CAREER_RESPONSES,
    });
    await page.getByRole('link', { name: 'Edit profile' }).click();
    await page.getByLabel('Current role').fill('');
    await button(page, 'Save profile').click();
    await expect(page.getByRole('alert').first()).toBeVisible();
    expect(writes).toEqual([]);

    await page.getByLabel('Current role').fill('Staff engineer');
    await button(page, 'Save profile').click();
    await expect(page).toHaveURL(/\/career\/profile$/);
    expect(writes[0].body).toMatchObject({
      currentRole: 'Staff engineer',
      totalExperience: CAREER_PROFILE.totalExperience,
    });
  });

  test('unsaved profile changes are dropped on the way back', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/career/profile', {
      responses: CAREER_RESPONSES,
    });
    const edit = page.getByRole('link', { name: 'Edit profile' });
    await edit.click();
    await page.getByLabel('City').fill('Pune');
    await page.getByRole('link', { name: 'Back to profile' }).click();
    await edit.click();
    await expect(page.getByLabel('City')).toHaveValue(CAREER_PROFILE.city);
  });

  test('adds experience from the profile', async ({ context, page }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/career/profile', {
      responses: CAREER_RESPONSES,
    });
    await answer(page, '/api/career/experiences', {
      id: 'experience-3',
      company: 'New Place',
      title: 'Lead engineer',
    });
    await button(page, 'Add experience').click();
    const sheet = page.getByRole('dialog');
    await sheet.getByLabel('Job title').fill('Lead engineer');
    await sheet.getByLabel('Company').fill('New Place');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(sheet).toBeHidden();
    expect(writes[0].body).toMatchObject({
      title: 'Lead engineer',
      company: 'New Place',
    });
  });

  test('saves preferences, with a company on one list only', async ({
    context,
    page,
  }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/career/preferences', {
      responses: CAREER_RESPONSES,
    });
    await button(page, 'Add a company').click();
    const sheet = page.getByRole('dialog');
    await sheet.getByLabel('Company name').fill('Paperkite');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await button(page, 'Hybrid').click();
    await button(page, 'Save preferences').click();
    await expect
      .poll(() => writes[0]?.body)
      .toMatchObject({
        preferredCompanies: ['Northwind Labs', 'Paperkite'],
        blockedCompanies: [],
        workModes: ['remote', 'hybrid'],
      });
  });

  test('tailors a CV, and exports it only when it is ready', async ({
    context,
    page,
  }) => {
    const preview = '/api/career/resumes/cv-1/enhance/preview';
    await openSignedIn(context, page, '/career/resume', {
      responses: CAREER_RESPONSES,
    });
    await expect(button(page, 'Preview draft')).toBeDisabled();
    await page
      .getByLabel('Tailor it to a job')
      .fill('Backend role with Kafka and payments');
    await button(page, 'Preview draft').click();
    await expect(page.getByText('Ready for most scanners')).toBeVisible();
    await expect(page.getByText('Add Kafka to your skills')).toBeVisible();
    await expect(button(page, 'Export PDF')).toBeEnabled();

    await button(page, 'Back to resume').click();
    await answer(page, preview, {
      ...RESUME_PREVIEW,
      ats: { ...RESUME_PREVIEW.ats, ready: false },
    });
    await button(page, 'Preview draft').click();
    await expect(page.getByText('Not ready yet')).toBeVisible();
    await expect(button(page, 'Export PDF')).toBeDisabled();
  });

  test('removing a CV takes two taps', async ({ context, page }) => {
    const writes = recordWrites(page);
    await openSignedIn(context, page, '/career/resume', {
      responses: { ...CAREER_RESPONSES, '/api/career/resumes/cv-2': {} },
    });
    await button(page, 'Options for Full stack CV').click();
    await button(page, 'Remove CV').click();
    expect(writes).toEqual([]);
    await button(page, 'Tap again to remove it').click();
    await expect
      .poll(() => writes.map(({ call }) => call))
      .toEqual(['DELETE /api/career/resumes/cv-2']);
  });

  test('starts with setup when there is no career profile', async ({
    context,
    page,
  }) => {
    const responses = { ...CAREER_RESPONSES };
    delete responses['/api/career/profile'];
    await openSignedIn(context, page, '/career/profile', { responses });
    await page.getByRole('link', { name: 'Get started' }).click();
    await expect(page.getByText('Your career profile')).toBeVisible();
  });
});

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP });

  for (const [path, title] of [
    ['', /What's running/],
    ['/jobs', 'Your matched feed'],
    ['/jobs/job-1', 'Senior backend engineer'],
    ['/applications', 'Prepare & approve'],
    ['/outreach', 'Drafts & approvals'],
    ['/sources', 'Sources & sync health'],
    ['/tasks', 'Background task queue'],
    ['/agents', 'Plan, approve & run'],
    ['/profile', 'Your saved career profile'],
    ['/preferences', 'Job preferences'],
    ['/resume', 'Your resumes'],
  ] as const) {
    test(`career${path} keeps the desktop layout`, async ({
      context,
      page,
    }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await openSignedIn(context, page, `/career${path}`, {
        responses: CAREER_RESPONSES,
      });
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
      await expect(page.locator('[data-bottom-nav]')).toBeHidden();
      expect(errors).toEqual([]);
    });
  }
});
