import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import {
  BEFORE_RESPONSES,
  DONE_RESPONSES,
  FITNESS_PROFILE,
  FITNESS_RESPONSES,
  HANG_RESPONSES,
  MOVED_RESPONSES,
  PHOTO_CHECK,
  photoResponses,
  REST_DAY_RESPONSES,
} from './fitnessData';
import { cutOffTexts, openSignedIn, recordWrites } from './shell';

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

const captureAndFail = (page: Page, path: string) =>
  page.route(`**${path}`, (route) =>
    route.fulfill({
      status: 400,
      json: { success: false, message: 'No plan fits' },
    }),
  );

test.describe('phone', () => {
  test.use({ viewport: PHONE });

  for (const [path, text] of [
    ['dashboard', 'Snack is next'],
    ['meals', 'Add a meal you ate'],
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
    await expect(page.getByText('Choose where you train')).toBeVisible();
    await button(page, 'Home').click();
    await button(page, 'Dumbbells').click();
    await button(page, 'Bench').click();
    await button(page, 'Dip bars').click();
    await button(page, 'Curl rod').click();
    await button(page, 'Running machine').click();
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
      workoutMode: 'home',
      equipmentAvailable: [
        'dumbbells',
        'bench',
        'dip_bars',
        'curl_rod',
        'treadmill',
      ],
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

  test('today shows the next step without scrolling on a 375 x 812 phone', async ({
    context,
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await openSignedIn(context, page, '/fitness/dashboard', {
      responses: FITNESS_RESPONSES,
    });
    const ate = (await button(page, 'Ate it').boundingBox())!;
    const area = (await page
      .locator('[data-fitness-scroll]:visible')
      .boundingBox())!;
    expect(ate.y + ate.height).toBeLessThanOrEqual(area.y + area.height);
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

  for (const [name, viewport] of [
    ['small phone', SMALL_PHONE],
    ['phone', PHONE],
    ['tablet', { width: 820, height: 1180 }],
  ] as const) {
    test(`training fills a ${name} and keeps its button in view`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize(viewport);
      await openSignedIn(context, page, '/fitness/workout', {
        responses: {
          ...FITNESS_RESPONSES,
          '/api/workouts/exercises/ex-2/set': { id: 'ex-2-set-2' },
        },
      });
      const sideways = () =>
        page
          .locator('[data-phone-fullscreen] > .overflow-y-auto')
          .evaluate((el) => el.scrollWidth - el.clientWidth);
      await expect(button(page, 'Log 40 kg × 10')).toBeInViewport({ ratio: 1 });
      await expect(button(page, 'More weight')).toBeInViewport({ ratio: 1 });
      await expect(bottomNav(page)).toBeHidden();
      expect(await sideways()).toBe(0);
      await button(page, 'Log 40 kg × 10').click();
      await expect(button(page, 'Start set 2')).toBeInViewport({ ratio: 1 });
      expect(await sideways()).toBe(0);
    });
  }

  test('training logs a set with the buttons, then rests', async ({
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
    await expect(player).toContainText('Set 2 of 3');
    await button(page, 'More weight').click();
    await button(page, 'Less reps').click();
    const sent = page.waitForRequest(
      (item) => item.method() === 'POST' && item.url().endsWith('/ex-2/set'),
    );
    await button(page, 'Log 42.5 kg × 9').click();
    expect((await sent).postDataJSON()).toMatchObject({ weight: 42.5, reps: 9 });

    const rest = page.getByRole('region', { name: 'Rest' });
    await expect(rest).toContainText(/1:(30|2\d)/);
    await button(page, 'Add 15 s').click();
    await expect(rest).toContainText(/1:(4\d|3\d)/);
    await button(page, /^Start set/).click();
    await expect(button(page, 'More weight')).toBeVisible();
  });

  test('training logs a hold in seconds', async ({ context, page }) => {
    await openSignedIn(context, page, '/fitness/workout', {
      responses: HANG_RESPONSES,
    });
    await expect(page.getByLabel('Seconds')).toHaveValue('20');
    await expect(page.getByLabel('Weight in kg')).toBeHidden();
    await button(page, 'More time').click();
    const sent = page.waitForRequest(
      (item) => item.method() === 'POST' && item.url().endsWith('/ex-1/set'),
    );
    await button(page, 'Log 25 sec').click();
    expect((await sent).postDataJSON()).toMatchObject({ weight: 0, reps: 25 });
  });

  test('training sets the weight by dragging or typing', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/workout', {
      responses: FITNESS_RESPONSES,
    });
    const weight = page.getByLabel('Weight in kg');
    await expect(weight).toHaveValue('40');
    const ruler = (await page.locator('[data-ruler]').first().boundingBox())!;
    const x = ruler.x + ruler.width / 2;
    const y = ruler.y + ruler.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 42, y, { steps: 6 });
    await page.mouse.up();
    await expect(weight).toHaveValue('47.5');

    // A weight between two lines stays as typed.
    await weight.fill('41.3');
    await page.waitForTimeout(400);
    await expect(weight).toHaveValue('41.3');
    await expect(button(page, 'Log 41.3 kg × 10')).toBeVisible();
  });

  test('training keeps hold of the ruler when a finger pauses', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/workout', {
      responses: FITNESS_RESPONSES,
    });
    const weight = page.getByLabel('Weight in kg');
    await expect(weight).toHaveValue('40');
    const ruler = (await page.locator('[data-ruler]').first().boundingBox())!;
    const x = ruler.x + ruler.width / 2;
    const y = ruler.y + ruler.height / 2;
    // Real touches, so that the browser does the scrolling.
    const client = await context.newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', by = 0) =>
      client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: x - by, y }],
      });
    await touch('touchStart');
    for (const by of [15, 30, 45, 60]) await touch('touchMove', by);
    await expect(weight).not.toHaveValue('40');
    await page.waitForTimeout(500);
    const atPause = Number(await weight.inputValue());
    for (const by of [75, 90, 105, 120]) await touch('touchMove', by);
    await touch('touchEnd');
    await expect
      .poll(async () => Number(await weight.inputValue()))
      .toBeGreaterThan(atPause + 5);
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
    await button(page, 'All exercises').click();
    await button(page, /^Bench press/).click();
    await expect(player).toContainText('Done');

    await button(page, 'Edit set 2, 40 × 10, Done').click();
    await page
      .getByRole('dialog')
      .getByLabel('Reps', { exact: true })
      .fill('12');
    const change = page.waitForRequest((item) =>
      item.url().endsWith('/ex-1/set/ex-1-set-2'),
    );
    await button(page, 'Save').click();
    expect((await change).postDataJSON()).toMatchObject({ reps: 12, weight: 40 });
    await button(page, 'Close').click();

    await button(page, 'Next exercise').click();
    await expect(player).toContainText('Incline dumbbell press');
    await button(page, 'All exercises').click();
    await button(page, 'Exercise done').click();
    const rest = page.getByRole('region', { name: 'Rest' });
    await expect(rest).toContainText('Cable fly');
    await button(page, 'Start set 1').click();
    await expect(player).toContainText('Cable fly');
  });

  test('training rests once after the last set of an exercise', async ({
    context,
    page,
  }) => {
    const day = FITNESS_RESPONSES['/api/workouts/today'] as {
      exercises: { id: string; loggedSets: { id: string }[] }[];
    };
    const twoSets = day.exercises.map((item) =>
      item.id === 'ex-2'
        ? {
            ...item,
            loggedSets: [1, 2, 3].map((number) => ({
              ...item.loggedSets[0],
              id: `ex-2-set-${number}`,
              setNumber: number,
            })),
          }
        : item,
    );
    const session = FITNESS_RESPONSES['/api/workouts/session/active'] as object;
    await openSignedIn(context, page, '/fitness/workout', {
      responses: {
        ...FITNESS_RESPONSES,
        '/api/workouts/today': { ...day, exercises: twoSets },
        '/api/workouts/session/active': { ...session, exercises: twoSets },
        '/api/workouts/session/session-1': { ...session, exercises: twoSets },
        '/api/workouts/exercises/ex-2/complete': { id: 'ex-2' },
      },
    });
    const player = page.getByRole('region', { name: 'Current exercise' });
    await expect(player).toContainText('All sets logged');
    await button(page, 'Extra set').click();
    await expect(button(page, 'Log 40 kg × 10')).toBeVisible();
    await page.reload();
    await button(page, 'Next exercise').click();
    await expect(page.getByRole('region', { name: 'Rest' })).toContainText(
      'Next: set 1 of 3',
    );
  });

  for (const viewport of [SMALL_PHONE, { width: 820, height: 1180 }]) {
    test(`a rest day at ${viewport.width} shows the week, and any workout can still start`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize(viewport);
      await openSignedIn(context, page, '/fitness/workout', {
        responses: REST_DAY_RESPONSES,
      });
      await expect(page.getByText('Rest day', { exact: true })).toBeVisible();
      await expect(page.getByText(/Next is Push tomorrow\./)).toBeVisible();
      expect(await cutOffTexts(page)).toEqual([]);

      await button(page, /^Pull/).click();
      await expect(page.getByText('Pull move 1')).toBeVisible();
      await button(page, 'Back to rest day').click();
      await button(page, /^Legs/).click();
      const start = captureWrite(page, '/api/workouts/session/start', null);
      await button(page, 'Start workout').click();
      expect(await start).toEqual({ workoutPlanDayId: 'day-2' });
    });
  }

  test('today does not ask for a workout on a rest day', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/dashboard', {
      responses: REST_DAY_RESPONSES,
    });
    await expect(
      page.getByRole('region', { name: "Today's score" }),
    ).toContainText('Rest');
    await expect(page.getByText('To do', { exact: true })).toBeHidden();
  });

  /** Opens the last step of editing the profile. */
  async function openProfileReview(context: BrowserContext, page: Page) {
    await openSignedIn(context, page, '/fitness/setup?mode=edit', {
      responses: REST_DAY_RESPONSES,
    });
    await button(page, 'Edit diet type').click();
    await button(page, 'Running machine').click();
    await button(page, 'Review and save').click();
  }

  const newPlanSwitch = (page: Page) =>
    page.getByRole('switch', { name: /Make a new workout plan/ });

  test('saving the profile can also replace the workouts', async ({
    context,
    page,
  }) => {
    await openProfileReview(context, page);
    await expect(newPlanSwitch(page)).not.toBeChecked();
    await page.getByText('Make a new workout plan').click();
    await expect(newPlanSwitch(page)).toBeChecked();

    const order: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'GET') return;
      if (/fitness\/profile|generate-ai/.test(request.url())) {
        order.push(request.url().split('/').pop()!);
      }
    });
    const saved = captureWrite(page, '/api/fitness/profile', FITNESS_PROFILE);
    void captureWrite(page, '/api/workouts/generate-ai', {
      id: 'workout-2',
      status: 'active',
      days: [],
    });
    await button(page, 'Generate my plan').click();
    await expect(page.getByText('up to a minute')).toBeVisible();
    expect(await saved).toMatchObject({
      equipmentAvailable: expect.arrayContaining(['treadmill']),
    });
    await expect(
      page.getByText('Profile saved and new workout plan made.'),
    ).toBeVisible();
    // The plan is made from the saved answers, so they go first.
    expect(order).toEqual(['profile', 'generate-ai']);
  });

  test('saving the profile keeps the workouts unless asked', async ({
    context,
    page,
  }) => {
    await openProfileReview(context, page);
    let made = false;
    await page.route('**/api/workouts/generate-ai', (route) => {
      made = true;
      return route.abort();
    });
    void captureWrite(page, '/api/fitness/profile', FITNESS_PROFILE);
    await button(page, 'Generate my plan').click();
    await expect(page.getByText('Your plan is ready.')).toBeVisible();
    expect(made).toBe(false);
  });

  test('a profile is still saved when the new workouts fail', async ({
    context,
    page,
  }) => {
    await openProfileReview(context, page);
    await page.getByText('Make a new workout plan').click();
    void captureWrite(page, '/api/fitness/profile', FITNESS_PROFILE);
    await captureAndFail(page, '/api/workouts/generate-ai');
    await button(page, 'Generate my plan').click();
    await expect(
      page.getByText(/Profile saved, but your workouts did not change/),
    ).toBeVisible();
  });

  test('a new workout plan follows the equipment, and leaves meals alone', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/workout', {
      responses: REST_DAY_RESPONSES,
    });
    await button(page, 'New plan').click();
    const sheet = page.getByRole('dialog', { name: 'New workout plan' });
    await expect(sheet).toContainText('workout history and your meals stay');
    await expect(button(page, 'Dumbbells')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await button(page, 'Kettlebell').click();
    await sheet.getByRole('button', { name: '3', exact: true }).click();

    const saved = captureWrite(page, '/api/fitness/profile', FITNESS_PROFILE);
    const made = captureWrite(page, '/api/workouts/generate-ai', {
      id: 'workout-2',
      status: 'active',
      days: [],
    });
    await button(page, 'Replace my plan').click();
    // Exactly this: `onboardingCompleted` would also replace the meal plan.
    expect(await saved).toEqual({
      workoutDaysPerWeek: 3,
      workoutMode: 'home',
      equipmentAvailable: ['dumbbells', 'kettlebell'],
    });
    await made;
    await expect(sheet).toBeHidden();
  });

  /** Today's workout with these exercises, as the server sends them. */
  const withExercises = (...items: [name: string, imageUrl: string | null][]) => {
    const today = BEFORE_RESPONSES['/api/workouts/today'] as {
      workoutPlanDay: object;
    };
    return {
      ...BEFORE_RESPONSES,
      '/api/workouts/today': {
        ...today,
        workoutPlanDay: {
          ...today.workoutPlanDay,
          exercises: items.map(([name, imageUrl], index) => ({
            id: `how-${index}`,
            name,
            imageUrl,
            sets: 3,
            reps: '10-15',
            restSeconds: 60,
            sortOrder: index,
          })),
        },
      },
    };
  };

  for (const viewport of [SMALL_PHONE, PHONE, { width: 820, height: 1180 }]) {
    test(`every exercise shows its movement and steps at ${viewport.width}`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize(viewport);
      const clips = 'https://cdn.algoarena.co.in/catalog/workout-gifs/v2';
      const asked: string[] = [];
      await page.route(`${clips}/**`, (route) => {
        asked.push(route.request().url());
        return route.fulfill({ status: 404 });
      });
      await openSignedIn(context, page, '/fitness/workout', {
        responses: withExercises(
          ['Jump Squats', null],
          ['Calf Raises', `${clips}/calf-raises.gif`],
          // A gym machine has no drawing, and this clip does not load.
          ['Leg Press', `${clips}/leg-press.gif`],
        ),
      });
      for (const [name, step] of [
        ['Jump Squats', 'Jump straight up'],
        ['Calf Raises', 'Your toes stay on the floor'],
      ]) {
        await button(page, new RegExp(`of 3 ${name}`)).click();
        const sheet = page.getByRole('dialog', { name });
        await expect(
          sheet.getByRole('list', { name: `How to do ${name}` }),
        ).toContainText(step);
        const movement = sheet.getByRole('img', { name: `${name} movement` });
        await expect(movement).toBeVisible();
        const before = await movement.innerHTML();
        await expect.poll(() => movement.innerHTML()).not.toBe(before);
        expect(await cutOffTexts(page)).toEqual([]);
        await sheet.getByRole('button', { name: 'Close' }).click();
      }
      await button(page, /of 3 Leg Press/).click();
      const sheet = page.getByRole('dialog', { name: 'Leg Press' });
      await expect(sheet).toContainText('Target');
      await expect(sheet.locator('img')).toHaveCount(0);
      expect([...new Set(asked)]).toEqual([`${clips}/leg-press.gif`]);
    });
  }

  /** A server with a plan in which one exercise can be swapped. */
  function swapServer(base: Record<string, unknown>, itemId: string) {
    let isSwapped = false;
    const swapIn = (value: unknown): unknown => {
      if (Array.isArray(value)) return value.map(swapIn);
      if (!value || typeof value !== 'object') return value;
      const record = value as Record<string, unknown>;
      if (record.id === itemId) {
        return { ...record, id: 'new', name: 'Decline Sit Ups', targetReps: '12' };
      }
      return Object.fromEntries(
        Object.entries(record).map(([key, item]) => [key, swapIn(item)]),
      );
    };
    const live = (path: string) => () =>
      isSwapped ? swapIn(base[path]) : base[path];
    const paths = ['today', 'active', 'session/active'].map(
      (name) => `/api/workouts/${name}`,
    );
    return {
      ...base,
      ...Object.fromEntries(
        paths.filter((path) => base[path]).map((path) => [path, live(path)]),
      ),
      [`/api/workouts/items/${itemId}/swaps`]: [
        { name: 'Crunches', equipment: [], imageUrl: null },
        { name: 'Decline Sit Ups', equipment: ['bench'], imageUrl: null },
        {
          name: 'Resistance Band Triceps Extension',
          equipment: ['resistance_bands'],
          imageUrl: null,
        },
      ],
      [`/api/workouts/items/${itemId}`]: () => {
        isSwapped = true;
        return {
          id: 'new',
          sets: 3,
          reps: '12',
          restSeconds: 45,
          sortOrder: 1,
          exercise: { name: 'Decline Sit Ups', muscleGroup: 'Core' },
        };
      },
    };
  }

  const pickSwap = async (page: Page) => {
    const sheet = page.getByRole('dialog', { name: 'Swap exercise' });
    await expect(sheet.getByRole('button', { name: 'Swap' })).toBeDisabled();
    await sheet.getByRole('button', { name: /Decline Sit Ups Bench/ }).click();
    await sheet.getByRole('button', { name: 'Swap', exact: true }).click();
    await expect(sheet).toBeHidden();
  };

  for (const viewport of [SMALL_PHONE, PHONE, { width: 820, height: 1180 }]) {
    test(`an exercise can be swapped in Train at ${viewport.width}, and the profile shows it`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize(viewport);
      await openSignedIn(context, page, '/fitness/workout', {
        responses: swapServer(BEFORE_RESPONSES, 'ex-2-1'),
      });
      const writes = recordWrites(page);
      await button(page, 'Swap Legs move 1').click();
      await expect(
        button(page, /Resistance Band Triceps Extension/),
      ).toBeVisible();
      expect(await cutOffTexts(page)).toEqual([]);
      await pickSwap(page);
      expect(writes).toEqual([
        {
          call: 'PATCH /api/workouts/items/ex-2-1',
          body: { exerciseName: 'Decline Sit Ups' },
        },
      ]);
      await expect(button(page, 'Swap Decline Sit Ups')).toBeVisible();
      await expect(button(page, 'Swap Legs move 1')).toHaveCount(0);

      await page.goto('/fitness/setup?mode=edit');
      await button(page, /Day 2 Legs/).click();
      await expect(
        page.getByRole('dialog', { name: 'Legs' }),
      ).toContainText('Decline Sit Ups');
    });
  }

  test('an exercise can be swapped in the profile, and Train shows it', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/setup?mode=edit', {
      responses: swapServer(BEFORE_RESPONSES, 'ex-2-1'),
    });
    await button(page, /Day 2 Legs/).click();
    await button(page, 'Swap Legs move 1').click();
    await pickSwap(page);
    const day = page.getByRole('dialog', { name: 'Legs' });
    await expect(day).toContainText('Decline Sit Ups');
    await expect(day).not.toContainText('Legs move 1');
    await day.getByRole('button', { name: 'Close' }).click();
    // Without a reload, from the same data.
    await bottomNav(page).getByRole('link', { name: 'Train' }).click();
    await expect(button(page, 'Swap Decline Sit Ups')).toBeVisible();
  });

  test('a running workout swaps only what has no sets yet', async ({
    context,
    page,
  }) => {
    const responses = swapServer(FITNESS_RESPONSES, 'ex-3');
    await openSignedIn(context, page, '/fitness/workout', { responses });
    const open = () => button(page, 'All exercises').click();
    await open();
    const sheet = page.getByRole('dialog', { name: 'Exercises' });
    await expect(button(page, 'Exercise done')).toBeVisible();
    await expect(
      sheet.getByRole('button', { name: 'Swap', exact: true }),
    ).toHaveCount(0);
    await sheet.getByRole('list').getByRole('button').nth(2).click();
    await open();
    await sheet.getByRole('button', { name: 'Swap', exact: true }).click();
    await pickSwap(page);
    // The new exercise is on screen, ready for its first set.
    await expect(
      page.getByRole('heading', { name: 'Decline Sit Ups' }),
    ).toBeVisible();
  });

  test('a swap that fails keeps the choice open', async ({ context, page }) => {
    await openSignedIn(context, page, '/fitness/workout', {
      responses: swapServer(BEFORE_RESPONSES, 'ex-2-1'),
    });
    await captureAndFail(page, '/api/workouts/items/ex-2-1');
    await button(page, 'Swap Legs move 1').click();
    const sheet = page.getByRole('dialog', { name: 'Swap exercise' });
    await sheet.getByRole('button', { name: /Crunches/ }).click();
    await sheet.getByRole('button', { name: 'Swap', exact: true }).click();
    await expect(page.getByText('No plan fits')).toBeVisible();
    await expect(
      sheet.getByRole('button', { name: 'Swap', exact: true }),
    ).toBeEnabled();
  });

  test('a new workout plan that fails keeps the choices open', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/workout', {
      responses: REST_DAY_RESPONSES,
    });
    await button(page, 'New plan').click();
    await captureAndFail(page, '/api/workouts/generate-ai');
    void captureWrite(page, '/api/fitness/profile', FITNESS_PROFILE);
    await button(page, 'Replace my plan').click();
    await expect(page.getByText('No plan fits')).toBeVisible();
    await expect(button(page, 'Replace my plan')).toBeEnabled();
  });

  for (const viewport of [SMALL_PHONE, PHONE, { width: 820, height: 1180 }]) {
    test(`before a workout at ${viewport.width}, another one can be picked`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize(viewport);
      await openSignedIn(context, page, '/fitness/workout', {
        responses: BEFORE_RESPONSES,
      });
      await expect(button(page, 'Legs, today')).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await expect(button(page, 'Upper body, Monday, done')).toBeVisible();
      await expect(page.getByText(/2\.4 t last time/)).toBeVisible();
      await expect(button(page, /Legs move 1.*Last time.*37\.5 × 10/)).toBeVisible();
      await expect(button(page, 'Start workout')).toBeInViewport({ ratio: 1 });
      // The buttons do not cover the cards.
      const cards = (await page
        .getByRole('list', { name: 'Exercises' })
        .boundingBox())!;
      const start = (await button(page, 'Start workout').boundingBox())!;
      expect(start.y).toBeGreaterThanOrEqual(cards.y + cards.height);
      await expect(button(page, /^1 of 3\s*Legs move 1/)).toBeVisible();
      expect(await cutOffTexts(page)).toEqual([]);

      await button(page, 'Push, Friday').click();
      await expect(
        page.getByRole('heading', { name: 'Push', level: 1 }),
      ).toBeVisible();
      await button(page, /of 3 Push move 1/).click();
      await expect(page.getByRole('dialog')).toContainText('Target');
      await button(page, 'Close').click();
      const sent = captureWrite(page, '/api/workouts/session/start', null);
      await button(page, 'Start workout').click();
      expect(await sent).toEqual({ workoutPlanDayId: 'day-3' });
    });

    test(`a finished workout at ${viewport.width} is compared, saved and put away`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize(viewport);
      await openSignedIn(context, page, '/fitness/workout', {
        responses: DONE_RESPONSES,
      });
      const results = page.getByRole('list', { name: 'Results' });
      await expect(results).toContainText('+40 kg');
      await expect(results).toContainText('−1 rep');
      await expect(results).toContainText('+10 sec');
      await expect(results).toContainText('Skipped');
      await expect(results).toContainText('First time');
      await expect(
        page.getByText('76 kg more than last time, 2 of 3 improved'),
      ).toBeVisible();
      await expect(button(page, 'Save workout')).toBeInViewport({ ratio: 1 });
      expect(await cutOffTexts(page)).toEqual([]);

      // A set can still be corrected.
      await results.getByRole('button', { name: /Dead Hang/ }).click();
      await expect(button(page, /^Edit set 1, 30 sec/)).toBeVisible();
      await button(page, 'Continue').click();

      const session = DONE_RESPONSES['/api/workouts/session/session-1'] as object;
      const ended = {
        ...session,
        status: 'completed',
        endedAt: '2027-01-02T08:00:00Z',
      };
      await page.route('**/api/workouts/session/session-1', (route) =>
        route.fulfill({ json: { success: true, data: ended } }),
      );
      const saved = captureWrite(page, '/api/workouts/session/end', ended);
      await button(page, 'Save workout').click();
      await saved;
      await expect(page.getByText(/^Workout saved, 12 sets/)).toBeVisible();
      await button(page, 'Done').click();
      await expect(page.getByRole('region', { name: 'Start' })).toBeVisible();
    });
  }

  test('training can be left and picked up again', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/workout', {
      responses: FITNESS_RESPONSES,
    });
    await button(page, 'Leave this screen').click();
    await expect(bottomNav(page)).toBeVisible();
    await button(page, 'Back to it').click();
    await expect(bottomNav(page)).toBeHidden();
    await expect(button(page, 'Log 40 kg × 10')).toBeVisible();

    await button(page, 'All exercises').click();
    await button(page, 'Finish workout').click();
    await expect(
      page.getByRole('dialog', { name: 'Finish workout?' }),
    ).toBeVisible();
  });

  test('training shows how to do an exercise and last time', async ({
    context,
    page,
  }) => {
    await page.route('https://cdn.algoarena.co.in/**', (route) =>
      route.fulfill({ path: 'public/fitness/goals/fat-loss.jpg' }),
    );
    const set = (number: number, weightKg: number, reps: number) => ({
      id: `old-${number}`,
      setNumber: number,
      weightKg,
      reps,
      completed: true,
    });
    await openSignedIn(context, page, '/fitness/workout', {
      responses: {
        ...FITNESS_RESPONSES,
        '/api/workouts/sessions/history': {
          items: [
            {
              id: 's1',
              status: 'completed',
              completedAt: '2026-12-20T08:00:00Z',
              workoutPlanDay: { id: 'day-1', dayNumber: 1, title: 'Upper body' },
            },
          ],
        },
        '/api/workouts/session/s1': {
          sessionId: 's1',
          status: 'completed',
          completedAt: '2026-12-20T08:00:00Z',
          volumeKg: 2400,
          exercises: [
            {
              id: 'ex-2',
              name: 'Incline dumbbell press',
              sets: 3,
              reps: '8-10',
              loggedSets: [set(1, 37.5, 10), set(2, 37.5, 9), set(3, 35, 8)],
            },
          ],
        },
      },
    });
    const sets = page.getByRole('list', { name: 'Sets' });
    await expect(sets).toContainText('Beat last time');
    await expect(sets).toContainText('Last 37.5 × 9');
    await expect(sets).toContainText('Last 35 × 8');
    // The picture fills the room above the card.
    const picture = await page
      .locator('[data-movement="Incline dumbbell press"] > span')
      .boundingBox();
    expect(picture?.height).toBeGreaterThan(200);
    await button(page, 'See how to do Incline dumbbell press').click();
    await expect(
      page.getByRole('img', { name: 'Incline dumbbell press movement' }),
    ).toBeVisible();
    await button(page, 'Close').click();

    await button(page, 'Leave this screen').click();
    await button(page, 'Workout history').click();
    await expect(
      page.getByRole('dialog').getByText('Upper body'),
    ).toBeVisible();
  });

  test('eating half of a food, and skipping one, goes through its sheet', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/meals', {
      responses: {
        ...FITNESS_RESPONSES,
        '/api/meals/meal-3/partial': { id: 'meal-3' },
        '/api/meals/meal-3/skip': { id: 'meal-3' },
      },
    });
    await expect(page.getByText('860 kcal left to eat')).toBeVisible();
    const write = () =>
      page.waitForRequest(
        (item) => item.method() === 'POST' && item.url().includes('/meal-3/'),
      );
    await button(page, /^Roasted chana/).click();
    await button(page, '½').click();
    const half = write();
    await button(page, 'Save as eaten').click();
    expect((await half).postDataJSON()).toMatchObject({ consumedQuantity: 0.5 });
    await expect(page.getByRole('dialog')).toBeHidden();

    await button(page, /^Roasted chana/).click();
    const skip = write();
    await button(page, 'Skip it').click();
    expect(new URL((await skip).url()).pathname).toMatch(/\/skip$/);
  });

  test('eating opens on the next meal and shows other days', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/meals', {
      responses: FITNESS_RESPONSES,
    });
    await expect(page.getByRole('region', { name: 'Snack' })).toBeInViewport({
      ratio: 0.9,
    });
    const todayIndex = (new Date().getDay() + 6) % 7;
    await page
      .getByRole('group', { name: 'Day' })
      .getByRole('button')
      .nth(todayIndex === 0 ? 1 : 0)
      .click();
    await expect(
      page.getByText('You can log meals on the day itself.'),
    ).toBeVisible();
    await expect(button(page, 'Ate it')).toHaveCount(0);
  });

  test('the plan can be read week by week', async ({ context, page }) => {
    await openSignedIn(context, page, '/fitness/transformation', {
      responses: FITNESS_RESPONSES,
    });
    await expect(page.getByText('78 to 72 kg in 12 weeks')).toBeVisible();
    const plan = page.getByRole('region', { name: 'Your plan by week' });
    await expect(plan).toContainText('Week 5');
    await page.getByRole('button', { name: /^Week 8/ }).click();
    await expect(plan).toContainText('74 kg');
    await plan.getByRole('slider').fill('0');
    await expect(plan).toContainText('78 kg');
  });

  test('progress switches charts and saves a weigh-in', async ({
    context,
    page,
  }) => {
    await openSignedIn(context, page, '/fitness/progress', {
      responses: FITNESS_RESPONSES,
    });
    await expect(page.getByText('3.4 kg down in 4 weeks')).toBeVisible();
    await page.getByRole('button', { name: /^Waist/ }).click();
    await expect(
      page.getByRole('img', { name: 'Waist over time' }),
    ).toBeVisible();
    const sent = captureWrite(page, '/api/progress', { id: 'new' });
    await page.getByLabel('Weight today').fill('74.1');
    await button(page, 'Save weight').click();
    expect(await sent).toMatchObject({ weightKg: 74.1 });
  });

  for (const height of [812, 1180]) {
    test(`training reaches down to the bar at ${height}`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize({ width: height > 900 ? 820 : 375, height });
      const day = FITNESS_RESPONSES['/api/workouts/today'];
      await openSignedIn(context, page, '/fitness/workout', {
        responses: {
          ...FITNESS_RESPONSES,
          '/api/workouts/today': day,
          '/api/workouts/session/active': null,
        },
      });
      const start = page.getByRole('region', { name: 'Start' });
      await expect(start).toBeVisible();
      const box = (await start.boundingBox())!;
      const bar = (await bottomNav(page).boundingBox())!;
      expect(bar.y - (box.y + box.height)).toBeLessThan(60);
    });
  }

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

