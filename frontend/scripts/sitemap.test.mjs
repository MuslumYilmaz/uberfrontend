import fs from 'fs';
import path from 'path';
import ts from 'typescript';
import {
  sitemapDir as SITEMAP_DIR,
  seoDatesReportPath,
  cdnPracticeRegistryPath as PRACTICE_REGISTRY_PATH,
  cdnQuestionTrackRegistryPath as TRACK_REGISTRY_PATH,
} from './content-paths.mjs';
import {
  isIndexablePremiumDetailRoute,
  isScopedRegistryDetailRoute,
  normalizeAccess,
  normalizeRoutePath,
} from './registry-detail-access-policy.mjs';

const SRC_DIR = path.resolve('src');
const INDEX_PATH = path.join(SITEMAP_DIR, 'sitemap-index.xml');
const FALLBACK_PATH = path.join(SITEMAP_DIR, 'sitemap.xml');
const PRERENDER_PATH = path.join(SRC_DIR, 'prerender.routes.txt');
const MAX_URLS = 50000;
const GUIDE_REGISTRY_PATH = path.join(SRC_DIR, 'app', 'shared', 'guides', 'guide.registry.ts');
const APP_ROUTES_PATH = path.join(SRC_DIR, 'app', 'app.routes.ts');
const INFINITE_SCROLL_OPTIMIZATIONS_PATH = path.resolve(
  '..',
  'cdn',
  'questions',
  'system-design',
  'infinite-scroll-list',
  'optimizations.json',
);
const INFINITE_SCROLL_DRAFT_PATH = path.resolve(
  '..',
  'content-drafts',
  'system-design',
  'infinite-scroll-list.md',
);
const ROBOTS_PATH = path.join(SRC_DIR, 'robots.txt');
const VERCEL_CONFIG_PATH = path.resolve('vercel.json');
const CODING_QUERY_KEYS = ['reset', 'kind', 'view', 'category', 'tech', 'q', 'diff', 'imp', 'topic', 'focus'];
const MASTERY_CANONICAL_PATH = '/guides/framework-prep/javascript-prep-path/mastery';
const MASTERY_ALIAS_PATHS = [
  '/tracks/javascript-prep-path/mastery',
  '/track/javascript-prep-path/mastery',
];
/** The pages our mails link to. Without a prerendered page the host answers a mail link with the 404 page. */
const MAIL_LINK_ROUTES = ['email-verification.js', 'password-reset.js'].map((file) => {
  const source = fs.readFileSync(path.resolve('..', 'backend', 'services', file), 'utf8');
  const route = source.match(/new URL\('([^']+)', resolveFrontendBase\(\)\)/)?.[1];
  if (!route) throw new Error(`backend/services/${file} must build its mail link from resolveFrontendBase().`);
  return route;
});
const PRIVATE_PRERENDER_SHELL_ROUTES = [
  '/admin/users',
  ...MAIL_LINK_ROUTES,
];
const LOCKED_NOINDEX_HEADER_SOURCES = [
  '/tracks/:slug',
  '/companies/:slug',
  '/companies/:slug/all',
  '/companies/:slug/coding',
  '/companies/:slug/trivia',
  '/companies/:slug/system',
];

