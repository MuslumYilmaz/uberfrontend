import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { test, expect } from './fixtures';
import { getMonacoModelValue } from './helpers';

async function setSeoHost(page: any, host: string): Promise<void> {
  await page.addInitScript((value: string) => {
    // @ts-expect-error - test-only override
    window.__FA_SEO_HOST__ = value;
  }, host);
}

async function getMeta(page: any, name: string): Promise<string | null> {
  const el = page.locator(`meta[name="${name}"]`);
  return el.getAttribute('content');
}

async function getCanonical(page: any): Promise<string | null> {
  return page.locator('link[rel="canonical"]').getAttribute('href');
}

function extractLocs(xml: string): string[] {
  const matches = xml.matchAll(/<loc>([^<]+)<\/loc>/g);
  return Array.from(matches, (m) => m[1]);
}

test('seo: home has title/description/canonical and is indexable', async ({ page }) => {
  await setSeoHost(page, 'frontendatlas.com');
  await page.goto('/');
  const base = new URL(page.url()).origin;

  await expect(page).toHaveTitle('Frontend Interview Prep: Questions, Coding & System Design');
  await expect.poll(() => getMeta(page, 'description')).toBe(
    'Start with a study plan, then practice coding, UI implementation, system design, and behavioral questions in one workflow.',
  );
  await expect.poll(() => getCanonical(page)).toBe(`${base}/`);
  await expect.poll(async () => (await getMeta(page, 'robots')) || '').not.toContain('noindex');
  await expect(page.locator('h1').first()).toContainText(/frontend interview/i);
});

test('seo: question detail has canonical + json-ld', async ({ page }) => {
  await setSeoHost(page, 'frontendatlas.com');
  await page.goto('/javascript/coding/js-number-clamp');
  const base = new URL(page.url()).origin;

  await expect(page).toHaveTitle(/clamp/i);
  await expect.poll(() => getMeta(page, 'description')).not.toBeNull();
  await expect.poll(() => getCanonical(page)).toBe(`${base}/javascript/coding/js-number-clamp`);

  await expect.poll(async () => (await page.locator('script#seo-jsonld').textContent()) || '')
    .toContain('BreadcrumbList');
  await expect.poll(async () => (await page.locator('script#seo-jsonld').textContent()) || '')
    .toContain('TechArticle');
});

test('seo: HTML form default method page preserves intent-specific metadata and answer', async ({ page }) => {
  await setSeoHost(page, 'frontendatlas.com');
  await page.goto('/html/trivia/html-form-default-method');
  const base = new URL(page.url()).origin;

  await expect(page).toHaveTitle('HTML Form Default Method: GET or POST? (With Example)');
  expect(await page.title()).not.toMatch(/\band\s*$/i);
  await expect.poll(() => getMeta(page, 'description')).toBe(
    'An HTML form defaults to GET. If action is omitted, it submits to the current page URL. See an example, GET vs POST, and common HTML interview mistakes.'
  );
  await expect.poll(() => getCanonical(page)).toBe(`${base}/html/trivia/html-form-default-method`);
  await expect.poll(async () => ((await getMeta(page, 'robots')) || '').toLowerCase()).toBe('index,follow');
  await expect(page.locator('h1').first()).toHaveText('What is the default method for form submission in HTML?');

  const triviaMain = page.getByTestId('trivia-detail-main');
  await expect(triviaMain).toContainText(/defaults? to GET/i);
  await expect(triviaMain).toContainText(/current (?:document|page) URL/i);

  const jsonLd = page.locator('script#seo-jsonld');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('BreadcrumbList');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('"@type":"Article"');
  await expect.poll(async () => (await jsonLd.textContent()) || '').not.toContain('TechArticle');
});

