#!/usr/bin/env node
// Atom feeds for feed readers, curators and syndication platforms.
//   feed.xml         the newest free content pages (explainers, tasks, labs, drills, guides, reports; company guides excluded)
//   feed-career.xml  guides, research, tools and question hubs: the pages a career centre can republish
// Dates come from the same report as the sitemap (.angular/seo/content-dates.json), so a page
// moves up the feed only when its own content changed. Entries carry a summary and a link, never
// the full text. Output is deterministic: no "now" timestamps.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { feedsDir, repoRoot, seoDatesReportPath } from './content-paths.mjs';
import { generateContentDates, strictSeoEnvironment, verifyOrWriteFiles } from './generate-seo-content-dates.mjs';
import { parseTypeScript, readObjectProperty, readStringProperty } from './content-typescript.mjs';

const SITE = 'https://frontendatlas.com';
const LOGO = `${SITE}/assets/images/frontend-atlas-logo.png`;
const HUB = 'https://pubsubhubbub.appspot.com/';
const SUMMARY_MAX = 300;
const MAIN_LIMIT = 50;
const CATALOG = /^cdn\/questions\/([^/]+)\/(trivia|coding|debug)\.json$/;
const GUIDE_REGISTRIES = { 'interview-blueprint': 'PLAYBOOK', 'system-design-blueprint': 'SYSTEM', behavioral: 'BEHAVIORAL' };
const HUB_ROUTE = /^(?:\/(?:javascript|react|angular|vue|html|css|html-css))?\/interview-questions(?:\/essential)?$/;
const CAREER_FAMILIES = new Set(['guide', 'research', 'company', 'tool', 'hub']);
// Company guides stay in the career feed: a content wave re-dates dozens of them on one day and would crowd out everything else here.
const MAIN_FAMILIES = new Set(['catalog', 'system-design', 'incident', 'tradeoff', 'guide', 'research']);

export const FEEDS = {
  'feed.xml': {
    title: 'FrontendAtlas: new free pages',
    subtitle: 'Free frontend interview explainers, coding tasks, debug labs, incident drills, guides and research, newest first.',
    select: (meta) => MAIN_FAMILIES.has(meta.family),
    limit: MAIN_LIMIT,
  },
  'feed-career.xml': {
    title: 'FrontendAtlas: interview guides and career resources',
    subtitle: 'Frontend interview guides, company interview processes, research reports, the free CV checker and question hubs.',
    select: (meta) => CAREER_FAMILIES.has(meta.family),
    limit: Infinity,
  },
};

export const escapeXml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export function plainText(value, max = SUMMARY_MAX) {
  const text = String(value ?? '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 40)).trimEnd()}…`;
}

function describe(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.summary || value.text || '';
}

const titleCase = (slug) => slug.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

function parseJson(raw, file) {
  try { return JSON.parse(raw); }
  catch (error) { throw new Error(`Invalid JSON in ${file}: ${error.message}`); }
}

function objectLiterals(source, fileName) {
  const found = [];
  parseTypeScript(source, fileName).forEachChild(function visit(node) {
    if (ts.isObjectLiteralExpression(node)) found.push(node);
    node.forEachChild(visit);
  });
  return found;
}

function exportedArray(source, fileName, name) {
  let result = null;
  parseTypeScript(source, fileName).forEachChild((node) => {
    if (!ts.isVariableStatement(node)) return;
    for (const declaration of node.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === name
        && declaration.initializer && ts.isArrayLiteralExpression(declaration.initializer)) result = declaration.initializer;
    }
  });
  return result;
}

function routeSeo(source, fileName) {
  const seo = new Map();
  const visit = (array, prefix) => {
    for (const element of array.elements) {
      if (!ts.isObjectLiteralExpression(element)) continue;
      const segment = readStringProperty(element, 'path');
      const route = `/${[prefix, segment].join('/').split('/').filter(Boolean).join('/')}`;
      const data = readObjectProperty(element, 'data');
      const block = data && readObjectProperty(data, 'seo');
      const title = block ? readStringProperty(block, 'title') : data ? readStringProperty(data, 'title') : '';
      if (title && !route.includes(':') && !seo.has(route)) {
        seo.set(route, { title, summary: block ? readStringProperty(block, 'description') : '' });
      }
      const children = element.properties.find((property) => ts.isPropertyAssignment(property)
        && ts.isIdentifier(property.name) && property.name.text === 'children');
      if (children && ts.isArrayLiteralExpression(children.initializer)) visit(children.initializer, route);
    }
  };
  const routes = exportedArray(source, fileName, 'routes');
  if (routes) visit(routes, '');
  return seo;
}

