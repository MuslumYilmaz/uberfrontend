#!/usr/bin/env node
/**
 * Generates cdn/questions/task-evidence.json: what a coding task's page can say about the companies that tag it
 * without the catalog's solution content. Per task: how many checks run and the first check's name, the solution
 * approach titles, and for every tagged company the public reports behind it (the task's own sources plus the
 * candidate accounts behind the guide rows that practise this task at that company), the round those rows name, the
 * follow-up guide's title and the size of the company's question set. The first company listed is the one a visitor
 * sees open: the first tag with a public report, else the first tag; the rest keep tag order. Tags stay the source of truth: a guide
 * row that practises a task at a company the task does not tag is counted in a warning, never in the file. A Premium
 * task no company tags still gets a record with no company, so its lock page can name its checks and approaches. Run
 * with --check in the lint chain to fail on drift.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { REGISTRY_AUTHORED_COMPANIES } from './authored-companies.mjs';
import { loadTsModule } from './load-ts-module.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..');
const previewsRoot = path.resolve(here, '..', 'src', 'app', 'shared', 'company-previews');
const inlineRoot = path.resolve(here, '..', 'src', 'app', 'features', 'company', 'company-preview');
/** The guides the preview renders from its own branch, with the export that holds their prompts. */
const INLINE_PROMPTS = { google: 'GOOGLE_PRACTICE_PROMPTS', netflix: 'NETFLIX_PRACTICE_PROMPTS', openai: 'OPENAI_PRACTICE_PROMPTS' };
export const TASK_EVIDENCE_RELATIVE_PATH = path.join('questions', 'task-evidence.json');
const TECHS = ['javascript', 'react', 'angular', 'vue', 'css', 'html'];
/** The task page names a task's checks and approaches with this same module, so the file and the page agree. */
const { checkNames, approachTitles } = loadTsModule(path.resolve(here, '..', 'src', 'app', 'core', 'utils', 'check-names.util.ts'));
// A competing prep site's account reaches the strip under a neutral name; the question file keeps the site's own.
const { neutralizeUnlinkedSource } = loadTsModule(path.resolve(here, '..', 'src', 'app', 'core', 'utils', 'unlinked-source-names.ts'));
export { approachTitles, checkNames };
const HTTPS_RE = /^https:\/\//i;
const DATE_RE = /^\d{4}-\d{2}(?:-\d{2})?$/;

const slugOf = (value) => String(value ?? '').trim().toLowerCase();

function readJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

/** Every coding task with its tech, in catalog order. */
export function readCodingCatalog(cdnRoot = path.join(repoRoot, 'cdn')) {
  const tasks = [];
  for (const tech of TECHS) {
    const list = readJsonIfExists(path.join(cdnRoot, 'questions', tech, 'coding.json'));
    for (const entry of Array.isArray(list) ? list : []) {
      if (entry && typeof entry.id === 'string') tasks.push({ tech, entry });
    }
  }
  return tasks;
}

/** Each guide's practice prompt titles by prompt id: authored guides from their content modules, inline guides from theirs. */
export function readAnswerGuideTitles(slugs = REGISTRY_AUTHORED_COMPANIES, inline = INLINE_PROMPTS) {
  const titles = new Map();
  const collect = (slug, prompts) => titles.set(slug, new Map(prompts.map((prompt) => [prompt.id, String(prompt.title ?? '').trim()])));
  for (const slug of slugs) {
    const content = loadTsModule(path.join(previewsRoot, `${slug}-preview-content.ts`));
    const preview = Object.values(content).find((value) => value && typeof value === 'object' && value.slug === slug && value.prompts);
    if (!preview) throw new Error(`[gen-task-evidence] ${slug}-preview-content.ts exports no preview for ${slug}.`);
    collect(slug, preview.prompts.items);
  }
  for (const [slug, name] of Object.entries(inline)) {
    const prompts = loadTsModule(path.join(inlineRoot, `${slug}-preview-content.ts`))[name];
    if (!Array.isArray(prompts)) throw new Error(`[gen-task-evidence] ${slug}-preview-content.ts exports no ${name}.`);
    collect(slug, prompts);
  }
  return titles;
}

/** A candidate's account of a loop, as the guides count them: not a question bank, a press report or an official page. */
const isAccount = (source) => source?.kind === 'report' && !source.reportForm && DATE_RE.test(String(source.date ?? ''));

