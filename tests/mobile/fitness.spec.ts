import { expect, test, type Page } from '@playwright/test';
import { FITNESS_PROFILE, FITNESS_RESPONSES } from './fitnessData';
import { cutOffTexts, openSignedIn } from './shell';

const PHONE = { width: 390, height: 844 };
const SMALL_PHONE = { width: 360, height: 640 };
const DESKTOP = { width: 1440, height: 900 };

const bottomNav = (page: Page) => page.locator('[data-bottom-nav]');
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' });

/** Answers one write and returns what the app sent. */
function captureWrite(page: Page, path: string, answer: unknown) {
  return new Promise<unknown>((resolve) => {
    void page.route(`**${path}`, (route) => {
      if (route.request().method() === 'GET') return route.fallback();
      resolve(route.request().postDataJSON());
      return route.fulfill({ json: { success: true, data: answer } });
    });
  });
}

test.describe('phone', () => {
  test.use({ viewport: PHONE });

  for (const [path, text] of [
    ['dashboard', 'Snack is next'],
    ['meals', 'Add a meal you ate'],
    ['workout', 'Set 2 of 3'],
    ['diet', 'Weekly plan'],
    ['progress', 'Add progress'],
    ['progress?view=photos', 'Add this week'],
    ['transformation', 'Milestones'],
    ['food-preferences', 'Never suggest'],
    ['setup?mode=edit', 'Physique goal'],
  ]) {
    test(`${path} fits a small phone`, async ({ context, page }) => {
      await page.setViewportSize(SMALL_PHONE);
      await openSignedIn(context, page, `/fitness/${path}`, {
        responses: FITNESS_RESPONSES,
      });
      await expect(page.getByText(text, { exact: true })).toBeVisible();
      await expect(bottomNav(page)).toBeVisible();

      const cutOff = await page.evaluate(() =>
        [...document.querySelectorAll('[data-fitness-scroll] *')]
          .filter((el) => el.checkVisibility() && !el.closest('.overflow-x-auto'))
          .filter((el) => el.getBoundingClientRect().right > window.innerWidth)
          .map((el) => el.textContent?.trim().slice(0, 40)),
      );
      expect(cutOff).toEqual([]);
    });
  }

  test('setup collects every answer and sends it', async ({ context, page }) => {
    const responses = { ...FITNESS_RESPONSES };
    delete responses['/api/fitness/profile'];
    await openSignedIn(context, page, '/fitness/setup', {
      fitnessSetupDone: false,
      responses,
    });
    const sent = captureWrite(page, '/api/fitness/profile', FITNESS_PROFILE);

    await button(page, 'Get started').click();
    await button(page, 'Next').click();
    await expect(page.getByText('Age is required')).toBeVisible();
    await button(page, 'Male').click();
    await page.getByLabel('Age').fill('28');
    await expect(page.getByText('Age is required')).toBeHidden();
    await page.getByLabel('Height (cm)').fill('178');
    await page.getByLabel('Weight').fill('76.5');
    await button(page, 'Next').click();
    await button(page, /Moderate/).click();
    await button(page, 'Next').click();
    await button(page, /Athletic/).click();
    await button(page, 'Next').click();
    await button(page, 'Vegetarian').click();
    await button(page, 'Intermediate').click();
    await button(page, '4').click();
    await button(page, 'Next').click();
    await button(page, 'Shellfish').click();
    await button(page, 'Next').click();

    // A change from the review comes straight back to it.
    await button(page, 'Edit activity').click();
    await button(page, /Light/).click();
    await button(page, 'Review and save').click();
    await button(page, 'Generate my plan').click();

    expect(await sent).toMatchObject({
      age: 28,
      gender: 'male',
      heightCm: 178,
      weightKg: 76.5,
      activityLevel: 'light',
      physiqueGoalId: 'athletic',
      dietType: 'vegetarian',
      workoutExperience: 'intermediate',
      workoutDaysPerWeek: 4,
      allergies: 'Shellfish',
    });
    await expect(page.getByText('Your plan is ready.')).toBeVisible();
  });

  test('editing one profile answer can be undone, and the bar comes back', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/setup?mode=edit', {
      responses: FITNESS_RESPONSES,
    });
    await button(page, 'Edit diet type').click();
    await expect(bottomNav(page)).toBeHidden();
    await button(page, 'Vegan').click();
    await button(page, 'Back').click();
    await expect(page.getByText('Vegetarian')).toBeVisible();
    await expect(bottomNav(page)).toBeVisible();
  });

  test('food preferences save both sections', async ({ context, page }) => {
    await openSignedIn(context, page, '/fitness/food-preferences', {
      responses: FITNESS_RESPONSES,
    });
    const foods = captureWrite(page, '/api/food-preferences', {});
    const setup = captureWrite(page, '/api/nutrition-preferences', {});

    await button(page, 'Favourite Home paneer curry').click();
    await button(page, 'Never suggest Banana').click();
    await button(page, 'Meal setup').click();
    await button(page, '5').click();
    await button(page, 'Save preferences').click();

    expect(await foods).toMatchObject({
      favorites: ['paneer', 'oats', 'curry'],
      restricted: ['peanuts', 'banana'],
      available: [],
    });
    expect(await setup).toMatchObject({ mealsPerDay: 5 });
  });

  test('progress saves only the filled fields', async ({ context, page }) => {
    await openSignedIn(context, page, '/fitness/progress', {
      responses: FITNESS_RESPONSES,
    });
    const sent = captureWrite(page, '/api/progress', { id: 'new' });
    await button(page, 'Add progress').click();
    await expect(button(page, 'Save progress')).toBeDisabled();
    await page.getByLabel('Weight (kg)').fill('74.2');
    await button(page, 'Save progress').click();
    expect(await sent).toMatchObject({ weightKg: 74.2 });
    expect(await sent).not.toHaveProperty('waistCm');
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('today logs the next meal, and it can be undone', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/dashboard', {
      responses: FITNESS_RESPONSES,
    });
    const nextWrite = (part: string) =>
      page.waitForRequest(
        (item) => item.method() === 'POST' && item.url().includes(part),
      );

    const ate = nextWrite('/meals/');
    await button(page, 'Ate it').click();
    expect(new URL((await ate).url()).pathname).toMatch(/\/meal-3\/complete$/);

    await page.getByRole('button', { name: 'Breakfast done' }).click();
    const undo = nextWrite('/meals/');
    await button(page, 'Undo breakfast').click();
    expect(new URL((await undo).url()).pathname).toMatch(/\/meal-1\/undo$/);
  });

  test('a meal with two foods logs both and says when one fails', async ({
    context,
    page,
  }) => {
    const plan = FITNESS_RESPONSES['/api/meal-plans/today'] as {
      meals: { id: string; type: string }[];
    };
    const snack = plan.meals.find(({ type }) => type === 'snack')!;
    await openSignedIn(context, page, '/fitness/dashboard', {
      responses: {
        ...FITNESS_RESPONSES,
        '/api/meal-plans/today': {
          ...plan,
          meals: [snack, { ...snack, id: 'meal-3b', name: 'Green tea' }],
        },
        // The second food has no answer, so it fails.
        '/api/meals/meal-3/complete': { id: 'meal-3' },
      },
    });
    await expect(page.getByText('Roasted chana, Green tea')).toBeVisible();
    const second = page.waitForRequest('**/api/meals/meal-3b/complete');
    await button(page, 'Ate it').click();
    await second;
    await expect(page.getByText(/^Saved 1 of 2 foods\./)).toBeVisible();
  });

  test('today adds water and opens the swap sheet', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/dashboard', {
      responses: FITNESS_RESPONSES,
    });
    const water = page.waitForRequest(
      (item) => item.method() === 'POST' && item.url().includes('/hydration'),
    );
    await button(page, 'Add 250 ml').click();
    expect((await water).postDataJSON()).toMatchObject({ amountMl: 250 });

    await button(page, 'Swap').click();
    await expect(
      page.getByRole('dialog', { name: 'What did you eat for snack?' }),
    ).toBeVisible();
  });

  test('a meal can be marked as eaten', async ({ context, page }) => {
    await openSignedIn(context, page, '/fitness/meals', {
      responses: FITNESS_RESPONSES,
    });
    const request = page.waitForRequest(
      (item) => item.method() !== 'GET' && item.url().includes('/meal-3/'),
    );
    await button(page, 'Ate it').first().click();
    expect(new URL((await request).url()).pathname).toMatch(/\/complete$/);
  });

  test('training logs a set with the steppers, then rests', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/workout', {
      responses: {
        ...FITNESS_RESPONSES,
        '/api/workouts/exercises/ex-2/set': { id: 'ex-2-set-2' },
      },
    });
    const player = page.getByRole('region', { name: 'Current exercise' });
    await expect(player).toContainText('Incline dumbbell press');
    await button(page, 'More weight').click();
    await button(page, 'Less reps').click();
    const sent = page.waitForRequest(
      (item) => item.method() === 'POST' && item.url().endsWith('/ex-2/set'),
    );
    await button(page, 'Log set 2').click();
    expect((await sent).postDataJSON()).toMatchObject({ weight: 42.5, reps: 9 });

    const rest = page.getByRole('region', { name: 'Rest' });
    await expect(rest).toContainText(/1:(30|2\d)/);
    await button(page, 'Add 15 s').click();
    await expect(rest).toContainText(/1:(4\d|3\d)/);
    await button(page, 'Skip rest').click();
    await expect(button(page, 'More weight')).toBeVisible();
  });

  test('training moves between exercises and corrects a set', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/workout', {
      responses: {
        ...FITNESS_RESPONSES,
        '/api/workouts/exercises/ex-2/complete': { id: 'ex-2' },
      },
    });
    const player = page.getByRole('region', { name: 'Current exercise' });
    await button(page, /^Bench press/).click();
    await expect(player).toContainText('Done');

    await button(page, 'Edit set 2, 40 kg × 10').click();
    await page.getByLabel('Reps', { exact: true }).fill('12');
    const change = page.waitForRequest((item) =>
      item.url().endsWith('/ex-1/set/ex-1-set-2'),
    );
    await button(page, 'Save').click();
    expect((await change).postDataJSON()).toMatchObject({ reps: 12, weight: 40 });
    await button(page, 'Close').click();

    await button(page, 'Next exercise').click();
    await expect(player).toContainText('Incline dumbbell press');
    await button(page, 'Exercise done').click();
    await expect(player).toContainText('Cable fly');
  });

  test('training shows how to do an exercise and last time', async ({
    context,
    page,
  }) => {
    await page.route('https://cdn.algoarena.co.in/**', (route) =>
      route.fulfill({ path: 'public/fitness/goals/fat-loss.jpg' }),
    );
    await openSignedIn(context, page, '/fitness/workout', {
      responses: {
        ...FITNESS_RESPONSES,
        '/api/workouts/sessions/history': {
          items: [
            { id: 's1', label: 'Upper body', date: '2026-12-20', volumeKg: 2400 },
          ],
        },
      },
    });
    await expect(page.getByText('Against last time')).toBeVisible();
    await expect(page.getByText('2.4 t')).toBeVisible();
    await button(page, 'See how to do Incline dumbbell press').click();
    await expect(
      page.getByRole('img', { name: 'Incline dumbbell press movement' }),
    ).toBeVisible();
  });

  test('the coach fills the screen and answers', async ({ context, page }) => {
    await openSignedIn(context, page, '/fitness/meals', {
      responses: FITNESS_RESPONSES,
    });
    await button(page, 'Ask AI').click();
    await expect(bottomNav(page)).toBeHidden();
    await page.getByLabel('Message', { exact: true }).fill('Travel protein?');
    await button(page, 'Send message').click();
    await expect(page.getByText('two servings')).toBeVisible();
    await button(page, 'Close coach').click();
    await expect(bottomNav(page)).toBeVisible();
  });
});