/**
 * Title, summary, category and family for every page that can appear in a feed.
 * `reader.read(file)` returns a file's text or null; `reader.list(prefix)` lists files under a prefix.
 * Paths are repo-relative, like the SEO inventory's reader.
 */
export function collectPageMeta(reader) {
  const meta = new Map();
  const set = (route, entry) => { if (entry.title) meta.set(route, { summary: '', category: '', ...entry }); };
  const free = (entry) => entry?.access !== 'premium';
  for (const file of reader.list('cdn/questions/').filter((name) => CATALOG.test(name)).sort()) {
    const [, tech, kind] = file.match(CATALOG);
    const entries = parseJson(reader.read(file), file);
    if (!Array.isArray(entries)) continue;
    for (const entry of entries) {
      if (!entry?.id || !free(entry)) continue;
      const title = kind === 'trivia' ? entry.title : entry.seo?.title || entry.title;
      set(`/${tech}/${kind}/${entry.id}`, { title, summary: entry.seo?.description || describe(entry.description), category: tech, family: 'catalog' });
    }
  }
  for (const [prefix, file, family, summaryKey] of [
    ['/system-design/', 'cdn/questions/system-design/index.json', 'system-design', 'description'],
    ['/incidents/', 'cdn/incidents/index.json', 'incident', 'summary'],
    ['/tradeoffs/', 'cdn/tradeoff-battles/index.json', 'tradeoff', 'summary'],
  ]) {
    const raw = reader.read(file);
    const entries = raw === null ? [] : parseJson(raw, file);
    for (const entry of Array.isArray(entries) ? entries : []) {
      if (!entry?.id || !free(entry)) continue;
      set(`${prefix}${entry.id}`, { title: entry.title, summary: describe(entry[summaryKey]), category: entry.tech || family, family });
    }
  }
  const registry = reader.read('frontend/src/app/shared/guides/guide.registry.ts');
  if (registry !== null) {
    for (const [base, name] of Object.entries(GUIDE_REGISTRIES)) {
      const array = exportedArray(registry, 'guide.registry.ts', name);
      for (const element of array?.elements ?? []) {
        if (!ts.isObjectLiteralExpression(element)) continue;
        const seo = readObjectProperty(element, 'seo');
        set(`/guides/${base}/${readStringProperty(element, 'slug')}`, {
          title: readStringProperty(element, 'title'),
          summary: readStringProperty(element, 'summary') || (seo ? readStringProperty(seo, 'description') : ''),
          category: 'guides', family: 'guide',
        });
      }
    }
  }
  const research = reader.read('frontend/src/app/features/research/research-reports.ts');
  if (research !== null) {
    for (const literal of objectLiterals(research, 'research-reports.ts')) {
      const route = readStringProperty(literal, 'route');
      if (route) set(route, { title: readStringProperty(literal, 'title'), summary: readStringProperty(literal, 'description'), category: 'research', family: 'research' });
    }
  }
  const brands = reader.read('frontend/src/app/shared/company-branding.ts');
  const labels = new Map();
  if (brands !== null) {
    for (const literal of objectLiterals(brands, 'company-branding.ts')) {
      const slug = readStringProperty(literal, 'slug');
      const label = readStringProperty(literal, 'label');
      if (slug && label) labels.set(slug, label);
    }
  }
  const routes = reader.read('frontend/src/app/app.routes.ts');
  const seo = routes === null ? new Map() : routeSeo(routes, 'app.routes.ts');
  for (const [route, entry] of seo) {
    if (route.startsWith('/guides/')) set(route, { ...entry, category: 'guides', family: 'guide' });
    else if (route === '/tools/cv') set(route, { ...entry, category: 'tools', family: 'tool' });
    else if (HUB_ROUTE.test(route)) set(route, { ...entry, category: 'interview-questions', family: 'hub' });
  }
  meta.company = (slug) => {
    const label = labels.get(slug) || titleCase(slug);
    return {
      title: `${label} frontend interview guide: process, rounds and questions`,
      summary: `How ${label} interviews frontend engineers: the rounds in order, what each one checks, and the questions and practice that match the loop.`,
      category: 'companies', family: 'company',
    };
  };
  return meta;
}

/** Feed entries for the dated public routes of the sitemap report, newest first. */
export function buildFeedEntries(report, meta) {
  const entries = [];
  for (const [route, dates] of Object.entries(report.routes)) {
    if (!dates?.lastmod) continue;
    const company = route.match(/^\/companies\/([^/]+)\/preview$/);
    const page = company ? meta.company?.(company[1]) : meta.get(route);
    if (!page?.title) continue;
    entries.push({ route, lastmod: dates.lastmod, title: plainText(page.title, 200), summary: plainText(page.summary),
      category: page.category, family: page.family });
  }
  return entries.sort((a, b) => b.lastmod.localeCompare(a.lastmod) || a.route.localeCompare(b.route));
}

