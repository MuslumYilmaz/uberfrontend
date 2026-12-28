import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { buildMockUser, installAuthMock } from './auth-mocks';
import { JS_QUESTION } from './helpers';

type DifficultyFilter = 'easy' | 'intermediate' | 'hard';
type ImportanceTier = 'low' | 'medium' | 'high';
type CodingQuestionPayload = {
  id?: string;
  difficulty?: string;
  importance?: number;
};

const TRACK_FILTER_TEST = {
  slug: 'faang',
  tech: 'javascript',
  id: 'js-throttle',
  title: 'Throttle Function',
} as const;

function resolveBaseUrl(): string {
  if (process.env.PLAYWRIGHT_BASE_URL) return process.env.PLAYWRIGHT_BASE_URL;
  const host = process.env.PLAYWRIGHT_HOST || '127.0.0.1';
  const port = process.env.PLAYWRIGHT_PORT || '4200';
  return `http://${host}:${port}`;
}

function normalizeDifficulty(raw?: string): DifficultyFilter {
  const v = (raw || '').toLowerCase();
  if (v === 'easy') return 'easy';
  if (v === 'hard') return 'hard';
  return 'intermediate';
}

function tierFromImportance(raw?: number): ImportanceTier {
  const v = Number.isFinite(raw) ? (raw as number) : 0;
  if (v >= 4) return 'high';
  if (v >= 2) return 'medium';
  return 'low';
}

async function resolveQuestionFilters(
  page: Page,
  tech: string,
  id: string,
): Promise<{ difficulty: DifficultyFilter; importance: ImportanceTier }> {
  const baseUrl = resolveBaseUrl();
  const response = await page.request.get(`${baseUrl}/assets/questions/${tech}/coding.json`);
  expect(response.ok()).toBeTruthy();

  const payload = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error(`Expected question bank array for tech "${tech}".`);
  }

  const question = (payload as CodingQuestionPayload[]).find((entry) => entry?.id === id);
  if (!question) {
    throw new Error(`Question "${id}" not found in ${tech} coding bank.`);
  }

  return {
    difficulty: normalizeDifficulty(question.difficulty),
    importance: tierFromImportance(question.importance),
  };
}

async function seedPremiumSession(page: Page) {
  const baseUrl = resolveBaseUrl();
  const token = `e2e-token-premium-${Date.now()}`;
  const user = buildMockUser({
    _id: 'e2e-user-premium',
    username: 'premium_user',
    email: 'premium@example.com',
    accessTier: 'premium',
  });

  await installAuthMock(page, { token, user });

  await page.goto('/');
  await page.context().addCookies([{
    name: 'access_token',
    value: encodeURIComponent(token),
    url: baseUrl,
  }]);
  await page.evaluate(() => {
    localStorage.setItem('fa:auth:session', '1');
  });
  await page.reload();
}

