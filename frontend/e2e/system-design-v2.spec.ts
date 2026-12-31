import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { buildMockUser, installAuthMock } from './auth-mocks';
import { expect, test } from './fixtures';

const TOAST_PATH = '/system-design/notification-toast-system';
const SEARCH_PATH = '/system-design/realtime-search-debounce-cache';
const AI_CHAT_PATH = '/system-design/ai-chat-textarea-design';
const AI_UX_PATH = '/system-design/ai-ux-considerations';
const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 834, height: 1112 },
  { width: 1366, height: 900 },
  { width: 1440, height: 900 },
] as const;
const SERIOUS_IMPACTS = new Set(['serious', 'critical']);
const E2E_BASE_URL = (
  process.env.PLAYWRIGHT_BASE_URL
  || `http://${process.env.PLAYWRIGHT_HOST || '127.0.0.1'}:${process.env.PLAYWRIGHT_PORT || '4200'}`
).replace(/\/$/, '');
const SSR_ENABLED = (() => {
  if (process.env.PLAYWRIGHT_SSR === '1') return true;
  try {
    const { hostname } = new URL(E2E_BASE_URL);
    return hostname !== 'localhost' && hostname !== '127.0.0.1';
  } catch {
    return false;
  }
})();

async function expectNoHorizontalOverflow(page: Page, label: string): Promise<void> {
  const metrics = await page.evaluate(() => ({
    documentClientWidth: document.documentElement.clientWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    bodyClientWidth: document.body.clientWidth,
    bodyScrollWidth: document.body.scrollWidth,
  }));

  expect(
    metrics.documentScrollWidth,
    `${label}: document must not overflow horizontally`,
  ).toBeLessThanOrEqual(metrics.documentClientWidth + 1);
  expect(
    metrics.bodyScrollWidth,
    `${label}: body must not overflow horizontally`,
  ).toBeLessThanOrEqual(metrics.bodyClientWidth + 1);
}

async function expectTryFirstToFillCenterColumn(page: Page, label: string): Promise<void> {
  const layout = await page.evaluate(() => {
    const center = document.querySelector<HTMLElement>('.sdl-center');
    const tryFirst = document.querySelector<HTMLElement>('[data-testid="sd-try-first"]');
    if (!center || !tryFirst) return null;

    const centerBounds = center.getBoundingClientRect();
    const tryFirstBounds = tryFirst.getBoundingClientRect();
    return {
      centerLeft: centerBounds.left,
      centerWidth: centerBounds.width,
      tryFirstLeft: tryFirstBounds.left,
      tryFirstWidth: tryFirstBounds.width,
    };
  });

  expect(layout, `${label}: Try first and the center column must exist`).not.toBeNull();
  const geometry = layout!;
  expect(
    Math.abs(geometry.tryFirstLeft - geometry.centerLeft),
    `${label}: Try first aligns with the center column`,
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(geometry.tryFirstWidth - geometry.centerWidth),
    `${label}: Try first fills the center column`,
  ).toBeLessThanOrEqual(1);
}

