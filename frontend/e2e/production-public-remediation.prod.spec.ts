import { PUBLIC_CHANGELOG_ENTRIES } from '../src/app/core/content/public-changelog';
import { PUBLIC_EDITORIAL_FACTS } from '../src/app/core/content/public-editorial-facts';
import { PRERENDER_PLAN_DETAILS } from '../src/app/generated/pricing-defaults';
import { PREMIUM_QUESTION_ROUTES } from '../src/app/generated/premium-question-routes';
import { PRICING_COUNTS } from '../src/app/generated/pricing-counts';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from './fixtures';

const IS_PRODUCTION_SSR =
  process.env.PLAYWRIGHT_WEB_SERVER === '1' && process.env.PLAYWRIGHT_SSR === '1';

const CANONICAL_BASE = (process.env.PLAYWRIGHT_CANONICAL_BASE || 'https://frontendatlas.com')
  .replace(/\/$/, '');

const COMPANY_PRACTICE_DISCLAIMER =
  'Editorial practice groupings, not verified official interview questions or endorsements.';
const COVERAGE_REFERENCE_DISCLAIMER =
  'These references informed topic coverage; they do not verify company provenance or a numeric score.';
const ANONYMOUS_ME_401_CONSOLE_PATTERN =
  '^Failed to load resource: the server responded with a status of 401.*\\/api\\/auth\\/me';

type PremiumPreviewCase = {
  path: string;
  h1: string;
  unlock: string;
  requiredPracticeCopy: readonly string[];
  canonicalPreview?: PremiumPreviewContent;
};

type PremiumPreviewContent = {
  summary: string;
  learningOutcomes: string[];
  unlockDescription: string;
};

function readSystemDesignPremiumPreview(questionId: string): PremiumPreviewContent {
  const metaPath = join(
    process.cwd(),
    '../cdn/questions/system-design',
    questionId,
    'meta.json',
  );
  const metadata = JSON.parse(readFileSync(metaPath, 'utf8')) as {
    premiumPreview?: Partial<PremiumPreviewContent>;
  };
  const preview = metadata.premiumPreview;
  if (
    typeof preview?.summary !== 'string'
    || !Array.isArray(preview.learningOutcomes)
    || preview.learningOutcomes.some((outcome) => typeof outcome !== 'string')
    || typeof preview.unlockDescription !== 'string'
  ) {
    throw new Error(`${questionId}/meta.json has an invalid premiumPreview contract`);
  }

  return {
    summary: preview.summary,
    learningOutcomes: preview.learningOutcomes,
    unlockDescription: preview.unlockDescription,
  };
}

const MULTI_STEP_FORM_PREVIEW = readSystemDesignPremiumPreview('multi-step-form-autosave');

const PREMIUM_PREVIEWS: readonly PremiumPreviewCase[] = [
  {
    path: '/system-design/multi-step-form-autosave',
    h1: 'Multi-step Form with Autosave',
    unlock: MULTI_STEP_FORM_PREVIEW.unlockDescription,
    requiredPracticeCopy: [
      'durable local draft',
      'remote acknowledgement',
      'newer server data',
      'save conflicts',
      'keyboard focus',
    ],
    canonicalPreview: MULTI_STEP_FORM_PREVIEW,
  },
];

/**
 * Coding tasks behind the Premium lock page: the task's facts, the companies behind it and what Premium opens, never
 * the solution. `checks` is how many checks the task runs; `openCompany` the company a visitor sees open in the strip.
 */
/** `robots` of the raw HTML: JavaScript Premium coding pages are open to search (K1, 2026-12-11); the rest stay noindex,follow. */
type LockedCodingCase = { path: string; h1: string; checks: number; openCompany: RegExp; robots: string };

const LOCKED_CODING_PAGES: readonly LockedCodingCase[] = [
  { path: '/react/coding/react-contact-form-starter', h1: 'Contact Form (Component + HTTP)', checks: 8, openCompany: /Netflix/, robots: 'noindex,follow' },
  { path: '/javascript/coding/js-throttle', h1: 'Throttle Function', checks: 5, openCompany: /Google/, robots: 'index,follow' },
  { path: '/javascript/coding/js-promise-all', h1: 'Implement Promise.all', checks: 4, openCompany: /Waymo/, robots: 'index,follow' },
  { path: '/react/coding/react-use-effect-once', h1: 'StrictMode-safe Effect Setup and Cleanup', checks: 3, openCompany: /American Express/, robots: 'noindex,follow' },
  { path: '/angular/coding/angular-tabs-switcher', h1: 'Angular Tabs / Multi-View Switcher', checks: 3, openCompany: /Amazon/, robots: 'noindex,follow' },
];


const FREE_REACT_ROUTES = [
  '/react/coding/react-counter',
  '/react/coding/react-autocomplete-search-starter',
] as const;

const RAW_SEO_LABELS = [
  'form interaction latency frontend interview',
  'multi-step form frontend system design rubric',
  'multi step form autosave system design mistakes',
] as const;