test('seo: coding query variants keep clean canonical, noindex, and filter state', async ({ page }) => {
  await setSeoHost(page, 'frontendatlas.com');
  await page.goto('/coding?q=debounce');
  const base = process.env.PLAYWRIGHT_SSR === '1'
    ? (process.env.PLAYWRIGHT_CANONICAL_BASE || 'https://frontendatlas.com').replace(/\/$/, '')
    : new URL(page.url()).origin;
  const jsonLd = page.locator('script#seo-jsonld');
  const countBadge = page.getByTestId('coding-list-results').locator('.fa-count-badge');
  const expectCodingSchema = async (empty = false) => {
    await expect(async () => {
      const nodes: Array<Record<string, any>> = JSON.parse((await jsonLd.textContent()) || '{}')['@graph'] || [];
      const collectionPages = nodes.filter((node) => node['@type'] === 'CollectionPage');
      expect(collectionPages).toHaveLength(1);
      expect(collectionPages[0]).not.toHaveProperty('numberOfItems');
      expect(nodes.some((node) => node['@type'] === 'BreadcrumbList')).toBe(true);

      const itemLists = nodes.filter((node) => node['@type'] === 'ItemList');
      expect(itemLists).toHaveLength(empty ? 0 : 1);
      const countText = (await countBadge.textContent()) || '';
      expect(countText).toMatch(/\d+\s+match(?:es)?\b/);
      const total = Number(countText.match(/\d+/)![0]);
      if (empty) {
        expect(total).toBe(0);
      } else {
        expect(total).toBeGreaterThan(0);
        expect(itemLists[0].numberOfItems).toBe(total);
        expect(itemLists[0].itemListElement).toHaveLength(Math.min(total, 50));
      }
    }).toPass({ timeout: 15_000 });
  };

  await expect(page).toHaveTitle(/Frontend Coding Challenges/i);
  await expect(page.locator('h1').first()).toContainText('Frontend Coding Challenges');
  await expect.poll(() => getCanonical(page)).toBe(`${base}/coding`);
  await expect.poll(async () => ((await getMeta(page, 'robots')) || '').toLowerCase()).toContain('noindex,follow');
  await expect(page.getByTestId('coding-list-search')).toHaveValue('debounce');
  await expect(page.getByTestId('coding-discovery-sections')).toContainText('JavaScript coding challenges');

  await expectCodingSchema();

  await page.goto('/coding?tech=javascript');
  await expect(page).toHaveTitle(/Frontend Coding Challenges/i);
  await expect(page.locator('h1').first()).toContainText('Frontend Coding Challenges');
  await expect.poll(() => getCanonical(page)).toBe(`${base}/coding`);
  await expect.poll(async () => ((await getMeta(page, 'robots')) || '').toLowerCase()).toContain('noindex,follow');
  await expect(page.getByTestId('coding-list-results')).toContainText('JavaScript');
  await expect(page.getByTestId('coding-discovery-sections')).toContainText('Debugging challenges');
  // Search state persists across catalog visits; establish an unsearched baseline.
  await page.getByTestId('coding-list-search').fill('');
  await expectCodingSchema();
  const unsearchedCount = await countBadge.textContent();

  await page.getByTestId('coding-list-search').fill('zzzz-no-coding-schema-results-zzzz');
  await expect(page.getByTestId('coding-empty-state')).toBeVisible();
  await expectCodingSchema(true);
  await expect.poll(() => getCanonical(page)).toBe(`${base}/coding`);
  await expect.poll(() => getMeta(page, 'robots')).toBe('noindex,follow');

  await page.getByTestId('coding-list-search').fill('');
  await expect(page.getByTestId('coding-empty-state')).toHaveCount(0);
  await expect(countBadge).toHaveText(unsearchedCount!);
  await expectCodingSchema();
  await expect.poll(() => getCanonical(page)).toBe(`${base}/coding`);
  await expect.poll(() => getMeta(page, 'robots')).toBe('noindex,follow');
});

