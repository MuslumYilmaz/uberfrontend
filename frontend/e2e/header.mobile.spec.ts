import { test, expect } from './fixtures';
import { buildMockUser, installAuthMock } from './auth-mocks';

const MOBILE_VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 834, height: 1112 },
] as const;
const DESKTOP_VIEWPORTS = [
  { width: 1366, height: 900 },
  { width: 1440, height: 900 },
] as const;

const MARKETING_ROUTES = [
  '/',
];

const APP_ROUTES = [
  '/javascript/trivia/js-event-loop',
  '/system-design/infinite-scroll-list',
  '/pricing',
];

async function assertNoHorizontalOverflow(page: import('@playwright/test').Page, label: string) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(metrics.scrollWidth, `${label} overflows horizontally`).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

async function assertHeaderLinksFit(page: import('@playwright/test').Page, selector: string, minimumGap = 0) {
  const bounds = await page.locator(selector).evaluateAll((elements) => elements.map((element) => {
    const rect = element.getBoundingClientRect();
    return { label: element.textContent?.trim(), left: rect.left, right: rect.right, width: rect.width, scrollWidth: element.scrollWidth };
  }));
  for (let index = 0; index < bounds.length; index += 1) {
    expect(bounds[index].scrollWidth, `${bounds[index].label} stays within its own layout group`).toBeLessThanOrEqual(bounds[index].width + 1);
    if (index > 0) {
      expect(bounds[index - 1].right + minimumGap, `${bounds[index - 1].label} stays separated from ${bounds[index].label}`)
        .toBeLessThanOrEqual(bounds[index].left + 1);
    }
  }
}

async function mockHeaderAuth(
  page: import('@playwright/test').Page,
  baseURL: string | undefined,
  state: 'guest' | 'free' | 'premium',
) {
  const token = 'header-navigation-session';
  await installAuthMock(page, {
    token,
    user: buildMockUser({ accessTier: state === 'premium' ? 'premium' : 'free' }),
  });
  if (state !== 'guest') {
    await page.context().addCookies([{ name: 'access_token', value: token, url: baseURL! }]);
  }
}

async function closeMobileMenuIfOpen(page: import('@playwright/test').Page) {
  const menu = page.locator('#app-sidebar-drawer.is-open');
  const toggle = page.getByTestId('header-mobile-menu-button');

  for (let attempt = 0; attempt < 3; attempt += 1) {
    if ((await menu.count()) === 0) return;

    await page.keyboard.press('Escape');
    if ((await menu.count()) === 0) return;

    if (await toggle.isVisible().catch(() => false)) {
      await toggle.click({ force: true });
      if ((await menu.count()) === 0) return;
    }

    const backdrop = page.locator('.fah-backdrop').first();
    if (await backdrop.isVisible().catch(() => false)) {
      await backdrop.click({ force: true });
    }
  }
  await expect(menu).toHaveCount(0);
}

async function openMobileMenuStable(page: import('@playwright/test').Page) {
  const menu = page.locator('#app-sidebar-drawer.is-open');
  const authLink = page.getByTestId('sidebar-mobile-login').or(page.getByTestId('sidebar-mobile-profile'));
  const toggle = page.getByTestId('header-mobile-menu-button');

  for (let attempt = 0; attempt < 3; attempt += 1) {
    await toggle.click();
    try {
      await expect(menu).toBeVisible({ timeout: 2500 });
      await expect(authLink.first()).toBeVisible({ timeout: 2500 });
      return;
    } catch {
      await closeMobileMenuIfOpen(page);
    }
  }

  throw new Error('Unable to open stable mobile header menu.');
}

// The header closes its menus on every NavigationEnd. On a cold load a click can land before the first navigation ends,
// so the prep menu opens and closes again a moment later. Wait for the route's heading, then retry like the helpers above.
async function openStudyMenuStable(page: import('@playwright/test').Page) {
  const menu = page.getByRole('navigation', { name: 'Interview prep', exact: true });
  const toggle = page.getByTestId('header-mobile-study-button');
  await expect(page.locator('main h1').first()).toBeVisible();

  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (!(await menu.isVisible().catch(() => false))) await toggle.click();
    try {
      await expect(menu).toBeVisible({ timeout: 2500 });
      return;
    } catch {
      await page.keyboard.press('Escape');
    }
  }

  throw new Error('Unable to open stable mobile prep menu.');
}