test('coding list filters sync to URL and persist on reload + back', async ({ page }) => {
  const jsFilters = await resolveQuestionFilters(page, JS_QUESTION.tech, JS_QUESTION.id);

  await page.goto('/coding');
  await expect(page.getByTestId('coding-list-page')).toBeVisible();
  await expect(page.getByLabel('Search questions', { exact: true })).toBeVisible();
  const technologyLinks = page.getByTestId('coding-tech-question-hubs').getByRole('link');
  await expect(technologyLinks).toHaveCount(7);

  await page.getByTestId('filter-tech-javascript').click();
  await expect(page).toHaveURL(/tech=javascript/);
  await expect(technologyLinks).toHaveCount(1);
  await expect(technologyLinks).toHaveAttribute('href', '/javascript/interview-questions');
  await page.getByTestId(`filter-difficulty-${jsFilters.difficulty}`).click();
  await page.getByTestId(`filter-importance-${jsFilters.importance}`).click();
  await page.getByTestId('coding-list-search').fill(JS_QUESTION.title);

  await expect(page).toHaveURL(/\/coding/);
  await expect(page).toHaveURL(/tech=javascript/);
  await expect(page).toHaveURL(new RegExp(`diff=${jsFilters.difficulty}`));
  await expect(page).toHaveURL(new RegExp(`imp=${jsFilters.importance}`));
  await expect(page).toHaveURL(/q=Clamp/);
  await expect(page.getByTestId(`question-card-${JS_QUESTION.id}`)).toBeVisible();

  await page.reload();
  await expect(page.getByTestId('coding-list-page')).toBeVisible();
  await expect(technologyLinks).toHaveCount(1);
  await expect(technologyLinks).toHaveAttribute('href', '/javascript/interview-questions');

  await expect(page.getByTestId('coding-list-search')).toHaveValue(JS_QUESTION.title);
  await expect(page.getByTestId('filter-tech-javascript')).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId(`filter-difficulty-${jsFilters.difficulty}`).locator('input')).toBeChecked();
  await expect(page.getByTestId(`filter-importance-${jsFilters.importance}`).locator('input')).toBeChecked();
  await expect(page.getByTestId(`question-card-${JS_QUESTION.id}`)).toBeVisible();

  await page.getByTestId(`question-card-${JS_QUESTION.id}`).click();
  await expect(page).toHaveURL(
    new URL(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`, page.url()).href,
  );
  await expect(page.getByTestId('coding-detail-page')).toBeVisible();

  await page.goBack();
  await expect(page.getByTestId('coding-list-page')).toBeVisible();
  await expect(technologyLinks).toHaveCount(1);
  await expect(technologyLinks).toHaveAttribute('href', '/javascript/interview-questions');

  await expect(page).toHaveURL(/tech=javascript/);
  await expect(page).toHaveURL(new RegExp(`diff=${jsFilters.difficulty}`));
  await expect(page).toHaveURL(new RegExp(`imp=${jsFilters.importance}`));
  await expect(page).toHaveURL(/q=Clamp/);
  await expect(page.getByTestId('coding-list-search')).toHaveValue(JS_QUESTION.title);
  await expect(page.getByTestId('filter-tech-javascript')).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId(`filter-difficulty-${jsFilters.difficulty}`).locator('input')).toBeChecked();
  await expect(page.getByTestId(`filter-importance-${jsFilters.importance}`).locator('input')).toBeChecked();
  await expect(page.getByTestId(`question-card-${JS_QUESTION.id}`)).toBeVisible();
});

test('Back from a task keeps the filters of a practice type that was chosen after them', async ({ page }) => {
  await page.goto('/coding?view=formats&category=ui');
  const search = page.getByTestId('coding-list-search');
  const easy = page.getByTestId('filter-difficulty-easy').locator('input');
  await search.fill('array');
  await page.getByTestId('filter-difficulty-easy').click();
  await page.getByLabel('Tech and category filters').getByText('JavaScript functions').click();
  await expect(page).toHaveURL(/category=js-fn/);
  await expect(search).toHaveValue('array');

  await page.locator('[data-testid^="question-card-"]').first().click();
  await expect(page.getByTestId('coding-detail-page')).toBeVisible();
  await page.goBack();

  await expect(page).toHaveURL(/category=js-fn/);
  await expect(search).toHaveValue('array');
  await expect(easy).toBeChecked();
});

test('track filters sync to URL and persist on reload + back', async ({ page }) => {
  const trackFilters = await resolveQuestionFilters(page, TRACK_FILTER_TEST.tech, TRACK_FILTER_TEST.id);

  await seedPremiumSession(page);
  await page.goto(`/tracks/${TRACK_FILTER_TEST.slug}`);
  await expect(page.getByTestId('track-detail-page')).toBeVisible();
  await expect(page.getByTestId('track-filter-kind-all')).toBeVisible();
  await expect(page.getByLabel('Search questions in this track', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Sort track questions', { exact: true })).toBeVisible();

  await page.getByTestId('track-filter-kind-coding').click();
  await page.getByTestId('track-filter-tech-javascript').click();
  await page.getByTestId(`track-filter-diff-${trackFilters.difficulty}`).click();
  await page.getByTestId(`track-filter-imp-${trackFilters.importance}`).click();
  await page.getByTestId('track-filter-search').fill(TRACK_FILTER_TEST.title);

  await expect(page).toHaveURL(new RegExp(`/tracks/${TRACK_FILTER_TEST.slug}`));
  await expect(page).toHaveURL(/kind=coding/);
  await expect(page).toHaveURL(/tech=javascript/);
  await expect(page).toHaveURL(new RegExp(`diff=${trackFilters.difficulty}`));
  await expect(page).toHaveURL(new RegExp(`imp=${trackFilters.importance}`));
  await expect(page).toHaveURL(/q=Throttle(?:\+|%20)Function/);
  await expect(page.getByTestId(`track-question-card-${TRACK_FILTER_TEST.id}`)).toBeVisible();

  await page.reload();
  await expect(page.getByTestId('track-detail-page')).toBeVisible();
  await expect(page.getByTestId('track-filter-kind-all')).toBeVisible();

  await expect(page.getByTestId('track-filter-search')).toHaveValue(TRACK_FILTER_TEST.title);
  await expect(page.getByTestId('track-filter-kind-coding')).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId('track-filter-tech-javascript')).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId(`track-filter-diff-${trackFilters.difficulty}`)).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId(`track-filter-imp-${trackFilters.importance}`)).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId(`track-question-card-${TRACK_FILTER_TEST.id}`)).toBeVisible();

  await page.getByTestId(`track-question-card-${TRACK_FILTER_TEST.id}`).click();
  await page.waitForURL(new RegExp(`/${TRACK_FILTER_TEST.tech}/coding/${TRACK_FILTER_TEST.id}$`));

  await expect(page.getByTestId('coding-detail-page')).toBeVisible();
  await expect(page.getByTestId('question-title')).toHaveText(TRACK_FILTER_TEST.title);

  await page.goBack();
  await expect(page.getByTestId('track-detail-page')).toBeVisible();
  await expect(page.getByTestId('track-filter-kind-all')).toBeVisible();

  await expect(page).toHaveURL(/kind=coding/);
  await expect(page).toHaveURL(/tech=javascript/);
  await expect(page).toHaveURL(new RegExp(`diff=${trackFilters.difficulty}`));
  await expect(page).toHaveURL(new RegExp(`imp=${trackFilters.importance}`));
  await expect(page).toHaveURL(/q=Throttle(?:\+|%20)Function/);
  await expect(page.getByTestId('track-filter-search')).toHaveValue(TRACK_FILTER_TEST.title);
  await expect(page.getByTestId('track-filter-kind-coding')).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId('track-filter-tech-javascript')).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId(`track-filter-diff-${trackFilters.difficulty}`)).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId(`track-filter-imp-${trackFilters.importance}`)).toHaveClass(/fa-chip--selected/);
  await expect(page.getByTestId(`track-question-card-${TRACK_FILTER_TEST.id}`)).toBeVisible();
});
