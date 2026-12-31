#!/usr/bin/env node
/**
 * A company guide must not date its evidence with years its own list has outgrown. Questions join a guide after its
 * text is written, so "accounts from 2020 to 2025" can stand above a list whose newest question is from 2026. The page
 * counts its reports through tokens (lint-company-counts.mjs) but has none for years, so this lint reads the ranges
 * written by hand and fails when one ends before the year of the newest account the page cites:
 *   - a chip, "{#reports} public reports, 2019–2025", which must also start no later than the oldest account,
 *   - a sentence that opens on the accounts as a whole, "Frontend accounts from 2020 to 2025 describe …", and
 *   - a sentence that says where the page's questions or accounts come from, "They come from posts … between 2020 and 2025".
 * A sentence about frontend accounts is held to the newest account of a frontend role.
 *
 * Any other sentence keeps its own years, because it says which part of the evidence it means: "four accounts from 2022
 * to 2024", "most accounts are from 2019 to 2022", "Singapore loops from 2020 to 2022". So a failing sentence has two
 * fixes: bring it up to date with the newer accounts, or say which accounts it is about.
 *
 * A range that ends later than the dated accounts passes: a guide's own sources list can hold a source without a date.
 *
 * Usage: node scripts/lint-company-years.mjs [slug ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadTsModule } from './load-ts-module.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SHARED_ROOT = path.resolve(here, '../src/app/shared/company-previews');
/** Google, Netflix and OpenAI keep their text beside the component. */
const PREVIEW_ROOT = path.resolve(here, '../src/app/features/company/company-preview');

/**
 * Guides whose text was already behind their list when this lint was added, on 2026-12-31. They warn instead of failing
 * until their text is re-read against the newer accounts. A guide leaves this list in the commit that fixes it: an entry
 * with nothing left to report fails the lint. Do not add a guide here to get a new question in.
 */
export const KNOWN_STALE = new Set(['amazon', 'booking-com', 'bytedance', 'servicenow', 'shopee', 'spotify', 'tesla']);

const MONTH = '(?:(?:January|February|March|April|May|June|July|August|September|October|November|December)\\s+)?';
const YEAR = '(20[0-9]{2})';
/** "from 2020 to 2025", "between January 2020 and May 2025", "dated 2020 to 2025"; "from 2020 and 2022" names two years. */
const RANGE = `(?:(?:from|dated|dated from)\\s+${MONTH}${YEAR}\\s+to|(?:dated\\s+)?between\\s+${MONTH}${YEAR}\\s+and)\\s+${MONTH}${YEAR}\\b`;
const FRONTEND = '(?:front[ -]?end(?:\\s+and\\s+UI)?)';

/** The fields that introduce the page or its process table. Elsewhere a round, a question or a heading sets the scope. */
const OVERVIEW = /^(?:description|hero\.subtitle|intro\[\d+\]|process\.summary)$/;
/**
 * The sentence opens on the accounts, with nothing before them but words that mean all of them: "Accounts from …",
 * "Frontend candidates’ accounts from …", "ServiceNow frontend accounts from …".
 */
const opening = (company) => new RegExp(
  `^(?:How\\s+)?(?:The\\s+|These\\s+)?(?:(?:public|${company}|${FRONTEND})\\s+){0,3}(?:candidates['’]\\s+)?(?:accounts|reports|posts|reviews|loops|candidates)(?:\\s+posted)?,?\\s+${RANGE}`,
  'i',
);
/** The sentence says where the questions or the accounts of this page come from. */
const PROVENANCE = new RegExp([
  '^(?:The\\s+questions(?:\\s+and\\s+rounds)?|The\\s+rounds\\s+and\\s+questions|The\\s+accounts|These\\s+(?:questions|accounts)|They)\\s+(?:all\\s+)?(?:come|are)\\b',
  '\\b(?:loops|questions|accounts)\\s+on\\s+this\\s+page\\s+come\\s+from\\b',
  '^(?:No\\.\\s+)?From\\s+candidates[\'’]\\s+(?:own\\s+)?posts\\b',
  '^Candidates\\s+posted\\s+these\\b',
].join('|'), 'i');
const CHIP = /(20[0-9]{2})\s*[–-]\s*(20[0-9]{2})/;

