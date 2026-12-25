import type { BrowserContext, Page } from '@playwright/test';

/** An unsigned token. The app only reads the expiry; the API is mocked. */
function fakeToken() {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return `${encode({ alg: 'none' })}.${encode({ email: 'test@example.com', exp })}.test`;
}

const FITNESS_PROFILE = '/api/fitness/profile';

const RESPONSES: Record<string, unknown> = {
  '/api/profile': { name: 'Test User', email: 'test@example.com' },
  [FITNESS_PROFILE]: { id: 'test-profile', onboardingCompleted: true },
};

/** Signs in with a fake session and answers every API call locally. */
export async function openSignedIn(
  context: BrowserContext,
  page: Page,
  path: string,
  /** Fitness pages and setup redirect to each other based on this. */
  { fitnessSetupDone = true } = {},
) {
  const url = 'http://localhost:3055';
  await context.addCookies([
    { name: 'accessToken', value: fakeToken(), url },
    { name: 'refreshToken', value: fakeToken(), url },
  ]);
  await page.route('**/api/**', (route) => {
    const { pathname } = new URL(route.request().url());
    const missing = pathname === FITNESS_PROFILE && !fitnessSetupDone;
    const body = missing ? undefined : RESPONSES[pathname];
    return route.fulfill(
      body
        ? { json: { success: true, data: body } }
        : { status: 404, json: { message: 'Not found' } },
    );
  });
  // Avatars come from another site; tests stay offline.
  await page.route('https://api.dicebear.com/**', (route) => route.abort());
  await page.goto(path);
}
