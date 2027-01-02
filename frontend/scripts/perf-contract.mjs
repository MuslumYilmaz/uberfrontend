#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const buildRoot = path.join(projectRoot, 'dist', 'frontendatlas', 'browser');
const statsCandidates = [
  path.join(projectRoot, 'dist', 'frontendatlas', 'stats.json'),
  path.join(buildRoot, 'stats.json'),
];
const outputPath = path.join(projectRoot, 'reports', 'perf-contract.json');
const strictMode = process.argv.includes('--strict');
const noWrite = process.argv.includes('--no-write');

// Thresholds sit a few percent above the measured production build (2026-10-10:
// eager JS 1,193,000; initial 1,327,000; /coding HTML 585,978; prerender total
// 99,949,880). They fail the Playwright Critical job in --strict mode, so a
// regression has to raise them deliberately in the same change.
//
// 2026-10-17: prerender total re-measured at 104,489,918 bytes over 606 pages
// after the site footer (1,751,296 bytes across 392 pages) and five new company
// and coding routes (811,044 bytes); no page grew on its own, so the total
// threshold moved from 104,000,000 to 109,000,000.
//
// 2026-10-19: /coding HTML re-measured at 615,132 bytes after the Walmart and
// Tesla company tags. That is 4,868 bytes under the 620,000 cap. The approved
// Walmart, NVIDIA and Tesla plan adds about ten coding and debug items at
// roughly 2 KB of /coding row markup each, so the threshold moved from 620,000
// to 640,000. No existing row grew; the increase pays for new list rows only.
//
// 2026-10-19, after all thirteen planned items: /coding reached 639,517 bytes.
// The shared app-fa-glyph left an empty comment anchor for every icon case,
// about 29 per glyph on 13,794 prerendered glyphs. Rendering the shapes from
// data cut /coding to 610,119 bytes and the prerender total from 107,282,132
// to 103,873,950. The /coding threshold moved from 640,000 to 660,000 to leave
// room for about fifteen more list rows; the total threshold stays at
// 109,000,000.
//
// 2026-11-05, content wave step 11c: the prerender total reached 109,269,079
// bytes. The Agoda hotel search case and the first Premium trivia page added
// two routes (a locked trivia page is about 214 KB, 114 KB of it the trivia
// detail's inlined component CSS; a locked system design page about 124 KB),
// and links to them on about a hundred related pages added about 130 KB. No
// existing page grew otherwise. The total threshold moved from 109,000,000 to
// 112,000,000 for the planned content pages of steps 11 and 12, at roughly
// 110 to 215 KB each. Splitting the trivia detail CSS would save more than this.
//
// 2026-11-11, shared component styles: 49 MB of the 111 MB prerender total were
// Angular component styles repeated in every page that renders the component
// (99 distinct blocks; the trivia detail's 56.6 KB on 242 pages, the coding
// detail's 35.2 KB on 219, shell styles on all 642). The SSR style step now moves
// each scoped block of 2 KB or more that two or more pages share into a hashed
// file under /assets/ssr-styles, as it does for PrimeNG. The total fell to about
// 68.5 MB, so its threshold moves from 112,000,000 down to 75,000,000 and keeps
// catching growth. The home page now links six of those files (71 KB) where its
// HTML carried them inline (the page shrank by 88 KB); stylesheets count toward
// initialBytes, which moves from 1,400,000 to 1,475,000 for that reason alone.
//
// 2026-11-24, coding page round wave 1: /coding lists the 14 debugging tasks
// (11 JavaScript, 3 Angular) with the coding tasks of their technology. The page
// went from 626,741 bytes (main) to 667,194, about 2.9 KB per row, past the
// 660,000 that left room for about fifteen rows on 2026-10-19. The threshold
// moves to 700,000, room for about ten more rows. The next wave's row redesign
// should shrink every row; lower the threshold with it.
//
// 2026-11-25, Verkada, Notion and Airwallex pages: /coding measured 698,569
// bytes on a clean build of dev. Their first wave adds nine locked coding tasks,
// and a locked row averages 3,479 bytes (an open row 2,583), so the page reaches
// about 730,000. The row redesign above did not make locked rows smaller (the
// lock icon added markup), so the threshold moves to 740,000 instead of down,
// room for about three more locked rows. Brotli puts the page near 36 KB, so
// this cap guards DOM size rather than transfer size.
//
// 2026-11-28, missing frontend items step 2: the Iceland flag (open) and the live
// task list (locked) took /coding from 738,950 to 744,818 bytes on a clean build
// of dev, past the 740,000 above. The threshold moves to 750,000, room for one
// more row. Steps 4 to 8 of the same plan add about 21 coding tasks, about
// 67 KB at today's row sizes, so before them either raise it for the whole wave
// or trim the row markup (class attributes, _ngcontent, inline SVG and empty
// anchors are about 2.1 KB of a 3.1 KB row).
//
// 2026-11-30, before steps 4 to 8 of the same plan: the user chose to raise the
// threshold for the whole wave rather than trim the row markup. /coding read
// 744,818 bytes; the wave adds about 21 coding rows, about 67 KB at today's row
// sizes (3,479 bytes locked, 2,583 open), so the threshold moves to 820,000.
// Measure again after step 8 and lower it to the page plus a few rows.
//
// 2026-11-30, after step 4 of the same plan: the prerender total read
// 74,682,262 bytes, about 318 KB under 75,000,000. The rest of the plan adds
// about 4 MB (an open coding page is about 100 KB, a locked one about 51 KB, a
// locked system design page about 63 KB, plus the lists and hubs that link
// them), so the user chose to raise the total threshold to 80,000,000 for the
// whole plan. Measure it after every step and lower it once the plan ends.
//
// "Eager JS" is the static import closure of the module scripts in index.html,
// i.e. everything the browser must load before the app boots. The modulepreload
// hints are not used as a budget: Angular only emits hints for the first ten
// static imports of main, so the hinted set shifts with chunk order even when
// the eager graph is unchanged (2026-10-10: identical 51-file graph, hinted
// bytes moved from 37,580 to 74,155).
const THRESHOLDS = {
  initialBytes: 1_475_000,
  // Raised from 1_260_000 on 2026-12-14: the eager closure measured 1,260,491 bytes with the Bloomberg guide; the
  // authored-company slug list and brand table grow by about 70 bytes per company, and the company practice counts
  // by about 55.
  eagerJsBytes: 1_265_000,
  // Raised from 820_000 on 2026-12-03: /coding was 813,011 bytes with 112 JavaScript tasks and each task adds about
  // 3.4 KB of card; wave 1 of the company practice plan adds 16 algorithm tasks.
  // Raised from 900_000 on 2026-12-05: waves 2 and 3 of that plan add 32 coding tasks, and /coding measured 957,272
  // bytes with them.
  // Raised from 1_000_000 on 2026-12-16 on the Coinbase branch: /coding measured 1,008,675 bytes with 164 JavaScript and
  // 75 React tasks, after three JavaScript tasks and the five Coinbase tasks.
  // Raised from 1_000_000 to 1_010_000 on 2026-12-17 on dev: the seven Rippling and DoorDash coding tasks add 22,865
  // bytes of cards and brought /coding to 1,005,989 bytes; a card is still about 3.3 KB.
  // Both raises met on 2026-12-20, when dev was merged into the Coinbase branch: the merged /coding page measured
  // 1,022,206 bytes, so 1_050_000 still leaves room for about eight more cards.
  // Raised from 1_050_000 on 2026-12-24: with the three coding tasks written for reported questions at ElevenLabs,
  // Verkada and Zalando, /coding measured 1,052,537 bytes; 1_075_000 leaves room for about six more cards.
  // Raised from 1_075_000 on 2026-12-24: the card dealing task and the six coding tasks written for reported questions at
  // DoorDash, Rippling, Booking.com and Zalando brought /coding to 1,075,253 bytes; 1_085_000 leaves room for about three
  // more cards.
  // Raised from 1_085_000 on 2026-12-26: the ten coding tasks written for reported questions at Goldman Sachs and
  // Expedia brought /coding to 1,106,712 bytes, about 3.3 KB for each card; 1_115_000 leaves room for about two more.
  // Raised from 1_115_000 on 2026-12-27: the nine coding tasks written for reported questions at IBM, American Express
  // and Cisco brought /coding to 1,132,372 bytes; 1_145_000 leaves room for about 4 more cards.
  // Raised from 1_145_000 on 2026-12-29: the eight coding tasks written for reported questions at UiPath, Okta and EPAM
  // brought /coding to 1,157,880 bytes; 1_170_000 leaves room for about 4 more cards.
  // Raised from 1_170_000 on 2026-12-30: the five coding tasks written for reported questions at D. E. Shaw and Zscaler
  // brought /coding to 1,172,704 bytes; 1_185_000 leaves room for about 4 more cards.
  // Raised from 1_185_000 on 2026-12-31: the eleven coding tasks written for reported questions at Wix, Yahoo and
  // Postman brought /coding to 1,205,242 bytes; 1_215_000 leaves room for about 3 more cards.
  // Raised from 1_215_000 on 2027-01-01: the six coding tasks written for reported questions at Palo Alto Networks,
  // Autodesk and Morgan Stanley brought /coding to 1,221,276 bytes; 1_230_000 leaves room for about 3 more cards.
  // Raised from 1_230_000 on 2027-01-01: the ten coding tasks written for reported questions at Oracle, Salesforce and
  // Atlassian brought /coding to 1,247,993 bytes; 1_260_000 leaves room for about 4 more cards.
  codingHtmlBytes: 1_260_000,
  // Raised from 80_000_000 on 2026-12-05: the same waves, two trivia pages of theirs and the OAuth token storage page
  // brought the prerendered HTML to 81,322,399 bytes; a free coding page adds 100 to 120 KB, a locked one about 50 KB.
  // Raised from 82_000_000 on 2026-12-09: three long free trivia pages (Prism in Angular SSR, mocked API vs contract
  // test vs E2E, Svelte runes vs React hooks vs Vue refs) brought it to 82,370,921 bytes; each adds 160 to 195 KB,
  // and the GraphQL cache page is still to come.
  // Raised from 84_000_000 on 2026-12-11: the lock page v2 prerenders the company strip, the task card and the editor
  // shape on the 195 locked coding pages and transfers each task's evidence record; the total measured 84,117,572
  // bytes, a locked coding page is now 55 to 61 KB.
  // Raised from 86_000_000 on 2026-12-14: the Bloomberg guide and the 205 newly linked company questions brought the
  // total to 85,873,018 bytes. A company guide page is 175 to 250 KB, and the Coinbase guide with its three new
  // practice items needs about 0.5 MB more.
  // Raised from 88_000_000 on 2026-12-21, when dev was merged into the Coinbase branch: the Rippling and DoorDash
  // guides had used the room kept for Coinbase, and the merged build measured 88,319,891 bytes. The Coinbase guide
  // (235,623 bytes, under the 257 KB guide average) and its five tasks add 601,096 bytes, so 90_000_000 leaves room
  // for two or three more launches of that size.
  // Raised from 90_000_000 on 2026-12-24: the same six tasks, two free theory pages (139 and 179 KB) and a system design
  // guide brought the total to 90,672,975 bytes. A locked page is about 60 KB, so 91_500_000 leaves room for about
  // thirteen more.
  // Raised from 91_500_000 on 2026-12-25: the Deel guide (201,672 bytes), its locked answer page (76,433 bytes) and the
  // links to them on other pages brought the total to about 91.63 MB. 92_000_000 leaves room for one more guide with a
  // locked page.
  // Raised from 92_000_000 on 2026-12-26: the Goldman Sachs and Expedia guides (325,034 and 341,140 bytes, 29 and 40
  // questions) and their fourteen new library pages (1,732,345 bytes) brought the total to 94,391,957 bytes.
  // 95_000_000 leaves room for one more guide with a few locked pages.
  // Raised from 95_000_000 on 2026-12-27: the IBM, American Express and Cisco guides (306,500, 315,442 and 319,255
  // bytes) and their nineteen new library pages (3,157,177 bytes) brought the total to 99,262,253 bytes. 100_000_000
  // leaves room for one more guide with a few pages.
  // Raised from 100_000_000 on 2026-12-29: the EPAM, Okta and UiPath guides (353,496, 278,046 and 291,989 bytes) and
  // their eighteen new library pages (2,752,178 bytes) brought the total to 103,683,755 bytes. 104_500_000 leaves room
  // for one more guide with a few pages.
  // Raised from 104_500_000 on 2026-12-30: the D. E. Shaw and Zscaler guides (302,303 and 311,691 bytes) and their ten
  // new library pages (1,644,286 bytes) brought the total to 106,568,359 bytes. 107_000_000 leaves room for one more
  // guide with a few pages.
  // Raised from 107_000_000 on 2026-12-31: the Wix, Yahoo and Postman guides (344,045, 323,263 and 293,054 bytes) and
  // their nineteen new library pages (3,081,365 bytes) brought the total to 111,316,761 bytes. 112_000_000 leaves room
  // for one more guide with a few pages.
  // Raised from 112_000_000 on 2027-01-01: the Palo Alto Networks, Autodesk and Morgan Stanley guides (295,223, 322,177
  // and 351,586 bytes) and their thirteen new library pages (2,243,912 bytes) brought the total to 115,057,411 bytes.
  // 115_500_000 leaves room for one more guide with a few pages.
  // Raised from 115_500_000 on 2027-01-01: the Oracle, Salesforce and Atlassian guides (356,473, 352,277 and 347,042
  // bytes) and their 21 new library pages (3,696,211 bytes) brought the total to 120,616,217 bytes. 121_500_000 leaves
  // room for one more guide with a few pages.
  totalHtmlBytes: 121_500_000,
  sentryLazyChunkBytes: 260_000,
  showcaseLazyHeavyBytes: 620_000,
};