const PUBLIC_COPY_GUARDS: readonly RegExp[] = [
  /\bTODO\s*:/i,
  /\bTBD\b/i,
  /\[insert\b/i,
  /\bplaceholder\b/i,
  /\byour company\b/i,
  /\byour jurisdiction\b/i,
  /\(Add a support phone number here/i,
  /FrontendAtlas Team/i,
  /FrontendAtlas Editor\b/i,
  /\binternal review\b/i,
  // The maintainer's title is public, but only right after their name ("Müslüm Yılmaz, senior frontend engineer").
  new RegExp(
    `(?<!${escapeRegExp(PUBLIC_EDITORIAL_FACTS.maintainer.name)},\\s)\\b${escapeRegExp(PUBLIC_EDITORIAL_FACTS.maintainer.title)}\\b`,
    'i',
  ),
  /\b8\+ years\b/i,
  /crawlable focus links/i,
  /thin keyword pages/i,
  /crawlable entry points/i,
  /search-engine quality content/i,
  /free, indexable pages/i,
  /use these crawlable routes/i,
  /long-tail prompts/i,
  /internal prompt paths/i,
  /preview pages stay indexable/i,
  /FrontendAtlas metadata/i,
  /importance signals/i,
  /shipped FrontendAtlas practice routes/i,
  /\bSEO keywords?\b/i,
] as const;

const PREMIUM_COPY_GUARDS: readonly RegExp[] = [
  /…\./,
  /….|\.\.\.\./,
  /\bExpect\b[\s\S]{0,160}\bdecisions under\b[\s\S]{0,120}\bconstraints\b/i,
  /\bpublic\/index\.html\b/i,
  /\bsrc\/[\w./-]+/i,
  /`{1,3}[^`]+`{1,3}/,
] as const;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function expectedCanonical(path: string): string {
  return path === '/' ? `${CANONICAL_BASE}/` : `${CANONICAL_BASE}${path}`;
}

function extractMeta(html: string, name: string): string {
  const tag = html.match(new RegExp(`<meta\\s+[^>]*name=["']${escapeRegExp(name)}["'][^>]*>`, 'i'))?.[0] || '';
  return tag.match(/\scontent=["']([^"']*)["']/i)?.[1] || '';
}

function extractCanonical(html: string): string {
  const tag = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*>/i)?.[0] || '';
  return tag.match(/\shref=["']([^"']*)["']/i)?.[1] || '';
}

function rawBodyMarkup(html: string): string {
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] || html;
  return body
    .replace(/<script\b[\s\S]*?<\/script\b[^>]*>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style\b[^>]*>/gi, ' ');
}

function componentMarkup(html: string, selector: string): string {
  const escapedSelector = escapeRegExp(selector);
  return html.match(new RegExp(`<${escapedSelector}\\b[\\s\\S]*?<\\/${escapedSelector}>`, 'i'))?.[0] || '';
}

async function readRawHtml(request: APIRequestContext, path: string): Promise<string> {
  const response = await request.get(path);
  expect(response.status(), `HTTP status for ${path}`).toBe(200);
  return response.text();
}

function assertCopyIsPublicFacing(text: string, path: string): void {
  for (const pattern of PUBLIC_COPY_GUARDS) {
    expect(text, `${path} must not expose ${pattern}`).not.toMatch(pattern);
  }
}