const SATTU_PARATHA = {
  source: 'ai',
  quantity: 3,
  note: 'Medium size with 1 tsp oil',
  food: {
    name: 'Sattu Paratha',
    category: 'breakfast',
    dietType: 'vegetarian',
    servingSize: '1 piece (90 g)',
    servingAmount: 1,
    servingUnit: 'piece',
    calories: 250,
    protein: 8,
    carbs: 36,
    fats: 8,
  },
};

for (const [name, viewport] of [
  ['small phone', SMALL_PHONE],
  ['desktop', DESKTOP],
] as const) {
  test(`something else eaten is estimated, checked and saved on a ${name}`, async ({
    context,
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openSignedIn(context, page, '/fitness/meals', {
      responses: {
        ...FITNESS_RESPONSES,
        '/api/foods/look-up': SATTU_PARATHA,
        '/api/foods/photos': [],
      },
    });
    const food = captureWrite(page, '/api/foods/custom', {
      ...SATTU_PARATHA.food,
      id: 'sattu',
    });
    const replaced = captureWrite(page, '/api/meals/meal-3/replace', {});

    await button(page, /ate something else/i).first().click();
    const sheet = page.getByRole('dialog');
    await sheet.getByLabel('What did you eat?').fill('3 sattu ke parathe');
    await sheet.getByLabel('What did you eat?').press('Enter');
    await expect(sheet.getByText('AI estimate')).toBeVisible();
    await expect(sheet.getByText('No free photo found.')).toBeVisible();
    await expect(sheet.getByText(/750 kcal/)).toBeVisible();
    expect(await cutOffTexts(page)).toEqual([]);
    await button(page, 'Save meal').click();

    expect(await food).toMatchObject({ name: 'Sattu Paratha', calories: 250 });
    expect(await replaced).toEqual({
      foodId: 'sattu',
      quantity: 3,
      skipRest: false,
    });
    await expect(sheet).toBeHidden();
  });
}

test('desktop keeps its own fitness pages', async ({ context, page }) => {
  await page.setViewportSize(DESKTOP);
  await openSignedIn(context, page, '/fitness/food-preferences', {
    responses: FITNESS_RESPONSES,
  });
  await expect(
    page.getByRole('heading', { name: 'Nutrition Preferences' }).first(),
  ).toBeVisible();
  await expect(button(page, 'Save & Continue')).toBeVisible();
  await expect(bottomNav(page)).toBeHidden();
});