function normalizeRel(fullPath) {
  return path.relative(projectRoot, fullPath).replace(/\\/g, '/');
}

function cleanAssetHref(href) {
  if (!href) return null;
  if (/^(https?:)?\/\//i.test(href)) return null;
  if (/^(data:|mailto:|tel:)/i.test(href)) return null;
  const [withoutHash] = href.split('#');
  const [withoutQuery] = withoutHash.split('?');
  const normalized = withoutQuery.replace(/^\/+/, '');
  return normalized || null;
}

function extractTagAttr(tag, attr) {
  const re = new RegExp(`${attr}\\s*=\\s*["']([^"']+)["']`, 'i');
  const match = tag.match(re);
  return match?.[1] || null;
}

function extractLinkAssets(html, relValue) {
  const out = [];
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    if (!new RegExp(`\\brel\\s*=\\s*["']${relValue}["']`, 'i').test(tag)) continue;
    const href = extractTagAttr(tag, 'href');
    if (href) out.push(href);
  }
  return out;
}

function extractModuleScripts(html) {
  const out = [];
  const scriptTags = html.match(/<script\b[^>]*>/gi) || [];
  for (const tag of scriptTags) {
    if (!/\bsrc\s*=/.test(tag)) continue;
    if (!/\btype\s*=\s*["']module["']/i.test(tag)) continue;
    const src = extractTagAttr(tag, 'src');
    if (src) out.push(src);
  }
  return out;
}

async function fileSizeOrZero(file) {
  try {
    const stat = await fs.stat(file);
    return stat.size;
  } catch {
    return 0;
  }
}

async function sumAssets(root, hrefs) {
  let total = 0;
  const resolved = [];
  for (const href of hrefs) {
    const normalized = cleanAssetHref(href);
    if (!normalized) continue;
    const fullPath = path.join(root, normalized);
    const bytes = await fileSizeOrZero(fullPath);
    if (!bytes) continue;
    total += bytes;
    resolved.push({ href, bytes });
  }
  return { total, resolved };
}

// Static import closure of the entry module scripts. Minified output references
// chunks as `from"./chunk-X.js"` or `import"./chunk-X.js"`; dynamic imports use
// `import(` and are deliberately excluded.
async function collectEagerModuleGraph(root, entryHrefs) {
  const seen = new Map();
  const queue = entryHrefs.map(cleanAssetHref).filter(Boolean);
  const importRe = /\b(?:from|import)\s*["'](\.\.?\/[^"']+\.js)["']/g;
  while (queue.length) {
    const rel = queue.shift();
    if (seen.has(rel)) continue;
    const fullPath = path.join(root, rel);
    let source;
    try {
      source = await fs.readFile(fullPath, 'utf8');
    } catch {
      continue;
    }
    seen.set(rel, await fileSizeOrZero(fullPath));
    const dir = path.posix.dirname(rel);
    for (const match of source.matchAll(importRe)) {
      const dep = path.posix.normalize(path.posix.join(dir, match[1]));
      if (!seen.has(dep)) queue.push(dep);
    }
  }
  let total = 0;
  for (const bytes of seen.values()) total += bytes;
  return { total, files: [...seen.keys()] };
}

async function walkFiles(dir, out = []) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walkFiles(full, out);
        continue;
      }
      if (entry.isFile()) out.push(full);
    }
  } catch {
    return out;
  }
  return out;
}