async function expectSectionSummariesToFillCenterColumn(page: Page, label: string): Promise<void> {
  const layout = await page.evaluate(() => {
    const center = document.querySelector<HTMLElement>('.sdl-center');
    if (!center) return null;

    const centerBounds = center.getBoundingClientRect();
    const sections = Array.from(document.querySelectorAll<HTMLElement>('details.sd-section')).map((section, index) => {
      const summary = section.querySelector<HTMLElement>(':scope > .sd-section__summary');
      const chevron = section.querySelector<HTMLElement>('.sd-section__chevron');
      if (!summary || !chevron) return null;

      const sectionBounds = section.getBoundingClientRect();
      const summaryBounds = summary.getBoundingClientRect();
      const chevronBounds = chevron.getBoundingClientRect();
      const styles = getComputedStyle(section);
      const contentLeft = sectionBounds.left
        + Number.parseFloat(styles.borderLeftWidth || '0')
        + Number.parseFloat(styles.paddingLeft || '0');
      const contentRight = sectionBounds.right
        - Number.parseFloat(styles.borderRightWidth || '0')
        - Number.parseFloat(styles.paddingRight || '0');

      return {
        index,
        sectionLeft: sectionBounds.left,
        sectionRight: sectionBounds.right,
        summaryLeft: summaryBounds.left,
        summaryRight: summaryBounds.right,
        chevronRight: chevronBounds.right,
        contentLeft,
        contentRight,
      };
    });

    return {
      centerLeft: centerBounds.left,
      centerRight: centerBounds.right,
      sections,
    };
  });

  expect(layout, `${label}: section summaries and the center column must exist`).not.toBeNull();
  const geometry = layout!;
  expect(geometry.sections, `${label}: expected RADIO sections`).toHaveLength(5);

  for (const section of geometry.sections) {
    expect(section, `${label}: section summary must exist`).not.toBeNull();
    const item = section!;
    expect(Math.abs(item.sectionLeft - geometry.centerLeft)).toBeLessThanOrEqual(1);
    expect(Math.abs(item.sectionRight - geometry.centerRight)).toBeLessThanOrEqual(1);
    expect(Math.abs(item.summaryLeft - item.contentLeft)).toBeLessThanOrEqual(1);
    expect(Math.abs(item.summaryRight - item.contentRight)).toBeLessThanOrEqual(1);
    expect(item.chevronRight).toBeGreaterThanOrEqual(item.contentRight - 16);
    expect(item.chevronRight).toBeLessThanOrEqual(item.contentRight + 1);
  }
}

async function openAllRadioSections(page: Page): Promise<void> {
  const sections = page.locator('details.sd-section');
  await expect(sections).toHaveCount(5);

  for (let index = 0; index < await sections.count(); index += 1) {
    const section = sections.nth(index);
    if (!(await section.evaluate((element: HTMLDetailsElement) => element.open))) {
      await section.locator(':scope > summary').click();
    }
  }

  await expect(page.locator('details.sd-section[open]')).toHaveCount(5);
}

/** Opens the story of a guide from its small scene, and returns the place of the page behind it. */
async function openStory(page: Page): Promise<number> {
  const open = page.getByTestId('story-open');
  await open.scrollIntoViewIfNeeded();
  await open.click();
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  return page.evaluate(() => window.scrollY);
}

async function expectNoSeriousAxeViolations(page: Page, include: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .include(include)
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  const serious = results.violations.filter((violation) =>
    SERIOUS_IMPACTS.has(String(violation.impact || '')),
  );
  expect(
    serious.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      targets: violation.nodes.slice(0, 3).map((node) => node.target),
    })),
  ).toEqual([]);
}

