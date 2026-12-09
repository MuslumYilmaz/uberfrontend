import { test, expect, type BrowserContext, type Page, type Route } from '@playwright/test';

// The tabs of one browser share the refresh cookie, and every refresh rotates it. Once the access
// token has expired, tabs that load at the same time all need a refresh at once. Against a real
// backend, every tab must stay signed in, and the browser must keep a refresh cookie the server
// still accepts.

const REFRESH_PATH = '/api/auth/refresh';
const REFRESH_LOCK_NAME = 'fa:auth:refresh';
const runRealAuth = process.env.E2E_REAL_AUTH === '1';
const allowProdTarget = process.env.E2E_ALLOW_PROD_REAL_AUTH === '1';

type RefreshResult = { status: number; rotated: boolean };

function resolveBaseUrl(baseURL: string | undefined): string {
  if (baseURL) return baseURL;
  const host = process.env.PLAYWRIGHT_HOST || '127.0.0.1';
  const port = process.env.PLAYWRIGHT_PORT || '4200';
  return `http://${host}:${port}`;
}

function isProtectedProductionTarget(baseURL: string): boolean {
  try {
    const host = new URL(baseURL).hostname.toLowerCase();
    return host === 'frontendatlas.com' || host === 'www.frontendatlas.com';
  } catch {
    return false;
  }
}

async function signUp(page: Page): Promise<void> {
  const stamp = Date.now();
  const password = 'secret123';

  await page.goto('/auth/signup');
  await expect(page.getByTestId('signup-page')).toBeVisible();
  // A server-rendered form drops what was typed into it before hydration.
  await page.waitForFunction(() => document.querySelector('app-signup')?.hasAttribute('ngh') === false);
  await page.getByTestId('signup-email').fill(`e2e-multitab-${stamp}@example.com`);
  await page.getByTestId('signup-username').fill(`e2e_multitab_${stamp}`);
  await page.getByTestId('signup-password').fill(password);
  await page.getByTestId('signup-confirm').fill(password);
  await page.getByTestId('signup-submit').click();

  const dashboard = page.getByTestId('dashboard-page');
  const verificationFallback = page.getByTestId('signup-verification-continue');
  await expect(dashboard.or(verificationFallback).first()).toBeVisible({ timeout: 30_000 });
  if (await verificationFallback.isVisible()) {
    await verificationFallback.click();
  }
  await expectSignedIn(page);
}

async function expectSignedIn(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
  await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('header-auth-pending')).toBeHidden({ timeout: 30_000 });
  // The header shows the pricing link only to signed-out visitors.
  await expect(page.getByTestId('header-pricing-link')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('fa:auth:session'))).toBe('1');
}

async function refreshCookie(context: BrowserContext): Promise<string | null> {
  return (await context.cookies()).find((cookie) => cookie.name === 'refresh_token')?.value ?? null;
}

/**
 * Opens the dashboard again in every tab, as when tabs reopen after the 15-minute access token
 * has expired: the browser still has the refresh cookie, but no access cookie.
 */
async function reopenWithExpiredAccessToken(context: BrowserContext, pages: Page[]): Promise<void> {
  // Leave the app first, so no request from the old pages meets the missing cookie.
  await Promise.all(pages.map((page) => page.goto('about:blank')));
  await context.clearCookies({ name: 'access_token' });
  await Promise.all(pages.map((page) => page.goto('/dashboard')));
}

/** Records every refresh response in the context, in the order the responses arrive. */
function trackRefreshes(context: BrowserContext) {
  const results: Promise<RefreshResult>[] = [];
  context.on('response', (response) => {
    if (response.request().method() !== 'POST' || !response.url().includes(REFRESH_PATH)) return;
    results.push(response.headerValues('set-cookie').then((cookies) => ({
      status: response.status(),
      rotated: cookies.some((cookie) => /^refresh_token=[^;]/.test(cookie)),
    })));
  });
  return {
    count: () => results.length,
    since: (start: number) => Promise.all(results.slice(start)),
  };
}

/** Holds refresh requests in the browser until `open` is called, so they can be lined up. */
async function holdRefreshes(context: BrowserContext) {
  let open!: () => void;
  const opened = new Promise<void>((resolve) => (open = resolve));
  let held = 0;
  const handler = async (route: Route) => {
    held += 1;
    await opened;
    // The tab may have left the page while its request was held.
    await route.continue().catch(() => undefined);
  };
  await context.route(`**${REFRESH_PATH}`, handler);
  return {
    held: () => held,
    open: () => open(),
    stop: () => context.unroute(`**${REFRESH_PATH}`, handler),
  };
}

