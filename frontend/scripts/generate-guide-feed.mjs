#!/usr/bin/env node
// Full-text RSS feed of free guides, for career sites that republish whole articles.
//   feed-guides.xml  written into the finished build, from its prerendered guide pages
// Those sites keep headings, paragraphs, lists, links and emphasis but strip classes, <table>, <pre>
// and <code>, so tables and cards become lists here and parts that only serve our own page are left out.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'parse5';
import { escapeXml } from './generate-feeds.mjs';
import { PREMIUM_LOCK_SELECTOR } from './seo-premium-lock-contract.mjs';

export const FEED_NAME = 'feed-guides.xml';
const SITE = 'https://frontendatlas.com';
const BRAND = 'FrontendAtlas';
const DESCRIPTION = 'Free interview guides for students and engineers who are preparing for frontend roles.';
const MIN_WORDS = 500;

/** Route and category of every guide in the feed, most widely useful first. */
export const GUIDES = [
  ['/guides/interview-blueprint/intro', 'Interview preparation'],
  ['/guides/interview-blueprint/resume', 'Resume'],
  ['/guides/behavioral/intro', 'Behavioral interviews'],
  ['/guides/behavioral/prep', 'Behavioral interviews'],
  ['/guides/behavioral/common-questions', 'Behavioral interviews'],
  ['/guides/behavioral/big-picture', 'Behavioral interviews'],
  ['/guides/behavioral/evaluation-areas', 'Behavioral interviews'],
  ['/guides/interview-blueprint/coding-interviews', 'Coding interviews'],
  ['/guides/interview-blueprint/javascript-interviews', 'Coding interviews'],
  ['/guides/interview-blueprint/ui-interviews', 'Coding interviews'],
  ['/guides/interview-blueprint/dsa-for-fe', 'Coding interviews'],
  ['/guides/interview-blueprint/quiz', 'Coding interviews'],
  ['/guides/interview-blueprint/system-design', 'System design interviews'],
  ['/guides/system-design-blueprint/intro', 'System design interviews'],
  ['/guides/system-design-blueprint/evaluation', 'System design interviews'],
];

/** The cover that generate-guide-covers.mjs draws for a guide. */
export const coverPath = (route) => `assets/images/guide-covers/${route.replace('/guides/', '').replaceAll('/', '-')}.jpg`;

const words = (value) => new Set(value.split(' '));
const BLOCK_TAGS = words('address article aside blockquote dd details div dl dt figcaption figure footer h1 h2 h3 h4 h5 h6 header hr li main ol p pre section summary table ul');
const DROPPED_TAGS = words('app-editorial-byline audio button canvas form iframe input nav noscript script select style svg template textarea video');
const DROPPED_CLASSES = words('freshness practice-proof proof-band table-summary-list template-includes');
const DROPPED_CLASS = /(?:^|[-_])meta$/;
const TITLE_CLASS = /^font-semibold$|(?:^|[-_])(?:label|title)$/;
// Copy about our own page, which has no meaning in an article on another site.
const PAGE_NOTE = /^On mobile\b|^(?:Practice|Concept) routes?:|\bdirect drill here:|\bfor this page$|\bItemList schema\b|\buse this URL\b/;
const REVIEW_NOTE = /^How (?:this|is this) .*\breviewed\b/;
const PREMIUM_PAGE = /"isAccessibleForFree":\s*false/;

const children = (node) => node.childNodes ?? [];
const attribute = (node, name) => node.attrs?.find((attr) => attr.name === name)?.value ?? '';
const classes = (node) => attribute(node, 'class').split(/\s+/).filter(Boolean);
const byTag = (...names) => (node) => names.includes(node.tagName);
const isText = (node) => node.nodeName === '#text';
const isBold = byTag('strong', 'b');
const isLink = byTag('a');
const isTitle = byTag('h2', 'h3', 'h4', 'strong');
const rawText = (node) => (isText(node) ? node.value : children(node).map(rawText).join(''));
const textOf = (node) => rawText(node).replace(/\s+/g, ' ').trim();

function findAll(node, test, found = []) {
  if (test(node)) found.push(node);
  for (const child of children(node)) findAll(child, test, found);
  return found;
}

const find = (node, test) => findAll(node, test)[0];

function detach(node) {
  node.parentNode.childNodes = children(node.parentNode).filter((child) => child !== node);
}

function isDropped(node) {
  if (isText(node)) return false;
  if (!node.tagName || DROPPED_TAGS.has(node.tagName) || attribute(node, 'aria-hidden') === 'true') return true;
  if (classes(node).some((name) => DROPPED_CLASSES.has(name) || DROPPED_CLASS.test(name))) return true;
  if (node.tagName === 'p') return PAGE_NOTE.test(textOf(node));
  // Step badges ("1", "R") only make sense beside the styled step they number.
  return byTag('div', 'span')(node) && classes(node).length > 0 && /^(?:\d{1,2}|[A-Z])$/.test(textOf(node));
}