function readXml(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing ${filePath}. Run: npm run gen:data`);
  }
  return fs.readFileSync(filePath, 'utf8');
}

function countUrlEntries(xml) {
  const matches = xml.match(/<url>/g);
  return matches ? matches.length : 0;
}

function extractLocs(xml) {
  const matches = xml.matchAll(/<loc>([^<]+)<\/loc>/g);
  return Array.from(matches, (m) => m[1]);
}

function parseAbsoluteUrl(value) {
  try {
    return new URL(String(value || '').trim());
  } catch {
    return null;
  }
}

function toLocalFile(loc) {
  try {
    const url = new URL(loc);
    return url.pathname.replace(/^\//, '');
  } catch {
    return String(loc).replace(/^\//, '');
  }
}

function normalizePath(rawPath) {
  const raw = String(rawPath || '').trim();
  if (!raw) return '/';
  let pathname = raw;
  if (/^https?:\/\//i.test(raw)) {
    try {
      pathname = new URL(raw).pathname || '/';
    } catch {
      pathname = raw;
    }
  }
  const withSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const stripped = withSlash.split('?')[0].split('#')[0];
  const clean = stripped.replace(/\/+$/, '');
  return clean || '/';
}

function assertSitemapWithinLimit(fileName) {
  const filePath = path.join(SITEMAP_DIR, fileName);
  const xml = readXml(filePath);
  const count = countUrlEntries(xml);
  if (count > MAX_URLS) {
    throw new Error(`${fileName} has ${count} URLs (max ${MAX_URLS}). Split the sitemap.`);
  }
}

function extractGuideSlugs(content, exportName) {
  const marker = `export const ${exportName}`;
  const start = content.indexOf(marker);
  if (start === -1) return [];
  const rest = content.slice(start);
  const end = rest.indexOf('];');
  if (end === -1) return [];
  const block = rest.slice(0, end);
  const slugs = [];
  const re = /slug:\s*['"]([^'"]+)['"]/g;
  let match;
  while ((match = re.exec(block))) {
    slugs.push(match[1]);
  }
  return slugs;
}

function getSitemapFileNames() {
  if (!fs.existsSync(INDEX_PATH)) return ['sitemap.xml'];
  const indexXml = readXml(INDEX_PATH);
  const locs = extractLocs(indexXml);
  if (!locs.length) {
    throw new Error('sitemap-index.xml does not list any sitemaps.');
  }
  return locs.map((loc) => toLocalFile(loc));
}

function getAllSitemapLocs(fileNames) {
  return fileNames.flatMap((fileName) => {
    const xml = readXml(path.join(SITEMAP_DIR, fileName));
    if (/<sitemapindex\b/.test(xml)) return getAllSitemapLocs(extractLocs(xml).map(toLocalFile));
    return extractLocs(xml);
  });
}

function getAllSitemapEntries(fileNames) {
  return fileNames.flatMap((fileName) => {
    const xml = readXml(path.join(SITEMAP_DIR, fileName));
    if (/<sitemapindex\b/.test(xml)) return getAllSitemapEntries(extractLocs(xml).map(toLocalFile));
    return Array.from(xml.matchAll(/<url>([\s\S]*?)<\/url>/g), (match) => {
      const block = match[1] || '';
      const loc = (block.match(/<loc>([^<]+)<\/loc>/) || [])[1] || '';
      const lastmod = (block.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || '';
      return { loc, lastmod };
    }).filter((entry) => entry.loc);
  });
}

function getAllSitemapPaths(fileNames) {
  const paths = new Set();
  getAllSitemapLocs(fileNames).forEach((loc) => {
    paths.add(normalizePath(loc));
  });
  return paths;
}

function assertNoQueryOrHashInSitemapLocs(locs) {
  const offenders = locs.filter((loc) => {
    try {
      const url = new URL(loc);
      return Boolean(url.search || url.hash);
    } catch {
      const raw = String(loc || '');
      return raw.includes('?') || raw.includes('#');
    }
  });

  if (offenders.length) {
    throw new Error(
      `Sitemap locs must not contain query or hash fragments. Examples: ${offenders.slice(0, 5).join(', ')}`
    );
  }
}

function assertPracticeCanonicalCoverage(paths, locs) {
  const required = ['/coding', '/interview-questions', '/machine-coding', '/system-design'];
  const missing = required.filter((route) => !paths.has(normalizePath(route)));
  if (missing.length) {
    throw new Error(`Sitemap missing practice canonical routes: ${missing.join(', ')}`);
  }

  const codingQueryLocs = locs.filter((loc) => /\/coding[?#]/.test(String(loc || '')));
  if (codingQueryLocs.length) {
    throw new Error(
      `Sitemap must only include clean /coding, not query variants. Examples: ${codingQueryLocs.slice(0, 5).join(', ')}`
    );
  }
}

function assertFlexboxNavbarSitemapCoverage(paths, locs) {
  const route = '/css/coding/css-flexbox-navbar';
  const canonical = 'https://frontendatlas.com/css/coding/css-flexbox-navbar';
  if (!paths.has(route)) {
    throw new Error(`Sitemap missing canonical route: ${route}`);
  }
  if (!locs.some((loc) => String(loc || '').trim() === canonical)) {
    throw new Error(`Sitemap missing exact canonical loc: ${canonical}`);
  }

  const variants = locs.filter((loc) => {
    const raw = String(loc || '').trim();
    if (raw === canonical) return false;

    const parsed = parseAbsoluteUrl(raw);
    return parsed?.origin === 'https://frontendatlas.com' && parsed.pathname === route;
  });
  if (variants.length) {
    throw new Error(
      `Sitemap must only include the canonical Flexbox navbar URL. Variants: ${variants.slice(0, 5).join(', ')}`
    );
  }
}

function assertCssGridCardGallerySitemapCoverage(paths, entries, locs) {
  const route = '/css/coding/css-grid-card-gallery';
  const canonical = 'https://frontendatlas.com/css/coding/css-grid-card-gallery';
  if (!paths.has(route)) {
    throw new Error(`Sitemap missing canonical route: ${route}`);
  }

  const exactEntries = entries.filter((entry) => String(entry.loc || '').trim() === canonical);
  if (exactEntries.length !== 1) {
    throw new Error(`Sitemap must include exactly one CSS Grid card gallery canonical loc: ${canonical}`);
  }

  const variants = locs.filter((loc) => {
    const raw = String(loc || '').trim();
    if (raw === canonical) return false;

    const parsed = parseAbsoluteUrl(raw);
    return parsed?.origin === 'https://frontendatlas.com' && parsed.pathname === route;
  });
  if (variants.length) {
    throw new Error(
      `Sitemap must only include the canonical CSS Grid card gallery URL. Variants: ${variants.slice(0, 5).join(', ')}`
    );
  }
}

function assertGuideDetailCoverage(paths) {
  if (!fs.existsSync(GUIDE_REGISTRY_PATH)) return;
  const registrySource = readXml(GUIDE_REGISTRY_PATH);
  const playbook = extractGuideSlugs(registrySource, 'PLAYBOOK');
  const frameworkPrep = playbook.filter((slug) => slug.endsWith('-prep-path'));
  const interviewBlueprintOnly = playbook.filter((slug) => !slug.endsWith('-prep-path'));
  const expected = [
    ...interviewBlueprintOnly.map((slug) => `/guides/interview-blueprint/${slug}`),
    ...frameworkPrep.map((slug) => `/guides/framework-prep/${slug}`),
    ...extractGuideSlugs(registrySource, 'SYSTEM').map((slug) => `/guides/system-design-blueprint/${slug}`),
    ...extractGuideSlugs(registrySource, 'BEHAVIORAL').map((slug) => `/guides/behavioral/${slug}`),
  ];
  const missing = expected.filter((route) => !paths.has(normalizePath(route)));
  if (missing.length) {
    throw new Error(
      `Sitemap missing ${missing.length} guide detail routes. Examples: ${missing.slice(0, 5).join(', ')}`
    );
  }
}

function assertCoreIndexableCoverage(paths) {
  const core = [
    '/changelog',
    '/interview-questions',
    '/guides/interview-blueprint',
    '/legal/editorial-policy',
  ];

  const missing = core.filter((route) => !paths.has(normalizePath(route)));
  if (missing.length) {
    throw new Error(`Sitemap missing core indexable routes: ${missing.join(', ')}`);
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function readPracticeRegistryDetailRoutes() {
  if (!fs.existsSync(PRACTICE_REGISTRY_PATH)) {
    throw new Error(`Missing ${PRACTICE_REGISTRY_PATH}. Run: npm run gen:data`);
  }

  const registry = readJson(PRACTICE_REGISTRY_PATH);
  if (!Array.isArray(registry)) {
    throw new Error('Practice registry must be an array.');
  }

  return registry
    .map((item) => ({
      route: normalizeRoutePath(item?.route),
      access: normalizeAccess(item?.access),
      family: String(item?.family || ''),
    }))
    .filter((item) => item.route && isScopedRegistryDetailRoute(item.route));
}

function assertRegistryDetailAccessPolicy(paths) {
  const detailRoutes = readPracticeRegistryDetailRoutes();
  const premium = detailRoutes.filter((item) => item.access === 'premium');
  const free = detailRoutes.filter((item) => item.access === 'free');
  // Premium coding routes of a technology open to search (JavaScript first) belong in the sitemap; the rest stay out.
  const premiumOpen = premium.filter((item) => isIndexablePremiumDetailRoute(item.route));
  const premiumLocked = premium.filter((item) => !isIndexablePremiumDetailRoute(item.route));

  const premiumIncluded = premiumLocked.filter((item) => paths.has(item.route));
  if (premiumIncluded.length) {
    throw new Error(
      `Sitemap must exclude premium detail routes that are not open to search. Examples: ${
        premiumIncluded.slice(0, 10).map((item) => item.route).join(', ')
      }`,
    );
  }

  const premiumOpenMissing = premiumOpen.filter((item) => !paths.has(item.route));
  if (premiumOpenMissing.length) {
    throw new Error(
      `Sitemap missing premium detail routes that are open to search. Examples: ${
        premiumOpenMissing.slice(0, 10).map((item) => item.route).join(', ')
      }`,
    );
  }

  const freeMissing = free.filter((item) => !paths.has(item.route));
  if (freeMissing.length) {
    throw new Error(
      `Sitemap missing free registry detail routes. Examples: ${
        freeMissing.slice(0, 10).map((item) => item.route).join(', ')
      }`,
    );
  }

  const premiumByFamily = premiumLocked.reduce((acc, item) => {
    acc[item.family] = (acc[item.family] || 0) + 1;
    return acc;
  }, {});
  console.log(
    `[sitemap:test] registry detail access policy checked: free=${free.length} premium_open=${premiumOpen.length} premium_excluded=${premiumLocked.length} ${JSON.stringify(premiumByFamily)}`,
  );
}

function readPublicTrackPreviewRoutes() {
  if (!fs.existsSync(TRACK_REGISTRY_PATH)) return [];
  const registry = readJson(TRACK_REGISTRY_PATH);
  const tracks = Array.isArray(registry?.tracks) ? registry.tracks : [];
  return tracks
    .filter((track) => track?.slug && !track?.hidden)
    .map((track) => normalizeRoutePath(`/tracks/${track.slug}/preview`));
}

function assertPreviewAndHubCoverage(paths) {
  const requiredHubs = [
    '/coding',
    '/incidents',
    '/tradeoffs',
    '/system-design',
    '/tracks',
    '/companies',
  ];
  const missingHubs = requiredHubs.filter((route) => !paths.has(route));
  if (missingHubs.length) {
    throw new Error(`Sitemap missing public hub routes: ${missingHubs.join(', ')}`);
  }

  const missingTrackPreviews = readPublicTrackPreviewRoutes().filter((route) => !paths.has(route));
  if (missingTrackPreviews.length) {
    throw new Error(
      `Sitemap missing public track preview routes. Examples: ${missingTrackPreviews.slice(0, 5).join(', ')}`,
    );
  }

  const hasCompanyPreview = Array.from(paths).some((route) => /^\/companies\/[^/]+\/preview$/.test(route));
  if (!hasCompanyPreview) {
    throw new Error('Sitemap must keep public company preview routes.');
  }
}

function assertMasteryCanonicalCoverage(paths, locs) {
  if (!paths.has(MASTERY_CANONICAL_PATH)) {
    throw new Error(`Sitemap missing canonical mastery route: ${MASTERY_CANONICAL_PATH}`);
  }

  const sitemapAliases = MASTERY_ALIAS_PATHS.filter((route) => paths.has(route));
  if (sitemapAliases.length) {
    throw new Error(`Sitemap must exclude mastery redirect aliases: ${sitemapAliases.join(', ')}`);
  }

  const canonicalMatches = locs.filter((loc) => normalizePath(loc) === MASTERY_CANONICAL_PATH);
  if (canonicalMatches.length !== 1) {
    throw new Error(
      `Indexed sitemaps must contain exactly one canonical mastery URL, found ${canonicalMatches.length}.`,
    );
  }

  const fallbackLocs = extractLocs(readXml(FALLBACK_PATH));
  const fallbackCanonicalMatches = fallbackLocs.filter(
    (loc) => normalizePath(loc) === MASTERY_CANONICAL_PATH,
  );
  const fallbackAliases = fallbackLocs
    .map((loc) => normalizePath(loc))
    .filter((route) => MASTERY_ALIAS_PATHS.includes(route));
  if (fallbackCanonicalMatches.length !== 1 || fallbackAliases.length) {
    throw new Error(
      'sitemap.xml fallback must contain the canonical mastery URL exactly once and no mastery aliases.',
    );
  }

  if (!fs.existsSync(PRERENDER_PATH)) {
    throw new Error(`Missing ${PRERENDER_PATH}. Run: npm run gen:data`);
  }
  const prerenderRoutes = fs.readFileSync(PRERENDER_PATH, 'utf8')
    .split(/\r?\n/)
    .map((route) => route.trim())
    .filter(Boolean)
    .map((route) => normalizePath(route));
  const prerenderCanonicalMatches = prerenderRoutes.filter(
    (route) => route === MASTERY_CANONICAL_PATH,
  );
  const prerenderAliases = prerenderRoutes.filter((route) => MASTERY_ALIAS_PATHS.includes(route));
  if (prerenderCanonicalMatches.length !== 1 || prerenderAliases.length) {
    throw new Error(
      'prerender.routes.txt must contain the canonical mastery route exactly once and no mastery aliases.',
    );
  }
}

function assertNoPrivateOrRedirectRoutes(paths) {
  const forbiddenExact = [
    '/auth/login',
    '/auth/signup',
    '/auth/callback',
    '/dashboard',
    '/profile',
    '/admin/users',
    '/billing/success',
    '/billing/cancel',
    '/onboarding/quick-start',
    '/tools/cv-linter',
    '/track',
  ];
  const forbiddenPrefixes = [
    '/auth/',
    '/admin/',
    '/billing/',
    '/onboarding/',
  ];
  const forbiddenRedirects = [
    '/guides/interview-blueprint/javascript-prep-path',
    '/guides/interview-blueprint/react-prep-path',
    '/guides/interview-blueprint/angular-prep-path',
    '/guides/interview-blueprint/vue-prep-path',
    '/guides/system-design',
    '/guides/system-design/radio',
    '/guides/system-design/radio/framework',
    '/guides/system-design/radio/requirements',
    '/guides/system-design/radio/architecture',
    '/guides/system-design/radio/data-model',
    '/guides/system-design/radio/interface',
    '/guides/system-design/radio/optimizations',
  ];

  const offenders = Array.from(paths).filter((route) => {
    if (forbiddenExact.includes(route) || forbiddenRedirects.includes(route)) return true;
    return forbiddenPrefixes.some((prefix) => route.startsWith(prefix));
  });

  if (offenders.length) {
    throw new Error(
      `Sitemap must not include private or redirect routes. Examples: ${offenders.slice(0, 10).join(', ')}`,
    );
  }
}

function assertPrivatePrerenderShellCoverage(sitemapPaths) {
  if (!fs.existsSync(PRERENDER_PATH)) {
    throw new Error(`Missing ${PRERENDER_PATH}. Run: npm run gen:data`);
  }

  const prerenderRoutes = fs.readFileSync(PRERENDER_PATH, 'utf8')
    .split(/\r?\n/)
    .map((route) => route.trim())
    .filter(Boolean)
    .map((route) => normalizePath(route));

  PRIVATE_PRERENDER_SHELL_ROUTES.forEach((route) => {
    const matches = prerenderRoutes.filter((candidate) => candidate === route);
    if (matches.length !== 1) {
      throw new Error(`prerender.routes.txt must contain ${route} exactly once.`);
    }
    if (sitemapPaths.has(route)) {
      throw new Error(`${route} is a private prerender shell and must not appear in the sitemap.`);
    }
  });
}

function assertCssThemeVariablesSitemapEntry(entries) {
  const loc = 'https://frontendatlas.com/css/coding/css-theme-variables-dark-mode';
  const entry = entries.find((item) => item.loc === loc);
  if (!entry) {
    throw new Error(`Sitemap missing CSS theme variables challenge: ${loc}`);
  }
}

function assertOpenAiCompanyPreviewSitemapEntry(entries) {
  const loc = 'https://frontendatlas.com/companies/openai/preview';
  const matches = entries.filter((item) => item.loc === loc);
  if (matches.length !== 1) {
    throw new Error(`Sitemap must include exactly one OpenAI company preview loc: ${loc}`);
  }
}

function assertGoogleCompanyPreviewSitemapEntry(entries) {
  const loc = 'https://frontendatlas.com/companies/google/preview';
  const matches = entries.filter((item) => item.loc === loc);
  if (matches.length !== 1) {
    throw new Error(`Sitemap must include exactly one Google company preview loc: ${loc}`);
  }
}

function assertNetflixCompanyPreviewSitemapEntry(entries) {
  const loc = 'https://frontendatlas.com/companies/netflix/preview';
  const matches = entries.filter((item) => item.loc === loc);
  if (matches.length !== 1) {
    throw new Error(`Sitemap must include exactly one Netflix company preview loc: ${loc}`);
  }
}

function assertAuthoredCompanyPreviewSitemapEntries(entries) {
  for (const slug of ['waymo', 'elevenlabs', 'datadog', 'intuit', 'servicenow', 'amazon', 'meta', 'revolut', 'spotify', 'jpmorgan', 'agoda', 'xai', 'shopee', 'anduril', 'gitlab', 'capital-one', 'crowdstrike', 'disney', 'cloudflare', 'binance', 'verkada', 'notion', 'airwallex', 'bloomberg', 'rippling', 'doordash', 'coinbase', 'visa', 'deel', 'goldman-sachs', 'expedia', 'american-express', 'ibm', 'cisco', 'epam', 'okta', 'uipath', 'de-shaw', 'zscaler', 'wix', 'yahoo', 'postman', 'palo-alto-networks', 'autodesk', 'morgan-stanley', 'atlassian', 'oracle', 'salesforce']) {
    const loc = `https://frontendatlas.com/companies/${slug}/preview`;
    const matches = entries.filter((item) => item.loc === loc);
    if (matches.length !== 1) {
      throw new Error(`Sitemap must include exactly one ${slug} company preview loc: ${loc}`);
    }
  }
}

