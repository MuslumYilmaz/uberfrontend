import { buildMockUser, installAuthMock } from './auth-mocks';
import { test, expect } from './fixtures';
import {
  JS_QUESTION,
  WEB_QUESTION,
  boxesOverlap,
  getMonacoModelValue,
  seedIndexedDbRecord,
  setMonacoModelValue,
  waitForIframeReady,
  waitForIndexedDbKeyPrefixContains,
  waitForMonacoModel,
} from './helpers';

test('storage migration: legacy (unversioned) bundle is preserved and archived as @legacy', async ({ page }) => {
  const marker = `// e2e-migrate-${Date.now()}`;
  const code = [
    marker,
    'export default function clamp(value, lower, upper) {',
    '  return Math.min(Math.max(value, lower), upper);',
    '}',
    '',
  ].join('\n');

  const key = `v2:code:js2:${JS_QUESTION.id}`;
  const now = new Date().toISOString();
  const bundle = {
    version: 'v2',
    updatedAt: now,
    lastLang: 'js',
    js: { code, baseline: '', updatedAt: now },
    ts: { code: '', baseline: '', updatedAt: now },
  };

  // The unversioned draft lives in IndexedDB: seed it from a static same-origin page before the app opens the store.
  await page.goto('/robots.txt');
  await seedIndexedDbRecord(page, { dbName: 'frontendatlas', storeName: 'fa_js', key, value: JSON.stringify(bundle) });

  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  await expect(page.getByTestId('js-panel')).toBeVisible();

  // Legacy (unversioned) draft should be preserved, but not auto-loaded into the latest version.
  await expect(page.getByTestId('draft-update-banner')).toBeVisible();
  await page.getByTestId('draft-update-open-older').click();

  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  await expect.poll(() => getMonacoModelValue(page, codeModelKey)).toContain(marker);

  await waitForIndexedDbKeyPrefixContains(page, {
    dbName: 'frontendatlas',
    storeName: 'fa_js',
    keyPrefix: `v2:code:js2:${JS_QUESTION.id}@legacy`,
    substring: marker,
  });
});

test.describe('invalid question id', () => {
  // The question's own file is asked for next to the list that proves the address wrong.
  test.use({ consoleErrorAllowlist: ['/assets/questions/javascript/coding/definitely-not-a-real-question-id\\.json'] });

  test('invalid question id deep link renders a safe 404 (no crash)', async ({ page }) => {
    await page.goto(`/${JS_QUESTION.tech}/coding/definitely-not-a-real-question-id`);
    await expect(page).toHaveURL(/\/404$/);
    await expect(page.getByTestId('not-found-page')).toBeVisible();
  });
});

test('Monaco keyboard listener tolerates generic keydown after SPA navigation to login', async ({ page }) => {
  const codingPath = `/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`;
  const modelKey = `q-${JS_QUESTION.id}-code`;

  await page.goto(codingPath);
  await expect(page.getByTestId('js-panel')).toBeVisible();
  await waitForMonacoModel(page, modelKey);

  await setMonacoModelValue(page, modelKey, [
    'export default function clamp(value, lower, upper) {',
    '  return Math.min(Math.max(value, lower), upper);',
    '}',
    '',
  ].join('\n'));

  // The pass asks to save in the results; its Sign in leads to the login page and back to this task.
  await page.getByTestId('footer-submit').click();
  await page.getByTestId('coding-post-pass-login').click();

  await expect(page).toHaveURL((url) => (
    url.pathname === '/auth/login'
    && url.searchParams.get('redirectTo') === codingPath
  ));

  const email = page.getByTestId('login-email');
  await email.focus();
  await email.evaluate((input) => {
    input.dispatchEvent(new Event('keydown', { bubbles: true }));
  });

  const typedEmail = 'monaco-keydown@example.com';
  await email.pressSequentially(typedEmail);
  await expect(email).toHaveValue(typedEmail);
});