async function readJson(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function collectBundleStats(stats) {
  if (!stats || typeof stats !== 'object') return null;
  const outputs = stats.outputs;
  if (!outputs || typeof outputs !== 'object') return null;

  const chunks = Object.entries(outputs)
    .filter(([name, output]) => {
      if (!name.endsWith('.js') || name.endsWith('.js.map')) return false;
      return output && typeof output === 'object';
    })
    .map(([name, output]) => ({
      file: name,
      bytes: Number(output.bytes ?? 0) || 0,
      inputs: Object.keys(output.inputs || {}),
    }));

  const sentryChunks = chunks
    .filter((chunk) => chunk.inputs.some((input) => input.includes('/@sentry/')))
    .sort((a, b) => b.bytes - a.bytes);
  const sentryChunk = sentryChunks[0] ?? null;

  const showcasePatterns = [
    'showcase.page.ts',
    'coding-detail.component.ts',
    'trivia-detail.component.ts',
    'system-design-detail.component.ts',
  ];

  const showcaseChunksMap = new Map();
  for (const chunk of chunks) {
    if (!chunk.inputs.some((input) => showcasePatterns.some((pattern) => input.includes(pattern)))) {
      continue;
    }
    showcaseChunksMap.set(chunk.file, chunk);
  }

  const showcaseChunks = Array.from(showcaseChunksMap.values()).sort((a, b) => b.bytes - a.bytes);
  const showcaseLazyHeavyBytes = showcaseChunks.reduce((sum, chunk) => sum + chunk.bytes, 0);

  return {
    sentryLazyChunkBytes: sentryChunk?.bytes ?? 0,
    sentryLazyChunkFile: sentryChunk?.file ?? null,
    showcaseLazyHeavyBytes,
    showcaseLazyChunks: showcaseChunks.map((chunk) => ({
      file: chunk.file,
      bytes: chunk.bytes,
    })),
  };
}

function htmlRouteFromFile(root, fullPath) {
  const rel = path.relative(root, fullPath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) {
    const route = rel.slice(0, -('/index.html'.length));
    return `/${route}`;
  }
  if (rel.endsWith('.html')) {
    return `/${rel.slice(0, -'.html'.length)}`;
  }
  return `/${rel}`;
}

async function collectHtmlMetrics(root) {
  const files = await walkFiles(root);
  const htmlFiles = files.filter((f) => f.endsWith('.html'));
  const routes = [];
  let totalHtmlBytes = 0;

  for (const file of htmlFiles) {
    const stat = await fs.stat(file);
    const bytes = stat.size;
    totalHtmlBytes += bytes;
    routes.push({
      route: htmlRouteFromFile(root, file),
      file: normalizeRel(file),
      bytes,
    });
  }

  routes.sort((a, b) => b.bytes - a.bytes || a.route.localeCompare(b.route));
  return {
    totalHtmlBytes,
    htmlFileCount: routes.length,
    largestRoutes: routes.slice(0, 20),
    codingRouteBytes: routes.find((r) => r.route === '/coding')?.bytes ?? 0,
  };
}

async function main() {
  const indexPath = path.join(buildRoot, 'index.html');
  const indexExists = await fileSizeOrZero(indexPath);
  if (!indexExists) {
    console.error('[perf-contract] missing build artifact:', normalizeRel(indexPath));
    process.exit(1);
  }

  const indexHtml = await fs.readFile(indexPath, 'utf8');
  const modulePreloads = extractLinkAssets(indexHtml, 'modulepreload');
  const stylesheets = extractLinkAssets(indexHtml, 'stylesheet');
  const moduleScripts = extractModuleScripts(indexHtml);

  const preloadMetrics = await sumAssets(buildRoot, modulePreloads);
  const stylesheetMetrics = await sumAssets(buildRoot, stylesheets);
  const scriptMetrics = await sumAssets(buildRoot, moduleScripts);
  const eagerGraph = await collectEagerModuleGraph(buildRoot, moduleScripts);
  const htmlMetrics = await collectHtmlMetrics(buildRoot);
  let bundleStatsPath = null;
  let bundleStats = null;
  for (const candidate of statsCandidates) {
    const parsed = await readJson(candidate);
    if (!parsed) continue;
    bundleStatsPath = normalizeRel(candidate);
    bundleStats = collectBundleStats(parsed);
    if (bundleStats) break;
  }

  const initialBytes = eagerGraph.total + stylesheetMetrics.total;

  const warnings = [];
  if (initialBytes > THRESHOLDS.initialBytes) {
    warnings.push(
      `Initial critical bytes ${initialBytes} exceed ${THRESHOLDS.initialBytes}`,
    );
  }
  if (eagerGraph.total > THRESHOLDS.eagerJsBytes) {
    warnings.push(
      `Eager JS bytes ${eagerGraph.total} exceed ${THRESHOLDS.eagerJsBytes}`,
    );
  }
  if (htmlMetrics.codingRouteBytes > THRESHOLDS.codingHtmlBytes) {
    warnings.push(
      `/coding HTML bytes ${htmlMetrics.codingRouteBytes} exceed ${THRESHOLDS.codingHtmlBytes}`,
    );
  }
  if (htmlMetrics.totalHtmlBytes > THRESHOLDS.totalHtmlBytes) {
    warnings.push(
      `Total prerender HTML bytes ${htmlMetrics.totalHtmlBytes} exceed ${THRESHOLDS.totalHtmlBytes}`,
    );
  }
  if (bundleStats?.sentryLazyChunkBytes > THRESHOLDS.sentryLazyChunkBytes) {
    warnings.push(
      `Sentry lazy chunk bytes ${bundleStats.sentryLazyChunkBytes} exceed ${THRESHOLDS.sentryLazyChunkBytes}`,
    );
  }
  if (bundleStats?.showcaseLazyHeavyBytes > THRESHOLDS.showcaseLazyHeavyBytes) {
    warnings.push(
      `Showcase lazy-heavy bytes ${bundleStats.showcaseLazyHeavyBytes} exceed ${THRESHOLDS.showcaseLazyHeavyBytes}`,
    );
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    strictMode,
    buildDir: normalizeRel(buildRoot),
    thresholds: THRESHOLDS,
    metrics: {
      initialBytes,
      eagerJsBytes: eagerGraph.total,
      eagerJsFileCount: eagerGraph.files.length,
      modulePreloadBytes: preloadMetrics.total,
      modulePreloadCount: preloadMetrics.resolved.length,
      entryScriptBytes: scriptMetrics.total,
      entryScriptCount: scriptMetrics.resolved.length,
      stylesheetBytes: stylesheetMetrics.total,
      stylesheetCount: stylesheetMetrics.resolved.length,
      totalHtmlBytes: htmlMetrics.totalHtmlBytes,
      htmlFileCount: htmlMetrics.htmlFileCount,
      codingHtmlBytes: htmlMetrics.codingRouteBytes,
      sentryLazyChunkBytes: bundleStats?.sentryLazyChunkBytes ?? 0,
      sentryLazyChunkFile: bundleStats?.sentryLazyChunkFile ?? null,
      showcaseLazyHeavyBytes: bundleStats?.showcaseLazyHeavyBytes ?? 0,
      showcaseLazyChunkCount: bundleStats?.showcaseLazyChunks?.length ?? 0,
    },
    largestHtmlRoutes: htmlMetrics.largestRoutes,
    bundleStatsSource: bundleStatsPath,
    showcaseLazyChunks: bundleStats?.showcaseLazyChunks ?? [],
    warnings,
  };

  if (noWrite) {
    console.log(`[perf-contract] report not written (--no-write): ${normalizeRel(outputPath)}`);
  } else {
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(`[perf-contract] wrote ${normalizeRel(outputPath)}`);
  }
  console.log(`[perf-contract] initialBytes=${initialBytes} eagerJsBytes=${eagerGraph.total} eagerJsFiles=${eagerGraph.files.length} modulePreloadBytes=${preloadMetrics.total} modulePreloadCount=${preloadMetrics.resolved.length}`);
  console.log(`[perf-contract] codingHtmlBytes=${htmlMetrics.codingRouteBytes} totalHtmlBytes=${htmlMetrics.totalHtmlBytes}`);
  if (bundleStats) {
    console.log(
      `[perf-contract] sentryLazyChunkBytes=${bundleStats.sentryLazyChunkBytes} ` +
      `showcaseLazyHeavyBytes=${bundleStats.showcaseLazyHeavyBytes}`,
    );
  } else {
    console.log('[perf-contract] bundle stats not found; skipping chunk-level checks');
  }
  if (warnings.length) {
    for (const warning of warnings) {
      console.warn(`[perf-contract] warning: ${warning}`);
    }
  } else {
    console.log('[perf-contract] all thresholds satisfied');
  }

  if (strictMode && warnings.length) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('[perf-contract] fatal:', err);
  process.exit(1);
});
