import assert from 'node:assert/strict';
import test from 'node:test';
import { FEEDS, buildAtomFeed, buildFeedEntries, buildFeedFiles, collectPageMeta, plainText } from './generate-feeds.mjs';

const files = {
  'cdn/questions/javascript/trivia.json': JSON.stringify([
    { id: 'js-event-loop', title: 'Event Loop Visualizer', seo: { title: 'SEO title', description: 'Predict the order.' }, access: 'free' },
    { id: 'js-locked', title: 'Locked', access: 'premium' },
  ]),
  'cdn/questions/javascript/coding.json': JSON.stringify([
    { id: 'js-clamp', title: 'Clamp', seo: { title: 'Clamp a Number in JavaScript', description: 'Bound a value.' }, description: { summary: 'Implement clamp.' } },
  ]),
  'cdn/questions/javascript/debug.json': JSON.stringify([
    { id: 'js-debug-off-by-one', title: 'Fix off-by-one in `chunk`', description: { text: 'A loop boundary is off & breaks <batches>.' } },
  ]),
  'cdn/questions/system-design/index.json': JSON.stringify([{ id: 'feed-sd', title: 'Design a feed', description: 'A feed.', access: 'free' }]),
  'cdn/incidents/index.json': JSON.stringify([{ id: 'lag', title: 'Typing lag', summary: 'Every keypress does too much.', tech: 'react' }]),
  'cdn/tradeoff-battles/index.json': JSON.stringify([{ id: 'object-vs-map', title: 'Object vs Map', summary: 'Keyed collections.', tech: 'javascript' }]),
  'frontend/src/app/shared/guides/guide.registry.ts': `
    export const PLAYBOOK: GuideEntry[] = [
      { slug: 'intro', title: 'Frontend Interview Preparation Guide', summary: 'Rounds and roadmap.', seo: { description: 'ignored' } },
      { slug: 'resume', title: 'Resume guide', seo: { description: 'From the seo block.' } },
    ];
    export const SYSTEM: GuideEntry[] = [{ slug: 'intro', title: 'System design intro' }];
    export const BEHAVIORAL: GuideEntry[] = [];
  `,
  'frontend/src/app/features/research/research-reports.ts': `
    export const REPORT = { slug: 'x', route: '/research/x', title: 'Report X', description: 'What X found.', publishedAt: '2026-11-25' };
  `,
  'frontend/src/app/shared/company-branding.ts': `
    export const COMPANY_BRANDS = { elevenlabs: { slug: 'elevenlabs', label: 'ElevenLabs', monogram: 'E' } };
  `,
  'frontend/src/app/app.routes.ts': `
    export const routes: Routes = [
      { path: 'tools/cv', component: Cv, data: { seo: { title: 'Free CV checker', description: 'Paste your CV.' } } },
      { path: 'guides', data: { seo: { title: 'Guides' } }, children: [
        { path: 'framework-prep', data: { seo: { title: 'Framework prep roadmap', description: 'Pick a path.' } } },
        { path: 'framework-prep/:slug', data: { seo: { title: 'Param page' } } },
      ] },
      { path: 'javascript/interview-questions', data: { seo: { title: 'JavaScript Interview Questions', description: 'Hub.' } } },
      { path: 'pricing', data: { seo: { title: 'Pricing', description: 'Plans.' } } },
    ];
  `,
};
const reader = {
  read: (file) => (file in files ? files[file] : null),
  list: (prefix) => Object.keys(files).filter((file) => file.startsWith(prefix)),
};
const report = { routes: {
  '/javascript/trivia/js-event-loop': { lastmod: '2026-12-01' },
  '/javascript/trivia/js-locked': { lastmod: '2026-12-02' },
  '/javascript/coding/js-clamp': { lastmod: '2026-12-01' },
  '/javascript/debug/js-debug-off-by-one': { lastmod: '2026-11-30' },
  '/system-design/feed-sd': { lastmod: '2026-11-29' },
  '/incidents/lag': { lastmod: '2026-11-28' },
  '/tradeoffs/object-vs-map': { lastmod: '2026-11-27' },
  '/guides/interview-blueprint/intro': { lastmod: '2026-11-26' },
  '/guides/interview-blueprint/resume': { lastmod: '2026-11-25' },
  '/guides/system-design-blueprint/intro': { lastmod: '2026-11-24' },
  '/guides/framework-prep': { lastmod: '2026-11-23' },
  '/research/x': { lastmod: '2026-11-22' },
  '/companies/elevenlabs/preview': { lastmod: '2026-12-03' },
  '/companies/unknown-co/preview': { lastmod: '2026-11-21' },
  '/tools/cv': { lastmod: '2026-11-20' },
  '/javascript/interview-questions': { lastmod: '2026-11-19' },
  '/pricing': { lastmod: '2026-12-04' },
  '/guides/interview-blueprint/pending': {},
} };