test('seo: css theme variables challenge is indexable with self canonical and crawlable content', async ({ page }) => {
  await setSeoHost(page, 'frontendatlas.com');
  await page.goto('/css/coding/css-theme-variables-dark-mode');
  const base = new URL(page.url()).origin;

  await expect(page).toHaveTitle('CSS Variables Dark Mode Challenge | FrontendAtlas');
  await expect(page.locator('h1').first()).toContainText(/Theming with CSS Variables/i);
  await expect.poll(() => getMeta(page, 'description')).toBe(
    'Practice CSS custom properties with prefers-color-scheme and an equal-specificity :root:where(.theme-dark) override whose later source order wins.'
  );
  await expect.poll(() => getCanonical(page)).toBe(`${base}/css/coding/css-theme-variables-dark-mode`);
  await expect.poll(async () => ((await getMeta(page, 'robots')) || '').toLowerCase()).not.toContain('noindex');

  await expect(page.locator('[data-testid="coding-description-panel"]')).toContainText(/CSS custom properties/i);
  await expect(page.locator('[data-testid="coding-description-panel"]')).toContainText(/prefers-color-scheme/i);
  await expect(page.locator('[data-testid="coding-description-panel"]')).toContainText(/:root:where\(\.theme-dark\)/i);
  await expect(page.locator('[data-testid="coding-description-panel"]')).toContainText(/equal specificity/i);
  await expect(page.locator('[data-testid="coding-breadcrumb"] a[href="/css/interview-questions"]')).toHaveCount(1);
  const starterCss = await getMonacoModelValue(page, 'q-css-theme-variables-dark-mode-css');
  expect(starterCss).toMatch(/box-shadow:\s*var\(--panel-shadow\)/i);
  await page.getByRole('button', { name: 'Preview what you need to build' }).click();
  await expect(page.getByText('Showing the result to build')).toBeVisible();
  // The toggle sits in the toolbar above the preview, never over the page it shows.
  const frameBox = await page.getByTestId('web-preview-iframe').boundingBox();
  const backBox = await page.getByRole('button', { name: 'Back to my preview' }).boundingBox();
  expect(backBox!.y + backBox!.height).toBeLessThanOrEqual(frameBox!.y);

  const jsonLd = page.locator('script#seo-jsonld');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('BreadcrumbList');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('TechArticle');
});

test('seo: css grid card gallery challenge is indexable with route-specific content', async ({ page }) => {
  await setSeoHost(page, 'frontendatlas.com');
  const response = await page.goto('/css/coding/css-grid-card-gallery');
  const base = new URL(page.url()).origin;

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('CSS Grid Card Gallery Challenge | Responsive minmax() Layout');
  await expect(page.locator('h1').first()).toContainText('Build a Responsive CSS Grid Card Gallery');
  await expect.poll(() => getMeta(page, 'description')).toBe(
    'Practice a responsive CSS Grid card gallery: use repeat(), minmax(), gap, breakpoints, and overflow checks to build a 2-to-4 column interview layout.'
  );
  await expect.poll(() => getCanonical(page)).toBe(`${base}/css/coding/css-grid-card-gallery`);
  await expect.poll(async () => ((await getMeta(page, 'robots')) || '').toLowerCase()).not.toContain('noindex');

  const descriptionPanel = page.locator('[data-testid="coding-description-panel"]');
  await expect(descriptionPanel).toContainText(/repeat\(\)/i);
  await expect(descriptionPanel).toContainText(/minmax\(\)/i);
  await expect(descriptionPanel).toContainText(/\bgap\b/i);
  await expect(descriptionPanel).toContainText(/Acceptance criteria/i);
  await expect(descriptionPanel).toContainText(/Common mistakes/i);
  await expect(descriptionPanel).toContainText(/auto-fit/i);
  await expect(descriptionPanel).toContainText(/Solution explains why Grid is better than Flexbox/i);

  const jsonLd = page.locator('script#seo-jsonld');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('BreadcrumbList');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('TechArticle');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('HowTo');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('FAQPage');
});