async function openHydratedRoute(page: Page, path: string, h1: string | RegExp): Promise<string> {
  const runtimeIssues: string[] = [];
  const issuePattern =
    /NG05|hydration|hydrate|chunkloaderror|dynamically imported module|loading chunk|module script failed/i;

  page.on('console', (message) => {
    if ((message.type() === 'warning' || message.type() === 'error') && issuePattern.test(message.text())) {
      runtimeIssues.push(`[console.${message.type()}] ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => runtimeIssues.push(`[pageerror] ${error.message}`));

  const response = await page.goto(path, { waitUntil: 'load' });
  expect(response?.status(), `HTTP status for ${path}`).toBe(200);
  expect(new URL(page.url()).pathname, `route identity for ${path}`).toBe(path);
  await expect(page.locator('h1').first()).toContainText(h1);
  await expect(page.locator('[data-testid="offline-banner"]')).toHaveCount(0);
  await expect(page.getByText(/Question not found|Track preview not found/i)).toHaveCount(0);

  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));

  expect(runtimeIssues, `hydration/runtime issues for ${path}`).toEqual([]);
  const bodyText = normalizeText(await page.locator('body').innerText());
  assertCopyIsPublicFacing(bodyText, path);
  return bodyText;
}

function assertNoQuestionScoreOrCompanyBadge(text: string, path: string): void {
  expect(text, `${path} has no public /100 score`).not.toMatch(/\b\d{1,3}\s*\/\s*100\b/);
  expect(text, `${path} has no compact company-count badge`).not.toMatch(/\bGoogle\s*\+\d+\b/i);
}

async function installAnonymousAuthStub(page: Page): Promise<void> {
  await page.addInitScript(() => {
    try {
      localStorage.removeItem('fa:auth:session');
    } catch {
      // Storage can be unavailable in hardened browser contexts.
    }
  });

  await page.route('**/api/auth/me', async (route) => {
    const request = route.request();
    const origin = request.headers()['origin'] || new URL(page.url()).origin;
    const corsHeaders = {
      'access-control-allow-origin': origin,
      'access-control-allow-credentials': 'true',
      vary: 'Origin',
    };

    if (request.method() === 'OPTIONS') {
      await route.fulfill({
        status: 204,
        headers: {
          ...corsHeaders,
          'access-control-allow-methods': 'GET,OPTIONS',
          'access-control-allow-headers':
            request.headers()['access-control-request-headers'] || 'content-type',
        },
      });
      return;
    }

    await route.fulfill({
      status: 401,
      headers: {
        ...corsHeaders,
        'content-type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({ error: 'Unauthorized' }),
    });
  });
}

test.describe('production/SSR public remediation smoke', () => {
  test.use({
    consoleErrorAllowlist: [ANONYMOUS_ME_401_CONSOLE_PATTERN],
  });

  test.skip(
    !IS_PRODUCTION_SSR,
    'Run against the built SSR/prerender output with PLAYWRIGHT_WEB_SERVER=1 PLAYWRIGHT_SSR=1.',
  );

  test.beforeEach(async ({ page }) => {
    await installAnonymousAuthStub(page);
  });

  test('prerendered header auth slots are neutral before hydration', async ({ request }) => {
    const marketingHtml = await readRawHtml(request, '/');
    const marketingHeader = componentMarkup(marketingHtml, 'app-marketing-header');

    expect(marketingHeader).toContain('data-testid="marketing-header-auth-pending"');
    expect(marketingHeader).not.toContain('data-testid="marketing-header-utility-link"');
    expect(marketingHeader).not.toContain('data-testid="marketing-header-cta"');

    const appHtml = await readRawHtml(request, '/coding');
    const appHeader = componentMarkup(appHtml, 'app-header');

    expect(appHeader).toContain('data-testid="header-auth-pending"');
    expect(appHeader).not.toContain('data-testid="header-profile-button"');
    expect(appHeader).not.toContain('class="fah-cta');
    // The guest Pricing link depends on auth too; the site footer carries the crawlable link.
    expect(appHeader).not.toContain('data-testid="header-pricing-link"');
  });

  test('app header hydrates from its neutral auth slot without a mismatch', async ({ page }) => {
    await openHydratedRoute(page, '/coding', 'Frontend Coding Challenges');

    await expect(page.getByTestId('header-auth-pending')).toHaveCount(0);
    await expect(page.getByTestId('header-profile-button')).toBeVisible();
    // Signed-out visitors on desktop get a plain Pricing link next to the account menu.
    await expect(page.getByTestId('header-pricing-link')).toBeVisible();
    await expect(page.getByTestId('header-pricing-link')).toHaveAttribute('href', '/pricing');
  });

  test('mail links open their own page at once, with no 404 page and no false message', async ({ page, request }) => {
    for (const [path, checking] of [
      ['/verify-email', 'Checking your verification link…'],
      ['/auth/reset-password', 'Checking your reset link…'],
    ] as const) {
      const html = await readRawHtml(request, path);
      expect(html, path).toContain(checking);
      expect(html, path).not.toContain('missing or no longer available');
      expect(html, path).toMatch(/<meta name="robots" content="noindex,\s*nofollow"/);
    }

    // The account never answers here. What the browser read from the link replaces the first state without it.
    await page.addInitScript(() => localStorage.setItem('fa:auth:session', '1'));
    await page.route(/\/api\/auth\/me/, () => undefined);

    await page.goto('/auth/reset-password#token=e2e-token');
    await expect(page.getByTestId('reset-password-password')).toBeVisible();
    await expect(page.getByTestId('reset-password-page')).not.toContainText(/Checking|missing/);
    await expect(page).toHaveURL(/\/auth\/reset-password$/);

    await page.goto('/verify-email');
    await expect(page.getByTestId('verify-email-error')).toContainText('missing');
    await expect(page.getByTestId('verify-email-page')).not.toContainText('Checking');
  });

  test('homepage renders honest traction, counts, and canonical editorial attribution', async ({ page }) => {
    const bodyText = await openHydratedRoute(
      page,
      '/',
      'Practice frontend interviews in a real coding workflow',
    );

    const trust = page.getByTestId('showcase-trust-section');
    await expect(trust).toContainText('Built for credible practice');
    await expect(trust).toContainText('Frontend interview practice that shows its work.');
    await expect(trust).toContainText(
      'Hands-on coding, runnable examples, regression tests, and transparent editorial updates—inside one focused workflow.',
    );
    await expect(trust.getByTestId('trust-milestone-value')).toHaveCount(0);
    await expect(trust).not.toContainText('FrontendAtlas accounts created');
    await expect(trust).not.toContainText('Early milestone');
    await expect(trust).toContainText('FrontendAtlas Editorial');
    await expect(trust).toContainText('Built and maintained as an independent frontend interview-prep project');
    const proofItems = trust.getByTestId('trust-proof-item');
    await expect(proofItems).toHaveCount(5);
    for (const item of [
      'Runnable examples',
      'Regression tests',
      'Official-source checks where relevant',
      'Correction reports',
      'Dated updates',
    ]) {
      await expect(proofItems.filter({ hasText: item })).toHaveCount(1);
    }
    const foundationsCard = page.locator('.track-card').filter({
      hasText: 'Foundations Track (30 days)',
    });
    await page.locator('#tracks-title').scrollIntoViewIfNeeded();
    await expect(foundationsCard).toContainText('113 unique prompts');

    [
      /inflated user counts/i,
      /invented customer logos/i,
      /anonymous praise/i,
      /trusted by 100 developers/i,
      /100 active learners/i,
      /loved by developers/i,
      /helping 100 developers land jobs/i,
      /community of 100 developers/i,
      /and counting/i,
    ].forEach((claim) => expect(bodyText).not.toMatch(claim));
  });

  test('coding hub explains Practice priority without unsupported scores or company badges', async ({ page }) => {
    const bodyText = await openHydratedRoute(page, '/coding', 'Frontend Coding Challenges');
    await expect(page.getByTestId('coding-list-loading')).toBeHidden();
    await expect(page.locator('[data-testid^="question-card-"]')).not.toHaveCount(0);
    const codingCardsText = normalizeText(
      (await page.locator('[data-testid^="question-card-"]').allInnerTexts()).join(' '),
    );
    expect(codingCardsText, '/coding question cards have no global #rank label').not.toMatch(
      /(?:^|\s)#\d+\b/,
    );
    expect(bodyText).toContain('Practice priority');
    await expect(page.getByTestId('coding-list-priority-methodology')).toHaveText(
      'Practice priority is relative FrontendAtlas editorial ordering—not measured interview frequency.',
    );
    expect(bodyText).not.toMatch(/\bImportance(?: score)?\b/i);
    assertNoQuestionScoreOrCompanyBadge(bodyText, '/coding');
    await expect(page.locator('app-company-signal')).toHaveCount(0);
    // In the recommended order each row reads its priority out; the order itself shows it.
    await expect(page.locator('.fa-question-row__sr-meta').first()).toContainText('Practice priority:');

    const jsonLd = await page.locator('script#seo-jsonld').textContent();
    expect(jsonLd || '').not.toMatch(/"companies?"\s*:/i);
  });

  test('pricing counts the catalog in its prerendered HTML and names only locked examples that are locked', async ({ page }) => {
    // The prerendered page carries the counted table, so search engines and a slow first load read the counts.
    const raw = await (await page.request.get('/pricing')).text();
    expect(raw).toContain('What you get, counted');
    expect(raw).toContain(`${PRICING_COUNTS.areas.react.premium} tasks`);
    // The help line and the FAQ it links to are prerendered too. The link stays on /pricing (a bare #fragment would
    // resolve against <base href="/"> before hydration), and a guest's student answer leads to sign-up.
    expect(raw).toContain('Pre-sales question?');
    expect(raw).toContain('href="/pricing#pricing-faq"');
    expect(raw).toMatch(/<section[^>]*id="pricing-faq"/);
    expect(raw).toContain('Is there a student discount?');
    expect(raw).toContain('href="/auth/signup?src=pricing_student_discount"');
    // The shared fixture answers the checkout config with the baseline offer; production answers the
    // sprint offer. Pin the sprint layout here so the hydrated page matches what production serves.
    await page.route(/\/api\/billing\/checkout\/config(?:\?.*)?$/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          configuredProvider: 'lemonsqueezy',
          provider: 'lemonsqueezy',
          mode: 'live',
          enabled: false,
          plans: { monthly: false, quarterly: false, annual: false, lifetime: false },
          planDetails: PRERENDER_PLAN_DETAILS,
          offerVersion: 'interview_sprint_v2',
          checkoutSurface: 'hosted_new_tab',
        }),
      });
    });
    await openHydratedRoute(page, '/pricing', 'One library. Choose how long.');
    const counted = page.getByTestId('pricing-counted-table');
    await expect(counted).toContainText('What you get, counted');
    await expect(page.locator('.plan-compare')).toHaveCount(0);
    await expect(page.getByTestId('pricing-counted-row-react')).toContainText(`${PRICING_COUNTS.areas.react.free} tasks`);
    await expect(page.getByTestId('pricing-counted-row-react')).toContainText(`${PRICING_COUNTS.areas.react.premium} tasks`);

    const hrefs = await counted.locator('.pct__examples a').evaluateAll((links) =>
      links.map((link) => link.getAttribute('href') || ''),
    );
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      // Rehearsals lead to their company guide; tradeoff battles and incidents are checked against the registry when
      // the counts are generated. Every question page named as locked must be one the paywall locks.
      if (/^\/(companies|tradeoffs|incidents)\//.test(href)) continue;
      expect(PREMIUM_QUESTION_ROUTES, href).toContain(href);
    }
    // The old "Preview a guided solution" link opened a Premium-locked task as if it were a free preview.
    await expect(page.getByTestId('pricing-product-proof')).toHaveCount(0);
  });

  test('Foundations preview presents 113 unique prompts and explicitly explains overlap', async ({ page }) => {
    const bodyText = await openHydratedRoute(
      page,
      '/tracks/foundations-30d/preview',
      'Foundations Track: 30-Day Frontend Interview Preparation Roadmap',
    );

    await expect(page.locator('.preview-metrics')).toContainText('113');
    await expect(page.locator('.preview-metrics')).toContainText('unique prompts');
    await expect(page.locator('.distribution-grid')).toContainText(/51\s*JavaScript/);
    await expect(page.locator('.distribution-grid')).toContainText(/27\s*framework coding/);
    await expect(page.locator('.distribution-grid')).toContainText(/30\s*HTML\/CSS/);
    await expect(page.locator('.distribution-grid')).toContainText(/39\s*concept questions/);
    await expect(page.locator('.distribution-grid')).toContainText(/5\s*system design/);
    expect(bodyText).toContain('Category counts overlap because one prompt can cover multiple skills.');
    expect(bodyText).toContain('Todo List (Standalone Component with @for)');
    expect(bodyText).not.toContain('113 questions');
    expect(bodyText).not.toContain('with ngFor');
  });

  test('refund policy has a complete request path and no template placeholder', async ({ page }) => {
    const bodyText = await openHydratedRoute(page, '/legal/refund', 'Refund Policy');
    expect(bodyText).toContain('Refund requests: support@frontendatlas.com');
    expect(bodyText).toContain(
      'Your first Premium purchase on any plan (monthly, quarterly, annual, or lifetime) can be refunded in full if you ask within 14 days of the order. You do not need to give a reason, and how much of the library you used does not matter.',
    );
    expect(bodyText).toContain('Your renewal date is shown in your profile and in the Polar billing portal; for the annual plan, Polar, our payment provider, also emails a reminder seven days before the renewal date.');
    expect(bodyText).toContain('This policy does not limit mandatory consumer rights');
    expect(bodyText).toContain('Effective date: 2026-11-24');
  });

  test('Editorial Policy describes the actual independent maintenance workflow', async ({ page }) => {
    const bodyText = await openHydratedRoute(page, '/legal/editorial-policy', 'Editorial Policy');
    expect(bodyText).toContain('FrontendAtlas Editorial');
    expect(bodyText).toContain('Built and maintained as an independent frontend interview-prep project');
    expect(bodyText).toContain('Runnable examples verify behavior');
    expect(bodyText).toContain('Regression tests protect runner, content, routing, access, and rendering contracts.');
    expect(bodyText).toContain('Official-source checks are used');
    expect(bodyText).toContain('Correction reports and dated updates');
  });

  test('Essential is an evidence-linked grouped shortlist without scores, ranks, or company badges', async ({ page }) => {
    const bodyText = await openHydratedRoute(
      page,
      '/interview-questions/essential',
      'FrontendAtlas Essential 60',
    );
    expect(bodyText).toContain('Updated April 23, 2026');
    expect(bodyText).toContain('FrontendAtlas · maintained by Müslüm Yılmaz');
    expect(bodyText).not.toContain('Coverage references');
    expect(bodyText).not.toContain(COVERAGE_REFERENCE_DISCLAIMER);
    expect(bodyText).not.toContain('Updated May 21, 2026');
    expect(bodyText).not.toContain('reference surfaces checked');
    assertNoQuestionScoreOrCompanyBadge(bodyText, '/interview-questions/essential');

    await expect(page.getByTestId('essential-coverage-references')).toHaveCount(0);
    await expect(page.locator('[data-testid^="essential-group-"]')).not.toHaveCount(0);
    const essentialGroupsText = normalizeText(
      (await page.locator('[data-testid^="essential-group-"]').allInnerTexts()).join(' '),
    );
    expect(essentialGroupsText, 'Essential prompt groups have no global #rank label').not.toMatch(
      /(?:^|\s)#\d+\b/,
    );
    await expect(page.locator('[data-testid^="company-signal-"]')).toHaveCount(0);
    await expect(page.locator('app-company-signal')).toHaveCount(0);
  });

  test('company-group surface explains the limits of editorial attribution', async ({ page }) => {
    const bodyText = await openHydratedRoute(page, '/companies', 'Company Frontend Interview Questions');
    expect(bodyText).toContain(COMPANY_PRACTICE_DISCLAIMER);
    await expect(page.getByTestId('company-practice-disclaimer')).toHaveText(
      COMPANY_PRACTICE_DISCLAIMER,
    );
  });

  test('changelog leads with the newest dated entry and preserves the July history', async ({ page }) => {
    await openHydratedRoute(page, '/changelog', 'Product changelog');
    const entry = PUBLIC_CHANGELOG_ENTRIES[0];
    await expect(page.getByTestId('changelog-latest').locator('time')).toHaveAttribute('datetime', entry.weekOf);
    await expect(page.getByTestId('changelog-entry').first()).toHaveAttribute('id', entry.id);
    const july = page.locator('#react-check-reliability-and-content-accuracy');
    await expect(july).toContainText('100 FrontendAtlas accounts had been created by July 2026.');
    await expect(july).toContainText(/React.{0,80}check/i);
    await expect(july).toContainText(/Premium.{0,40}preview/i);
  });

  for (const previewCase of PREMIUM_PREVIEWS) {
    test(`Premium preview is complete and non-spoiling on ${previewCase.path}`, async ({ page }) => {
      const solutionAssetRequests: string[] = [];
      page.on('request', (request) => {
        const pathname = new URL(request.url()).pathname;
        if (/\/assets\/sb\/[^/]+\/solution\//i.test(pathname)) {
          solutionAssetRequests.push(pathname);
        }
      });

      const bodyText = await openHydratedRoute(page, previewCase.path, previewCase.h1);
      const preview = page.getByTestId('premium-preview-rich');
      await expect(preview).toHaveCount(1);
      await expect(preview).toBeVisible();
      await expect(page.getByTestId('premium-preview')).toHaveCount(0);
      await expect(page.locator('.locked-shell')).toBeVisible();
      await expect(page.locator('.locked-meta')).toContainText('FrontendAtlas · maintained by Müslüm Yılmaz');
      await expect(page.getByTestId('premium-preview-unlock')).toHaveText(previewCase.unlock);
      await expect(preview.getByRole('heading', { name: 'Challenge summary' })).toBeVisible();
      await expect(preview.getByRole('heading', { name: "What you'll practice" })).toBeVisible();
      await expect(preview.getByRole('heading', { name: 'What Premium unlocks' })).toBeVisible();
      // The primary pricing action sits inside the unlock box, ahead of the free links and sources.
      const unlockCta = preview.getByTestId('locked-preview-pricing-cta');
      await expect(unlockCta).toBeVisible();
      await expect(unlockCta).toHaveText('View pricing');
      const ctaTop = (await unlockCta.boundingBox())!.y;
      const closingRowTop = (await page.locator('.locked-actions').first().boundingBox())!.y;
      expect(ctaTop, `${previewCase.path} shows View pricing before the closing action row`).toBeLessThan(closingRowTop);

      const summary = normalizeText(await page.getByTestId('premium-preview-summary').innerText());
      expect(summary.length, `summary length for ${previewCase.path}`).toBeGreaterThan(80);
      expect(summary, `complete summary for ${previewCase.path}`).toMatch(/[.!?]$/);
      expect(summary.toLowerCase(), `summary does not repeat title on ${previewCase.path}`).not.toMatch(
        new RegExp(`^${escapeRegExp(previewCase.h1.toLowerCase())}(?:\\b|:)`),
      );
      if (previewCase.canonicalPreview) {
        expect(summary, `canonical summary for ${previewCase.path}`).toBe(
          normalizeText(previewCase.canonicalPreview.summary),
        );
      }

      const outcomes = page.getByTestId('premium-preview-outcomes').locator('li');
      const outcomeCount = await outcomes.count();
      expect(outcomeCount, `outcome count for ${previewCase.path}`).toBeGreaterThanOrEqual(3);
      expect(outcomeCount, `outcome count for ${previewCase.path}`).toBeLessThanOrEqual(5);
      for (let index = 0; index < outcomeCount; index += 1) {
        const outcome = normalizeText(await outcomes.nth(index).innerText());
        expect(outcome, `complete outcome ${index + 1} for ${previewCase.path}`).toMatch(/[.!?]$/);
      }
      if (previewCase.canonicalPreview) {
        const renderedOutcomes = await outcomes.allInnerTexts();
        expect(
          renderedOutcomes.map(normalizeText),
          `canonical learning outcomes for ${previewCase.path}`,
        ).toEqual(previewCase.canonicalPreview.learningOutcomes.map(normalizeText));
      }

      const previewText = normalizeText(await preview.innerText());
      for (const required of previewCase.requiredPracticeCopy) {
        expect(previewText, `${previewCase.path} covers ${required}`).toContain(required);
      }
      for (const label of RAW_SEO_LABELS) {
        expect(previewText.toLowerCase(), `${previewCase.path} hides raw SEO label ${label}`).not.toContain(label);
      }
      for (const pattern of PREMIUM_COPY_GUARDS) {
        expect(previewText, `${previewCase.path} rejects ${pattern}`).not.toMatch(pattern);
      }
      expect(previewText).not.toMatch(/\b(?:react|angular|vue)\b/);
      expect(bodyText).not.toMatch(/\bGoogle\s*\+\d+\b/i);

      await expect(
        page.locator(
          '[data-testid*="solution"], [data-testid*="editor"]:not([data-testid^="editorial-"]), [data-testid*="run-tests"], [data-testid*="run-checks"]',
        ),
      ).toHaveCount(0);
      await expect(page.getByRole('button', { name: /show|reveal|view solution/i })).toHaveCount(0);
      expect(
        solutionAssetRequests,
        `${previewCase.path} must not fetch a Premium solution asset while locked`,
      ).toEqual([]);

      const robots = normalizeText(
        (await page.locator('meta[name="robots"]').getAttribute('content')) || '',
      ).toLowerCase();
      // The runtime SEO service intentionally hardens non-production hosts to
      // nofollow. The raw prerender assertion below verifies the production
      // noindex,follow policy emitted into the built route.
      expect(robots).toBe('noindex,nofollow');
    });
  }

  for (const lockedCase of LOCKED_CODING_PAGES) {
    test(`Premium lock page shows the task's shape and never its solution on ${lockedCase.path}`, async ({ page }) => {
      const solutionAssetRequests: string[] = [];
      page.on('request', (request) => {
        const pathname = new URL(request.url()).pathname;
        if (/\/assets\/sb\/[^/]+\/solution\//i.test(pathname)) {
          solutionAssetRequests.push(pathname);
        }
      });

      const bodyText = await openHydratedRoute(page, lockedCase.path, lockedCase.h1);
      await expect(page.locator('.locked-shell')).toBeVisible();
      await expect(page.getByTestId('coding-locked-chip')).toHaveText('Premium');
      await expect(page.locator('.locked-meta')).toContainText('FrontendAtlas · maintained by Müslüm Yılmaz');
      await expect(page.getByTestId('premium-preview')).toHaveCount(0);
      await expect(page.getByTestId('premium-preview-rich')).toHaveCount(0);

      // The summary is the authored Premium summary: complete, and not the title again.
      const summary = normalizeText(await page.getByTestId('premium-preview-summary').innerText());
      expect(summary.length, `summary length for ${lockedCase.path}`).toBeGreaterThan(80);
      expect(summary, `complete summary for ${lockedCase.path}`).toMatch(/[.!?]$/);
      expect(summary.toLowerCase(), `summary does not repeat title on ${lockedCase.path}`).not.toMatch(
        new RegExp(`^${escapeRegExp(lockedCase.h1.toLowerCase())}(?:\\b|:)`),
      );

      // The companies behind the task: one open, the rest counted.
      await expect(page.getByTestId('company-strip-lead')).toContainText(lockedCase.openCompany);

      // The card names the checks by count and first name, and offers Premium ahead of the quiet closing row.
      const card = page.getByTestId('premium-task-card');
      await expect(card.getByRole('heading', { name: 'What Premium opens on this task' })).toBeVisible();
      await expect(page.getByTestId('premium-task-card-checks')).toContainText(
        new RegExp(`^${lockedCase.checks} checks? that runs? on your code: “`),
      );
      // Only the JavaScript editor has Explain failure, so only its tasks may sell it.
      if (lockedCase.path.startsWith('/javascript/')) {
        await expect(page.getByTestId('premium-task-card-explain')).toContainText('Explain failure');
        await expect(page.getByTestId('coding-locked-explain-sample')).toBeVisible();
      } else {
        await expect(page.locator('.locked-shell')).not.toContainText(/explain failure|explains itself/i);
      }
      const unlockCta = page.getByTestId('premium-task-card-cta');
      await expect(unlockCta).toHaveText('Unlock with Premium');
      const ctaTop = (await unlockCta.boundingBox())!.y;
      const closingRowTop = (await page.locator('.locked-actions').first().boundingBox())!.y;
      expect(ctaTop, `${lockedCase.path} offers Premium before the closing action row`).toBeLessThan(closingRowTop);

      // The workspace skeleton: the first check in clear, the others blurred and out of readers' and snippets' reach.
      const checks = page.getByTestId('coding-locked-checks').locator('li');
      await expect(checks).toHaveCount(lockedCase.checks);
      await expect(checks.first().locator('.premium-locked')).toHaveCount(0);
      await expect(
        page.getByTestId('coding-locked-checks').locator('.premium-locked[data-nosnippet][aria-hidden="true"]'),
      ).toHaveCount(lockedCase.checks - 1);

      expect(bodyText).not.toMatch(/\bGoogle\s*\+\d+\b/i);
      await expect(
        page.locator(
          '[data-testid*="solution"], [data-testid*="editor"]:not([data-testid^="editorial-"]), [data-testid*="run-tests"], [data-testid*="run-checks"]',
        ),
      ).toHaveCount(0);
      await expect(page.getByRole('button', { name: /show|reveal|view solution/i })).toHaveCount(0);
      expect(
        solutionAssetRequests,
        `${lockedCase.path} must not fetch a Premium solution asset while locked`,
      ).toEqual([]);

      const robots = normalizeText(
        (await page.locator('meta[name="robots"]').getAttribute('content')) || '',
      ).toLowerCase();
      // The runtime SEO service hardens non-production hosts to nofollow; the raw prerender assertion below checks
      // the production noindex,follow policy, which this plan's later step relaxes per technology.
      expect(robots).toBe('noindex,nofollow');
    });
  }

  test('Angular Tabs lock page points at modern control flow without exposing legacy syntax or paid controls', async ({ page }) => {
    const bodyText = await openHydratedRoute(
      page,
      '/angular/coding/angular-tabs-switcher',
      'Angular Tabs / Multi-View Switcher',
    );
    // The lock page shows the task's shape, not its lesson: the summary names the modern control flow and the
    // learning outcomes of the old preview stay off the page.
    expect(bodyText).toContain('modern template control flow');
    expect(bodyText).not.toMatch(/\*ngIf|\*ngFor|\bNgIf\b|\bNgFor\b|\bNgSwitch\b/);
    // The header prep menu server-renders its own hidden tablist into every page, so count
    // only tabs inside the routed content: the lock page must not render the widget's tabs.
    await expect(page.locator('main [role="tab"]')).toHaveCount(0);
    await expect(page.locator('.locked-shell')).toBeVisible();
  });

  test('autosave preview uses human guide labels instead of raw SEO anchor text', async ({ page }) => {
    const bodyText = await openHydratedRoute(
      page,
      '/system-design/multi-step-form-autosave',
      'Multi-step Form with Autosave',
    );
    expect(bodyText).toContain('Performance and interaction latency');
    expect(bodyText).toContain('Evaluation rubric');
    expect(bodyText).toContain('Common autosave failure modes');
    for (const label of RAW_SEO_LABELS) {
      expect(bodyText.toLowerCase()).not.toContain(label);
    }
  });

  test('guides alias retains prerendered content and redirects browser query and fragment', async ({ page, request }) => {
    const html = await readRawHtml(request, '/guides');
    expect(rawBodyMarkup(html)).toContain('Frontend Interview Playbook Hub');
    expect(html).not.toMatch(/http-equiv=["']refresh["']/i);
    expect(extractCanonical(html)).toBe(expectedCanonical('/guides/interview-blueprint'));
    await page.goto('/guides?ref=upgrade#overview');
    await expect(page).toHaveURL('/guides/interview-blueprint?ref=upgrade#overview');
    await expect(page.getByRole('heading', { name: 'Frontend Interview Playbook Hub', exact: true })).toBeVisible();
  });

  test('raw prerender HTML preserves access/indexing and excludes Premium solution payloads', async ({ request }) => {
    for (const previewCase of [...PREMIUM_PREVIEWS, ...LOCKED_CODING_PAGES]) {
      const html = await readRawHtml(request, previewCase.path);
      const body = rawBodyMarkup(html);
      const robots = normalizeText(extractMeta(html, 'robots')).replace(/\s+/g, '').toLowerCase();

      expect(extractCanonical(html), `canonical URL for ${previewCase.path}`).toBe(
        expectedCanonical(previewCase.path),
      );
      // Guide/system-design previews stay noindex,follow; the coding cases carry their own expectation.
      expect(robots, `robots for ${previewCase.path}`).toBe('robots' in previewCase ? previewCase.robots : 'noindex,follow');
      expect(body, `locked shell for ${previewCase.path}`).toMatch(/\blocked-shell\b/i);
      if ('checks' in previewCase) {
        expect(body, `Premium task card prerendered on ${previewCase.path}`).toMatch(/What Premium opens on this task/);
        expect(body, `blurred checks carry data-nosnippet on ${previewCase.path}`).toMatch(/premium-locked[^>]*data-nosnippet|data-nosnippet[^>]*premium-locked/);
      }
      expect(body, `no paid editor/test UI on ${previewCase.path}`).not.toMatch(
        /data-testid=["'][^"']*(?:solution|editor(?!ial)|run-tests|run-checks)[^"']*["']/i,
      );
      expect(body, `no solution controls on ${previewCase.path}`).not.toMatch(
        /\b(?:Show|Reveal|View) solution\b/i,
      );
      expect(body, `no rendered solution file tabs on ${previewCase.path}`).not.toMatch(
        /\bsolution-files-tabs\b/i,
      );
      expect(html, `no solutionBlock transfer state on ${previewCase.path}`).not.toMatch(
        /(?:"|&quot;)solutionBlock(?:"|&quot;)\s*:/i,
      );
      expect(html, `no solutionAsset transfer state on ${previewCase.path}`).not.toMatch(
        /(?:"|&quot;)solutionAsset(?:"|&quot;)\s*:/i,
      );
      expect(html, `no solution asset URL on ${previewCase.path}`).not.toMatch(
        /assets\/sb\/[^"'\s<]*\/solution\//i,
      );
    }

    for (const path of FREE_REACT_ROUTES) {
      const html = await readRawHtml(request, path);
      const body = rawBodyMarkup(html);
      const robots = normalizeText(extractMeta(html, 'robots')).replace(/\s+/g, '').toLowerCase();

      expect(extractCanonical(html), `canonical URL for ${path}`).toBe(expectedCanonical(path));
      expect(robots, `free indexing for ${path}`).toBe('index,follow');
      expect(body, `free route is not paywalled on ${path}`).not.toMatch(/\blocked-shell\b/i);
    }
  });
});