test('page metadata comes from catalogs, registries and route data; premium and unknown pages are skipped', () => {
  const meta = collectPageMeta(reader);
  assert.equal(meta.get('/javascript/trivia/js-event-loop').title, 'Event Loop Visualizer');
  assert.equal(meta.get('/javascript/trivia/js-event-loop').summary, 'Predict the order.');
  assert.equal(meta.get('/javascript/coding/js-clamp').title, 'Clamp a Number in JavaScript');
  assert.equal(meta.get('/javascript/debug/js-debug-off-by-one').summary, 'A loop boundary is off & breaks <batches>.');
  assert.equal(meta.has('/javascript/trivia/js-locked'), false);
  assert.equal(meta.get('/guides/interview-blueprint/intro').summary, 'Rounds and roadmap.');
  assert.equal(meta.get('/guides/interview-blueprint/resume').summary, 'From the seo block.');
  assert.equal(meta.get('/guides/framework-prep').family, 'guide');
  assert.equal(meta.has('/guides/framework-prep/:slug'), false);
  assert.equal(meta.get('/research/x').family, 'research');
  assert.equal(meta.get('/tools/cv').family, 'tool');
  assert.equal(meta.get('/javascript/interview-questions').family, 'hub');
  assert.equal(meta.has('/pricing'), false);
  assert.equal(meta.company('elevenlabs').title, 'ElevenLabs frontend interview guide: process, rounds and questions');
  assert.match(meta.company('unknown-co').title, /^Unknown Co /);
});

test('entries are dated public pages only, newest first, ties by route', () => {
  const entries = buildFeedEntries(report, collectPageMeta(reader));
  assert.equal(entries.some((entry) => entry.route.endsWith('/pending')), false);
  assert.equal(entries.some((entry) => entry.route === '/pricing'), false);
  assert.deepEqual(entries.slice(0, 3).map((entry) => entry.route),
    ['/companies/elevenlabs/preview', '/javascript/coding/js-clamp', '/javascript/trivia/js-event-loop']);
  assert.equal(entries.find((entry) => entry.route === '/javascript/debug/js-debug-off-by-one').title, 'Fix off-by-one in chunk');
});

test('the main feed holds content pages without company guides; the career feed holds guides, companies, hubs, tools and research', () => {
  const built = buildFeedFiles(report, collectPageMeta(reader));
  const main = built.get('feed.xml');
  const career = built.get('feed-career.xml');
  assert.doesNotMatch(main, /companies\//);
  assert.match(main, /js-event-loop/);
  assert.match(main, /system-design\/feed-sd/);
  assert.match(main, /guides\/interview-blueprint\/intro/);
  assert.match(career, /companies\/elevenlabs\/preview/);
  assert.match(career, /companies\/unknown-co\/preview/);
  assert.match(career, /tools\/cv/);
  assert.match(career, /javascript\/interview-questions/);
  assert.match(career, /research\/x/);
  assert.doesNotMatch(career, /js-event-loop|incidents\//);
  assert.equal(Object.keys(FEEDS).length, 2);
});

test('atom output is deterministic, escaped, limited and rejects bad input', () => {
  const entries = [
    { route: '/a&b', lastmod: '2026-01-02', title: 'A <b> & "c"', summary: "it's", category: 'x', family: 'catalog' },
    { route: '/z', lastmod: '2026-01-01', title: 'Z', summary: '', category: '', family: 'catalog' },
  ];
  const xml = buildAtomFeed(entries, { name: 'feed.xml', title: 'T', subtitle: 'S' });
  assert.equal(xml, buildAtomFeed(entries, { name: 'feed.xml', title: 'T', subtitle: 'S' }));
  assert.match(xml, /<title>A &lt;b&gt; &amp; &quot;c&quot;<\/title>/);
  assert.match(xml, /href="https:\/\/frontendatlas.com\/a&amp;b"/);
  assert.match(xml, /<summary>it&apos;s<\/summary>/);
  assert.match(xml, /<updated>2026-01-02T00:00:00Z<\/updated>/);
  assert.match(xml, /<link rel="hub" href="https:\/\/pubsubhubbub.appspot.com\/"\/>/);
  assert.equal((xml.match(/<entry>/g) || []).length, 2);
  assert.equal((xml.match(/<summary>/g) || []).length, 1);
  assert.doesNotMatch(xml, /&(?!amp;|lt;|gt;|quot;|apos;)/);
  assert.throws(() => buildAtomFeed([], { name: 'feed.xml', title: 'T', subtitle: 'S' }), /empty/);
  assert.throws(() => buildAtomFeed([{ ...entries[0], lastmod: '2026-02-30' }], { name: 'feed.xml', title: 'T', subtitle: 'S' }), /lastmod/);
  assert.throws(() => buildAtomFeed([{ ...entries[0], route: '/a/' }], { name: 'feed.xml', title: 'T', subtitle: 'S' }), /canonical/);
  assert.throws(() => buildAtomFeed(entries, { name: 'feed.xml', title: 'T', subtitle: 'S', baseUrl: 'https://example.com/sub' }), /origin/);
  const many = Array.from({ length: 60 }, (_, i) => ({ ...entries[1], route: `/p${i}`, family: i ? 'catalog' : 'guide' }));
  const limited = buildFeedFiles({ routes: Object.fromEntries(many.map((e) => [e.route, { lastmod: e.lastmod }])) },
    Object.assign(new Map(many.map((e) => [e.route, { title: 'T', summary: '', category: 'c', family: e.family }])), { company: () => null }));
  assert.equal((limited.get('feed.xml').match(/<entry>/g) || []).length, 50);
  assert.equal((limited.get('feed-career.xml').match(/<entry>/g) || []).length, 1);
  assert.throws(() => buildFeedFiles({ routes: { '/p1': { lastmod: '2026-01-01' } } },
    Object.assign(new Map([['/p1', { title: 'T', summary: '', category: 'c', family: 'catalog' }]]), { company: () => null })), /empty feed: feed-career/);
});

test('summaries are plain, single-line and cut at a word boundary', () => {
  assert.equal(plainText('  a `b`\n\n c  '), 'a b c');
  const long = plainText(`${'word '.repeat(80)}end`);
  assert.ok(long.length <= 300);
  assert.match(long, /…$/);
  assert.doesNotMatch(long, /wor…$/);
});