/**
 * Every account the page cites: a candidate's own report with a date. A question bank, a press report and a plan written
 * before the interview ("Blind (plan)") are not one.
 */
export function datedAccounts(process) {
  const cited = [
    ...process.variants.flatMap((variant) => variant.stages.flatMap((stage) => stage.sources)),
    ...(process.questions ?? []).flatMap((question) => question.sources),
    ...(process.behaviouralQuestions ?? []).flatMap((question) => question.sources),
  ];
  const accounts = cited.filter((source) => source.kind === 'report' && !source.reportForm && !/\(plan\)/.test(source.label) && /^20[0-9]{2}/.test(source.date));
  return [...new Map(accounts.map((source) => [source.url, source])).values()];
}

const yearOf = (source) => Number(source.date.slice(0, 4));

/** An account of a frontend role, by the role it gives or the one its address holds. */
export function isFrontendAccount(source) {
  return /front[ -]?end|\bUI\b|\bweb\b|\bFEE\b/i.test(source.role ?? '') || /front-?end|[/-]ui-|[/-]web-/i.test(source.url);
}

/** A text's sentences. A colon and a semicolon start a new one, since either side can carry its own range. */
const sentences = (text) => text.split(/(?<=[.!?:;])\s+/);

/**
 * The ranges in a field that speak for the evidence as a whole, as { sentence, to, frontend }. An overview that also
 * names a later year has set the range apart from its newer accounts, so its opening range is one part of the story.
 */
export function wholeRanges(field, text, slug = '') {
  const company = slug ? slug.replace(/-/g, '[ .&-]?') : '[^\\s\\S]';
  const found = [];
  for (const sentence of sentences(text)) {
    const provenance = PROVENANCE.test(sentence);
    const match = provenance
      ? new RegExp(`\\b${RANGE}`, 'i').exec(sentence)
      : OVERVIEW.test(field) ? opening(company).exec(sentence) : null;
    if (!match) continue;
    const to = Number(match[3]);
    const later = [...text.replace(sentence, '').matchAll(/\b20[0-9]{2}\b/g)].some(([year]) => Number(year) > to);
    if (!provenance && later) continue;
    found.push({ sentence, to, frontend: new RegExp(FRONTEND, 'i').test(sentence.slice(0, match.index + match[0].length)) });
  }
  return found;
}

const SKIPPED_FIELDS = new Set(['url', 'path', 'id', 'slug', 'fragment', 'canonicalPath', 'src']);

/** Every string a guide renders with the field it sits in; a source row's note speaks of that source alone. */
function guideStrings(value, field = '') {
  if (typeof value === 'string') return [{ field, text: value }];
  if (Array.isArray(value)) return value.flatMap((item, index) => guideStrings(item, `${field}[${index}]`));
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value)
    .filter(([key]) => !SKIPPED_FIELDS.has(key) && !(field === 'sources' && key === 'items'))
    .flatMap(([key, item]) => guideStrings(item, field ? `${field}.${key}` : key));
}