test("Submit grades with the task's own tests, not with tests edited to pass", async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  await expect(page.getByTestId('js-panel')).toBeVisible();
  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  const testsModelKey = `q-${JS_QUESTION.id}-tests`;
  await waitForMonacoModel(page, codeModelKey);
  await waitForMonacoModel(page, testsModelKey);

  // Code that ignores the bounds, and a Test cases tab rewritten to one test that cannot fail.
  await setMonacoModelValue(page, codeModelKey, 'export default function clamp(value) {\n  return value;\n}\n');
  await setMonacoModelValue(page, testsModelKey, "test('always passes', () => expect(1).toBe(1));\n");

  await page.getByTestId('js-run-tests').click();
  const results = page.getByTestId('js-results-panel');
  await expect(results.getByTestId('test-status')).toHaveText(['PASS']);
  await expect(results.getByTestId('js-suite-note')).toContainText("Submit runs the task's own tests");

  // A pass would ask a signed-out visitor to log in and save it; the task's own tests fail this code instead.
  await page.getByTestId('footer-submit').click();
  await expect(results.getByTestId('js-suite-note')).toContainText("Checked against the task's own tests");
  await expect(results.getByTestId('test-status').filter({ hasText: 'FAIL' }).first()).toBeAttached();
  await expect(page.getByTestId('login-required-title')).toBeHidden();
  // The rewritten Test cases tab is still the visitor's own.
  await expect.poll(() => getMonacoModelValue(page, testsModelKey)).toContain('always passes');
});

test('a passing Submit asks a guest to save in the results, not in a dialog, and names the next task', async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  await expect(page.getByTestId('js-panel')).toBeVisible();
  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  await waitForMonacoModel(page, codeModelKey);
  await setMonacoModelValue(
    page,
    codeModelKey,
    'export default function clamp(value, lower, upper) {\n  return Math.min(Math.max(value, lower), upper);\n}\n',
  );

  await page.getByTestId('footer-submit').click();
  const card = page.getByTestId('js-results-panel').getByTestId('coding-post-pass');
  await expect(card).toHaveAttribute('data-card', 'guest', { timeout: 15_000 });
  await expect(card.getByTestId('coding-post-pass-signup')).toBeVisible();
  await expect(page.getByTestId('login-required-title')).toBeHidden();

  const next = card.getByTestId('coding-post-pass-next');
  await expect(next).toHaveText(/^\s*Next: \S/);
  await next.click();
  await expect(page).not.toHaveURL(new RegExp(`/${JS_QUESTION.id}$`));
  await expect(page.getByTestId('js-panel')).toBeVisible();
  // The next task starts clean: no card from the last one.
  await expect(page.getByTestId('coding-post-pass')).toHaveCount(0);
});

test('the pass a guest chose to save is solved once they are back from the sign-up, and sent once', async ({ page }) => {
  const user = buildMockUser({ _id: 'e2e-guest-save', username: 'guest_save', email: 'guest-save@example.com' });
  await installAuthMock(page, {
    token: 'e2e-token-guest-save',
    user,
    validSignup: { email: user.email, username: user.username, password: 'secret123' },
  });
  const saved: unknown[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().endsWith('/api/activity/complete')) saved.push(request.postDataJSON());
  });
  const codeModelKey = `q-${JS_QUESTION.id}-code`;

  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  await waitForMonacoModel(page, codeModelKey);
  await setMonacoModelValue(
    page,
    codeModelKey,
    'export default function clamp(value, lower, upper) {\n  return Math.min(Math.max(value, lower), upper);\n}\n',
  );
  await page.getByTestId('footer-submit').click();
  await page.getByTestId('coding-post-pass-signup').click();
  await expect(page).toHaveURL(/\/auth\/signup\?/);
  await page.getByTestId('signup-email').fill(user.email);
  await page.getByTestId('signup-username').fill(user.username);
  await page.getByTestId('signup-password').fill('secret123');
  await page.getByTestId('signup-confirm').fill('secret123');
  expect(saved).toEqual([]);
  await page.getByTestId('signup-submit').click();

  // Back on the task: solved without a second run, and the page says so where the results are still empty.
  await expect(page).toHaveURL(new RegExp(`/${JS_QUESTION.id}$`));
  const card = page.getByTestId('coding-post-pass');
  await expect(card).toHaveAttribute('data-card', 'saved');
  await expect(card).toContainText('Saved as solved.');
  await expect(page.getByTestId('js-results-panel')).toContainText('Run tests to see results.');
  await expect(page.getByTestId('footer-submit')).toHaveText('Mark as incomplete');
  expect(saved).toEqual([expect.objectContaining({ kind: 'coding', tech: 'javascript', itemId: JS_QUESTION.id })]);

  await page.reload();
  await expect(page.getByTestId('footer-submit')).toHaveText('Mark as incomplete');
  await expect(page.getByTestId('coding-post-pass')).toHaveCount(0);
  expect(saved.length).toBe(1);
});