test('seo: css display flex page keeps route identity + structured data', async ({ page }) => {
  await setSeoHost(page, 'frontendatlas.com');
  await page.goto('/css/trivia/css-display-flex');
  const base = new URL(page.url()).origin;

  await expect(page).toHaveTitle(/display:\s*flex/i);
  await expect(page.locator('h1').first()).toContainText(/what does display:\s*flex do\?/i);
  await expect.poll(() => getMeta(page, 'description')).not.toBeNull();
  await expect.poll(() => getCanonical(page)).toBe(`${base}/css/trivia/css-display-flex`);

  const jsonLd = page.locator('script#seo-jsonld');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('BreadcrumbList');
  await expect.poll(async () => (await jsonLd.textContent()) || '').toContain('"@type":"Article"');
  await expect.poll(async () => (await jsonLd.textContent()) || '').not.toContain('TechArticle');
  await expect.poll(async () => (await jsonLd.textContent()) || '').not.toContain('FAQPage');

  const triviaMain = page.getByTestId('trivia-detail-main');
  await expect(triviaMain).toContainText(/inline-flex/i);
  await expect(triviaMain).toContainText(/flex:\s*auto/i);
});

for (const route of ['/auth/login', '/auth/signup']) {
  for (const query of ['', '?src=showcase_hero&redirectTo=%2Fdashboard']) {
    test(`seo: crawlable auth page stays noindex at ${route}${query}`, async ({ page }) => {
      await setSeoHost(page, 'frontendatlas.com');
      await page.goto(`${route}${query}`);
      const base = process.env.PLAYWRIGHT_SSR === '1'
        ? (process.env.PLAYWRIGHT_CANONICAL_BASE || 'https://frontendatlas.com').replace(/\/$/, '')
        : new URL(page.url()).origin;
      await expect.poll(() => getMeta(page, 'robots')).toBe('noindex,nofollow');
      await expect.poll(() => getCanonical(page)).toBe(`${base}${route}`);
    });
  }
}

test('seo: preview host forces noindex', async ({ page }) => {
  await setSeoHost(page, 'preview.frontendatlas.vercel.app');
  await page.goto('/');
  await expect.poll(async () => (await getMeta(page, 'robots')) || '').toContain('noindex');
});

test('seo: robots.txt and sitemaps are served', async ({ page }) => {
  const robotsRes = await page.request.get('/robots.txt');
  expect(robotsRes.status()).toBe(200);
  const robotsText = await robotsRes.text();
  expect(robotsText).toContain('Sitemap: https://frontendatlas.com/sitemap.xml');
  expect(robotsText).toContain('Sitemap: https://frontendatlas.com/sitemap-index.xml');
  expect(robotsText).not.toContain('Disallow: /coding?');
  expect(robotsText).not.toContain('Disallow: /css/coding');

  const indexRes = await page.request.get('/sitemap-index.xml');
  expect(indexRes.status()).toBe(200);
  const indexText = await indexRes.text();
  const match = indexText.match(/<loc>([^<]+)<\/loc>/);
  expect(match).not.toBeNull();

  const sitemapRes = await page.request.get('/sitemap.xml');
  expect(sitemapRes.status()).toBe(200);

  const firstLoc = match ? match[1] : '';
  const sitemapPath = firstLoc ? new URL(firstLoc).pathname : '/sitemap.xml';
  const chunkRes = await page.request.get(sitemapPath);
  expect(chunkRes.status()).toBe(200);
  const sitemap = await chunkRes.text();
  expect(sitemap).toContain('https://frontendatlas.com/');
  expect(sitemap).toContain('https://frontendatlas.com/javascript/coding/js-number-clamp');
  expect(sitemap).toContain('https://frontendatlas.com/css/coding/css-grid-card-gallery');
  const locs = extractLocs(sitemap);
  const disallowedPrefixes = ['/auth/', '/dashboard', '/profile', '/admin'];
  const disallowedExact = ['/auth/login', '/auth/register', '/dashboard', '/profile', '/admin'];

  locs.forEach((loc) => {
    const path = (() => {
      try {
        return new URL(loc).pathname;
      } catch {
        return loc;
      }
    })();

    disallowedExact.forEach((exact) => expect(path).not.toBe(exact));
    disallowedPrefixes.forEach((prefix) => {
      if (prefix.endsWith('/')) {
        expect(path.startsWith(prefix)).toBe(false);
      } else {
        expect(path === prefix || path.startsWith(`${prefix}/`)).toBe(false);
      }
    });
  });
});