test('desktop has rest days and a new workout plan too', async ({
  context,
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await openSignedIn(context, page, '/fitness/workout', {
    responses: REST_DAY_RESPONSES,
  });
  await expect(page.getByText('Rest day', { exact: true })).toBeVisible();
  await button(page, 'New workout plan').click();
  await expect(button(page, 'Dumbbells')).toBeVisible();
  await button(page, 'Close').click();
  await button(page, /^Legs/).click();
  await expect(page.getByText('Legs move 1').first()).toBeVisible();
  await expect(button(page, 'Back to rest day')).toBeVisible();
});

for (const [name, viewport] of [
  ['phone', PHONE],
  ['small phone', SMALL_PHONE],
  ['iPad', { width: 820, height: 1180 }],
  ['desktop', DESKTOP],
] as const) {
  test(`photos are private and checked only when asked on ${name}`, async ({
    context,
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openSignedIn(context, page, '/fitness/progress?view=photos', {
      responses: photoResponses(),
    });
    let sent = '';
    await page.route('**/api/progress/photos/upload', (route) => {
      sent = route.request().postDataBuffer()?.toString('latin1') ?? '';
      return route.fulfill({ json: { success: true, data: { id: 'set-3' } } });
    });
    let checks = 0;
    await page.route('**/api/progress/photos/set-2/check', async (route) => {
      checks += 1;
      await page.route('**/api/progress/photos?*', (list) =>
        list.fulfill({
          json: {
            success: true,
            data: photoResponses(PHOTO_CHECK)['/api/progress/photos'],
          },
        }),
      );
      return route.fulfill({ json: { success: true, data: null } });
    });

    await expect(page.getByText(/sent to Google Gemini/)).toBeVisible();
    await expect(
      page.locator('img[src="/api/progress/photos/set-2/front"]').first(),
    ).toBeAttached();

    await page
      .locator('input[type=file]')
      .first()
      .setInputFiles('public/fitness/goals/fat-loss.jpg');
    await button(page, 'Save photo set').click();
    await expect(page.getByText('Progress photos saved.')).toBeVisible();
    expect(sent).toMatch(/name="front"; filename="fat-loss\.(webp|jpg)"/);
    expect(checks).toBe(0);

    await button(page, 'Analyse').click();
    const result = page.getByRole('region', { name: 'AI photo check' });
    await expect(result).toContainText('+0.7 kg');
    await expect(result).toContainText('Rounder at the sides.');
    await expect(result).toContainText('Train next');
    await expect(button(page, 'Analyse')).toBeHidden();
    expect(checks).toBe(1);
    expect(await cutOffTexts(page)).toEqual([]);
  });

  test(`a skipped workout is today's on ${name}`, async ({ context, page }) => {
    await page.setViewportSize(viewport);
    await openSignedIn(context, page, '/fitness/workout', {
      responses: MOVED_RESPONSES,
    });
    await expect(
      page.getByRole('heading', { name: 'Pull', level: 1 }),
    ).toBeVisible();
    await expect(page.getByText(/Moved from yesterday/)).toBeVisible();
    if (name === 'desktop') return;
    await expect(page.getByText('Saturday, skipped')).toBeAttached();
    await expect(button(page, 'Pull, today')).toBeVisible();
    expect(await cutOffTexts(page)).toEqual([]);
  });
}

test('three grainy photos fit in one upload', async ({ context, page }) => {
  await page.setViewportSize(PHONE);
  await openSignedIn(context, page, '/fitness/progress?view=photos', {
    responses: photoResponses(),
  });
  // Noise is the worst case for a compressed picture.
  const grainy = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1500;
    canvas.height = 2000;
    const draw = canvas.getContext('2d')!;
    const pixels = draw.createImageData(1500, 2000);
    for (let i = 0; i < pixels.data.length; i += 1) {
      pixels.data[i] = i % 4 === 3 ? 255 : 90 + Math.random() * 80;
    }
    draw.putImageData(pixels, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  });
  let size = 0;
  await page.route('**/api/progress/photos/upload', (route) => {
    size = route.request().postDataBuffer()?.length ?? 0;
    return route.fulfill({ json: { success: true, data: { id: 'set-3' } } });
  });
  for (const index of [0, 1, 2]) {
    await page.locator('input[type=file]').nth(index).setInputFiles({
      name: 'photo.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from(grainy, 'base64'),
    });
  }
  await button(page, 'Save photo set').click();
  await expect(page.getByText('Progress photos saved.')).toBeVisible();
  expect(size).toBeGreaterThan(100_000);
  expect(size).toBeLessThan(1_000_000);
});