export function buildAtomFeed(entries, { name, title, subtitle, baseUrl = SITE }) {
  if (!entries.length) throw new Error(`Refusing to write an empty feed: ${name}`);
  const base = new URL(baseUrl);
  if (!['http:', 'https:'].includes(base.protocol) || base.pathname !== '/' || base.search || base.hash) {
    throw new Error('FEED_BASE_URL must be an HTTP(S) origin.');
  }
  const stamp = (day) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || new Date(day).toISOString().slice(0, 10) !== day) throw new Error(`Invalid lastmod ${day}`);
    return `${day}T00:00:00Z`;
  };
  const updated = entries.map((entry) => entry.lastmod).sort().at(-1);
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<feed xmlns="http://www.w3.org/2005/Atom">',
    `  <title>${escapeXml(title)}</title>`, `  <subtitle>${escapeXml(subtitle)}</subtitle>`,
    `  <link rel="alternate" type="text/html" href="${escapeXml(base.origin)}/"/>`,
    `  <link rel="self" type="application/atom+xml" href="${escapeXml(`${base.origin}/${name}`)}"/>`,
    `  <link rel="hub" href="${HUB}"/>`, `  <id>${escapeXml(`${base.origin}/${name}`)}</id>`,
    `  <updated>${stamp(updated)}</updated>`, `  <logo>${escapeXml(LOGO)}</logo>`,
    '  <author><name>FrontendAtlas</name><uri>' + escapeXml(base.origin) + '/</uri></author>',
    '  <generator uri="https://github.com/MuslumYilmaz">FrontendAtlas feed generator</generator>'];
  for (const entry of entries) {
    if (!entry.route.startsWith('/') || /[?#]|\/\//.test(entry.route) || (entry.route.length > 1 && entry.route.endsWith('/'))) {
      throw new Error(`Non-canonical feed route: ${entry.route}`);
    }
    const url = base.origin + entry.route;
    lines.push('  <entry>', `    <title>${escapeXml(entry.title)}</title>`,
      `    <link rel="alternate" type="text/html" href="${escapeXml(url)}"/>`, `    <id>${escapeXml(url)}</id>`,
      `    <updated>${stamp(entry.lastmod)}</updated>`);
    if (entry.summary) lines.push(`    <summary>${escapeXml(entry.summary)}</summary>`);
    if (entry.category) lines.push(`    <category term="${escapeXml(entry.category)}"/>`);
    lines.push('  </entry>');
  }
  lines.push('</feed>');
  return `${lines.join('\n')}\n`;
}

export function buildFeedFiles(report, meta, { baseUrl = SITE } = {}) {
  const entries = buildFeedEntries(report, meta);
  const files = new Map();
  for (const [name, feed] of Object.entries(FEEDS)) {
    const selected = entries.filter((entry) => feed.select(entry)).slice(0, feed.limit);
    files.set(name, buildAtomFeed(selected, { name, title: feed.title, subtitle: feed.subtitle, baseUrl }));
  }
  return files;
}

export function diskReader(root = repoRoot) {
  const abs = (file) => path.join(root, file);
  return {
    read: (file) => (fs.existsSync(abs(file)) ? fs.readFileSync(abs(file), 'utf8') : null),
    list: (prefix) => {
      const dir = abs(prefix);
      if (!fs.existsSync(dir)) return [];
      return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => path.relative(root, path.join(entry.parentPath ?? entry.path, entry.name)).split(path.sep).join('/'));
    },
  };
}

export async function generateFeeds({ check = false, strict = strictSeoEnvironment() } = {}) {
  const report = fs.existsSync(seoDatesReportPath)
    ? JSON.parse(fs.readFileSync(seoDatesReportPath, 'utf8'))
    : await generateContentDates({ check, strict });
  const files = buildFeedFiles(report, collectPageMeta(diskReader()), { baseUrl: process.env.SITEMAP_BASE_URL || SITE });
  verifyOrWriteFiles(new Map([...files].map(([name, xml]) => [path.join(feedsDir, name), xml])), { check });
  const counts = [...files].map(([name, xml]) => `${name} ${(xml.match(/<entry>/g) || []).length}`).join(', ');
  console.log(`[feeds] ${check ? 'check passed' : 'generated'}: ${counts}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  generateFeeds({ check: process.argv.includes('--check'), strict: process.argv.includes('--strict') || strictSeoEnvironment() })
    .catch((error) => { console.error(`[feeds] ${error.message}`); process.exitCode = 1; });
}