test('a test that never settles fails on its own, and the tests around it keep their results', async ({ page }) => {
  await page.goto('/javascript/coding/js-promise-any');
  await expect(page.getByTestId('js-panel')).toBeVisible();
  const codeModelKey = 'q-js-promise-any-code';
  await waitForMonacoModel(page, codeModelKey);
  // Right for every input except an empty one, where the promise never settles.
  await setMonacoModelValue(page, codeModelKey, [
    'export default function promiseAny(iterable) {',
    '  const items = Array.from(iterable);',
    '  return new Promise((resolve, reject) => {',
    '    const errors = new Array(items.length);',
    '    let rejected = 0;',
    '    items.forEach((item, index) => {',
    '      Promise.resolve(item).then(resolve, (reason) => {',
    '        errors[index] = reason;',
    '        rejected += 1;',
    "        if (rejected === items.length) reject(new AggregateError(errors, 'All promises were rejected'));",
    '      });',
    '    });',
    '  });',
    '}',
    '',
  ].join('\n'));

  await page.getByTestId('js-run-tests').click();
  const rows = page.getByTestId('js-results-panel').getByTestId('test-result');
  const timedOut = rows.filter({ hasText: 'Timed out after 1000 ms' });
  await expect(timedOut).toHaveCount(1, { timeout: 10_000 });
  await expect(timedOut).toContainText('empty');
  // The failure is listed first, and the tests after the hang still ran and passed.
  await expect(rows.first()).toContainText('Timed out after 1000 ms');
  await expect.poll(async () => (await rows.filter({ hasText: 'PASS' }).count())).toBeGreaterThanOrEqual(4);
});

test('a test stuck in an endless loop is named, and the tests before it keep their results', async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  await expect(page.getByTestId('js-panel')).toBeVisible();
  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  await waitForMonacoModel(page, codeModelKey);
  // Fine for values inside the range; a value above it spins forever and blocks the worker.
  await setMonacoModelValue(page, codeModelKey, [
    'export default function clamp(value, lower, upper) {',
    '  while (value > upper) {}',
    '  return Math.max(value, lower);',
    '}',
    '',
  ].join('\n'));

  await page.getByTestId('js-run-tests').click();
  const results = page.getByTestId('js-results-panel');
  const rows = results.getByTestId('test-result');
  await expect(rows.filter({ hasText: 'kept the runner busy' })).toHaveCount(1, { timeout: 10_000 });
  await expect(rows.filter({ hasText: 'kept the runner busy' })).toContainText('above upper');
  await expect(rows.filter({ hasText: 'Not run' })).toContainText('on bounds');
  await expect(rows.filter({ hasText: 'PASS' })).toHaveCount(2);
});

test('filter empty state shows reset option and recovers', async ({ page }) => {
  await page.goto('/coding');
  await expect(page.getByTestId('coding-list-page')).toBeVisible();
  await expect(page.getByTestId('coding-list-loading')).toBeHidden();
  await expect(page.locator('[data-testid^="question-card-"]')).not.toHaveCount(0);

  await page.getByTestId('filter-tech-javascript').click();
  await expect(page).toHaveURL(/tech=javascript/);

  await page.getByTestId('filter-difficulty-hard').click();
  await expect(page).toHaveURL(/diff=hard/);

  await page.getByTestId('coding-list-search').fill('__no_such_question__');
  await expect(page).toHaveURL(/q=__no_such_question__/);

  await expect(page.getByTestId('coding-empty-state')).toBeVisible();
  await expect(page.getByTestId('coding-empty-reset')).toBeVisible();

  await page.getByTestId('coding-empty-reset').click();
  await expect(page.getByTestId('coding-list-search')).toHaveValue('');
  await expect(page.getByTestId('coding-empty-state')).toBeHidden();
  await expect(page.locator('[data-testid^="question-card-"]')).not.toHaveCount(0);
});

test('web preview does not execute injected <script> tags from content', async ({ page }) => {
  await page.goto(`/${WEB_QUESTION.tech}/coding/${WEB_QUESTION.id}`);
  await expect(page.getByTestId('web-panel')).toBeVisible();

  await expect(page.getByTestId('web-preview-placeholder')).toBeHidden();
  await waitForIframeReady(page, 'web-preview-iframe');

  const probeText = `e2e-probe-${Date.now()}`;
  const htmlModelKey = `q-${WEB_QUESTION.id}-html`;
  const html = [
    `<div id="probe">${probeText}</div>`,
    `<script>document.body.setAttribute('data-e2e-script-ran','1');</script>`,
  ].join('\n');

  await setMonacoModelValue(page, htmlModelKey, html);

  const frame = page.frameLocator('[data-testid="web-preview-iframe"]');
  await expect(frame.locator('#probe')).toHaveText(probeText);
  await expect(frame.locator('body')).not.toHaveAttribute('data-e2e-script-ran', '1');
});