function assertInfiniteScrollSystemDesignSitemapEntry(entries) {
  const loc = 'https://frontendatlas.com/system-design/infinite-scroll-list';
  const matches = entries.filter((item) => item.loc === loc);
  if (matches.length !== 1) {
    throw new Error(`Sitemap must include exactly one Infinite Scroll system design loc: ${loc}`);
  }
}

function assertInfiniteScrollResearchIsQuarantined(entries) {
  const route = '/research/infinite-scroll-performance-benchmark';
  const loc = `https://frontendatlas.com${route}`;
  const indexedEntries = [
    ...entries,
    ...getAllSitemapEntries(['sitemap.xml']),
  ];
  if (indexedEntries.some((entry) => entry.loc === loc)) {
    throw new Error(`Unreleased Infinite Scroll benchmark must not be indexed: ${loc}`);
  }
  const prerenderRoutes = fs.readFileSync(PRERENDER_PATH, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (prerenderRoutes.includes(route)) {
    throw new Error(`Unreleased Infinite Scroll benchmark must not be prerendered: ${route}`);
  }
  if (fs.readFileSync(APP_ROUTES_PATH, 'utf8').includes(route.slice(1))) {
    throw new Error(`Unreleased Infinite Scroll benchmark must not have a public route: ${route}`);
  }
  for (const contentPath of [INFINITE_SCROLL_OPTIMIZATIONS_PATH, INFINITE_SCROLL_DRAFT_PATH]) {
    if (fs.readFileSync(contentPath, 'utf8').includes(route)) {
      throw new Error(
        `Unreleased Infinite Scroll benchmark must not be linked from shipped content: ${contentPath}`,
      );
    }
  }
}

function assertAngularHttpCancellationLabSitemapEntry(entries) {
  const loc = 'https://frontendatlas.com/angular/trivia/angular-http-what-actually-cancels-request';
  const collections = [
    { label: 'indexed sitemaps', entries },
    { label: 'sitemap.xml fallback', entries: getAllSitemapEntries(['sitemap.xml']) },
  ];

  collections.forEach(({ label, entries: collectionEntries }) => {
    const matches = collectionEntries.filter((item) => item.loc === loc);
    if (matches.length !== 1) {
      throw new Error(`${label} must include exactly one Angular HttpClient cancellation lab loc: ${loc}`);
    }
  });
}

function assertReactStaleClosuresSitemapEntry(entries) {
  const loc = 'https://frontendatlas.com/react/trivia/react-stale-state-closures';
  const collections = [
    { label: 'indexed sitemaps', entries },
    { label: 'sitemap.xml fallback', entries: getAllSitemapEntries(['sitemap.xml']) },
  ];

  collections.forEach(({ label, entries: collectionEntries }) => {
    const matches = collectionEntries.filter((item) => item.loc === loc);
    if (matches.length !== 1) {
      throw new Error(`${label} must include exactly one React stale closures case-file loc: ${loc}`);
    }
  });
}

function normalizeTitle(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function propertyNameToString(name) {
  if (!name) return '';
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return String(name.text || '');
  }
  return '';
}

function getObjectProperty(objectLiteral, propName) {
  return objectLiteral.properties.find((prop) => {
    if (!ts.isPropertyAssignment(prop)) return false;
    return propertyNameToString(prop.name) === propName;
  }) || null;
}

function readStringProperty(objectLiteral, propName) {
  const prop = getObjectProperty(objectLiteral, propName);
  if (!prop) return '';
  const init = prop.initializer;
  if (ts.isStringLiteral(init) || ts.isNoSubstitutionTemplateLiteral(init)) {
    return init.text;
  }
  return '';
}

function readObjectProperty(objectLiteral, propName) {
  const prop = getObjectProperty(objectLiteral, propName);
  if (!prop || !ts.isObjectLiteralExpression(prop.initializer)) return null;
  return prop.initializer;
}

function readArrayProperty(objectLiteral, propName) {
  const prop = getObjectProperty(objectLiteral, propName);
  if (!prop || !ts.isArrayLiteralExpression(prop.initializer)) return null;
  return prop.initializer;
}

function isStaticPathSegment(segment) {
  const value = String(segment || '');
  if (value === '') return true;
  return !value.includes(':') && !value.includes('*');
}

function joinRoutePath(parentPath, segment) {
  const parent = normalizePath(parentPath || '/');
  const child = String(segment || '');
  if (!child) return parent;
  if (parent === '/') return normalizePath(`/${child}`);
  return normalizePath(`${parent}/${child}`);
}

function hasStaticDefaultRedirectChild(routeObject) {
  const children = readArrayProperty(routeObject, 'children');
  if (!children) return false;

  return children.elements.some((child) => {
    if (!ts.isObjectLiteralExpression(child)) return false;
    const childPath = readStringProperty(child, 'path');
    const redirectTo = readStringProperty(child, 'redirectTo');
    if (childPath !== '' || !redirectTo) return false;
    return isStaticPathSegment(redirectTo);
  });
}

function collectRouteSeoEntries(routeArray, parentPath, out) {
  routeArray.elements.forEach((element) => {
    if (!ts.isObjectLiteralExpression(element)) return;

    const pathSegment = readStringProperty(element, 'path');
    const currentPath = joinRoutePath(parentPath, pathSegment);
    const hasRedirect = Boolean(getObjectProperty(element, 'redirectTo'));
    const hasDefaultRedirectChild = hasStaticDefaultRedirectChild(element);
    const dataObject = readObjectProperty(element, 'data');
    const seoObject = dataObject ? readObjectProperty(dataObject, 'seo') : null;

    if (seoObject && !hasRedirect && !hasDefaultRedirectChild && isStaticPathSegment(pathSegment)) {
      const title = readStringProperty(seoObject, 'title');
      if (title) {
        out.push({
          path: currentPath,
          title,
          robots: readStringProperty(seoObject, 'robots'),
        });
      }
    }

    const children = readArrayProperty(element, 'children');
    if (children) {
      collectRouteSeoEntries(children, currentPath, out);
    }
  });
}

function collectRouteRedirectEntries(routeArray, parentPath, out) {
  routeArray.elements.forEach((element) => {
    if (!ts.isObjectLiteralExpression(element)) return;

    const pathSegment = readStringProperty(element, 'path');
    const currentPath = joinRoutePath(parentPath, pathSegment);
    const redirectTo = readStringProperty(element, 'redirectTo');
    if (redirectTo) {
      out.push({
        path: currentPath,
        pathMatch: readStringProperty(element, 'pathMatch'),
        redirectTo,
      });
    }

    const children = readArrayProperty(element, 'children');
    if (children) {
      collectRouteRedirectEntries(children, currentPath, out);
    }
  });
}

function readRoutesArrayExpression(sourceFile) {
  let routesArray = null;
  sourceFile.forEachChild((node) => {
    if (!ts.isVariableStatement(node)) return;
    node.declarationList.declarations.forEach((decl) => {
      if (!ts.isIdentifier(decl.name)) return;
      if (decl.name.text !== 'routes') return;
      if (decl.initializer && ts.isArrayLiteralExpression(decl.initializer)) {
        routesArray = decl.initializer;
      }
    });
  });
  return routesArray;
}

function assertIndexableRouteTitlesUnique() {
  if (!fs.existsSync(APP_ROUTES_PATH)) return;

  const source = fs.readFileSync(APP_ROUTES_PATH, 'utf8');
  const sourceFile = ts.createSourceFile(
    APP_ROUTES_PATH,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );

  const routesArray = readRoutesArrayExpression(sourceFile);
  if (!routesArray) {
    throw new Error('Could not parse routes array in src/app/app.routes.ts');
  }

  const rawEntries = [];
  collectRouteSeoEntries(routesArray, '/', rawEntries);

  // Keep one SEO record per static route path (child routes override parent for same path).
  const byPath = new Map();
  rawEntries.forEach((entry) => {
    byPath.set(normalizePath(entry.path), entry);
  });

  const indexableEntries = Array.from(byPath.values()).filter(
    (entry) => !String(entry.robots || '').toLowerCase().includes('noindex'),
  );

  const titleMap = new Map();
  indexableEntries.forEach((entry) => {
    const key = normalizeTitle(entry.title);
    if (!key) return;
    const list = titleMap.get(key) || [];
    list.push(entry);
    titleMap.set(key, list);
  });

  const duplicates = Array.from(titleMap.values()).filter((entries) => entries.length > 1);
  if (duplicates.length) {
    const details = duplicates
      .map((entries) => {
        const title = entries[0].title;
        const paths = entries.map((entry) => entry.path).join(', ');
        return `"${title}" -> ${paths}`;
      })
      .join(' | ');
    throw new Error(`Duplicate indexable SEO titles detected: ${details}`);
  }

  const homeEntry = indexableEntries.find((entry) => normalizePath(entry.path) === '/');
  if (!homeEntry) {
    throw new Error('Missing indexable SEO title for homepage (/).');
  }

  const homeTitlePhrase = normalizeTitle(homeEntry.title);
  const homePhraseCollisions = indexableEntries.filter((entry) => {
    if (normalizePath(entry.path) === '/') return false;
    return normalizeTitle(entry.title).includes(homeTitlePhrase);
  });

  if (homePhraseCollisions.length) {
    const details = homePhraseCollisions
      .map((entry) => `${entry.path} ("${entry.title}")`)
      .join(', ');
    throw new Error(
      `Homepage primary title phrase appears in other indexable route titles (${details}).`,
    );
  }
}

function assertAngularMasteryRedirects() {
  const source = fs.readFileSync(APP_ROUTES_PATH, 'utf8');
  const sourceFile = ts.createSourceFile(
    APP_ROUTES_PATH,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const routesArray = readRoutesArrayExpression(sourceFile);
  if (!routesArray) {
    throw new Error('Could not parse routes array in src/app/app.routes.ts');
  }

  const redirects = [];
  collectRouteRedirectEntries(routesArray, '/', redirects);
  const expected = new Map([
    ['/track/:slug/mastery', 'guides/framework-prep/:slug/mastery'],
    ['/tracks/:slug/mastery', '/guides/framework-prep/:slug/mastery'],
  ]);

  expected.forEach((redirectTo, routePath) => {
    const matches = redirects.filter((entry) => entry.path === routePath);
    if (
      matches.length !== 1
      || matches[0].redirectTo !== redirectTo
      || matches[0].pathMatch !== 'full'
    ) {
      throw new Error(`${routePath} must use a full-match Angular redirect to ${redirectTo}.`);
    }
  });

  const singularTrackRedirect = redirects.find((entry) => entry.path === '/track/:slug');
  if (!singularTrackRedirect || singularTrackRedirect.pathMatch !== 'full') {
    throw new Error('/track/:slug must use pathMatch: full so it cannot swallow the mastery alias.');
  }
}

function assertLegacyVueQuestionRedirect(paths) {
  const source = '/vue/trivia/vue-destructuring-breaks-reactivity-toRefs-toRef';
  const destination = '/vue/trivia/vue-destructuring-breaks-reactivity-torefs-toref';
  const config = JSON.parse(fs.readFileSync(VERCEL_CONFIG_PATH, 'utf8'));
  const matches = config.redirects.filter((redirect) => redirect.source === source);
  if (matches.length !== 1 || matches[0].destination !== destination || matches[0].permanent !== true) {
    throw new Error('The legacy mixed-case Vue question URL must permanently redirect to its canonical URL.');
  }
  const prerender = new Set(fs.readFileSync(PRERENDER_PATH, 'utf8').split(/\r?\n/).filter(Boolean));
  if (!paths.has(destination) || !prerender.has(destination) || paths.has(source) || prerender.has(source)) {
    throw new Error('Only the canonical Vue question URL should be included in sitemap and prerender output.');
  }
}

function assertRobotsAllowsCodingQueryNoindex() {
  if (!fs.existsSync(ROBOTS_PATH)) {
    throw new Error(`Missing ${ROBOTS_PATH}.`);
  }

  const robots = fs.readFileSync(ROBOTS_PATH, 'utf8');
  if (!/^\s*Sitemap:\s*https:\/\/frontendatlas\.com\/sitemap\.xml\s*$/im.test(robots)) {
    throw new Error('robots.txt must expose Sitemap: https://frontendatlas.com/sitemap.xml');
  }
  if (/^\s*Disallow:\s*\/coding\?/im.test(robots)) {
    throw new Error('robots.txt must not disallow /coding?; query variants need to be crawlable for noindex.');
  }
  // Locked track/company routes and the dashboard carry noindex (X-Robots-Tag
  // on the CSR shell, meta on the prerendered page). Google can only honor that
  // when it is allowed to fetch them: blocking them in robots.txt left them
  // "indexed, though blocked by robots.txt" with empty snippets.
  const disallowed = robots.split(/\r?\n/)
    .map((line) => /^\s*Disallow:\s*(\S*)/i.exec(line)?.[1])
    .filter((value) => typeof value === 'string');
  for (const prefix of ['/tracks/', '/companies/', '/dashboard']) {
    if (disallowed.some((value) => value.startsWith(prefix))) {
      throw new Error(`robots.txt must not disallow ${prefix}; those routes are noindex and must stay crawlable.`);
    }
  }
  if (!/^\s*Disallow:\s*\/api\/\s*$/im.test(robots)) {
    throw new Error('robots.txt must disallow /api/; crawlers lift API paths out of code samples and 404 on them.');
  }
}

function assertVercelCodingQueryNoindexHeaders() {
  if (!fs.existsSync(VERCEL_CONFIG_PATH)) {
    throw new Error(`Missing ${VERCEL_CONFIG_PATH}.`);
  }

  const config = JSON.parse(fs.readFileSync(VERCEL_CONFIG_PATH, 'utf8'));
  const covered = new Set();

  (Array.isArray(config.headers) ? config.headers : []).forEach((rule) => {
    if (rule?.source !== '/coding') return;

    const hasQueryKeys = (Array.isArray(rule.has) ? rule.has : [])
      .filter((entry) => entry?.type === 'query' && entry?.key)
      .map((entry) => String(entry.key));

    const hasNoindexHeader = (Array.isArray(rule.headers) ? rule.headers : []).some((header) => {
      const key = String(header?.key || '').toLowerCase();
      const value = String(header?.value || '').toLowerCase().replace(/\s+/g, '');
      return key === 'x-robots-tag' && value === 'noindex,follow';
    });

    if (hasNoindexHeader) {
      hasQueryKeys.forEach((key) => covered.add(key));
    }
  });

  const missing = CODING_QUERY_KEYS.filter((key) => !covered.has(key));
  if (missing.length) {
    throw new Error(`vercel.json missing X-Robots-Tag noindex headers for /coding query keys: ${missing.join(', ')}`);
  }
}

function normalizedRobotsHeaderValue(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, '');
}

function assertVercelLockedRouteNoindexHeaders() {
  const config = readVercelConfig();
  const matchingSources = [];

  (Array.isArray(config.headers) ? config.headers : []).forEach((rule) => {
    const source = String(rule?.source || '');
    if (!source.startsWith('/tracks') && !source.startsWith('/companies')) return;

    const robotsHeaders = (Array.isArray(rule.headers) ? rule.headers : [])
      .filter((header) => String(header?.key || '').toLowerCase() === 'x-robots-tag');
    if (!robotsHeaders.length) return;
    if (
      robotsHeaders.length !== 1
      || normalizedRobotsHeaderValue(robotsHeaders[0]?.value) !== 'noindex,follow'
    ) {
      throw new Error(`${source} must use exactly X-Robots-Tag: noindex, follow.`);
    }
    matchingSources.push(source);
  });

  const expected = [...LOCKED_NOINDEX_HEADER_SOURCES].sort();
  const actual = [...matchingSources].sort();
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Locked-route X-Robots-Tag coverage mismatch. Expected ${expected.join(', ')}; got ${actual.join(', ') || '(none)'}.`,
    );
  }
}

function assertVercelInterviewRouteControls() {
  const config = readVercelConfig();
  const expectedSources = ['/interview', '/interview/:path*'];
  const headers = Array.isArray(config.headers) ? config.headers : [];
  const rewrites = Array.isArray(config.rewrites) ? config.rewrites : [];
  const fallbackIndex = rewrites.findIndex((rule) => rule?.source === '/:path*');

  expectedSources.forEach((source) => {
    const headerMatches = headers.filter((rule) => rule?.source === source);
    const robotsHeaders = (Array.isArray(headerMatches[0]?.headers)
      ? headerMatches[0].headers
      : [])
      .filter((header) => String(header?.key || '').toLowerCase() === 'x-robots-tag');
    if (
      headerMatches.length !== 1
      || robotsHeaders.length !== 1
      || normalizedRobotsHeaderValue(robotsHeaders[0]?.value) !== 'noindex,nofollow'
    ) {
      throw new Error(`${source} must use exactly X-Robots-Tag: noindex, nofollow.`);
    }

    const rewriteMatches = rewrites
      .map((rule, index) => ({ rule, index }))
      .filter(({ rule }) => rule?.source === source);
    if (
      rewriteMatches.length !== 1
      || rewriteMatches[0].rule?.destination !== '/index.csr.html'
      || (fallbackIndex >= 0 && rewriteMatches[0].index > fallbackIndex)
    ) {
      throw new Error(`${source} must rewrite to /index.csr.html before the 404 fallback.`);
    }
  });
}

function assertVercelMasteryRedirects() {
  const config = readVercelConfig();
  const redirects = Array.isArray(config.redirects) ? config.redirects : [];
  const expectedSources = ['/tracks/:slug/mastery', '/track/:slug/mastery'];
  const destination = '/guides/framework-prep/:slug/mastery';

  expectedSources.forEach((source) => {
    const matches = redirects.filter((redirect) => redirect?.source === source);
    if (matches.length !== 1) {
      throw new Error(`vercel.json must contain exactly one mastery redirect for ${source}.`);
    }
    if (matches[0]?.destination !== destination || matches[0]?.permanent !== true) {
      throw new Error(`${source} must permanently redirect to ${destination}.`);
    }
  });
}

function readVercelConfig() {
  if (!fs.existsSync(VERCEL_CONFIG_PATH)) {
    throw new Error(`Missing ${VERCEL_CONFIG_PATH}.`);
  }

  return JSON.parse(fs.readFileSync(VERCEL_CONFIG_PATH, 'utf8'));
}

function getGlobalVercelHeader(config, headerName) {
  const normalizedHeaderName = String(headerName || '').toLowerCase();
  const globalRule = (Array.isArray(config.headers) ? config.headers : [])
    .find((rule) => rule?.source === '/(.*)');

  const header = (Array.isArray(globalRule?.headers) ? globalRule.headers : [])
    .find((entry) => String(entry?.key || '').toLowerCase() === normalizedHeaderName);

  if (!header?.value) {
    throw new Error(`vercel.json missing global ${headerName} header.`);
  }

  return String(header.value);
}

function parseCspDirectives(policy) {
  const directives = new Map();
  String(policy || '')
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .forEach((part) => {
      const [name, ...tokens] = part.split(/\s+/);
      directives.set(name.toLowerCase(), new Set(tokens));
    });
  return directives;
}

function assertCspDirectiveSources({ headerName, policy, directiveName, requiredSources }) {
  const directives = parseCspDirectives(policy);
  const sources = directives.get(directiveName);
  if (!sources) {
    throw new Error(`${headerName} missing ${directiveName}.`);
  }

  const missing = requiredSources.filter((source) => !sources.has(source));
  if (missing.length) {
    throw new Error(`${headerName} ${directiveName} missing required source(s): ${missing.join(', ')}`);
  }
}

function assertVercelCspAllowsCodingSandboxRunner() {
  const config = readVercelConfig();
  const headerNames = ['Content-Security-Policy', 'Content-Security-Policy-Report-Only'];

  headerNames.forEach((headerName) => {
    const policy = getGlobalVercelHeader(config, headerName);

    assertCspDirectiveSources({
      headerName,
      policy,
      directiveName: 'script-src',
      requiredSources: ["'unsafe-eval'", 'blob:'],
    });
    assertCspDirectiveSources({
      headerName,
      policy,
      directiveName: 'script-src-elem',
      requiredSources: ['blob:'],
    });
    assertCspDirectiveSources({
      headerName,
      policy,
      directiveName: 'worker-src',
      requiredSources: ['blob:'],
    });
  });
}

function assertVercelCspAllowsGoogleAnalyticsCollection() {
  const config = readVercelConfig();
  const headerNames = ['Content-Security-Policy', 'Content-Security-Policy-Report-Only'];
  const requiredSources = [
    'https://analytics.google.com',
    'https://*.analytics.google.com',
    'https://www.google.com',
    'https://stats.g.doubleclick.net',
  ];

  headerNames.forEach((headerName) => {
    const policy = getGlobalVercelHeader(config, headerName);

    assertCspDirectiveSources({
      headerName,
      policy,
      directiveName: 'connect-src',
      requiredSources,
    });
  });
}

function assertVercelCspAllowsLemonSqueezyOverlay() {
  const config = readVercelConfig();
  const headerNames = ['Content-Security-Policy', 'Content-Security-Policy-Report-Only'];

  headerNames.forEach((headerName) => {
    const policy = getGlobalVercelHeader(config, headerName);

    ['script-src', 'script-src-elem'].forEach((directiveName) => {
      assertCspDirectiveSources({
        headerName,
        policy,
        directiveName,
        requiredSources: ['https://app.lemonsqueezy.com', 'https://assets.lemonsqueezy.com'],
      });
    });
    assertCspDirectiveSources({
      headerName,
      policy,
      directiveName: 'frame-src',
      requiredSources: ['https://*.lemonsqueezy.com'],
    });
  });
}

// The Polar overlay is an iframe on polar.sh (sandbox.polar.sh in test mode)
// opened by the bundled embed module, so only frame-src needs the hosts; its
// Apple Pay / Google Pay buttons also need the payment permission delegated.
function assertVercelCspAllowsPolarEmbed() {
  const config = readVercelConfig();
  const headerNames = ['Content-Security-Policy', 'Content-Security-Policy-Report-Only'];

  headerNames.forEach((headerName) => {
    const policy = getGlobalVercelHeader(config, headerName);
    assertCspDirectiveSources({
      headerName,
      policy,
      directiveName: 'frame-src',
      requiredSources: ['https://polar.sh', 'https://sandbox.polar.sh'],
    });
  });
}

function assertVercelPermissionsPolicyAllowsPolarPayments() {
  const config = readVercelConfig();
  const policy = getGlobalVercelHeader(config, 'Permissions-Policy');
  const paymentDirective = policy
    .split(',')
    .map((part) => part.trim())
    .find((part) => part.startsWith('payment='));
  if (!paymentDirective) {
    throw new Error('Permissions-Policy missing payment directive.');
  }
  const missing = ['"https://polar.sh"', '"https://sandbox.polar.sh"'].filter((token) => !paymentDirective.includes(token));
  if (missing.length) {
    throw new Error(`Permissions-Policy payment directive missing Polar token(s): ${missing.join(', ')}`);
  }
}

function assertVercelPermissionsPolicyAllowsLemonSqueezyPayments() {
  const config = readVercelConfig();
  const policy = getGlobalVercelHeader(config, 'Permissions-Policy');
  const paymentDirective = policy
    .split(',')
    .map((part) => part.trim())
    .find((part) => part.startsWith('payment='));

  if (!paymentDirective) {
    throw new Error('Permissions-Policy missing payment directive.');
  }
  const requiredTokens = [
    'self',
    '"https://app.lemonsqueezy.com"',
    '"https://frontendatlas.lemonsqueezy.com"',
  ];
  const missing = requiredTokens.filter((token) => !paymentDirective.includes(token));
  if (missing.length) {
    throw new Error(`Permissions-Policy payment directive missing required token(s): ${missing.join(', ')}`);
  }
  if (/payment\s*=\s*\(\s*\)/.test(paymentDirective)) {
    throw new Error('Permissions-Policy must not disable payments for the Lemon Squeezy overlay.');
  }
}

function assertUnavailableMasteryRedirects(paths) {
  const config = readVercelConfig();
  const prerender = new Set(fs.readFileSync(PRERENDER_PATH, 'utf8').trim().split(/\r?\n/));
  for (const framework of ['react', 'angular', 'vue']) {
    const destination = `/guides/framework-prep/${framework}-prep-path`;
    const source = `${destination}/mastery`;
    const matches = config.redirects.filter((entry) => entry.source === source);
    if (matches.length !== 1 || matches[0].destination !== destination || matches[0].permanent !== false) {
      throw new Error(`${source} must temporarily redirect to its available guide.`);
    }
    if (paths.has(source) || prerender.has(source)) {
      throw new Error(`Unpublished mastery route must not be indexed or prerendered: ${source}`);
    }
  }
}

function assertContentDates(entries) {
  const report = JSON.parse(fs.readFileSync(seoDatesReportPath, 'utf8'));
  const actual = new Map(entries.map((entry) => [new URL(entry.loc).pathname, entry.lastmod]));
  const expected = Object.entries(report.routes);
  if (actual.size !== entries.length || actual.size !== expected.length) throw new Error('Sitemap inventory differs from content-date inventory or contains duplicates.');
  for (const [route, entry] of expected) {
    if (!actual.has(route) || actual.get(route) !== (entry.lastmod || '')) throw new Error(`Sitemap lastmod differs from resolved content provenance: ${route}`);
    if (entry.lastmod && (!entry.sourceCommit || entry.lastmod > new Date().toISOString().slice(0, 10))) throw new Error(`Invalid content provenance: ${route}`);
  }
}

const sitemapFiles = getSitemapFileNames();
sitemapFiles.forEach((fileName) => assertSitemapWithinLimit(fileName));
const locs = getAllSitemapLocs(sitemapFiles);
const entries = getAllSitemapEntries(sitemapFiles);
const paths = getAllSitemapPaths(sitemapFiles);
assertContentDates(entries);
assertContentDates(getAllSitemapEntries(['sitemap.xml']));
assertNoQueryOrHashInSitemapLocs(locs);
assertPracticeCanonicalCoverage(paths, locs);
assertFlexboxNavbarSitemapCoverage(paths, locs);
assertCssGridCardGallerySitemapCoverage(paths, entries, locs);
assertGuideDetailCoverage(paths);
assertCoreIndexableCoverage(paths);
assertRegistryDetailAccessPolicy(paths);
assertPreviewAndHubCoverage(paths);
assertMasteryCanonicalCoverage(paths, locs);
assertNoPrivateOrRedirectRoutes(paths);
assertPrivatePrerenderShellCoverage(paths);
assertCssThemeVariablesSitemapEntry(entries);
assertOpenAiCompanyPreviewSitemapEntry(entries);
assertGoogleCompanyPreviewSitemapEntry(entries);
assertNetflixCompanyPreviewSitemapEntry(entries);
assertAuthoredCompanyPreviewSitemapEntries(entries);
assertInfiniteScrollSystemDesignSitemapEntry(entries);
assertInfiniteScrollResearchIsQuarantined(entries);
assertAngularHttpCancellationLabSitemapEntry(entries);
assertReactStaleClosuresSitemapEntry(entries);
assertIndexableRouteTitlesUnique();
assertAngularMasteryRedirects();
assertLegacyVueQuestionRedirect(paths);
assertRobotsAllowsCodingQueryNoindex();
assertVercelCodingQueryNoindexHeaders();
assertVercelLockedRouteNoindexHeaders();
assertVercelInterviewRouteControls();
assertVercelMasteryRedirects();
assertUnavailableMasteryRedirects(paths);
assertVercelCspAllowsCodingSandboxRunner();
assertVercelCspAllowsGoogleAnalyticsCollection();
assertVercelCspAllowsLemonSqueezyOverlay();
assertVercelPermissionsPolicyAllowsLemonSqueezyPayments();
assertVercelCspAllowsPolarEmbed();
assertVercelPermissionsPolicyAllowsPolarPayments();

console.log('Sitemap size check passed.');
