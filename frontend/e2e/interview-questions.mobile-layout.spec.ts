import { test, expect } from './fixtures';
import { assertNoHorizontalOverflow } from './layout-assertions';

const MOBILE_VIEWPORT = { width: 390, height: 844 };
const MIN_TAP_TARGET_PX = 24;

test.describe('interview question hub mobile layout guardrail', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Layout guardrails are chromium-only.');

  test('topic and inline links meet the 24px tap-target minimum', async ({ page }) => {
    await page.setViewportSize(MOBILE_VIEWPORT);
    await page.goto('/javascript/interview-questions');
    await expect(page.locator('a.iq-topic-card__link').first()).toBeVisible();

    const violations = await page.locator('a.iq-topic-card__link, a.iq-inline-link').evaluateAll(
      (links, minimum) => links.flatMap((link, index) => {
        const rect = link.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return [];
        if (rect.height >= minimum && rect.width >= minimum) return [];
        const text = (link.textContent || '').trim().slice(0, 40);
        return [`${index}: "${text}" ${Math.round(rect.width)}x${Math.round(rect.height)}`];
      }),
      MIN_TAP_TARGET_PX,
    );
    expect(violations, 'every hub link is at least 24px tall and wide').toEqual([]);

    await assertNoHorizontalOverflow(page, '/javascript/interview-questions at 390px');
  });

  test('machine coding hub fits a phone with its groups closed and open, and a section link lands clear of the header', async ({ page }) => {
    await page.setViewportSize(MOBILE_VIEWPORT);
    await page.goto('/machine-coding');
    const hub = page.getByTestId('machine-coding-hub');
    await expect(page.getByTestId('machine-rounds')).toBeVisible();

    // Element by element: the page clips its own overflow, so the document width alone misses a cut-off row.
    const layoutProblems = () => hub.evaluate((root, minimum) => {
      const problems: string[] = [];
      for (const element of root.querySelectorAll<HTMLElement>('*')) {
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0 || element.closest('[data-testid="machine-toc"]')) continue;
        const name = `${element.className || element.tagName}: "${(element.textContent || '').trim().slice(0, 40)}"`;
        if (rect.left < -1 || rect.right > window.innerWidth + 1) problems.push(`outside the screen, ${name}`);
        if (element.matches('a, summary') && rect.height < minimum) problems.push(`${Math.round(rect.height)}px tall, ${name}`);
      }
      return problems;
    }, MIN_TAP_TARGET_PX);

    expect(await layoutProblems(), 'groups closed').toEqual([]);
    await assertNoHorizontalOverflow(page, '/machine-coding at 390px, groups closed');

    await page.getByTestId('machine-toc').getByRole('link', { name: 'Companies' }).click();
    await expect(page).toHaveURL(/\/machine-coding#machine-rounds-title$/);
    const headingTop = await page.locator('#machine-rounds-title').evaluate((node) => node.getBoundingClientRect().top);
    expect(headingTop, 'the section heading clears the fixed header').toBeGreaterThanOrEqual(56);
    expect(headingTop, 'the section heading is at the top of the screen').toBeLessThan(200);

    for (const group of ['machine-rounds-more', 'machine-questions-more']) {
      await page.getByTestId(group).locator('summary').click();
    }
    await expect(page.getByTestId('machine-round').last()).toBeVisible();
    await expect(page.getByTestId('machine-question-20')).toBeVisible();
    expect(await layoutProblems(), 'groups open').toEqual([]);
    await assertNoHorizontalOverflow(page, '/machine-coding at 390px, groups open');
  });
});