test('web preview live updates do not pollute browser history (Back leaves the page)', async ({ page }) => {
  await page.goto('/coding');
  await expect(page.getByTestId('coding-list-page')).toBeVisible();

  await page.goto(`/${WEB_QUESTION.tech}/coding/${WEB_QUESTION.id}`);
  await expect(page.getByTestId('web-panel')).toBeVisible();
  await expect(page.getByTestId('web-preview-placeholder')).toBeHidden();

  const frame = page.frameLocator('[data-testid="web-preview-iframe"]');
  const htmlModelKey = `q-${WEB_QUESTION.id}-html`;
  const runId = Date.now();

  // Force multiple preview rebuilds (previously this would add multiple history entries).
  for (let i = 0; i < 3; i++) {
    const marker = `e2e-history-${runId}-${i}`;
    await setMonacoModelValue(page, htmlModelKey, `<div id="probe">${marker}</div>`);
    await expect(frame.locator('#probe')).toHaveText(marker);
  }

  await page.goBack();
  await expect(page).toHaveURL('/coding');
  await expect(page.getByTestId('coding-list-page')).toBeVisible();
});

test('js runner console output resets on re-run (no stale logs)', async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  const jsPanel = page.getByTestId('js-panel');
  await expect(jsPanel).toBeVisible();
  await expect(jsPanel.getByTestId('js-run-tests')).toBeEnabled();

  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  const marker1 = `e2e-console-${Date.now()}-a`;
  const marker2 = `e2e-console-${Date.now()}-b`;

  const codeWithLog = (marker: string) => [
    `console.log("${marker}")`,
    'export default function clamp(value, lower, upper) {',
    '  return Math.min(Math.max(value, lower), upper);',
    '}',
    '',
  ].join('\n');

  await setMonacoModelValue(page, codeModelKey, codeWithLog(marker1));
  await jsPanel.getByTestId('js-run-tests').click();
  await expect(jsPanel.locator('[data-testid="test-result"]')).not.toHaveCount(0);

  await jsPanel.getByRole('button', { name: 'Console' }).click();
  await expect(jsPanel.locator('app-console-logger')).toContainText(marker1);

  await setMonacoModelValue(page, codeModelKey, codeWithLog(marker2));
  await jsPanel.getByTestId('js-run-tests').click();
  await expect(jsPanel.locator('[data-testid="test-result"]')).not.toHaveCount(0);

  await jsPanel.getByRole('button', { name: 'Console' }).click();
  const consoleOut = jsPanel.locator('app-console-logger');
  await expect(consoleOut).toContainText(marker2);
  await expect(consoleOut).not.toContainText(marker1);
});

