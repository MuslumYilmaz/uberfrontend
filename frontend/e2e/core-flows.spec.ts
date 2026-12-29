import { test, expect } from './fixtures';
import {
  JS_QUESTION,
  WEB_QUESTION,
  getMonacoModelValue,
  setMonacoModelValue,
  waitForIframeReady,
  waitForIndexedDbKeyPrefixContains,
} from './helpers';

test('app loads (showcase + dashboard) without console errors', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('showcase-hero-title')).toBeVisible();

  await page.goto('/dashboard');
  await expect(page.getByTestId('dashboard-page')).toBeVisible();
});

test('navigate list -> open question detail -> editor visible', async ({ page }) => {
  await page.goto('/coding');
  await expect(page.getByTestId('coding-list-page')).toBeVisible();

  await page.getByTestId(`question-card-${JS_QUESTION.id}`).click();

  await expect(page).toHaveURL(
    new URL(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`, page.url()).href,
  );
  await expect(page.getByTestId('coding-detail-page')).toBeVisible();
  await expect(page.getByTestId('question-title')).toHaveText(JS_QUESTION.title);
  await expect(page.getByTestId('js-panel')).toBeVisible();
  await expect(page.getByTestId('js-code-editor')).toBeVisible();
});

test('first trusted pointer on question metadata opens its detail route', async ({ page }) => {
  await page.goto('/coding');

  const card = page.getByTestId(`question-card-${JS_QUESTION.id}`);
  const difficultyChip = card.locator(
    '.fa-question-row__meta-chip[aria-label^="Difficulty:"]',
  );
  await expect(difficultyChip).toBeVisible();

  const expectedDetailUrl = new URL(
    `/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`,
    page.url(),
  ).href;
  await difficultyChip.click();

  await expect(page).toHaveURL(expectedDetailUrl);
  await expect(page.getByTestId('coding-detail-page')).toBeVisible();
});

test('change filter/sort -> list updates -> open result', async ({ page }) => {
  await page.goto('/coding');
  await expect(page.getByTestId('coding-list-page')).toBeVisible();

  await page.getByTestId('filter-tech-javascript').click();
  await expect(page).toHaveURL(/tech=javascript/);

  await page.getByTestId('filter-difficulty-easy').click();
  await expect(page).toHaveURL(/diff=easy/);

  await page.getByTestId('coding-list-sort-trigger').click();
  await page.getByTestId('coding-list-sort-title-asc').click();
  await expect(page.getByTestId('coding-list-sort-trigger')).toContainText('Title: A to Z');

  await page.getByTestId('coding-list-search').fill('Clamp');
  await expect(page).toHaveURL(/q=Clamp/);
  await expect(page.getByTestId(`question-card-${JS_QUESTION.id}`)).toBeVisible();

  await page.getByTestId(`question-row-title-question-card-${JS_QUESTION.id}`).click();
  await expect(page.getByTestId('question-title')).toHaveText(JS_QUESTION.title);
});

test('the library downloads lists and an opened task only itself, never the solutions and tests of a whole bank', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (request) => {
    const file = /\/assets\/questions\/(\w+\/(?:coding|trivia|debug)[./].+?)\.json/.exec(request.url())?.[1];
    if (file) asked.push(file);
  });
  const lists = (file: string) => file.endsWith('.list');

  await page.goto('/coding');
  await expect(page.getByTestId('coding-list-page')).toBeVisible();
  await page.getByTestId('coding-list-search').fill('Clamp');
  await expect(page.getByTestId(`question-card-${JS_QUESTION.id}`)).toBeVisible();
  expect(asked).toContain('javascript/coding.list');
  expect(asked.filter((file) => !lists(file))).toEqual([]);

  await page.getByTestId(`question-row-title-question-card-${JS_QUESTION.id}`).click();
  await expect(page.getByTestId('js-run-tests')).toBeEnabled();
  await page.getByTestId('coding-solution-tab').click();
  await expect(page.locator('section:has(h3:has-text("Similar questions")) a[href*="/javascript/coding/"]').first()).toBeVisible();
  expect(asked.filter((file) => !lists(file))).toEqual([`javascript/coding/${JS_QUESTION.id}`]);
});

test('run JS tests -> results appear with PASS/FAIL labels', async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  await expect(page.getByTestId('js-panel')).toBeVisible();
  await expect(page.getByTestId('js-run-tests')).toBeEnabled();

  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  await setMonacoModelValue(
    page,
    codeModelKey,
    [
      'export default function clamp(value, lower, upper) {',
      '  return lower;',
      '}',
      '',
    ].join('\n'),
  );

  await page.getByTestId('js-run-tests').click();

  const results = page.getByTestId('js-results-panel').getByTestId('test-result');
  await expect(results).not.toHaveCount(0);

  const statuses = await page.getByTestId('js-results-panel').locator('[data-testid="test-status"]').allTextContents();
  expect(statuses.some((s: string) => s.includes('PASS'))).toBeTruthy();
  expect(statuses.some((s: string) => s.includes('FAIL'))).toBeTruthy();
});

test('question change via similar questions clears prior test results', async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  await expect(page.getByTestId('js-panel')).toBeVisible();
  await expect(page.getByTestId('js-run-tests')).toBeEnabled();

  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  await setMonacoModelValue(
    page,
    codeModelKey,
    [
      'export default function clamp(value, lower, upper) {',
      '  return lower;',
      '}',
      '',
    ].join('\n'),
  );

  await page.getByTestId('js-run-tests').click();
  const results = page.getByTestId('js-results-panel').getByTestId('test-result');
  await expect(results).not.toHaveCount(0);

  await page.getByTestId('coding-solution-tab').click();
  const similarLinks = page.locator('section:has(h3:has-text("Similar questions")) a[href*="/javascript/coding/"]');
  await expect(similarLinks.first()).toBeVisible();
  await similarLinks.first().click();

  await expect(page).not.toHaveURL(new RegExp(`/${JS_QUESTION.id}$`));
  await expect(page.getByTestId('js-results-panel').getByTestId('test-result')).toHaveCount(0);
  await expect(page.getByTestId('js-results-panel')).toContainText('Run tests to see results.');
});

test('persistence: partial edit -> refresh -> code restored safely', async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  await expect(page.getByTestId('js-panel')).toBeVisible();
  await expect(page.getByTestId('js-run-tests')).toBeEnabled();

  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  const original = await getMonacoModelValue(page, codeModelKey);
  const marker = `// e2e-partial-${Date.now()}`;
  const nextCode = `${original}\n${marker}\n`;

  await setMonacoModelValue(page, codeModelKey, nextCode);

  // Wait for persistence (IndexedDB primary in this app)
  await waitForIndexedDbKeyPrefixContains(page, {
    dbName: 'frontendatlas',
    storeName: 'fa_js',
    keyPrefix: `v2:code:js2:${JS_QUESTION.id}@`,
    substring: marker,
  });

  await page.reload();
  await expect(page.getByTestId('js-panel')).toBeVisible();

  await expect.poll(() => getMonacoModelValue(page, codeModelKey)).toContain(marker);
});

test.describe('offline/slow static assets', () => {
  test.use({
    // Scoped allowlist: expected offline network errors for question JSON only.
    consoleErrorAllowlist: [
      'Failed to load resource:.*\\/assets\\/questions\\/.*\\.json',
      'GET .*\\/assets\\/questions\\/.*\\.json.*net::ERR_',
    ],
  });

  test('offline/slow static assets -> shows user-friendly state (no crash)', async ({ page }) => {
    // Simulate static asset failures for question data.
    await page.route('**/assets/questions/**/*.json', async (route: any) => {
      await route.abort('internetdisconnected');
    });

    await page.goto('/coding');
    await expect(page.getByTestId('coding-list-page')).toBeVisible();

    // Flip app's offline banner on without breaking the already-loaded shell.
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await expect(page.getByTestId('offline-banner')).toBeVisible();
    await expect
      .poll(async () => {
        const emptyVisible = await page.getByTestId('coding-empty-state').isVisible().catch(() => false);
        const cardCount = await page.locator('[data-testid^="question-card-"]').count();
        return emptyVisible || cardCount > 0;
      })
      .toBe(true);
  });

  test('a task that does not arrive says so and keeps its address, so a reload opens it', async ({ page }) => {
    await page.goto('/coding');
    await page.getByTestId('coding-list-search').fill('Clamp');
    const row = page.getByTestId(`question-row-title-question-card-${JS_QUESTION.id}`);
    await expect(row).toBeVisible();

    await page.route('**/assets/questions/**/*.json*', (route) => route.abort('internetdisconnected'));
    await row.click();
    await expect(page.getByText('This question did not load.')).toBeVisible();
    await expect(page).toHaveURL(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);

    await page.unroute('**/assets/questions/**/*.json*');
    await page.reload();
    await expect(page.getByTestId('question-title')).toHaveText(JS_QUESTION.title);
    await expect(page.getByTestId('js-run-tests')).toBeEnabled();
  });
});

test('deep link to question detail works after hard refresh', async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  await expect(page.getByTestId('question-title')).toHaveText(JS_QUESTION.title);
  await expect(page.getByTestId('js-panel')).toBeVisible();

  await page.reload();

  await expect(page.getByTestId('question-title')).toHaveText(JS_QUESTION.title);
  await expect(page.getByTestId('js-panel')).toBeVisible();
  await expect(page.getByTestId('js-code-editor')).toBeVisible();
});