const visible = (node) => children(node).filter((child) => !isDropped(child) && !(isText(child) && !child.value.trim()));
const isBlock = (node) => BLOCK_TAGS.has(node.tagName) || visible(node).some(isBlock);

const escapeText = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const tidy = (html) => html.replace(/\s+/g, ' ').replace(/(?<=>) (?=[,.;:!?](?:\s|<|$))/g, '')
  .replace(/ ?<br \/> ?/g, '<br />').replace(/(?:<br \/>)+$/, '').trim();

/** A label that CSS sets apart from the text after it needs a colon once the classes are gone. */
const withColon = (html) => (/[.:!?]$/.test(html.replace(/<[^>]+>/g, '').trim()) ? html : `${html}:`);

function link(node, html, page) {
  const href = attribute(node, 'href');
  const url = href && URL.canParse(href, page) ? new URL(href, page) : null;
  if (!url || !/^https?:$/.test(url.protocol)) return html;
  const [, before, text, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(html);
  return `${before}<a href="${escapeXml(url.href)}">${text}</a>${after}`;
}

function inlineElement(node, page) {
  if (node.tagName === 'br') return '<br />';
  const html = inline(children(node), page);
  if (!html.trim()) return html;
  if (isLink(node)) return link(node, html, page);
  if (isBold(node)) return `<strong>${html}</strong>`;
  if (byTag('em', 'i')(node)) return `<em>${html}</em>`;
  if (node.tagName === 'code') return `<code>${html}</code>`;
  return classes(node).includes('label') ? withColon(html) : html;
}

function inline(nodes, page) {
  let html = '';
  let previous = null;
  for (const node of nodes) {
    if (isDropped(node)) continue;
    const next = isText(node)
      ? escapeText(node.value.replace(/\s+/g, ' ').replace(/\bthis table\b/g, 'this list'))
      : inlineElement(node, page);
    // Only CSS keeps two elements apart when there is no space between them.
    if (next && previous && !isText(previous) && !isText(node) && !/^(?:<[^>]+>)*[\s,.;:!?)]/.test(next) && !/(?:\s|<br \/>)$/.test(html)) {
      html = `${isBold(previous) ? withColon(html) : html} `;
    }
    html += next;
    if (next) previous = node;
  }
  return html;
}

const paragraph = (html) => (tidy(html) ? [`<p>${tidy(html)}</p>`] : []);

function listHtml(tag, items) {
  const filled = items.filter(Boolean);
  return filled.length ? [`<${tag}>${filled.map((item) => `<li>${item}</li>`).join('')}</${tag}>`] : [];
}

/** Block markup squeezed into one list item: paragraphs become lines, headings become bold lines. */
function itemHtml(blockList) {
  return blockList.reduce((html, block) => {
    const line = block.replace(/^<p>([\s\S]*)<\/p>$/, '$1').replace(/^<h\d>([\s\S]*)<\/h\d>$/, '<strong>$1</strong>');
    const apart = /^<(?:ul|ol|pre|blockquote)\b/.test(block) || /<\/(?:ul|ol|pre|blockquote)>$/.test(html);
    return html && !apart ? `${html}<br />${line}` : html + line;
  }, '');
}

const listItem = (node, page) => itemHtml(blocks(children(node), page));

/** A group of links, or a grid of cards that share a class and hold either links or single lines. */
function isCardGrid(cards) {
  if (cards.length < 2 || cards.some(isText)) return false;
  if (cards.every(isLink)) return true;
  const [name] = classes(cards[0]);
  return Boolean(name) && cards.every((card) => byTag('a', 'article', 'div')(card) && classes(card)[0] === name)
    && (cards.some(isLink) || !cards.some((card) => visible(card).some(isBlock)));
}

/** A card opens with its title: the link of a linked card, a bold line otherwise. */
function cardItem(node, page) {
  const heading = find(node, isTitle);
  if (!heading) return isLink(node) ? tidy(link(node, inline(children(node), page), page)) : listItem(node, page);
  const title = tidy(inline(children(heading), page));
  detach(heading);
  // A card headed by a bare number is one line of a score sheet.
  const label = /^\d+$/.test(title) ? `${title} points` : title;
  const linked = link(node, label, page);
  return itemHtml([linked === label ? `<strong>${label}</strong>` : linked, ...blocks(children(node), page)]);
}