test('js assist surfaces stuck nudge + explain card, and interview mode suppresses them', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fa:exp:assignment:assist_intervention_timing_v1', 'early_l1');
    localStorage.setItem('fa:exp:assignment:assist_hint_density_v1', 'full');
  });

  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  const jsPanel = page.getByTestId('js-panel');
  await expect(jsPanel).toBeVisible();

  const buggyCode = [
    'export default function clamp(value, lower, upper) {',
    '  const bounded = Math.min(Math.max(value, lower), upper);',
    '  // missing return on purpose',
    '}',
    '',
  ].join('\n');

  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  await setMonacoModelValue(page, codeModelKey, buggyCode);

  await jsPanel.getByTestId('js-run-tests').click();
  await expect(jsPanel.locator('[data-testid="test-result"]')).not.toHaveCount(0);

  await jsPanel.getByTestId('js-run-tests').click();
  await expect(jsPanel.getByTestId('assist-stuck-nudge')).toBeVisible();
  await expect(jsPanel.getByTestId('assist-explain-card')).toBeVisible();

  // Closed, the panels keep their buttons out of the tab order: Tab from the Hint chip reaches the Explain failure
  // chip, never an invisible Dismiss.
  await expect(jsPanel.locator('#assist-hint-panel')).toHaveAttribute('inert', '');
  await expect(jsPanel.locator('#assist-explain-panel')).toHaveAttribute('inert', '');
  await jsPanel.getByRole('button', { name: 'Hint' }).focus();
  await page.keyboard.press('Tab');
  await expect(jsPanel.getByRole('button', { name: 'Explain failure' })).toBeFocused();

  // Open, the explanation sits with the results under the splitter and covers no code, on a laptop or a desktop.
  await jsPanel.getByRole('button', { name: 'Explain failure' }).click();
  const explainPanel = jsPanel.locator('#assist-explain-panel');
  await expect(explainPanel).not.toHaveAttribute('inert', '');
  await expect(jsPanel.getByTestId('js-results-panel').getByTestId('assist-explain-card')).toBeVisible();
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await expect.poll(async () => boxesOverlap(
      await explainPanel.boundingBox(),
      await jsPanel.getByTestId('js-code-editor').boundingBox(),
    ), { message: `explanation clear of the code at ${viewport.width}x${viewport.height}` }).toBe(false);
  }
  await page.setViewportSize({ width: 1280, height: 720 });

  await jsPanel.getByTestId('interview-mode-setup-toggle').click();
  await expect(jsPanel.getByTestId('interview-mode-setup-panel')).toBeVisible();
  await jsPanel.getByTestId('interview-mode-start').click();
  await jsPanel.getByTestId('js-run-tests').click();
  await expect(jsPanel.getByTestId('assist-stuck-nudge')).toBeHidden();
  await expect(jsPanel.getByTestId('assist-explain-card')).toBeHidden();
  // Timed practice closes the solution until it ends.
  const solutionTab = page.getByTestId('coding-solution-tab').filter({ visible: true });
  await expect(solutionTab).toBeDisabled();
  await expect(solutionTab).toHaveAttribute('title', 'Solution locked until timed practice ends');

  await jsPanel.getByTestId('interview-mode-end').click();
  await expect(jsPanel.getByTestId('interview-summary')).toBeVisible();
  await expect(solutionTab).toBeEnabled();
});

test('a failed boolean check names the test line it ran', async ({ page }) => {
  const questionId = 'js-shallow-clone';
  await page.goto(`/javascript/coding/${questionId}`);
  const jsPanel = page.getByTestId('js-panel');
  await expect(jsPanel.getByTestId('js-run-tests')).toBeEnabled();
  // Spreading an array fills its holes: the common first answer the task's hole check catches.
  await setMonacoModelValue(page, `q-${questionId}-code`, [
    'export default function shallowClone(value) {',
    '  return Array.isArray(value) ? [...value] : { ...value };',
    '}',
    '',
  ].join('\n'));
  await jsPanel.getByTestId('js-run-tests').click();

  const holes = jsPanel.getByTestId('test-result').filter({ hasText: 'Expected true to be false' }).first();
  await expect(holes).toBeVisible();
  await expect(holes.locator('.test-error')).toContainText(/Expected true to be false\s+expect\(.+\)\.toBe\(false\);/);
});

test('on a tablet the run bar and the results stay above the fixed footer', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  const jsPanel = page.getByTestId('js-panel');
  await expect(jsPanel.getByTestId('js-run-tests')).toBeEnabled();
  await jsPanel.getByTestId('js-run-tests').click();
  await expect(jsPanel.getByTestId('test-result').first()).toBeVisible();

  const footerTop = (await page.getByTestId('practice-footer').boundingBox())!.y;
  const run = (await jsPanel.getByTestId('js-run-tests').boundingBox())!;
  const results = (await jsPanel.getByTestId('js-results-panel').boundingBox())!;
  expect(run.y + run.height).toBeLessThanOrEqual(footerTop);
  expect(results.y + results.height).toBeLessThanOrEqual(footerTop + 1);
});

test('Ctrl+Enter runs the tests from the editor, and the splitter and Run tests work from the keyboard', async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  const jsPanel = page.getByTestId('js-panel');
  await expect(jsPanel).toBeVisible();
  await waitForMonacoModel(page, `q-${JS_QUESTION.id}-code`);
  await expect(jsPanel.getByTestId('editor-keys-hint')).toContainText('+Enter runs');

  // Cmd+Enter on a Mac, Ctrl+Enter elsewhere, from inside the code editor. Monaco reads the platform from the user
  // agent, which the Desktop Chrome profile sets to Windows on every host.
  const mac = await page.evaluate(() => /Macintosh|iPhone|iPad|iPod/.test(navigator.userAgent));
  await expect(jsPanel.getByTestId('editor-keys-hint')).toContainText(mac ? 'Cmd+Enter runs' : 'Ctrl+Enter runs');
  await jsPanel.locator('[data-testid="js-code-editor"] .monaco-editor .view-lines').first().click();
  await page.keyboard.press(mac ? 'Meta+Enter' : 'Control+Enter');
  await expect(jsPanel.getByTestId('test-result').first()).toBeVisible({ timeout: 15_000 });

  // The splitter is a separator the arrow keys move; Tab goes on to Run tests, with a visible focus ring.
  const splitter = jsPanel.getByTestId('js-editor-splitter');
  await splitter.focus();
  const before = Number(await splitter.getAttribute('aria-valuenow'));
  await page.keyboard.press('ArrowUp');
  await expect(splitter).toHaveAttribute('aria-valuenow', String(before - 2));
  await page.keyboard.press('Tab');
  const run = jsPanel.getByTestId('js-run-tests');
  await expect(run).toBeFocused();
  expect(await run.evaluate((node) => getComputedStyle(node).outlineStyle)).not.toBe('none');
});