/** The guide rows that practise a catalog task, by its route: the company, the round, the follow-up guide and the row's accounts. */
function guideRowsByRoute(processes) {
  const rows = new Map();
  for (const [slug, process] of Object.entries(processes)) {
    for (const question of process.questions ?? []) {
      const route = question.practice?.path;
      if (!route) continue;
      const list = rows.get(route) ?? [];
      list.push({
        slug,
        round: question.round ?? null,
        answerGuide: question.answerGuide ?? null,
        accounts: (question.sources ?? []).filter(isAccount),
      });
      rows.set(route, list);
    }
  }
  return rows;
}

/** A task's own source as the file carries it, or null when it lacks a label, an https link or a dated month. */
function normalizeSource(source) {
  if (!source || typeof source !== 'object') return null;
  const label = String(source.label ?? '').trim();
  const url = String(source.url ?? '').trim();
  const date = String(source.date ?? '').trim();
  if (!label || !HTTPS_RE.test(url) || !DATE_RE.test(date)) return null;
  const note = String(source.note ?? '').trim();
  return {
    company: slugOf(source.company),
    report: neutralizeUnlinkedSource({ label, url, publisher: String(source.publisher ?? '').trim() || label, date, ...(note ? { note } : {}) }),
  };
}

const newestAccount = (row) => row.accounts.map((account) => account.date).sort().at(-1) ?? '';

/**
 * One tagged company: its reports newest first (the task's sources, then the guide rows' accounts the sources do not
 * already link), the round and follow-up guide from the newest row that names them, and its question set's size.
 */
function companyEvidence(slug, sources, rows, guideTitles, questionLists) {
  const reports = [];
  const seen = new Set();
  const push = (report) => {
    if (seen.has(report.url)) return;
    seen.add(report.url);
    reports.push(report);
  };
  for (const source of sources) push(source.report);
  const byNewest = [...rows].sort((a, b) => newestAccount(b).localeCompare(newestAccount(a)));
  for (const row of byNewest) {
    for (const account of row.accounts) push({ label: account.label, url: account.url, publisher: account.label, date: account.date });
  }
  reports.sort((a, b) => b.date.localeCompare(a.date));
  const round = byNewest.find((row) => row.round)?.round ?? null;
  const guideRow = byNewest.find((row) => row.answerGuide);
  let followUp = null;
  if (guideRow) {
    const title = guideTitles.get(slug)?.get(guideRow.answerGuide);
    if (!title) throw new Error(`[gen-task-evidence] ${slug}: the guide has no practice prompt "${guideRow.answerGuide}".`);
    followUp = { id: guideRow.answerGuide, title };
  }
  const total = questionLists?.companies?.[slug]?.total;
  return {
    slug,
    reports,
    ...(round ? { round } : {}),
    ...(followUp ? { followUp } : {}),
    ...(Number.isInteger(total) && total > 0 ? { set: { total } } : {}),
  };
}

export function buildTaskEvidence({ catalog, processes, questionLists, guideTitles }) {
  const rowsByRoute = guideRowsByRoute(processes);
  const tasks = {};
  const warnings = { untaggedSources: [], untaggedRows: [], noReports: [] };
  for (const { tech, entry } of catalog) {
    const route = `/${tech}/coding/${entry.id}`;
    const tags = [...new Set((Array.isArray(entry.companies) ? entry.companies : []).map(slugOf).filter(Boolean))];
    const sources = (Array.isArray(entry.sources) ? entry.sources : []).map(normalizeSource).filter(Boolean);
    const rows = rowsByRoute.get(route) ?? [];
    const names = checkNames(entry);
    const approaches = approachTitles(entry);
    const facts = { ...(names.length ? { checks: { count: names.length, first: names[0] } } : {}), ...(approaches.length ? { approaches } : {}) };
    if (!tags.length) {
      if (sources.length) warnings.untaggedSources.push(`${route}: ${sources.length} source(s) but no company tag`);
      for (const row of rows) warnings.untaggedRows.push(`${route}: ${row.slug}`);
      // A locked page never reads the solution block, so an untagged Premium task gets its facts from the file.
      if (entry.access === 'premium') tasks[`${tech}/${entry.id}`] = { ...facts, companies: [], reportCount: 0 };
      continue;
    }
    for (const source of sources) {
      if (!source.company) warnings.untaggedSources.push(`${route}: "${source.report.label}" names no company`);
      else if (!tags.includes(source.company)) warnings.untaggedSources.push(`${route}: source for ${source.company}, which the task does not tag`);
    }
    for (const row of rows) if (!tags.includes(row.slug)) warnings.untaggedRows.push(`${route}: ${row.slug}`);
    const companies = tags.map((slug) => companyEvidence(
      slug,
      sources.filter((source) => source.company === slug),
      rows.filter((row) => row.slug === slug),
      guideTitles,
      questionLists,
    ));
    // A visitor sees the first company open; a tag nobody reported makes a poor first taste, so a reported one leads.
    const openIndex = companies.findIndex((company) => company.reports.length > 0);
    if (openIndex > 0) companies.unshift(...companies.splice(openIndex, 1));
    const urls = new Set(companies.flatMap((company) => company.reports.map((report) => report.url)));
    const months = companies.flatMap((company) => company.reports.map((report) => report.date.slice(0, 7))).sort();
    if (!urls.size) warnings.noReports.push(route);
    tasks[`${tech}/${entry.id}`] = {
      ...facts,
      companies,
      reportCount: urls.size,
      ...(months.length ? { range: { from: months[0], to: months[months.length - 1] } } : {}),
    };
  }
  return { payload: { schemaVersion: 1, tasks }, warnings };
}

