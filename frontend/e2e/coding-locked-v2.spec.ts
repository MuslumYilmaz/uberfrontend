import type { Page } from '@playwright/test';
import { buildMockUser, installAuthMock } from './auth-mocks';
import { expect, test } from './fixtures';

// The Premium lock page of a coding task. A guest sees the task's shape, the companies behind it and three ways to
// Premium; a phone gets one column and its note; a member gets the workspace. The checkout config is answered from
// memory, so nothing reaches a backend.

const TASK = '/javascript/coding/js-throttle';
const PHONE_NOTE = 'On a phone this task opens as a question with its solution; the workspace is on a desktop or tablet.';

const stubCheckoutConfig = (page: Page) =>
  page.route('**/api/billing/checkout/config*', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test('a guest on a desktop reads the facts, the companies and what Premium opens; the card leads to pricing', async ({ page }) => {
  await stubCheckoutConfig(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(TASK);
  await expect(page.getByTestId('coding-locked-page')).toBeVisible();
  await expect(page.getByTestId('question-title')).toContainText('Throttle');
  await expect(page.getByTestId('coding-locked-chip')).toHaveText('Premium');
  await expect(page.getByTestId('coding-locked-facts')).toContainText(/\d+ checks\s*·\s*JavaScript/);

  // The companies: one open, the rest counted. Opening the strip shows the lock card and blurred rows, never the names.
  await expect(page.getByTestId('company-strip-lead')).toContainText(/Google/);
  await page.getByTestId('company-strip-toggle').click();
  await expect(page.getByTestId('company-strip-lock')).toBeVisible();
  const lockedRow = page.getByTestId('company-strip-rows').locator('[data-locked]').first();
  await expect(lockedRow).toBeVisible();
  await expect(lockedRow.locator('a')).toHaveCount(0);

  // The byline names who keeps the task, linked to the public record of the work.
  const byline = page.locator('.locked-meta');
  await expect(byline).toContainText('FrontendAtlas · maintained by Müslüm Yılmaz');
  await expect(byline.getByRole('link', { name: 'Müslüm Yılmaz' })).toHaveAttribute('href', 'https://github.com/MuslumYilmaz');

  // The card: the checks by count and first name, the approaches, the price from the same figures as the plan cards,
  // the two promises in the pricing page's words, and the person behind the checks.
  const card = page.getByTestId('premium-task-card');
  await expect(card.getByRole('heading', { name: 'What Premium opens on this task' })).toBeVisible();
  await expect(page.getByTestId('premium-task-card-checks')).toContainText(/\d+ checks that run on your code: “/);
  await expect(page.getByTestId('premium-task-card-approaches')).toContainText('solution walkthrough');
  await expect(page.getByTestId('premium-task-card-price')).toContainText('Premium is $');
  await expect(card.locator('.premium-task-card__terms')).toContainText('First purchase: full refund within 14 days · Cancel anytime.');
  await expect(page.getByTestId('premium-task-card-maintainer'))
    .toHaveText(/Checks and walkthroughs maintained by Müslüm Yılmaz, senior frontend engineer · GitHub ↗/);

  // The rare actions are one line of text; the card's button stays the only primary one on the left.
  await expect(page.getByTestId('coding-locked-actions-line')).toHaveText('Report access issue · Already Premium? Sign in');
  await expect(page.getByTestId('coding-locked-sign-in')).not.toHaveClass(/fa-btn/);

  // The workspace skeleton: the first check in clear, the others blurred, inert and out of snippets' reach.
  await expect(page.getByTestId('coding-locked-side')).toBeVisible();
  const checks = page.getByTestId('coding-locked-checks').locator('li');
  expect(await checks.count()).toBeGreaterThan(1);
  await expect(checks.first().locator('.premium-locked')).toHaveCount(0);
  await expect(checks.nth(1).locator('.premium-locked[data-nosnippet][aria-hidden="true"]')).toHaveCount(1);
  await expect(checks.nth(1)).toHaveAttribute('inert', '');
  await expect(page.getByTestId('coding-locked-overlay')).toContainText('The editor, the checks and Explain failure open with Premium.');
  // Explain failure shown on a free task's check, kept out of snippets; nothing of this task's own checks or hints.
  const sample = page.getByTestId('coding-locked-explain-sample');
  await expect(sample).toBeVisible();
  await expect(sample).toHaveAttribute('data-nosnippet', '');
  await expect(sample).toContainText('Example from the free Debounce task');
  await expect(sample).toContainText('rapid calls only run the latest argument after the final delay');
  await expect(sample).toContainText('Latest call is not winning the debounce window.');

  // No workspace and no solution controls on a lock page.
  await expect(page.getByTestId('coding-workspace-panel')).toHaveCount(0);
  await expect(page.locator('[data-testid*="solution"]')).toHaveCount(0);

  // The footer offers Premium once more, outlined, and still leads on.
  const footer = page.getByTestId('coding-locked-footer');
  await expect(footer.getByTestId('footer-submit')).toHaveText('Unlock with Premium');
  await expect(footer.getByTestId('footer-submit')).toHaveClass(/\boutline\b/);
  await expect(footer.getByTestId('footer-next')).toBeVisible();
  expect(await overflow(page)).toBe(0);

  await page.getByTestId('premium-task-card-cta').click();
  await expect(page).toHaveURL(/\/pricing\?src=coding_locked_javascript/);
});

test('on a phone the lock page is one column with its note; the workspace skeleton stays out', async ({ page }) => {
  await stubCheckoutConfig(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(TASK);
  await expect(page.getByTestId('coding-locked-page')).toBeVisible();
  await expect(page.getByTestId('coding-locked-side')).toBeHidden();
  await expect(page.getByTestId('coding-locked-phone-note')).toHaveText(PHONE_NOTE);
  await expect(page.getByTestId('premium-task-card-cta')).toBeVisible();
  await expect(page.getByTestId('premium-task-card-maintainer')).toBeVisible();
  await expect(page.getByTestId('coding-locked-actions-line')).toBeVisible();
  await expect(page.getByTestId('company-strip-lead')).toBeVisible();
  expect(await overflow(page)).toBe(0);
});

test('a Premium member gets the workspace, not the lock page', async ({ page }) => {
  await stubCheckoutConfig(page);
  const token = `e2e-token-premium-lock-${Date.now()}`;
  const user = buildMockUser({ _id: 'e2e-premium-lock', username: 'premium_lock', email: 'premium-lock@example.com', accessTier: 'premium' });
  await installAuthMock(page, { token, user });
  await page.goto('/');
  await page.context().addCookies([{ name: 'access_token', value: encodeURIComponent(token), url: page.url() }]);
  await page.evaluate(() => localStorage.setItem('fa:auth:session', '1'));

  await page.goto(TASK);
  await expect(page.getByTestId('coding-workspace-panel')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('coding-locked-page')).toHaveCount(0);
});
