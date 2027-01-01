import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { buildMockUser, installAuthMock } from './auth-mocks';
import { getMonacoModelValue, setMonacoModelValue } from './helpers';

type WebTask = {
  tech: 'html' | 'css';
  id: string;
  checks: number;
  checkIds: string[];
  starter: { html: string; css: string };
  solution: { html: string; css: string };
};

// The catalog keeps some markup with escaped newlines; the editors hold it unescaped.
const unescape = (value: unknown) => String(value ?? '').replace(/\\n/g, '\n');

function readWebTasks(): WebTask[] {
  return (['html', 'css'] as const).flatMap((tech) => {
    const catalogPath = join(process.cwd(), `../cdn/questions/${tech}/coding.json`);
    return (JSON.parse(readFileSync(catalogPath, 'utf8')) as any[]).map((question) => ({
      tech,
      id: question.id,
      checks: (question.frameworkTests ?? []).length,
      checkIds: (question.frameworkTests ?? []).map((check: { id: string }) => String(check.id)),
      starter: { html: unescape(question.web?.starterHtml), css: unescape(question.web?.starterCss) },
      solution: { html: unescape(question.webSolutionHtml), css: unescape(question.webSolutionCss) },
    }));
  });
}

async function seedPremiumSession(page: Page, baseURL: string): Promise<void> {
  const token = `e2e-web-catalog-premium-${Date.now()}-${Math.random()}`;
  const user = buildMockUser({
    _id: 'e2e-web-catalog-premium-user',
    username: 'web_catalog_premium_user',
    email: 'web-catalog-premium@example.com',
    accessTier: 'premium',
  });
  await installAuthMock(page, { token, user });
  await page.context().addCookies([{ name: 'access_token', value: encodeURIComponent(token), url: baseURL }]);
  const status = await page.evaluate(async () => {
    const response = await fetch('https://api.frontendatlas.com/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ emailOrUsername: 'web_catalog_premium_user', password: 'e2e-password' }),
    });
    return response.status;
  });
  if (status !== 200) throw new Error(`Premium auth mock login failed with ${status}`);
  await page.evaluate(() => localStorage.setItem('fa:auth:session', '1'));
}

/** Puts the code in both editors, as typing would, and waits until the panel holds it. */
async function writeCode(page: Page, id: string, code: { html: string; css: string }): Promise<void> {
  await setMonacoModelValue(page, `q-${id}-html`, code.html);
  await setMonacoModelValue(page, `q-${id}-css`, code.css);
  await expect.poll(() => getMonacoModelValue(page, `q-${id}-html`)).toBe(code.html);
  await expect.poll(() => getMonacoModelValue(page, `q-${id}-css`)).toBe(code.css);
}

async function runChecks(page: Page, count: number): Promise<Locator> {
  const frames = await page.locator('iframe').count();
  const run = page.getByTestId('web-run-checks');
  await run.click();
  await expect(page.getByTestId('web-check-result')).toHaveCount(count, { timeout: 90_000 });
  await expect(run).toBeEnabled();
  // Each check runs in a frame of its own, and none is left behind.
  await expect(page.locator('iframe')).toHaveCount(frames);
  return page.getByTestId('web-results-panel');
}

async function openWithPremiumSession(page: Page, baseURL: string | undefined): Promise<void> {
  if (!baseURL) throw new Error('Playwright baseURL is required for the web catalog regression');
  // A static same-origin document, so the premium session below is seeded on the app origin.
  await page.goto('/robots.txt');
  await seedPremiumSession(page, baseURL);
}

async function openTask(page: Page, task: WebTask): Promise<void> {
  await page.goto(`/${task.tech}/coding/${task.id}`);
  await expect(page.getByTestId('web-panel')).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(() => ((window as any).monaco?.editor?.getModels?.() || []).length >= 2, undefined, { timeout: 30_000 });
}

const tasks = readWebTasks();