function tableItems(node, page) {
  const rows = findAll(node, byTag('tr')).map((row) => visible(row).filter(byTag('th', 'td')));
  const headed = rows.length > 1 && rows[0].every((cell) => cell.tagName === 'th');
  const titles = headed ? rows[0].map(textOf) : [];
  return rows.slice(headed ? 1 : 0).map((row) => {
    const cells = row.map((cell) => listItem(cell, page));
    const named = cells.map((cell, index) => (cell && titles[index] ? `${titles[index]}: ${cell}` : cell));
    const first = textOf(row[0]);
    const others = named.slice(1).filter(Boolean);
    // A whole sentence is no label for its row, so it stands behind the name of its column.
    if (titles[0] && first.split(' ').length > 6) return [`<strong>${titles[0]}:</strong> ${cells[0]}`, ...others].join('<br />');
    const label = `<strong>${titles[0] && /^[\d–-]+$/.test(first) ? `${titles[0]} ` : ''}${cells[0].replace(/<\/?strong>/g, '')}</strong>`;
    return cells.length === 2 ? `${withColon(label)} ${cells[1]}` : [label, ...others].join('<br />');
  });
}

function definitionItems(node, page) {
  const items = [];
  for (const entry of findAll(node, byTag('dt', 'dd'))) {
    const html = listItem(entry, page);
    if (entry.tagName === 'dt') items.push(withColon(`<strong>${html}</strong>`));
    else items.push(`${items.pop() ?? ''} ${html}`.trim());
  }
  return items;
}

/** Non-breaking spaces keep the indentation on sites that strip <pre>. */
function codeBlock(node) {
  const code = rawText(node).replace(/^\s*\n|\s+$/g, '').replace(/^ +/gm, (indent) => '\u00a0'.repeat(indent.length));
  return code ? [`<pre>${escapeText(code)}</pre>`] : [];
}

function block(node, page) {
  const tag = node.tagName;
  const inner = visible(node);
  if (/^h[1-6]$/.test(tag)) {
    const level = Math.min(4, Math.max(2, Number(tag[1])));
    const html = tidy(inline(children(node), page));
    return html ? [`<h${level}>${html}</h${level}>`] : [];
  }
  if (tag === 'ul' || tag === 'ol') return listHtml(tag, inner.filter(byTag('li')).map((item) => listItem(item, page)));
  if (tag === 'table') return listHtml('ul', tableItems(node, page));
  if (tag === 'dl') return listHtml('ul', definitionItems(node, page));
  if (tag === 'pre') return codeBlock(node);
  if (tag === 'blockquote') return [`<blockquote>${blocks(children(node), page).join('')}</blockquote>`];
  if (tag === 'a') return paragraph(cardItem(node, page));
  if (isCardGrid(inner)) return listHtml('ul', inner.map((card) => cardItem(card, page)));
  // One list laid out in columns.
  if (inner.length > 1 && inner.every(byTag('ul'))) return listHtml('ul', inner.flatMap(visible).map((item) => listItem(item, page)));
  if (inner.some(isBlock)) return blocks(children(node), page);
  const html = tidy(inline(children(node), page));
  return paragraph(html && classes(node).some((name) => TITLE_CLASS.test(name)) && !inner.every(isBold) ? `<strong>${html}</strong>` : html);
}

function blocks(nodes, page) {
  const out = [];
  let line = [];
  let skipping = false;
  const flush = () => {
    out.push(...paragraph(inline(line, page)));
    line = [];
  };
  for (const node of nodes) {
    if (/^h[1-6]$/.test(node.tagName)) skipping = REVIEW_NOTE.test(textOf(node));
    if (skipping || isDropped(node)) continue;
    if (!isBlock(node)) line.push(node);
    else {
      flush();
      out.push(...block(node, page));
    }
  }
  flush();
  return out;
}

/** Behind these links a reader who comes from another site would meet a lock, so at most their text stays. */
function unlinkPremium(content, isPremium) {
  for (const node of findAll(content, isLink).filter((anchor) => isPremium(attribute(anchor, 'href')))) {
    node.attrs = node.attrs.filter((attr) => attr.name !== 'href');
    // Outside a sentence or a list, a link without a card around it only leads to that page.
    if (byTag('article', 'aside', 'div', 'section')(node.parentNode) && !find(node, isTitle)) detach(node);
  }
}

function structuredData(document) {
  return findAll(document, (node) => node.tagName === 'script' && attribute(node, 'type') === 'application/ld+json')
    .map((node) => JSON.parse(rawText(node))).flatMap((data) => data['@graph'] ?? data);
}