/** Refresh locks held and requested by all tabs of the origin, as the browser reports them. */
function refreshLocks(page: Page) {
  return page.evaluate(async (name) => {
    const snapshot = await navigator.locks.query();
    const count = (locks: Array<{ name?: string }> | undefined) =>
      (locks ?? []).filter((lock) => lock.name === name).length;
    return { held: count(snapshot.held), pending: count(snapshot.pending) };
  }, REFRESH_LOCK_NAME);
}

test.describe('auth across tabs against a real backend', () => {
  test.skip(!runRealAuth, 'Real auth smoke is disabled (set E2E_REAL_AUTH=1).');

  test('tabs that refresh at the same time stay signed in, with and without Web Locks', async ({ browser, request, baseURL }) => {
    test.setTimeout(180_000);

    const resolvedBaseUrl = resolveBaseUrl(baseURL);
    if (isProtectedProductionTarget(resolvedBaseUrl) && !allowProdTarget) {
      test.skip(true, 'Refusing to create real auth users on production. Use staging/local or set E2E_ALLOW_PROD_REAL_AUTH=1.');
      return;
    }

    const health = await request.get('/api/health');
    expect(health.ok()).toBeTruthy();

    const context = await browser.newContext({
      baseURL: resolvedBaseUrl,
      viewport: { width: 1280, height: 720 },
    });
    const refreshes = trackRefreshes(context);
    const first = await context.newPage();
    await signUp(first);

    const second = await context.newPage();
    await second.goto('/dashboard');
    await expectSignedIn(second);

    await test.step('two tabs with Web Locks refresh once between them', async () => {
      const start = refreshes.count();
      const cookieBefore = await refreshCookie(context);
      const gate = await holdRefreshes(context);

      await reopenWithExpiredAccessToken(context, [first, second]);
      // One tab holds the lock while its refresh is on hold; the other waits for the lock and has
      // not sent a refresh of its own.
      await expect.poll(() => refreshLocks(first), { timeout: 30_000 }).toEqual({ held: 1, pending: 1 });
      expect(gate.held()).toBe(1);
      gate.open();

      await expectSignedIn(first);
      await expectSignedIn(second);
      await gate.stop();

      // The waiting tab saw that refresh and only retried its requests.
      expect(await refreshes.since(start)).toEqual([{ status: 200, rotated: true }]);
      expect(await refreshCookie(context)).not.toBe(cookieBefore);
    });

    await test.step('a tab without Web Locks refreshes beside one with them, and the server keeps both', async () => {
      await second.close();
      const third = await context.newPage();
      // Like a tab still on a bundle from before the lock, or a browser without Web Locks.
      await third.addInitScript(() => {
        Object.defineProperty(navigator, 'locks', { configurable: true, value: undefined });
      });
      await third.goto('/dashboard');
      await expectSignedIn(third);

      const start = refreshes.count();
      const cookieBefore = await refreshCookie(context);
      const gate = await holdRefreshes(context);

      await reopenWithExpiredAccessToken(context, [first, third]);
      // Both tabs sent the same refresh cookie; send both requests on together.
      await expect.poll(() => gate.held(), { timeout: 30_000 }).toBe(2);
      gate.open();

      await expect.poll(() => refreshes.count(), { timeout: 30_000 }).toBe(start + 2);
      await expectSignedIn(first);
      await expectSignedIn(third);
      await gate.stop();

      // One request rotated the session. The other presented the secret the session held just
      // before, and got a new access token without a refresh cookie.
      const burst = await refreshes.since(start);
      expect(burst.map((result) => result.status)).toEqual([200, 200]);
      expect(burst.filter((result) => result.rotated)).toHaveLength(1);
      expect(await refreshCookie(context)).not.toBe(cookieBefore);
      await third.close();
    });

    await test.step('the browser kept the refresh cookie the server holds now', async () => {
      const start = refreshes.count();
      const cookieBefore = await refreshCookie(context);

      await reopenWithExpiredAccessToken(context, [first]);
      await expectSignedIn(first);

      // A refresh cookie from before the last rotation would still get an access token inside the
      // server's grace window, but no rotation; a rotation shows the browser kept the current one.
      expect(await refreshes.since(start)).toEqual([{ status: 200, rotated: true }]);
      expect(await refreshCookie(context)).not.toBe(cookieBefore);
    });

    await context.close();
  });
});
