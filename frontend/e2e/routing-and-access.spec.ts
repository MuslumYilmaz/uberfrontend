import { test, expect } from './fixtures';
import { buildMockUser, installAuthMock } from './auth-mocks';

type MockUser = ReturnType<typeof buildMockUser>;

function resolveBaseUrl(): string {
  if (process.env.PLAYWRIGHT_BASE_URL) return process.env.PLAYWRIGHT_BASE_URL;
  const host = process.env.PLAYWRIGHT_HOST || '127.0.0.1';
  const port = process.env.PLAYWRIGHT_PORT || '4200';
  return `http://${host}:${port}`;
}

async function login(page: any, user: MockUser, password = 'secret123', opts?: { navigate?: boolean }) {
  if (opts?.navigate !== false) {
    await page.goto('/auth/login');
  }
  await expect(page.getByTestId('login-page')).toBeVisible();

  await page.getByTestId('login-email').fill(user.email);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();
}

async function seedPremiumSession(page: any, overrides: Record<string, unknown> = {}) {
  const baseUrl = resolveBaseUrl();
  const token = `e2e-token-company-premium-${Date.now()}`;
  const user = {
    ...buildMockUser({
      _id: 'e2e-company-premium-user',
      username: 'company_premium_user',
      email: 'company-premium@example.com',
      accessTier: 'premium',
    }),
    ...overrides,
  };

  await installAuthMock(page, {
    token,
    user,
    validLogin: { emailOrUsername: user.email, password: 'secret123' },
  });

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

test.describe('routing and access critical paths', () => {
  test.use({
    // Guest checks intentionally trigger /api/auth/me 401 in guard flows.
    consoleErrorAllowlist: ['\\/api\\/auth\\/me'],
  });

  test('onboarding quick-start submits and reveals personalized next actions', async ({ page }) => {
    await page.goto('/onboarding/quick-start');
    await expect(page.getByTestId('onboarding-quick-start-page')).toBeVisible();

    await page.getByRole('button', { name: 'Show my next actions' }).click();
    await expect(page.getByRole('heading', { name: 'Your personalized next action list' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Go to dashboard' })).toBeVisible();
  });

  test('auth guard redirects to login and returns to /profile after successful login', async ({ page }) => {
    const token = `e2e-token-profile-redirect-${Date.now()}`;
    const user = buildMockUser({
      _id: 'e2e-profile-redirect-user',
      username: 'profile_redirect_user',
      email: 'profile-redirect@example.com',
    });

    await installAuthMock(page, {
      token,
      user,
      validLogin: { emailOrUsername: user.email, password: 'secret123' },
    });

    await page.goto('/profile');
    await expect(page).toHaveURL(/\/auth\/login\?redirectTo=%2Fprofile/);

    await login(page, user, 'secret123', { navigate: false });
    await expect(page).toHaveURL('/profile');
    await expect(page.getByRole('button', { name: 'Billing' })).toBeVisible();
  });

  test('stale session hint is cleared when /api/auth/me returns 401', async ({ page }) => {
    const token = `e2e-token-stale-session-${Date.now()}`;
    const user = buildMockUser({
      _id: 'e2e-stale-session-user',
      username: 'stale_session_user',
      email: 'stale-session@example.com',
    });

    await installAuthMock(page, { token, user });
    await page.addInitScript(() => {
      localStorage.setItem('fa:auth:session', '1');
    });

    await page.goto('/profile');
    await expect(page).toHaveURL(/\/auth\/login\?redirectTo=%2Fprofile/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem('fa:auth:session'))).toBe(null);
  });

  test('dashboard daily complete updates status and focus-areas CTA navigates', async ({ page }) => {
    const token = `e2e-token-dashboard-${Date.now()}`;
    // Only an item that is solved already can be marked; any other one is started from the card.
    const user = buildMockUser({
      _id: 'e2e-dashboard-user',
      username: 'dashboard_user',
      email: 'dashboard@example.com',
      solvedQuestionIds: ['mock-daily-challenge'],
    });

    await installAuthMock(page, {
      token,
      user,
      validLogin: { emailOrUsername: user.email, password: 'secret123' },
    });

    await login(page, user);
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByTestId('dashboard-page')).toBeVisible();

    await page.getByTestId('dashboard-daily-complete').click();
    await expect(page.getByText(/Today’s practice completed\.|Already completed for today\./)).toBeVisible();

    await page.locator('[data-testid="dashboard-library-link"][data-destination="tech_lanes"]').click();
    await expect(page).toHaveURL('/focus-areas');
    await expect(page.getByRole('heading', { name: 'Frontend Interview Focus Areas' })).toBeVisible();
  });

  test('dashboard prep goal updates readiness loop and recommendation route', async ({ page }) => {
    const token = `e2e-token-dashboard-prep-${Date.now()}`;
    const user = buildMockUser({
      _id: 'e2e-dashboard-prep-user',
      username: 'dashboard_prep_user',
      email: 'dashboard-prep@example.com',
    });

    await installAuthMock(page, {
      token,
      user,
      validLogin: { emailOrUsername: user.email, password: 'secret123' },
    });

    await login(page, user);
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByTestId('dashboard-prep-loop')).toBeVisible();

    await page.getByTestId('dashboard-prep-target-toggle').click();
    await page.getByTestId('dashboard-prep-goal-level').selectOption('senior');
    await page.getByTestId('dashboard-prep-goal-save').click();

    await expect(page.getByText('Target saved. Readiness recalculated for Senior expectations.')).toBeVisible();
    await expect(page.getByTestId('dashboard-prep-goal-label')).toContainText('JavaScript senior prep');
    await page.getByTestId('dashboard-prep-breakdown-toggle').click();
    await expect(page.getByText('Senior JavaScript target: 18 coding, 28 concepts, 1 currently available JS debug scenario, 4 JS tradeoffs, 12 intermediate/hard drills, 4 hard drills.')).toBeVisible();

    await page.getByTestId('dashboard-prep-next-drill').click();
    await expect(page).toHaveURL('/javascript/coding/js-is-object-empty');
    await expect(page.getByTestId('coding-detail-page')).toBeVisible();
  });

  test('a direct link sends anonymous users to the public guide without rendering the full Google company route', async ({ page }) => {
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({ error: 'Unauthorized' }),
      });
    });

    await page.goto('/companies/google');

    await expect(page).toHaveURL(/\/companies\/google\/preview$/);
    await expect(page.getByRole('heading', { name: 'Premium company questions' })).toHaveCount(0);
    await expect(page.locator('app-company-detail')).toHaveCount(0);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Google Frontend Practice Group' }),
    ).toHaveCount(0);
    await expect(page.getByRole('heading', { name: /how google evaluates front-end engineers/i })).toHaveCount(0);
  });

  test('premium users read the public company guide and still open the full company set', async ({ page }) => {
    await seedPremiumSession(page);

    await page.goto('/companies/google/preview');
    await expect(page).toHaveURL('/companies/google/preview');
    await expect(page.getByRole('heading', { level: 1, name: 'Google Frontend Interview Questions' })).toBeVisible();
    await expect(page.getByTestId('company-plan-entry')).toContainText('With Premium, your plan opens right away.');
    await expect(page.getByRole('link', { name: 'Unlock the full Google practice set' })).toBeHidden();

    await page.getByTestId('company-set-entry').getByRole('link', { name: 'Open the Google set' }).click();
    await expect(page).toHaveURL('/companies/google/all');
    await expect(page.getByTestId('company-detail-links').getByRole('link', { name: 'Read the Google guide' })).toHaveAttribute('href', '/companies/google/preview');
    await expect(page.locator('app-company-detail')).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Google Frontend Practice Group' }),
    ).toBeVisible();
  });

  test('the company plan opens for Premium, renews an ended member, sends a free account to its preview and a guest to sign in', async ({ page }) => {
    // "Later" has no date, so no date warning depends on the day the suite runs.
    const companyPlan = {
      companies: [{ slug: 'elevenlabs' }],
      level: 'senior',
      when: 'later',
      createdAt: new Date().toISOString(),
      passedRounds: [],
      markedDone: [],
    };

    await page.goto('/companies/plan');
    await expect(page).toHaveURL('/auth/login?redirectTo=%2Fcompanies%2Fplan');

    await seedPremiumSession(page, { accessTier: 'free', companyPlan });
    await page.goto('/companies/plan');
    await expect(page).toHaveURL('/companies/preview');
    await expect(page.getByRole('heading', { level: 1, name: 'Your ElevenLabs plan at a glance' })).toBeVisible();

    await seedPremiumSession(page, { companyPlan });
    await page.goto('/companies/plan');
    await expect(page).toHaveURL('/companies/plan');
    await expect(page.getByRole('heading', { level: 1, name: 'Your ElevenLabs plan is ready' })).toBeVisible();
    await expect(page.getByTestId('company-plan-next')).toBeVisible();

    // The next day, /companies and the header lead back to it.
    await page.goto('/companies');
    await expect(page.getByTestId('company-plan-resume')).toContainText('Continue your ElevenLabs plan');
    await page.getByTestId('company-plan-resume-open').click();
    await expect(page).toHaveURL('/companies/plan');
    await page.goto('/interview-questions');
    await page.getByTestId('header-company-plan').click();
    await expect(page).toHaveURL('/companies/plan');

    await seedPremiumSession(page, { accessTier: 'free', entitlements: { pro: { status: 'expired', validUntil: null } }, companyPlan });
    await page.goto('/companies/plan');
    await expect(page.getByRole('heading', { level: 1, name: 'Your ElevenLabs plan is saved' })).toBeVisible();
    await expect(page.getByTestId('company-plan-next')).toContainText('Renew Premium');
  });

  test('track preview route redirects premium users to full track detail', async ({ page }) => {
    await seedPremiumSession(page);

    await page.goto('/tracks/foundations-30d/preview');
    await expect(page).toHaveURL('/tracks/foundations-30d');
    await expect(page.getByTestId('track-detail-page')).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Foundations Track (30 days)' }),
    ).toBeVisible();
    await expect(page.getByTestId('track-preview-page')).toHaveCount(0);
  });

  test('interview questions master hub loads and renders question entries', async ({ page }) => {
    await page.goto('/interview-questions');
    await expect(page.getByRole('heading', { level: 1, name: 'Frontend Interview Questions and Answers' })).toBeVisible();
    await expect(page.locator('.iq-item')).not.toHaveCount(0);
  });

  test('legacy aliases redirect to the current canonical routes', async ({ page }) => {
    await page.goto('/safeJsonParse');
    await expect(page).toHaveURL('/javascript/coding/js-safe-json-parse');
    await expect(page.getByTestId('coding-detail-page')).toBeVisible();

    await page.goto('/code-reviews');
    await expect(page).toHaveURL('/coding');

    await page.goto('/guides/playbook/intro');
    await expect(page).toHaveURL('/guides/interview-blueprint/intro');
    await expect(page.getByRole('heading', { name: /frontend interview preparation guide/i })).toBeVisible();
  });

  test('invalid guide slugs redirect to 404 and preserve the missing path', async ({ page }) => {
    await page.goto('/guides/interview-blueprint/not-a-real-guide');
    await expect(page).toHaveURL('/404');
    await expect(page.getByTestId('not-found-page')).toBeVisible();
    await expect.poll(() => page.evaluate(() => sessionStorage.getItem('fa:lastMissing'))).toBe('/guides/interview-blueprint/not-a-real-guide');
  });

  test.describe('invalid practice question slugs', () => {
    // The question's own file is asked for next to the list that proves the address wrong.
    test.use({ consoleErrorAllowlist: ['/assets/questions/javascript/coding/not-a-real-question\\.json'] });

    test('invalid practice question slugs redirect to 404', async ({ page }) => {
      await page.goto('/javascript/coding/not-a-real-question');
      await expect(page).toHaveURL('/404');
      await expect(page.getByTestId('not-found-page')).toBeVisible();
    });
  });
});