test('seo: the IndexNow key file is served from the site root', async ({ page }) => {
  // Bing and the other IndexNow engines fetch /<key>.txt to verify each ping;
  // a key served below a path would only cover URLs under that path.
  const [keyFile] = readdirSync(resolve(__dirname, '../src/indexnow')).filter((name) => name.endsWith('.txt'));
  expect(keyFile).toBeTruthy();
  const res = await page.request.get(`/${keyFile}`);
  expect(res.status()).toBe(200);
  expect((await res.text()).trim()).toBe(keyFile.replace(/\.txt$/, ''));
});

test('seo: llms.txt is served with public discovery links only', async ({ page }) => {
  const res = await page.request.get('/llms.txt');
  expect(res.status()).toBe(200);

  const text = await res.text();
  expect(text).toContain('# FrontendAtlas');
  expect(text).toContain('https://frontendatlas.com/sitemap-index.xml');
  expect(text).toContain(
    '[Netflix frontend interview questions](https://frontendatlas.com/companies/netflix/preview)',
  );
  expect(text).toContain(
    'Public Netflix prep guide: recruiter and manager calls, a live screen or a take-home, the onsite, and 24 questions candidates reported from 2020 to 2026.',
  );
  expect(text).toContain(
    '[Waymo frontend interview questions](https://frontendatlas.com/companies/waymo/preview)',
  );
  expect(text).toContain(
    '[ElevenLabs frontend interview questions](https://frontendatlas.com/companies/elevenlabs/preview)',
  );
  expect(text).toContain(
    '[Datadog frontend interview questions](https://frontendatlas.com/companies/datadog/preview)',
  );
  expect(text).toContain(
    '[Intuit frontend interview questions](https://frontendatlas.com/companies/intuit/preview)',
  );
  expect(text).toContain(
    '[ServiceNow frontend interview questions](https://frontendatlas.com/companies/servicenow/preview)',
  );
  expect(text).toContain(
    '[Amazon frontend interview questions](https://frontendatlas.com/companies/amazon/preview)',
  );
  expect(text).toContain(
    '[Meta frontend interview questions](https://frontendatlas.com/companies/meta/preview)',
  );
  expect(text).toContain(
    '[Revolut frontend interview questions](https://frontendatlas.com/companies/revolut/preview)',
  );
  expect(text).toContain(
    '[Spotify frontend interview questions](https://frontendatlas.com/companies/spotify/preview)',
  );
  expect(text).toContain(
    '[JPMorgan Chase frontend interview questions](https://frontendatlas.com/companies/jpmorgan/preview)',
  );
  expect(text).toContain(
    '[Agoda frontend interview questions](https://frontendatlas.com/companies/agoda/preview)',
  );
  expect(text).toContain(
    '[xAI frontend interview questions](https://frontendatlas.com/companies/xai/preview)',
  );
  expect(text).toContain(
    '[Shopee frontend interview questions](https://frontendatlas.com/companies/shopee/preview)',
  );
  expect(text).toContain(
    '[Anduril frontend interview questions](https://frontendatlas.com/companies/anduril/preview)',
  );
  expect(text).toContain(
    '[GitLab frontend interview questions](https://frontendatlas.com/companies/gitlab/preview)',
  );
  expect(text).toContain(
    '[Capital One frontend interview questions](https://frontendatlas.com/companies/capital-one/preview)',
  );
  expect(text).toContain(
    '[CrowdStrike frontend interview questions](https://frontendatlas.com/companies/crowdstrike/preview)',
  );
  expect(text).toContain(
    '[Disney frontend interview questions](https://frontendatlas.com/companies/disney/preview)',
  );
  expect(text).toContain(
    '[Cloudflare frontend interview questions](https://frontendatlas.com/companies/cloudflare/preview)',
  );
  expect(text).toContain(
    '[Binance frontend interview questions](https://frontendatlas.com/companies/binance/preview)',
  );
  expect(text).toContain(
    '[Verkada frontend interview questions](https://frontendatlas.com/companies/verkada/preview)',
  );
  expect(text).toContain(
    '[Notion frontend interview questions](https://frontendatlas.com/companies/notion/preview)',
  );
  expect(text).toContain(
    '[Airwallex frontend interview questions](https://frontendatlas.com/companies/airwallex/preview)',
  );
  expect(text).toContain(
    '[Bloomberg frontend interview questions](https://frontendatlas.com/companies/bloomberg/preview)',
  );
  expect(text).toContain(
    '[Rippling frontend interview questions](https://frontendatlas.com/companies/rippling/preview)',
  );
  expect(text).toContain(
    '[DoorDash frontend interview questions](https://frontendatlas.com/companies/doordash/preview)',
  );
  expect(text).toContain(
    '[Coinbase frontend interview questions](https://frontendatlas.com/companies/coinbase/preview)',
  );
  expect(text).toContain(
    '[Visa frontend interview questions](https://frontendatlas.com/companies/visa/preview)',
  );
  expect(text).toContain(
    '[Deel frontend interview questions](https://frontendatlas.com/companies/deel/preview)',
  );
  expect(text).toContain(
    '[Goldman Sachs frontend interview questions](https://frontendatlas.com/companies/goldman-sachs/preview)',
  );
  expect(text).toContain(
    '[Expedia frontend interview questions](https://frontendatlas.com/companies/expedia/preview)',
  );
  expect(text).toContain(
    '[American Express frontend interview questions](https://frontendatlas.com/companies/american-express/preview)',
  );
  expect(text).toContain(
    '[IBM frontend interview questions](https://frontendatlas.com/companies/ibm/preview)',
  );
  expect(text).toContain(
    '[Cisco frontend interview questions](https://frontendatlas.com/companies/cisco/preview)',
  );
  expect(text).toContain(
    '[EPAM frontend interview questions](https://frontendatlas.com/companies/epam/preview)',
  );
  expect(text).toContain(
    '[Okta frontend interview questions](https://frontendatlas.com/companies/okta/preview)',
  );
  expect(text).toContain(
    '[UiPath frontend interview questions](https://frontendatlas.com/companies/uipath/preview)',
  );
  expect(text).toContain(
    '[D. E. Shaw frontend interview questions](https://frontendatlas.com/companies/de-shaw/preview)',
  );
  expect(text).toContain(
    '[Zscaler frontend interview questions](https://frontendatlas.com/companies/zscaler/preview)',
  );
  expect(text).toContain(
    '[Wix frontend interview questions](https://frontendatlas.com/companies/wix/preview)',
  );
  expect(text).toContain(
    '[Yahoo frontend interview questions](https://frontendatlas.com/companies/yahoo/preview)',
  );
  expect(text).toContain(
    '[Postman frontend interview questions](https://frontendatlas.com/companies/postman/preview)',
  );
  expect(text).toContain(
    '[Palo Alto Networks frontend interview questions](https://frontendatlas.com/companies/palo-alto-networks/preview)',
  );
  expect(text).toContain(
    '[Autodesk frontend interview questions](https://frontendatlas.com/companies/autodesk/preview)',
  );
  expect(text).toContain(
    '[Morgan Stanley frontend interview questions](https://frontendatlas.com/companies/morgan-stanley/preview)',
  );
  expect(text).toContain(
    '[Atlassian frontend interview questions](https://frontendatlas.com/companies/atlassian/preview)',
  );
  expect(text).toContain(
    '[Oracle frontend interview questions](https://frontendatlas.com/companies/oracle/preview)',
  );
  expect(text).toContain(
    '[Salesforce frontend interview questions](https://frontendatlas.com/companies/salesforce/preview)',
  );

  ['/dashboard', '/profile', '/admin', '/auth/', '/billing'].forEach((path) => {
    expect(text).not.toContain(path);
  });
});