export function renderTaskEvidence({ schemaVersion, tasks }) {
  const records = Object.entries(tasks).map(([key, task]) => `    ${JSON.stringify(key)}: ${JSON.stringify(task)}`);
  return `{\n  "schemaVersion": ${schemaVersion},\n  "tasks": {\n${records.join(',\n')}\n  }\n}\n`;
}

export function buildFromRepo(cdnRoot = path.join(repoRoot, 'cdn')) {
  const { COMPANY_INTERVIEW_PROCESSES } = loadTsModule(path.join(previewsRoot, 'company-interview-processes.ts'));
  const questionLists = readJsonIfExists(path.join(cdnRoot, 'questions', 'company-question-lists.json'));
  if (!questionLists) throw new Error('[gen-task-evidence] cdn/questions/company-question-lists.json is missing; run gen-company-question-lists.mjs first.');
  return buildTaskEvidence({
    catalog: readCodingCatalog(cdnRoot),
    processes: COMPANY_INTERVIEW_PROCESSES,
    questionLists,
    guideTitles: readAnswerGuideTitles(),
  });
}

function printWarnings(warnings, verbose) {
  for (const line of warnings.untaggedSources) console.warn(`[gen-task-evidence] source without a matching tag: ${line}`);
  if (warnings.untaggedRows.length) {
    const tasks = new Set(warnings.untaggedRows.map((line) => line.split(':')[0])).size;
    console.warn(`[gen-task-evidence] ${warnings.untaggedRows.length} guide row(s) practise ${tasks} task(s) at a company the task does not tag; left out${verbose ? ':' : ' (--verbose lists them).'}`);
    if (verbose) for (const line of warnings.untaggedRows) console.warn(`  - ${line}`);
  }
  if (warnings.noReports.length) {
    console.warn(`[gen-task-evidence] ${warnings.noReports.length} tagged task(s) have no public report; their pages show the tags only${verbose ? ':' : ' (--verbose lists them).'}`);
    if (verbose) for (const line of warnings.noReports) console.warn(`  - ${line}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const check = process.argv.includes('--check');
  const verbose = process.argv.includes('--verbose');
  const outputPath = path.join(repoRoot, 'cdn', TASK_EVIDENCE_RELATIVE_PATH);
  const { payload, warnings } = buildFromRepo();
  const next = renderTaskEvidence(payload);
  const current = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, 'utf8') : '';
  if (check) {
    if (current !== next) {
      console.error(`[gen-task-evidence] ${path.relative(repoRoot, outputPath)} is stale; run \`node scripts/gen-task-evidence.mjs\`.`);
      process.exit(1);
    }
    console.log('[gen-task-evidence] task-evidence.json is current.');
  } else {
    fs.writeFileSync(outputPath, next);
    const tasks = Object.values(payload.tasks);
    const reports = tasks.reduce((sum, task) => sum + task.reportCount, 0);
    console.log(`[gen-task-evidence] wrote ${path.relative(repoRoot, outputPath)} (${tasks.length} tagged tasks, ${reports} public reports, ${Math.round(next.length / 1024)} KB).`);
    printWarnings(warnings, verbose);
  }
}