/** Errors for one guide, as "[field] message" strings; empty when no range is behind the page's accounts. */
export function checkYears(guide, process, slug = '') {
  const accounts = datedAccounts(process);
  if (!accounts.length) return [];
  const newest = Math.max(...accounts.map(yearOf));
  const oldest = Math.min(...accounts.map(yearOf));
  const frontendYears = accounts.filter(isFrontendAccount).map(yearOf);
  const newestFrontend = frontendYears.length ? Math.max(...frontendYears) : newest;
  const errors = [];

  for (const [index, chip] of (guide?.hero?.chips ?? []).entries()) {
    const match = CHIP.exec(chip);
    if (!match) continue;
    const [from, to] = [Number(match[1]), Number(match[2])];
    if (to < newest) errors.push(`[hero.chips[${index}]] ends in ${to}, but the page cites an account from ${newest}`);
    // Only a chip that counts every report speaks for the oldest one too; "Reported 2019–2026" dates the questions.
    if (/\{#?reports\}/.test(chip) && from > oldest) errors.push(`[hero.chips[${index}]] starts in ${from}, but the page cites an account from ${oldest}`);
  }

  const texts = [
    ...guideStrings(guide ?? {}).filter(({ field }) => !field.startsWith('hero.chips')),
    { field: 'process.summary', text: process.summary },
    { field: 'process.caveat', text: process.caveat },
  ];
  for (const { field, text } of texts) {
    for (const { sentence, to, frontend } of wholeRanges(field, text, slug)) {
      const limit = frontend ? newestFrontend : newest;
      if (to >= limit) continue;
      const start = sentence.length > 110 ? `${sentence.slice(0, 107).trimEnd()}…` : sentence;
      errors.push(`[${field}] "${start}" ends in ${to}, but the page cites ${frontend ? 'a frontend account' : 'an account'} from ${limit}`);
    }
  }
  return errors;
}

/** Every guide's text by slug: the authored modules, the editorial notes and the three guides beside the component. */
function loadGuides(cache) {
  const guides = new Map();
  for (const root of [SHARED_ROOT, PREVIEW_ROOT]) {
    for (const file of fs.readdirSync(root).filter((name) => name.endsWith('-preview-content.ts')).sort()) {
      const exported = Object.values(loadTsModule(path.join(root, file), cache));
      const slug = file.replace('-preview-content.ts', '');
      guides.set(slug, exported.find((value) => value?.slug === slug) ?? Object.assign({}, ...exported.map((value, index) => ({ [`export${index}`]: value }))));
    }
  }
  const notes = Object.values(loadTsModule(path.join(SHARED_ROOT, 'company-editorial-notes.ts'), cache))
    .find((value) => value && typeof value === 'object' && Object.values(value).some((entry) => entry?.h1));
  for (const [slug, entry] of Object.entries(notes ?? {})) guides.set(slug, entry);
  return guides;
}

export function lintCompanyYears(only = []) {
  const cache = new Map();
  const { COMPANY_INTERVIEW_PROCESSES } = loadTsModule(path.join(SHARED_ROOT, 'company-interview-processes.ts'), cache);
  const guides = loadGuides(cache);
  const failures = [];
  const warnings = [];
  let checked = 0;
  for (const [slug, process] of Object.entries(COMPANY_INTERVIEW_PROCESSES)) {
    if (only.length && !only.includes(slug)) continue;
    checked += 1;
    const errors = checkYears(guides.get(slug) ?? null, process, slug).map((error) => `${slug} ${error}`);
    if (!KNOWN_STALE.has(slug)) failures.push(...errors);
    else if (errors.length) warnings.push(...errors);
    else failures.push(`${slug} is up to date: remove it from KNOWN_STALE in lint-company-years.mjs`);
  }
  return { checked, failures, warnings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const only = process.argv.slice(2);
  const { checked, failures, warnings } = lintCompanyYears(only);
  const known = [...new Set(warnings.map((warning) => warning.split(' ')[0]))];
  // The hook runs this on every push, so known guides take one line; naming a guide lists what it has left to fix.
  if (only.length) for (const warning of warnings) console.warn(`[lint-company-years] known: ${warning}`);
  else if (known.length) console.warn(`[lint-company-years] ${known.length} known guides are still behind their list: ${known.join(', ')}. Name one to see its lines.`);
  for (const failure of failures) console.error(`[lint-company-years] ${failure}`);
  if (failures.length) {
    console.error(`[lint-company-years] ${failures.length} problem(s) in ${checked} guides. Re-read the text against the newer accounts, or say which accounts the sentence is about.`);
    process.exit(1);
  }
  console.log(`[lint-company-years] ${checked - known.length} of ${checked} guides date their evidence up to its newest account.`);
}