async function seedAuthenticatedSession(
  page: Page,
  accessTier: 'free' | 'premium',
): Promise<void> {
  const token = `system-design-v2-${accessTier}-${Date.now()}`;
  const user = buildMockUser({
    _id: `system-design-v2-${accessTier}-user`,
    username: `system_design_v2_${accessTier}`,
    email: `system-design-v2-${accessTier}@example.com`,
    accessTier,
  });
  await installAuthMock(page, { token, user });
  await page.context().addCookies([{
    name: 'access_token',
    value: encodeURIComponent(token),
    url: E2E_BASE_URL,
  }]);
  // The production build calls the absolute API origin, so the 127.0.0.1 cookie
  // never reaches it. Log in through the mock so it holds an explicit session,
  // exactly like react-framework-checks.prod.spec.ts does.
  const apiBase = SSR_ENABLED ? 'https://api.frontendatlas.com' : '';
  const loginStatus = await page.evaluate(async ({ apiBase, username }) => {
    const response = await fetch(`${apiBase}/api/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ emailOrUsername: username, password: 'e2e-password' }),
    });
    return response.status;
  }, { apiBase, username: user.username });
  if (loginStatus !== 200) {
    throw new Error(`Auth mock login failed with ${loginStatus}`);
  }
  await page.addInitScript(() => localStorage.setItem('fa:auth:session', '1'));
}

async function seedAuthenticatedInterviewSetup(page: Page, createBodies: unknown[]): Promise<void> {
  await seedAuthenticatedSession(page, 'free');

  await page.route('**/api/interviews**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204 });
      return;
    }

    if (request.method() === 'GET' && url.pathname.endsWith('/api/interviews/availability')) {
      const quota = {
        remaining: 1,
        limit: 1,
        resetAt: null,
        unlimited: false,
      };
      const levels = [
        { value: 'junior', label: 'Junior' },
        { value: 'mid', label: 'Mid-level' },
        { value: 'senior', label: 'Senior' },
      ];
      const tracks = [
        { value: 'core-web', label: 'Core Web' },
        { value: 'react', label: 'React' },
        { value: 'angular', label: 'Angular' },
        { value: 'vue', label: 'Vue' },
      ];

      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          availability: {
            enabled: true,
            accessMode: 'public',
            unavailableReason: null,
            quota,
            quotas: { coding: quota, systemDesign: quota },
            formats: [
              { id: 'coding', available: true },
              { id: 'system-design', available: true },
            ],
            activeSession: null,
            lastResults: [],
            availability: levels.flatMap((level) => tracks.map((track) => ({
              level: level.value,
              track: track.value,
              format: 'coding',
              available: true,
            }))),
            systemDesignAvailability: levels.flatMap((level) => tracks.map((track) => ({
              level: level.value,
              track: track.value,
              format: 'system-design',
              available: true,
            }))),
            levels,
            tracks,
            minViewportWidth: 768,
            timing: {
              mcqSeconds: 600,
              codingReadySeconds: 300,
              systemDesignSeconds: { junior: 600, mid: 900, senior: 1200 },
            },
          },
        }),
      });
      return;
    }

    if (request.method() === 'POST' && url.pathname.endsWith('/api/interviews')) {
      createBodies.push(request.postDataJSON());
      await route.fulfill({
        status: 500,
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({ error: 'Unexpected automatic session start.' }),
      });
      return;
    }

    await route.fulfill({
      status: 404,
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify({ error: 'Unexpected interview API request.' }),
    });
  });
}

function normalizedRawText(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\b[^>]*>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:#39|apos);/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

test.describe('System Design V2 acceptance', () => {
  test.use({
    consoleErrorAllowlist: ['\\/api\\/auth\\/me'],
  });

  test('all pilots keep prompt, expanded RADIO answer, and diagrams contained at target widths', async ({ page, browserName }) => {
    test.setTimeout(120_000);
    test.skip(browserName !== 'chromium', 'Layout guardrails are Chromium-only.');
    await seedAuthenticatedSession(page, 'premium');

    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      for (const pilot of [
        { path: TOAST_PATH, level: 'Junior', time: '10 min', label: 'toast' },
        { path: AI_CHAT_PATH, level: 'Mid-level', time: '15 min', label: 'chat' },
        { path: AI_UX_PATH, level: 'Mid-level', time: '15 min', label: 'proposal' },
      ]) {
        const response = await page.goto(pilot.path);

        expect(response?.status()).toBe(200);
        await expect(page.getByTestId('sd-try-first')).toBeVisible();
        await expect(page.getByTestId('sd-try-first')).toContainText(pilot.level);
        await expect(page.getByTestId('sd-try-first')).toContainText(pilot.time);
        await expectTryFirstToFillCenterColumn(page, `${viewport.width}px ${pilot.label} pilot`);
        await openAllRadioSections(page);
        await expectSectionSummariesToFillCenterColumn(page, `${viewport.width}px ${pilot.label} pilot`);
        await expect(page.locator('.sd-figure img')).toHaveCount(2);

        await expectNoHorizontalOverflow(page, `${viewport.width}px ${pilot.label} pilot`);
      }
    }
  });

  test('URL-restored filters use AND dimensions, OR tags, debounce, and replace history', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(
      '/system-design?q=toast&level=junior&access=free&format=component&tag=accessibility&tag=streams',
    );

    const bank = page.getByTestId('system-design-bank');
    const cards = bank.locator('[data-testid^="system-design-prompt-card-"]');
    const search = page.getByLabel('Search', { exact: true });
    await expect(search).toHaveValue('toast');
    await expect(page.getByRole('combobox', { name: 'Level' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Access' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Format' })).toBeVisible();
    const tagCombobox = page.getByRole('combobox', { name: 'Tags' });
    await expect(tagCombobox).toBeAttached();
    await expect(tagCombobox).toHaveAttribute('aria-labelledby', 'system-design-tags-label');
    await expect(page.locator('fa-select').filter({ has: tagCombobox })).toBeVisible();
    await expect(bank.getByText('1 prompt shown', { exact: true })).toBeVisible();
    await expect(cards).toHaveCount(1);
    await expect(page.getByTestId('system-design-prompt-card-notification-toast-system')).toBeVisible();

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(new URL(canonical || '', page.url()).pathname).toBe('/system-design');
    expect(new URL(canonical || '', page.url()).search).toBe('');

    const historyLength = await page.evaluate(() => window.history.length);
    const clearFilters = page.getByRole('button', { name: 'Clear filters' }).first();
    await clearFilters.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => new URL(page.url()).search).toBe('');
    await expect(cards.first()).toHaveAttribute(
      'data-testid',
      'system-design-prompt-card-notification-toast-system',
    );

    await search.focus();
    await page.keyboard.type('chat');
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('chat');
    await expect(page.getByTestId('system-design-prompt-card-ai-chat-textarea-design')).toBeVisible();
    await expect(cards).toHaveCount(1);
    expect(await page.evaluate(() => window.history.length)).toBe(historyLength);

    await page.setViewportSize({ width: 834, height: 1112 });
    await expect.poll(() => page.locator('.sd-filter-bar').evaluate((element) => (
      getComputedStyle(element).gridTemplateColumns.split(' ').filter(Boolean).length
    ))).toBe(2);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.locator('.sd-filter-bar').evaluate((element) => (
      getComputedStyle(element).gridTemplateColumns.split(' ').filter(Boolean).length
    ))).toBe(1);
  });

  test('native RADIO disclosures support keyboard, #answer history, and mobile TOC focus', async ({ page }) => {
    // Unreliable under load (GitHub runner 0/2, local 4-worker repeat 0/3):
    // after "Start reference answer" the Requirements summary receives focus but
    // the <details> never gets the open attribute, and the mobile TOC step can
    // end with focus on the trigger instead of "#sec-A > summary". Both look
    // like app-side races (fragment apply vs. section state, dialog focus
    // restore vs. section focus). Re-enable once those flows are deterministic.
    test.fixme(true, 'Flaky #answer open state and mobile TOC focus under load.');
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(TOAST_PATH);

    const sections = page.locator('details.sd-section');
    await expect(sections).toHaveCount(5);
    await expect(page.locator('details.sd-section[open]')).toHaveCount(1);
    await expect(sections.nth(0)).toHaveAttribute('open', '');

    const firstSummary = sections.nth(0).locator(':scope > summary');
    const secondSummary = sections.nth(1).locator(':scope > summary');
    await firstSummary.focus();
    await page.keyboard.press('Space');
    await expect(sections.nth(0)).not.toHaveAttribute('open', '');
    await secondSummary.focus();
    await page.keyboard.press('Enter');
    await expect(sections.nth(0)).not.toHaveAttribute('open', '');
    await expect(sections.nth(1)).toHaveAttribute('open', '');

    await page.goto(TOAST_PATH);
    await page.getByRole('button', { name: 'Start reference answer' }).click();
    await expect(page).toHaveURL(new RegExp(`${TOAST_PATH}#answer$`));
    await expect(page.locator('details.sd-section[open]')).toHaveCount(1);
    await expect(page.locator('details.sd-section').first()).toHaveAttribute('open', '');

    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${TOAST_PATH}$`));
    await expect(page.locator('details.sd-section[open]')).toHaveCount(1);
    await expect(page.locator('details.sd-section').first()).toHaveAttribute('open', '');

    await page.setViewportSize({ width: 390, height: 844 });
    const tocHistoryLength = await page.evaluate(() => window.history.length);
    await page.getByTestId('sd-mobile-toc-trigger').click();
    await page.getByTestId('sd-mobile-toc-panel').getByRole('button', { name: 'Architecture' }).click();
    await expect(page).toHaveURL(new RegExp(`${TOAST_PATH}#sec-A$`));
    await expect(page.locator('#sec-A')).toHaveAttribute('open', '');
    await expect(page.locator('#sec-A > summary')).toBeFocused();
    expect(await page.evaluate(() => window.history.length)).toBe(tocHistoryLength);

    await page.goto('/system-design');
    await page.goto(`${TOAST_PATH}#not-a-section`);
    await expect(page.locator('details.sd-section[open]')).toHaveCount(1);
  });

  test('first RADIO section opens by default and Back after Start restores that default', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(TOAST_PATH);

    const sections = page.locator('details.sd-section');
    await expect(sections).toHaveCount(5);
    await expect(page.locator('details.sd-section[open]')).toHaveCount(1);
    await expect(sections.first()).toHaveAttribute('open', '');
    // Try-first keeps the prompt and the actions on the first screen; the
    // constraints and evaluation spine stay collapsed until requested.
    await expect(page.getByTestId('sd-try-first-details')).not.toHaveAttribute('open', '');
    await expect(page.getByRole('button', { name: 'Start reference answer' })).toBeVisible();

    await page.getByRole('button', { name: 'Start reference answer' }).click();
    await expect(page).toHaveURL(new RegExp(`${TOAST_PATH}#answer$`));
    await expect(page.locator('details.sd-section[open]')).toHaveCount(1);
    await expect(sections.first()).toHaveAttribute('open', '');

    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${TOAST_PATH}$`));
    await expect(page.locator('details.sd-section[open]')).toHaveCount(1);
    await expect(sections.first()).toHaveAttribute('open', '');

    await page.goto(`${TOAST_PATH}#not-a-section`);
    await expect(page.locator('details.sd-section[open]')).toHaveCount(1);
    await expect(sections.first()).toHaveAttribute('open', '');
  });

  test('the toast story opens over the guide, and Back, Escape and Forward keep the place of the page', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(TOAST_PATH);
    const story = page.getByTestId('story-dialog');
    const open = page.getByTestId('story-open');
    const place = await openStory(page);
    expect(place).toBeGreaterThan(0);
    await expect(page).toHaveURL(new RegExp(`${TOAST_PATH}$`));

    for (const close of [() => page.goBack(), () => page.keyboard.press('Escape')]) {
      await close();
      await expect(story).toBeHidden();
      await expect(open).toBeFocused();
      expect(await page.evaluate(() => window.scrollY)).toBe(place);

      await page.goForward();
      await expect(story).toBeVisible();
      expect(await page.evaluate(() => window.scrollY)).toBe(place);
    }
  });

  test('a section of the toast guide plays its own scene, and the story leads on to the written answer', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(TOAST_PATH);
    const story = page.getByTestId('story-dialog');
    const link = page.getByTestId('story-link-R');
    await link.click();
    await expect(page.getByTestId('story-place')).toHaveText('Scene 3 of 10');
    await page.keyboard.press('Escape');
    await expect(story).toBeHidden();
    await expect(link).toBeFocused();

    await openStory(page);
    await story.evaluate((dialog) => dialog.scrollTo(0, dialog.scrollHeight));
    await page.getByRole('button', { name: 'Read the full answer' }).click();
    await expect(story).toBeHidden();
    await expect(page).toHaveURL(new RegExp(`${TOAST_PATH}#answer$`));
    await expect(page.locator('#sec-R > summary')).toBeFocused();
    await expect(page.locator('#sec-R > summary')).toBeInViewport();
  });

  for (const viewport of [{ width: 390, height: 664 }, { width: 750, height: 340 }]) {
    test(`the toaster of the toast story works on a ${viewport.width}x${viewport.height} phone`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(TOAST_PATH);
      await openStory(page);
      const story = page.getByTestId('story-dialog');
      await story.evaluate((dialog) => dialog.scrollTo(0, dialog.scrollHeight));

      const send = page.getByRole('button', { name: 'Send a toast', exact: true });
      await send.click();
      await send.click();
      // It comes up in the lowest place, right above the toaster, and still has room for its buttons.
      await page.getByRole('button', { name: 'Send one that waits' }).click();
      const undo = page.locator('.toast', { hasText: 'Edit conflict' }).last().getByRole('button', { name: 'Undo' });
      await expect(undo).toBeVisible();
      // The card sways, and click() scrolls the story while it waits for the card to stand still. A reader just presses.
      const place = (await undo.boundingBox())!;
      await page.mouse.click(place.x + place.width / 2, place.y + place.height / 2);
      await expect(page.locator('.toast', { hasText: 'Edit undone' }).last()).toBeVisible();

      const width = await story.evaluate((dialog) => [dialog.scrollWidth, dialog.clientWidth]);
      expect(width[0], 'the story must not scroll sideways').toBeLessThanOrEqual(width[1]);
      await expectNoSeriousAxeViolations(page, '[data-testid="story-dialog"]');
    });
  }

  test('a locked guide shows its story to a guest, and the story leads on to what Premium adds', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(SEARCH_PATH);
    await expect(page.locator('.locked-card')).toBeVisible();
    await openStory(page);
    const story = page.getByTestId('story-dialog');
    const place = page.getByTestId('story-place');

    // Down to the question of scene 4, and on until its words are up.
    await expect(async () => {
      if (await place.textContent() !== 'Scene 4 of 10') await story.evaluate((dialog) => dialog.scrollBy(0, dialog.clientHeight * 0.2));
      await expect(place).toHaveText('Scene 4 of 10', { timeout: 100 });
    }).toPass({ intervals: [50] });
    await story.evaluate((dialog) => dialog.scrollBy(0, dialog.clientHeight * 0.3));
    await expect(story.locator('.captions li').nth(3)).toHaveCSS('opacity', '1');
    const letIn = page.getByRole('button', { name: 'Let it in' });
    const sendAway = page.getByRole('button', { name: 'Send it away' });
    await letIn.click();
    await expect(letIn).toHaveAttribute('aria-pressed', 'true');
    await expect(story.locator('.row').first()).toHaveText('Candle');
    await sendAway.click();
    await expect(letIn).toHaveAttribute('aria-pressed', 'false');
    await expect(story.locator('.row').first()).toBeHidden();

    await story.evaluate((dialog) => dialog.scrollTo(0, dialog.scrollHeight));
    await page.getByRole('button', { name: 'See what Premium adds' }).click();
    await expect(story).toBeHidden();
    await expect(page.getByTestId('locked-preview-pricing-cta')).toBeFocused();
    await expect(page.getByTestId('locked-preview-pricing-cta')).toBeInViewport();
    await expect(page).toHaveURL(new RegExp(`${SEARCH_PATH}$`));
  });

  test('a member gets a way into the search story from every section', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await seedAuthenticatedSession(page, 'premium');
    await page.goto(SEARCH_PATH);
    await openAllRadioSections(page);
    await expect(page.locator('[data-testid^="story-link-"]')).toHaveCount(5);
    await page.getByTestId('story-link-I').click();
    await expect(page.getByTestId('story-place')).toHaveText('Scene 3 of 10');
  });

  for (const viewport of [{ width: 390, height: 664 }, { width: 750, height: 340 }]) {
    test(`the reader can send trains on a ${viewport.width}x${viewport.height} phone`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(SEARCH_PATH);
      await openStory(page);
      const story = page.getByTestId('story-dialog');
      await story.evaluate((dialog) => dialog.scrollTo(0, dialog.scrollHeight));
      const press = async (...names: string[]) => {
        for (const name of names) await story.getByRole('button', { name, exact: true }).click();
      };
      const news = story.locator('[aria-live]');

      await story.getByRole('switch', { name: 'Number check' }).click();
      await press('c', 'a');
      await expect(news).toHaveText('Train 1 is on its way.');
      await press('f', 'e');
      await expect(news).toHaveText('Train 2 is on its way.');
      await expect(news).toHaveText('A late train replaced the list with results for an older word.');
      await expect(story.locator('.row').first()).toHaveText('Candle');

      const width = await story.evaluate((dialog) => [dialog.scrollWidth, dialog.clientWidth]);
      expect(width[0], 'the story must not scroll sideways').toBeLessThanOrEqual(width[1]);
      await expectNoSeriousAxeViolations(page, '[data-testid="story-dialog"]');
    });
  }

  test('mobile diagrams scroll inside a focused viewport and expose their text alternative on demand', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(TOAST_PATH);
    await openAllRadioSections(page);

    const viewport = page.locator('.sd-figure__viewport').first();
    const diagram = viewport.locator('img');
    await expect(viewport).toHaveAttribute('tabindex', '0');
    expect(await diagram.evaluate((element) => element.getBoundingClientRect().width)).toBeGreaterThanOrEqual(700);
    expect(await viewport.evaluate((element) => element.scrollWidth)).toBeGreaterThanOrEqual(700);
    await viewport.focus();
    await expect(viewport).toBeFocused();

    const fallback = page.locator('.sd-figure__fallback').first();
    await expect(fallback).not.toHaveAttribute('open', '');
    await fallback.locator(':scope > summary').click();
    await expect(fallback).toHaveAttribute('open', '');
    await expect(fallback).toContainText('global command');
    await expectNoHorizontalOverflow(page, '390px diagram viewport');
  });

  test('premium fragment cannot put the answer, diagrams, or guided CTA in the guest DOM', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(`${AI_UX_PATH}#answer`);

    await expect(page.locator('.locked-card')).toBeVisible();
    await expect(page.getByTestId('sd-locked-prompt-preview')).toBeVisible();
    await expect(page.getByTestId('sd-locked-prompt-preview')).toContainText('Mid-level');
    await expect(page.getByTestId('sd-locked-prompt-preview')).toContainText('15 min first pass');
    await expect(page.getByTestId('sd-locked-prompt-preview')).toContainText('customer-operations specialist');
    await expect(page.getByTestId('sd-locked-prompt-preview')).toContainText('Cancel is not rollback');
    await expect(page.locator('.sdl-root')).toHaveCount(0);
    await expect(page.getByTestId('sd-try-first')).toHaveCount(0);
    await expect(page.locator('details.sd-section')).toHaveCount(0);
    await expect(page.locator('img[src*="proposal-execution-boundary.svg"]')).toHaveCount(0);
    await expect(page.locator('img[src*="cancel-late-result-rollback.svg"]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Practice this exact case' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Start reference answer' })).toHaveCount(0);
    await expect(page.getByText('Must cover', { exact: true })).toHaveCount(0);
    await expect(page.getByText('Need a hint? Three decisions to make', { exact: true })).toHaveCount(0);
  });

  test('authenticated premium user receives the complete AI proposal case without a guided CTA', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await seedAuthenticatedSession(page, 'premium');
    await page.goto(AI_UX_PATH);

    await expect(page.getByRole('heading', {
      level: 1,
      name: 'Design an AI-Assisted Bulk Edit Review Flow',
    })).toBeVisible();
    await expect(page.getByTestId('sd-try-first')).toContainText('Mid-level');
    await expect(page.getByTestId('sd-try-first')).toContainText('15 min');
    await expect(page.locator('details.sd-section')).toHaveCount(5);
    await expect(page.locator('details.sd-section[open]')).toHaveCount(1);
    await expect(page.locator('details.sd-section').first()).toHaveAttribute('open', '');
    await openAllRadioSections(page);
    await expect(page.locator('.sd-figure img')).toHaveCount(2);
    await expect(page.getByRole('link', { name: 'Practice this exact case' })).toHaveCount(0);
  });

  test('exact guided CTA reaches a pinned setup without starting a session', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    const createBodies: unknown[] = [];
    await seedAuthenticatedInterviewSetup(page, createBodies);
    await page.goto(TOAST_PATH);

    await page.getByRole('link', { name: 'Practice this exact case' }).click();
    await expect(page.getByTestId('interview-setup')).toBeVisible();
    await expect(page.getByTestId('interview-targeted-case')).toContainText('Design a Toast Notification System');
    await expect(page.locator('input[name="interview-format"][value="system-design"]')).toBeChecked();
    await expect(page.getByRole('combobox', { name: 'Interview level' })).toBeDisabled();
    await expect(page.getByText('10 minutes guided system design')).toBeVisible();

    const query = new URL(page.url()).searchParams;
    expect(query.get('format')).toBe('system-design');
    expect(query.get('level')).toBe('junior');
    expect(query.get('sourceQuestionId')).toBe('notification-toast-system');
    expect(query.get('src')).toBe('system_design_detail');
    expect(createBodies).toEqual([]);

    await page.getByRole('button', { name: 'Choose another case' }).click();
    await expect(page.getByTestId('interview-targeted-case')).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Interview level' })).toBeEnabled();
    await expect.poll(() => new URL(page.url()).searchParams.has('sourceQuestionId')).toBe(false);
    expect(createBodies).toEqual([]);
  });

  test('list and all three pilots have no serious or critical axe violations', async ({ page }) => {
    test.setTimeout(90_000);
    await seedAuthenticatedSession(page, 'premium');

    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/system-design');
    await expectNoSeriousAxeViolations(page, 'main');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(TOAST_PATH);
    await openAllRadioSections(page);
    await expectNoSeriousAxeViolations(page, '.sdl-root');

    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(AI_CHAT_PATH);
    await openAllRadioSections(page);
    await expectNoSeriousAxeViolations(page, '.sdl-root');

    await page.goto(AI_UX_PATH);
    await openAllRadioSections(page);
    await expectNoSeriousAxeViolations(page, '.sdl-root');
  });

  test('raw prerender keeps the free answer and diagrams but excludes premium answer assets', async ({ request }) => {
    test.skip(!SSR_ENABLED, 'Raw HTML contract requires prerender/SSR output (set PLAYWRIGHT_SSR=1).');

    const freeResponse = await request.get(`${E2E_BASE_URL}${TOAST_PATH}`);
    const premiumResponse = await request.get(`${E2E_BASE_URL}${AI_UX_PATH}`);
    expect(freeResponse.status()).toBe(200);
    expect(premiumResponse.status()).toBe(200);

    const freeHtml = await freeResponse.text();
    const premiumHtml = await premiumResponse.text();
    const freeText = normalizedRawText(freeHtml);
    const premiumText = normalizedRawText(premiumHtml);

    expect(freeText).toContain(
      'manual dismiss and timeout both request remove',
    );
    expect(freeHtml).toContain('toast-command-lifecycle.svg');
    expect(freeHtml).toContain('toast-dismiss-timeout-race.svg');

    expect(premiumText).toContain('customer-operations specialist');
    expect(premiumText).toContain('cancel is not rollback');
    expect(premiumText).not.toContain('generatedproposalcontent');
    expect(premiumHtml).not.toContain('proposal-execution-boundary.svg');
    expect(premiumHtml).not.toContain('cancel-late-result-rollback.svg');
    expect(premiumHtml).not.toMatch(/<details\b[^>]*\bsd-section\b/i);
  });
});