test('assist experiments apply late_l2 nudge timing and compact explain density', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fa:exp:assignment:assist_intervention_timing_v1', 'late_l2');
    localStorage.setItem('fa:exp:assignment:assist_hint_density_v1', 'compact');
  });

  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);
  const jsPanel = page.getByTestId('js-panel');
  await expect(jsPanel).toBeVisible();

  const buggyCode = [
    'export default function clamp(value, lower, upper) {',
    '  const bounded = Math.min(Math.max(value, lower), upper);',
    '  // missing return on purpose',
    '}',
    '',
  ].join('\\n');

  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  await setMonacoModelValue(page, codeModelKey, buggyCode);

  await jsPanel.getByTestId('js-run-tests').click();
  await jsPanel.getByTestId('js-run-tests').click();
  await expect(jsPanel.getByTestId('assist-stuck-nudge')).toHaveCount(0);

  await jsPanel.getByTestId('js-run-tests').click();
  await jsPanel.getByTestId('js-run-tests').click();
  await expect(jsPanel.getByTestId('assist-stuck-nudge')).toBeVisible();

  const explain = jsPanel.getByTestId('assist-explain-card');
  await expect(explain).toBeVisible();
  await explain.locator('.assist-chip__trigger').click();
  await expect(explain.locator('li')).toHaveCount(2);
});

test('js console logger prints Promise objects (not {})', async ({ page }) => {
  await page.goto(`/${JS_QUESTION.tech}/coding/${JS_QUESTION.id}`);

  const jsPanel = page.getByTestId('js-panel');
  await expect(jsPanel).toBeVisible();
  await expect(jsPanel.getByTestId('js-run-tests')).toBeEnabled();

  const codeModelKey = `q-${JS_QUESTION.id}-code`;
  await setMonacoModelValue(page, codeModelKey, [
    'const p = new Promise(() => {});',
    'console.log(p);',
    '',
    'export default function clamp(value, lower, upper) {',
    '  return Math.min(Math.max(value, lower), upper);',
    '}',
    '',
  ].join('\n'));

  await jsPanel.getByTestId('js-run-tests').click();
  await expect(jsPanel.locator('[data-testid="test-result"]')).not.toHaveCount(0);

  await jsPanel.getByRole('button', { name: 'Console' }).click();
  await expect(jsPanel.locator('app-console-logger')).toContainText('Promise {<pending>}');
  await expect(jsPanel.locator('app-console-logger')).not.toContainText('LOG: {}');
});

test('js sandbox reports async debounce errors without browser page errors', async ({ page }) => {
  const questionId = 'js-debounce';
  await page.goto(`/javascript/coding/${questionId}`);

  const jsPanel = page.getByTestId('js-panel');
  await expect(jsPanel).toBeVisible();
  await expect(jsPanel.getByTestId('js-run-tests')).toBeEnabled();

  await setMonacoModelValue(page, `q-${questionId}-code`, [
    'export default function debounce(fn, delay) {',
    '  let timeoutId;',
    '  let args;',
    '  return function () {',
    '    clearTimeout(timeoutId);',
    '    timeoutId = setTimeout(() => {',
    '      fn(...args);',
    '    }, delay);',
    '  };',
    '}',
    '',
  ].join('\n'));

  await jsPanel.getByTestId('js-run-tests').click();

  const resultsPanel = jsPanel.getByTestId('js-results-panel');
  await expect(resultsPanel.locator('[data-testid="test-result"]')).not.toHaveCount(0);
  await expect(resultsPanel).toContainText(/args is not iterable|undefined is not iterable/i);
});
