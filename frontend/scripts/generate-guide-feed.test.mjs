import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { FEED_NAME, GUIDES, buildGuideFeed, coverPath, generateGuideFeed, readGuidePage } from './generate-guide-feed.mjs';

const ROUTE = '/guides/interview-blueprint/intro';
const PAGE = `https://frontendatlas.com${ROUTE}`;
const FILLER = `<p>${'word '.repeat(500).trim()}</p>`;

function guidePage(content, { canonical = PAGE, article = {}, filler = FILLER } = {}) {
  const data = { '@graph': [{ '@type': 'WebPage' }, { '@type': 'TechArticle', datePublished: '2025-08-30', dateModified: '2026-12-16', ...article }] };
  return `<!doctype html><html><head><link rel="canonical" href="${canonical}"><meta name="description" content="Rounds &amp; roadmap.">
    <script type="application/ld+json">${JSON.stringify(data)}</script></head><body><fa-guide-shell><h1 class="title"> Interview guide </h1>
    <div class="content">${content}${filler}</div><section class="related"><h2>Continue exploring</h2></section></fa-guide-shell></body></html>`;
}

const portable = (content) => readGuidePage(guidePage(content), ROUTE).html.replace(`\n${FILLER}`, '');
const table = (heads, ...rows) => `<div class="table-scroll"><table><thead><tr>${heads.map((head) => `<th>${head}</th>`).join('')}</tr></thead><tbody>${rows
  .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

test('a table becomes a list that reads without its columns', () => {
  assert.equal(portable(table(['Stage', 'Checks', 'Bring'], ['Screen', 'Fit', 'A <a href="/coding">task</a>'], ['Onsite', 'Depth', ''])),
    '<ul><li><strong>Screen</strong><br />Checks: Fit<br />Bring: A <a href="https://frontendatlas.com/coding">task</a></li><li><strong>Onsite</strong><br />Checks: Depth</li></ul>');
  assert.equal(portable(table(['Topic', 'Answer'], ['<strong>Closures</strong>', 'Kept scope.'])), '<ul><li><strong>Closures</strong>: Kept scope.</li></ul>');
  assert.equal(portable(table(['Days', 'Focus', 'Reps'], ['1-7', 'CSS', 'Two a day'])), '<ul><li><strong>Days 1-7</strong><br />Focus: CSS<br />Reps: Two a day</li></ul>');
  assert.equal(portable(table(['Weak note', 'Better note'], ['"The app was slow, so I fixed it."', '"LCP fell to 2.1s."'])),
    '<ul><li><strong>Weak note:</strong> "The app was slow, so I fixed it."<br />Better note: "LCP fell to 2.1s."</li></ul>');
});

test('text that only CSS keeps apart does not run together', () => {
  assert.equal(portable('<h3><span class="label">Testing</span> Regression coverage</h3>'), '<h3>Testing: Regression coverage</h3>');
  assert.equal(portable('<div class="p-3"><strong>Rambling.</strong><p>Fix: use a clock.</p></div>'), '<p><strong>Rambling.</strong></p>\n<p>Fix: use a clock.</p>');
  assert.equal(portable('<p><strong>Signal</strong><span>Ownership</span></p>'), '<p><strong>Signal</strong>: Ownership</p>');
  assert.equal(portable('<dl><div><dt>Before</dt><dd>Slow.</dd></div><div><dt>Is it fast?</dt><dd>Yes.</dd></div></dl>'),
    '<ul><li><strong>Before</strong>: Slow.</li><li><strong>Is it fast?</strong> Yes.</li></ul>');
  assert.equal(portable('<div class="grid"><ul><li>One</li></ul><ul><li>Two</li></ul></div>'), '<ul><li>One</li><li>Two</li></ul>');
  assert.equal(portable('<ul><li><strong>ICE.</strong><br> Say it: <ol><li>Inputs</li></ol> Then code.</li></ul>'),
    '<ul><li><strong>ICE.</strong><br />Say it:<ol><li>Inputs</li></ol>Then code.</li></ul>');
});

test('cards become list items whose title carries the link', () => {
  assert.equal(portable(`<div class="grid"><a class="card" href="/coding?a=1&amp;b=2"><div class="card-meta">Core</div><h3 id="x">Debounce</h3><p>Wait, then run.</p></a>
    <div class="card"><h3>Intervals</h3><p>Merge ranges.</p></div></div>`),
  '<ul><li><a href="https://frontendatlas.com/coding?a=1&amp;b=2">Debounce</a><br />Wait, then run.</li><li><strong>Intervals</strong><br />Merge ranges.</li></ul>');
  assert.equal(portable('<div class="rubric"><div class="row"><strong>30</strong><span>MVP works.</span></div><div class="row"><strong>20</strong><span>State is right.</span></div></div>'),
    '<ul><li><strong>30 points</strong><br />MVP works.</li><li><strong>20 points</strong><br />State is right.</li></ul>');
  assert.equal(portable('<div class="next"><a href="/coding">Coding</a><a href="/machine-coding">Machine coding</a></div>'),
    '<ul><li><a href="https://frontendatlas.com/coding">Coding</a></li><li><a href="https://frontendatlas.com/machine-coding">Machine coding</a></li></ul>');
  assert.equal(portable('<p>See<a href="#part"> this part </a>.</p>'), `<p>See <a href="${PAGE}#part">this part</a>.</p>`);
});

test('a link to a Premium page keeps its text at most', () => {
  const html = `<div class="grid"><a class="card" href="/react/tabs"><h3>Tabs</h3><p>Switch panels.</p></a><a class="card" href="/js/once"><h3>Once</h3><p>Run once.</p></a></div>
    <ul><li><a href="/react/accordion">Build an accordion.</a> Name the states.</li></ul>
    <div class="round"><h3>UI round</h3><p>Focus states.</p><a class="cta" href="/react/modal">Practice a modal</a></div>`;
  assert.equal(readGuidePage(guidePage(html), ROUTE, (href) => href.startsWith('/react/')).html.replace(`\n${FILLER}`, ''),
    ['<ul><li><strong>Tabs</strong><br />Switch panels.</li><li><a href="https://frontendatlas.com/js/once">Once</a><br />Run once.</li></ul>',
      '<ul><li>Build an accordion. Name the states.</li></ul>', '<h3>UI round</h3>', '<p>Focus states.</p>'].join('\n'));
});

test('code keeps its lines and its indentation once <pre> is stripped', () => {
  assert.equal(portable('<pre><code>\nif (a &lt; b) {\n  run();\n\n    later();\n}\n</code></pre>'),
    '<pre>if (a &lt; b) {\n\u00a0\u00a0run();\n\n\u00a0\u00a0\u00a0\u00a0later();\n}</pre>');
});

test('parts that only serve our own page stay out', () => {
  const html = portable(`<div class="freshness">Last updated</div><div class="proof-band">Practice formats</div><nav class="toc">On this page</nav>
    <h2 id="big-picture" data-testid="t"><span class="step" aria-hidden="true">→</span>The big picture</h2><div class="step-number">1</div>
    <p style="color:red">Use this table as a checklist.<button>Copy</button></p>
    <h2>How this guide was reviewed</h2><p>Against our rubric.</p><ul><li>Twice</li></ul><h2>Common mistakes</h2>
    <p>This list matches the ItemList schema for the page.</p><p>Mobile layouts break first.</p>`);
  assert.equal(html, '<h2>The big picture</h2>\n<p>Use this list as a checklist.</p>\n<h2>Common mistakes</h2>\n<p>Mobile layouts break first.</p>');
});

test('a page that cannot be republished in full stops the build', () => {
  const read = (content, options) => () => readGuidePage(guidePage(content, options), ROUTE);
  assert.throws(read('', { article: { isAccessibleForFree: false } }), /Premium parts/);
  assert.throws(read('<div class="premium-locked" data-nosnippet>Locked answer</div>'), /Premium parts/);
  assert.throws(read('', { canonical: 'https://frontendatlas.com/guides' }), /canonical/);
  assert.throws(read('', { article: { datePublished: undefined } }), /publication date/);
  assert.throws(read('<p>Too short.</p>', { filler: '' }), /only 2 words/);
});

test('the feed carries the full text, a cover, honest dates and no build time', () => {
  const guide = { ...readGuidePage(guidePage('<p>A & B</p>'), ROUTE), category: 'Interview preparation', cover: coverPath(ROUTE) };
  const other = { ...guide, url: `${PAGE}-2`, title: 'Q&A <basics>', updated: Date.parse('2026-12-28'), html: '<p>x]]>y</p>' };
  const xml = buildGuideFeed([guide, other]);
  assert.equal(guide.title, 'Interview guide');
  assert.match(xml, /<description>Rounds &amp; roadmap\.<\/description>/);
  assert.match(xml, new RegExp(`<guid isPermaLink="true">${PAGE}</guid>`));
  assert.match(xml, /<pubDate>Sat, 30 Aug 2025 00:00:00 GMT<\/pubDate>/);
  assert.match(xml, /<lastBuildDate>Mon, 28 Dec 2026 00:00:00 GMT<\/lastBuildDate>/);
  assert.match(xml, /<title>Q&amp;A &lt;basics&gt;<\/title>/);
  assert.ok(xml.includes('<media:content url="https://frontendatlas.com/assets/images/guide-covers/interview-blueprint-intro.jpg" medium="image"/>'));
  assert.ok(xml.includes(`<content:encoded><![CDATA[<p>A &amp; B</p>\n${FILLER}\n<p><em>This guide was first published on <a href="${PAGE}">FrontendAtlas</a>.</em></p>]]></content:encoded>`));
  assert.ok(xml.includes('<p>x]]]]><![CDATA[>y</p>'));
  assert.equal(buildGuideFeed([guide, other]), xml);
  assert.throws(() => buildGuideFeed([]), /empty feed/);
});

test('the generator reads the build and asks each linked page whether it is Premium', (t) => {
  const buildDir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-feed-'));
  t.after(() => fs.rmSync(buildDir, { recursive: true, force: true }));
  const write = (route, html) => {
    fs.mkdirSync(path.join(buildDir, route), { recursive: true });
    fs.writeFileSync(path.join(buildDir, route, 'index.html'), html);
  };
  write('/locked', '<script type="application/ld+json">{"isAccessibleForFree":false}</script>');
  write('/open', '<script type="application/ld+json">{"isAccessibleForFree":true}</script>');
  const links = `<p><a href="/locked?view=1">Locked</a> <a href="https://frontendatlas.com/locked">twice</a>, <a href="/open?view=1#part">open</a>,
    <a href="https://web.dev/locked">elsewhere</a></p>`;
  fs.mkdirSync(path.join(buildDir, path.dirname(coverPath(ROUTE))), { recursive: true });
  for (const [route] of GUIDES) {
    write(route, guidePage(links, { canonical: `https://frontendatlas.com${route}` }));
    fs.writeFileSync(path.join(buildDir, coverPath(route)), '');
  }
  generateGuideFeed(buildDir);
  const xml = fs.readFileSync(path.join(buildDir, FEED_NAME), 'utf8');
  const line = '<p>Locked twice, <a href="https://frontendatlas.com/open?view=1#part">open</a>, <a href="https://web.dev/locked">elsewhere</a></p>';
  assert.equal(xml.split(line).length - 1, GUIDES.length);
  for (const [route] of GUIDES) assert.equal(xml.split(`/${coverPath(route)}"`).length - 1, 1);

  fs.rmSync(path.join(buildDir, coverPath(ROUTE)));
  assert.throws(() => generateGuideFeed(buildDir), /interview-blueprint\/intro: no cover/);
});

test('every guide in the feed has a cover of its own', () => {
  const covers = fs.readdirSync(new URL(`../src/${path.dirname(coverPath(ROUTE))}/`, import.meta.url)).filter((name) => name.endsWith('.jpg'));
  assert.deepEqual(covers.sort(), GUIDES.map(([route]) => path.basename(coverPath(route))).sort());
});

test('the feed repeats whole pages, so search engines are told not to index it', () => {
  const { headers } = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const rule = headers.find(({ source }) => source === `/${FEED_NAME}`);
  assert.deepEqual(rule?.headers, [{ key: 'X-Robots-Tag', value: 'noindex' }]);
});