// Wrong solutions that once passed every check (docs/ai-context/coding-item-checks.md, A4). Each fixture under
// e2e/web-wrong-solutions is a whole stylesheet run with the official markup, or a whole page body (.html) run with the
// official styles, and must fail exactly the checks listed.
const WRONG_SOLUTIONS: Array<{ tech: 'html' | 'css'; id: string; fixture: string; fails: string[] }> = [
  { tech: 'css', id: 'css-iceland-flag', fixture: 'css-flag-white-on-top.css', fails: ['flag-red-cross'] },
  { tech: 'css', id: 'css-iceland-flag', fixture: 'css-flag-red-faded.css', fails: ['flag-red-cross'] },
  { tech: 'css', id: 'css-iceland-flag', fixture: 'css-flag-white-across-over-red.css', fails: ['flag-red-cross'] },
  { tech: 'css', id: 'css-iceland-flag', fixture: 'css-flag-white-behind-blue.css', fails: ['flag-white-cross'] },
  { tech: 'css', id: 'css-iceland-flag', fixture: 'css-flag-white-faded.css', fails: ['flag-white-cross'] },
  { tech: 'css', id: 'css-loading-spinner', fixture: 'css-spinner-content-box.css', fails: ['spinner-ring'] },
  { tech: 'css', id: 'css-loading-spinner', fixture: 'css-spinner-partial-ring.css', fails: ['spinner-ring'] },
  { tech: 'css', id: 'css-loading-spinner', fixture: 'css-spinner-leaf.css', fails: ['spinner-ring'] },
  { tech: 'css', id: 'css-loading-spinner', fixture: 'css-spinner-ease.css', fails: ['spinner-turns'] },
  { tech: 'css', id: 'css-loading-spinner', fixture: 'css-spinner-paused.css', fails: ['spinner-turns'] },
  { tech: 'css', id: 'css-loading-spinner', fixture: 'css-spinner-label-display-none.css', fails: ['spinner-label-hidden'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-flex-loses-first-line.css', fails: ['tall-message', 'tall-message-wide'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-tall-message-cut-off.css', fails: ['tall-message', 'tall-message-wide'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-rule-for-board-3.css', fails: ['tall-message'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-rule-for-low-boards.css', fails: ['center-narrow-boards'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-full-height-box.css', fails: ['message-size', 'message-size-narrow'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-message-max-height.css', fails: ['tall-message'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-no-limit-in-narrow-windows.css', fails: ['message-size-narrow'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-first-line-lost-in-wide-windows.css', fails: ['tall-message-wide'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-width-for-one-text.css', fails: ['message-size'] },
  { tech: 'css', id: 'css-center-div-unknown-size', fixture: 'css-center-tall-message-beside-the-middle.css', fails: ['tall-message', 'tall-message-wide'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-link-stops-early.css', fails: ['wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-links-beyond-inner.css', fails: ['wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-padding-on-top.css', fails: ['one-line-bars', 'wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-header-covers-start.css', fails: ['header-stays'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-labels-leave-cards.css', fails: ['header-stays'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-cards-too-wide.css', fails: ['header-stays'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-links-not-lined-up.css', fails: ['card-links'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-text-scrolls.css', fails: ['card-links'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-outline-cut-off.css', fails: ['focus-outline'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-cards-behind-page.css', fails: ['header-stays', 'wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-gap-after-jump.css', fails: ['jumps'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-cards-with-limit.css', fails: ['wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-header-stays-when-narrow.css', fails: ['wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-jumps-when-narrow.css', fails: ['wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-no-scrolling.css', fails: ['header-stays'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-query-not-closed.css', fails: ['focus-outline'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-header-limited.css', fails: ['content-width', 'wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-fixed-width.css', fails: ['one-line-bars', 'header-stays', 'three-cards', 'cards-fit', 'one-column'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-lines-not-centered.css', fails: ['one-line-bars'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-links-with-margin.css', fails: ['one-line-bars', 'wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-cards-over-header.css', fails: ['header-stays', 'wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-header-leaves.css', fails: ['header-stays', 'jumps'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-one-column-at-720.css', fails: ['three-cards', 'card-links'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-cards-follow-texts.css', fails: ['three-cards', 'cards-fit', 'wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-text-min-height.css', fails: ['card-links'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-link-over-text.css', fails: ['card-links'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-one-gap.css', fails: ['one-column'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-outline-in-header-only.css', fails: ['focus-outline', 'wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-outline-on-neighbors.css', fails: ['focus-outline'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-heading-behind-header.css', fails: ['jumps', 'wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-smooth-scrolling.css', fails: ['header-stays', 'jumps', 'wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-links-over-header.css', fails: ['header-stays'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-labels-over-header.css', fails: ['header-stays'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-outline-on-four-links.css', fails: ['focus-outline'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-labels-above-headings.css', fails: ['header-stays'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-links-without-width.css', fails: ['one-line-bars'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-contact-always-outlined.css', fails: ['focus-outline'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-sections-cover-card-links.css', fails: ['wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-width-from-960.css', fails: ['cards-fit'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-limit-from-1280.css', fails: ['wide-window'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-two-parts-with-offset.css', fails: ['jumps'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-links-cut-above-and-below.css', fails: ['focus-outline'] },
  { tech: 'css', id: 'css-style-given-page', fixture: 'css-given-page-cards-with-fixed-height.css', fails: ['card-links'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-fixed-overlap.css', fails: ['narrow', 'others', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-overlap-for-one-phone.css', fails: ['others', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-space-between.css', fails: ['row', 'narrow', 'pointer', 'keyboard', 'tilted', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-columns-as-wide-as-cards.css', fails: ['row', 'narrow', 'pointer', 'keyboard', 'tilted', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-seven-equal-columns.css', fails: ['row', 'narrow', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-cards-shrink.css', fails: ['narrow', 'others', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-row-scrolls.css', fails: ['narrow', 'pointer', 'keyboard', 'tilted', 'others', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-cut-off.css', fails: ['pointer', 'keyboard', 'tilted', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-text-under-the-cards.css', fails: ['row', 'narrow', 'pointer', 'tilted', 'others', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-room-for-growing.css', fails: ['row', 'narrow', 'others', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-every-second-card-lower.css', fails: ['row', 'narrow', 'pointer', 'tilted', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-room-in-a-narrow-window.css', fails: ['narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-margins-on-both-sides.css', fails: ['row', 'narrow', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-formula-only-below-740.css', fails: ['others'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-overlap-from-the-window.css', fails: ['narrow', 'others', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-items-never-shrink.css', fails: ['row', 'narrow', 'pointer', 'keyboard', 'tilted', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-cards-behind-the-page.css', fails: ['order', 'keyboard', 'tilted', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-badges-over-neighbors.css', fails: ['order', 'others', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-badge-as-high-as-the-front.css', fails: ['order', 'others', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-badge-behind-picture.css', fails: ['order', 'pointer', 'keyboard', 'tilted', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-badge-leaves-its-corner.css', fails: ['order', 'pointer', 'keyboard', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-badge-jumps-in-front.css', fails: ['pointer', 'keyboard', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-badge-changes-its-corner.css', fails: ['pointer', 'keyboard', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-badge-leaves-the-card-in-front.css', fails: ['pointer', 'keyboard', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-pictures-behind-the-paper.css', fails: ['pointer', 'keyboard', 'tilted', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-badges-only-in-front.css', fails: ['order'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-first-card-on-top.css', fails: ['order', 'keyboard', 'tilted', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-link-raised-not-card.css', fails: ['tilted', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-big-number-inside-the-card.css', fails: ['pointer', 'keyboard', 'tilted', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-z-index-without-position.css', fails: ['pointer', 'keyboard', 'tilted', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-grows-but-stays-behind.css', fails: ['pointer', 'keyboard', 'tilted', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-number-too-low.css', fails: ['pointer', 'keyboard', 'tilted', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-pointer-only.css', fails: ['keyboard', 'tilted', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-focus-on-the-list-item.css', fails: ['keyboard', 'tilted', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-first-card-forgotten.css', fails: ['pointer', 'keyboard', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-last-card-does-not-grow.css', fails: ['pointer', 'keyboard', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-only-in-wide-windows.css', fails: ['between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-only-the-picture-grows.css', fails: ['pointer', 'keyboard', 'tilted', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-focus-grows-only.css', fails: ['keyboard', 'tilted', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-grows-too-little.css', fails: ['pointer', 'keyboard', 'tilted', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-does-not-grow.css', fails: ['pointer', 'keyboard', 'tilted', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-grows-with-width-and-height.css', fails: ['others'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-pushes-the-next-cards.css', fails: ['pointer', 'others', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-all-cards-grow.css', fails: ['others', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-others-fade.css', fails: ['others', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-others-fade-by-filter.css', fails: ['keyboard', 'others', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-others-lose-their-colors.css', fails: ['others', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-others-fade-inside.css', fails: ['others', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-others-get-other-colors.css', fails: ['others', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-others-fade-with-the-keyboard.css', fails: ['keyboard', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-others-fade-with-less-motion.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-others-shrink.css', fails: ['others', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-neighbors-rise.css', fails: ['others'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-straight-in-front.css', fails: ['tilted'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-never-tilted.css', fails: ['row', 'narrow', 'tilted', 'others', 'between', 'less-motion', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-tilts-to-the-other-side.css', fails: ['tilted'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-tilted-around-a-corner.css', fails: ['row', 'narrow', 'tilted', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-other-origin-in-front.css', fails: ['tilted', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-tilted-card-stands-lower.css', fails: ['row', 'tilted', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-tilted-card-is-shifted.css', fails: ['row', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-straight-in-a-narrow-window.css', fails: ['narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-tilted-twice.css', fails: ['tilted'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-no-less-motion.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-only-the-transition-is-off.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-less-motion-rule-too-weak.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-less-motion-rule-too-early.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-less-motion-loses-the-front.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-straight-with-less-motion.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-less-motion-forgets-tab-on-card-4.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-less-motion-straight-with-tab.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-less-motion-pushes-the-last-card.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-less-motion-lifts.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-lifts-away-from-the-pointer.css', fails: ['pointer', 'tilted'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-lifts-by-12.css', fails: ['pointer', 'tilted'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-slides-out-of-the-window.css', fails: ['pointer', 'tilted', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-query-not-closed.css', fails: ['keyboard', 'tilted', 'between', 'narrowest'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-edge-cards-move-inward.css', fails: ['pointer'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-less-motion-forgets-the-edge-cards.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-one-overlap-for-each-window.css', fails: ['between'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-names-and-badges-fade.css', fails: ['keyboard', 'others', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-front-only-in-some-windows.css', fails: ['between'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-names-turn-grey.css', fails: ['keyboard', 'others', 'less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-less-motion-lifts-card-4.css', fails: ['less-motion'] },
  { tech: 'css', id: 'css-overlapping-cards', fixture: 'css-overlap-badge-of-card-4-only-in-front.css', fails: ['order'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-logo-no-alt.html', fails: ['fix-logo-and-menu'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-logo-empty-alt.html', fails: ['fix-logo-and-menu'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-menu-hidden.html', fails: ['fix-logo-and-menu'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-list-in-paragraph.html', fails: ['fix-intro-list'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-features-not-list.html', fails: ['fix-feature-list'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-link-left-open.html', fails: ['fix-join-link'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-headings-skip-to-h3.html', fails: ['fix-heading-levels'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-label-points-nowhere.html', fails: ['fix-field-labels', 'fix-form-fields'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-hint-shares-id.html', fails: ['fix-field-labels', 'fix-form-fields'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-email-typo.html', fails: ['fix-field-labels'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-fields-unnamed.html', fails: ['fix-form-fields'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-clear-submits.html', fails: ['fix-form-fields'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-join-not-submit.html', fails: ['fix-form-fields'] },
  { tech: 'html', id: 'html-fix-broken-page', fixture: 'html-fix-named-by-aria-label.html', fails: ['fix-field-labels'] },
];

test.describe('Every HTML/CSS task checks its preview: the official solution passes, the starter does not', () => {
  test.describe.configure({ mode: 'parallel', timeout: 120_000 });

  test.beforeEach(async ({ page, baseURL }) => openWithPremiumSession(page, baseURL));

  for (const task of tasks) {
    test(`${task.tech}/${task.id} passes all ${task.checks} checks with its solution and fails its starter`, async ({ page }) => {
      expect(task.checks).toBeGreaterThanOrEqual(2);
      await openTask(page, task);

      await writeCode(page, task.id, task.starter);
      const starter = await runChecks(page, task.checks);
      await expect(starter.locator('.web-check-results__summary')).not.toHaveText(`${task.checks}/${task.checks} passed`);

      await writeCode(page, task.id, task.solution);
      const solution = await runChecks(page, task.checks);
      const summary = (await solution.locator('.web-check-results__summary').innerText()).trim();
      const failures = await solution.locator('.web-check-result__error').allInnerTexts();
      expect({ summary, failures }).toEqual({ summary: `${task.checks}/${task.checks} passed`, failures: [] });
    });
  }
});

test.describe('Known wrong HTML/CSS solutions fail the checks written for their mistake', () => {
  test.describe.configure({ mode: 'parallel', timeout: 120_000 });

  test.beforeEach(async ({ page, baseURL }) => openWithPremiumSession(page, baseURL));

  for (const wrong of WRONG_SOLUTIONS) {
    test(`${wrong.tech}/${wrong.id}: ${wrong.fixture} fails ${wrong.fails.join(', ')}`, async ({ page }) => {
      const task = tasks.find((candidate) => candidate.tech === wrong.tech && candidate.id === wrong.id);
      if (!task) throw new Error(`${wrong.tech}/${wrong.id} is not in the catalog`);
      const code = readFileSync(join(process.cwd(), 'e2e/web-wrong-solutions', wrong.fixture), 'utf8');
      await openTask(page, task);

      await writeCode(page, task.id, wrong.fixture.endsWith('.html') ? { html: code, css: task.solution.css } : { html: task.solution.html, css: code });
      const panel = await runChecks(page, task.checks);
      const kinds = await panel.getByTestId('web-check-result').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-failure-kind')));
      expect(task.checkIds.filter((_, index) => kinds[index])).toEqual(wrong.fails);
    });
  }
});
