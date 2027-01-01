import type { BrowserContext, Page, Request } from '@playwright/test';

/** An unsigned token. The app only reads the expiry; the API is mocked. */
export function fakeToken() {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return `${encode({ alg: 'none' })}.${encode({ email: 'test@example.com', exp })}.test`;
}

const FITNESS_PROFILE = '/api/fitness/profile';

/** The coding service sends its data without the usual envelope. */
const PLAIN = /^\/api\/(code|questions|roadmaps|user-progress)(\/|$)/;

const RESPONSES: Record<string, unknown> = {
  '/api/profile': { name: 'Test User', email: 'test@example.com' },
  [FITNESS_PROFILE]: { id: 'test-profile', onboardingCompleted: true },
};

/** Signs in with a fake session and answers every API call locally. */
export async function openSignedIn(
  context: BrowserContext,
  page: Page,
  path: string,
  {
    fitnessSetupDone = true,
    responses = {},
  }: {
    /** Fitness pages and setup redirect to each other based on this. */
    fitnessSetupDone?: boolean;
    /** By path. A function gets the request, e.g. to tell GET from POST. */
    responses?: Record<string, unknown>;
  } = {},
) {
  const url = 'http://localhost:3055';
  await context.addCookies([
    { name: 'accessToken', value: fakeToken(), url },
    { name: 'refreshToken', value: fakeToken(), url },
  ]);
  await page.route('**/api/**', (route) => {
    const { pathname } = new URL(route.request().url());
    const missing = pathname === FITNESS_PROFILE && !fitnessSetupDone;
    const answer: unknown = { ...RESPONSES, ...responses }[pathname];
    const body: unknown = missing
      ? undefined
      : typeof answer === 'function'
        ? (answer as (request: Request) => unknown)(route.request())
        : answer;
    return route.fulfill(
      body
        ? { json: PLAIN.test(pathname) ? body : { success: true, data: body } }
        : { status: 404, json: { message: 'Not found' } },
    );
  });
  // Avatars come from another site; tests stay offline.
  await page.route('https://api.dicebear.com/**', (route) => route.abort());
  await page.goto(path);
}

/** Records every write as "METHOD path" with its body. */
export function recordWrites(page: Page) {
  const writes: { call: string; body: unknown }[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (request.method() === 'GET' || !pathname.startsWith('/api/')) return;
    writes.push({
      call: `${request.method()} ${pathname}`,
      body: request.postDataJSON(),
    });
  });
  return writes;
}

/** Texts that stick out of the screen, except in strips that scroll sideways. */
export function cutOffTexts(page: Page) {
  return page.evaluate(() =>
    [...document.body.querySelectorAll('*')]
      .filter((el) => el.checkVisibility())
      .filter(
        (el) =>
          !el.closest(
            '.overflow-x-auto, .overflow-auto, .react-flow, [inert], svg',
          ),
      )
      .filter((el) => el.getBoundingClientRect().right > window.innerWidth)
      .map((el) => el.textContent?.trim().slice(0, 40)),
  );
}