/** Title, dates and portable article markup of one prerendered guide page. */
export function readGuidePage(html, route, isPremium = () => false) {
  const need = (value, reason) => {
    if (!value) throw new Error(`${route}: ${reason}`);
    return value;
  };
  const page = SITE + route;
  const document = parse(html);
  const head = (tag, key, name) => find(document, (node) => node.tagName === tag && attribute(node, key) === name) ?? {};
  need(attribute(head('link', 'rel', 'canonical'), 'href') === page, 'the page is not its own canonical URL.');
  const description = need(attribute(head('meta', 'name', 'description'), 'content'), 'no description.');

  const data = structuredData(document);
  const shell = need(find(document, byTag('fa-guide-shell')), 'no guide on the page.');
  const locked = PREMIUM_PAGE.test(html) || find(shell, (node) => classes(node).includes(PREMIUM_LOCK_SELECTOR.slice(1)));
  need(!locked, 'Premium parts cannot go into a full-text feed.');

  const article = data.find((entry) => [entry['@type']].flat().some((type) => /Article$/.test(type)));
  const published = need(Date.parse(article?.datePublished), 'no publication date.');
  const updated = need(Date.parse(article?.dateModified), 'no modification date.');
  const title = need(textOf(find(shell, byTag('h1')) ?? {}), 'no title.');
  const content = need(find(shell, (node) => node.tagName === 'div' && classes(node).includes('content')), 'no article content.');
  unlinkPremium(content, isPremium);
  const body = blocks(children(content), page);
  const length = body.join(' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  need(length >= MIN_WORDS, `only ${length} words of article text, expected at least ${MIN_WORDS}.`);
  return { url: page, title, description, published, updated, words: length, html: body.join('\n') };
}

const cdata = (html) => `<![CDATA[${html.replace(/\]\]>/g, ']]]]><![CDATA[>')}]]>`;

export function buildGuideFeed(items) {
  if (!items.length) throw new Error(`Refusing to write an empty feed: ${FEED_NAME}`);
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">',
    '  <channel>', `    <title>${BRAND}</title>`, `    <link>${SITE}/</link>`, `    <description>${escapeXml(DESCRIPTION)}</description>`,
    '    <language>en</language>', `    <lastBuildDate>${new Date(Math.max(...items.map((item) => item.updated))).toUTCString()}</lastBuildDate>`,
    `    <atom:link rel="self" type="application/rss+xml" href="${SITE}/${FEED_NAME}"/>`,
    `    <image><url>${SITE}/assets/images/frontend-atlas-logo.png</url><title>${BRAND}</title><link>${SITE}/</link></image>`];
  for (const item of items) {
    const source = `<p><em>This guide was first published on <a href="${escapeXml(item.url)}">${BRAND}</a>.</em></p>`;
    lines.push('    <item>', `      <title>${escapeXml(item.title)}</title>`, `      <link>${escapeXml(item.url)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(item.url)}</guid>`, `      <dc:creator>${BRAND}</dc:creator>`,
      `      <pubDate>${new Date(item.published).toUTCString()}</pubDate>`, `      <category>${escapeXml(item.category)}</category>`,
      `      <description>${escapeXml(item.description)}</description>`, `      <media:content url="${SITE}/${item.cover}" medium="image"/>`,
      `      <content:encoded>${cdata(`${item.html}\n${source}`)}</content:encoded>`, '    </item>');
  }
  lines.push('  </channel>', '</rss>');
  return `${lines.join('\n')}\n`;
}

export function generateGuideFeed(buildDir = path.resolve(process.env.SEO_BUILD_DIR || 'dist/frontendatlas/browser')) {
  const pageFile = (route) => path.join(buildDir, route, 'index.html');
  const isPremium = (href) => {
    const url = URL.canParse(href, SITE) ? new URL(href, SITE) : null;
    if (url?.origin !== SITE) return false;
    const file = pageFile(url.pathname);
    return fs.existsSync(file) && PREMIUM_PAGE.test(fs.readFileSync(file, 'utf8'));
  };
  const items = GUIDES.map(([route, category]) => {
    const cover = coverPath(route);
    if (!fs.existsSync(path.join(buildDir, cover))) throw new Error(`${route}: no cover at ${cover}, draw it with scripts/generate-guide-covers.mjs.`);
    return { category, cover, ...readGuidePage(fs.readFileSync(pageFile(route), 'utf8'), route, isPremium) };
  });
  fs.writeFileSync(path.join(buildDir, FEED_NAME), buildGuideFeed(items));
  console.log(`[guide-feed] generated: ${FEED_NAME} ${items.length} guides, ${items.reduce((sum, item) => sum + item.words, 0)} words`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { generateGuideFeed(); }
  catch (error) { console.error(`[guide-feed] ${error.message}`); process.exitCode = 1; }
}