async function closeMarketingMobileMenuIfOpen(page: import('@playwright/test').Page) {
  const menu = page.getByTestId('marketing-header-mobile-menu');
  if ((await menu.count()) === 0) return;
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
}

async function openMarketingMobileMenuStable(page: import('@playwright/test').Page) {
  const menu = page.getByTestId('marketing-header-mobile-menu');
  const toggle = page.getByTestId('marketing-header-mobile-menu-button');

  for (let attempt = 0; attempt < 3; attempt += 1) {
    await toggle.click();
    try {
      await expect(menu).toBeVisible({ timeout: 2500 });
      await expect(page.getByTestId('marketing-header-mobile-cta')).toBeVisible({ timeout: 2500 });
      return;
    } catch {
      await closeMarketingMobileMenuIfOpen(page);
    }
  }

  throw new Error('Unable to open stable marketing mobile header menu.');
}

test.describe('header mobile layout', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Mobile header guardrail is chromium-only.');
  test.use({
    consoleErrorAllowlist: ['\\/api\\/auth\\/me'],
  });

  test('mobile menu works across route variants without overflow', async ({ page, baseURL }) => {
    await mockHeaderAuth(page, baseURL, 'guest');
    for (const viewport of MOBILE_VIEWPORTS) {
      await page.setViewportSize(viewport);

      for (const route of MARKETING_ROUTES) {
        await page.goto(route);
        await expect(page.getByTestId('marketing-header-brand')).toBeVisible();
        await expect(page.getByTestId('marketing-header-mobile-menu-button')).toBeVisible();
        await closeMarketingMobileMenuIfOpen(page);

        await openMarketingMobileMenuStable(page);
        await expect(page.getByTestId('marketing-header-mobile-menu').getByRole('link', { name: 'Interview Questions', exact: true }))
          .toHaveAttribute('href', '/interview-questions');
        await closeMarketingMobileMenuIfOpen(page);

        await assertNoHorizontalOverflow(page, `${viewport.width}px marketing route ${route}`);
      }

      for (const route of APP_ROUTES) {
        await page.goto(route);
        await expect(page.getByRole('link', { name: 'FrontendAtlas', exact: true })).toBeVisible();
        await expect(page.getByTestId('header-mobile-menu-button')).toBeVisible();
        await closeMobileMenuIfOpen(page);

        await openMobileMenuStable(page);
        await closeMobileMenuIfOpen(page);

        await openStudyMenuStable(page);
        await expect(page.getByTestId('header-study-interview_questions')).toHaveAttribute('href', '/interview-questions');
        await page.keyboard.press('Escape');
        await expect(page.getByRole('navigation', { name: 'Interview prep', exact: true })).toHaveCount(0);

        await assertNoHorizontalOverflow(page, `${viewport.width}px app route ${route}`);
      }
    }
  });

  for (const { surface, route, viewport } of [
    { surface: 'the drawer of a list page', route: '/coding', viewport: MOBILE_VIEWPORTS[0] },
    { surface: 'the drawer of a page without a sidebar', route: '/javascript/trivia/js-event-loop', viewport: MOBILE_VIEWPORTS[2] },
    { surface: 'the public menu', route: '/', viewport: MOBILE_VIEWPORTS[1] },
  ]) {
    test(`a signed-in visitor can log out from ${surface} at ${viewport.width}px`, async ({ page, baseURL }) => {
      const publicMenu = route === '/';
      const openMenu = publicMenu ? openMarketingMobileMenuStable : openMobileMenuStable;
      const logout = page.getByTestId(publicMenu ? 'marketing-header-mobile-logout' : 'sidebar-mobile-logout');
      const requests: string[] = [];
      page.on('request', (request) => {
        if (request.url().endsWith('/api/auth/logout')) requests.push(request.method());
      });
      await page.addInitScript(() => {
        try { localStorage.setItem('fa:auth:session', '1'); } catch { /* sandboxed preview */ }
      });
      await mockHeaderAuth(page, baseURL, 'free');
      await page.setViewportSize(viewport);
      await page.goto(route);
      // A menu opened before the first navigation ends is closed by it.
      await expect(page.locator('main h1').first()).toBeVisible();

      await openMenu(page);
      await expect(logout).toBeVisible();
      await expect(logout).toBeInViewport({ ratio: 1 });
      await assertNoHorizontalOverflow(page, `${viewport.width}px ${surface}`);
      await logout.click();

      await expect(page.getByTestId('showcase-hero-title')).toBeVisible();
      await expect(logout).toHaveCount(0);
      await expect.poll(async () => (await page.context().cookies()).some(({ name }) => name === 'access_token')).toBe(false);
      expect(requests).toEqual(['POST']);
      await openMarketingMobileMenuStable(page);
      await expect(page.getByTestId('marketing-header-mobile-menu').getByRole('link', { name: 'Log in', exact: true })).toBeVisible();
    });
  }

  test('desktop keeps desktop actions and hides compact menu button', async ({ page, baseURL }) => {
    await mockHeaderAuth(page, baseURL, 'free');
    for (const viewport of DESKTOP_VIEWPORTS) {
      await page.setViewportSize(viewport);
      await page.goto('/pricing');

      await expect(page.getByRole('link', { name: 'FrontendAtlas', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: /Interview Prep/i })).toBeVisible();
      await expect(page.getByTestId('header-profile-button')).toBeVisible();
      await expect(page.getByTestId('header-mobile-menu-button')).toBeHidden();
      await expect(page.getByTestId('header-interview-hub')).toBeVisible();
      await expect(page.getByTestId('header-interview-hub')).toHaveAttribute('href', '/interview-questions');
      await assertHeaderLinksFit(page, '.fah-center .fah-navlink');
      await assertNoHorizontalOverflow(page, `${viewport.width}px desktop`);
    }
  });

  for (const state of ['guest', 'free', 'premium'] as const) {
    for (const font of ['platform', 'wide fallback'] as const) {
      test(`marketing header fits at the 1180px breakpoint and desktop for ${state} with ${font} font`, async ({ page, baseURL }) => {
        await mockHeaderAuth(page, baseURL, state);
        await page.goto('/');
        await expect(page.getByTestId('marketing-header-brand')).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        if (font === 'wide fallback') {
          // System-font metrics vary across CI Linux and local macOS browsers.
          await page.addStyleTag({ content: '.famh-topbar { font-family: Verdana, sans-serif; }' });
        }

        for (const width of [1180, 1181, 1366, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          const toggle = page.getByTestId('marketing-header-mobile-menu-button');
          const desktopLink = page.locator('.famh-nav').getByRole('link', { name: 'Interview Questions', exact: true });
          if (width <= 1180) {
            await expect(toggle).toBeVisible();
            await expect(desktopLink).toBeHidden();
            await openMarketingMobileMenuStable(page);
            await expect(page.getByTestId('marketing-header-mobile-menu').getByRole('link', { name: 'Interview Questions', exact: true })).toBeVisible();
            await closeMarketingMobileMenuIfOpen(page);
          } else {
            await expect(toggle).toBeHidden();
            await expect(desktopLink).toBeVisible();
            await expect(page.getByTestId('marketing-header-cta')).toBeVisible();
            await assertHeaderLinksFit(page, '.famh-brand, .famh-nav, .famh-actions', 8);
            await assertHeaderLinksFit(page, '.famh-brand, .famh-nav a, .famh-actions a');
          }
          await assertNoHorizontalOverflow(page, `${width}px marketing ${state}`);
        }
      });
    }

    test(`question hub navigation and browser back work on mobile and desktop for ${state}`, async ({ page, baseURL }) => {
      await mockHeaderAuth(page, baseURL, state);
      for (const viewport of [MOBILE_VIEWPORTS[0], MOBILE_VIEWPORTS[1], MOBILE_VIEWPORTS[2], ...DESKTOP_VIEWPORTS]) {
        await page.setViewportSize(viewport);
        await page.goto('/pricing');
        const mobile = viewport.width <= 980;
        if (mobile) {
          await expect(page.getByTestId('header-interview-hub')).toBeHidden();
          await openStudyMenuStable(page);
          await page.getByTestId('header-study-tab-practice').click();
          await page.getByTestId('header-study-interview_questions').click();
          await expect(page.getByRole('navigation', { name: 'Interview prep', exact: true })).toHaveCount(0);
        } else {
          await page.getByTestId('header-interview-hub').click();
        }
        await expect(page).toHaveURL(/\/interview-questions$/);
        await expect(page.getByTestId('header-interview-hub')).toHaveAttribute('aria-current', 'page');
        await assertNoHorizontalOverflow(page, `${viewport.width}px hub ${state}`);
        await page.goBack();
        await expect(page).toHaveURL(/\/pricing$/);
        await expect(page.getByTestId('header-interview-hub')).not.toHaveAttribute('aria-current', 'page');
      }
    });
  }
});
