import type { TaskEvidence, TaskEvidenceCompany, TaskEvidenceIndex, TaskEvidenceReport } from '../models/task-evidence.model';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HTTPS_RE = /^https:\/\//i;
const DATE_RE = /^(\d{4})-(\d{2})(?:-\d{2})?$/;
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

export function emptyTaskEvidenceIndex(): TaskEvidenceIndex {
  return { schemaVersion: 1, tasks: {} };
}

/** The index key of a coding task, as the generator writes it. */
export function taskEvidenceKey(tech: string, id: string): string {
  return `${String(tech || '').trim().toLowerCase()}/${String(id || '').trim()}`;
}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

function normalizeReport(value: unknown): TaskEvidenceReport | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const label = text(record['label']);
  const url = text(record['url']);
  const date = text(record['date']);
  if (!label || !HTTPS_RE.test(url) || !DATE_RE.test(date)) return null;
  const note = text(record['note']);
  return { label, url, publisher: text(record['publisher']) || label, date, ...(note ? { note } : {}) };
}

function normalizeCompany(value: unknown): TaskEvidenceCompany | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const slug = text(record['slug']).toLowerCase();
  if (!SLUG_RE.test(slug)) return null;
  const reports = Array.isArray(record['reports'])
    ? record['reports'].map(normalizeReport).filter((report): report is TaskEvidenceReport => !!report)
    : [];
  const round = text(record['round']);
  const followUp = record['followUp'] && typeof record['followUp'] === 'object' ? record['followUp'] as Record<string, unknown> : null;
  const followUpId = followUp ? text(followUp['id']) : '';
  const followUpTitle = followUp ? text(followUp['title']) : '';
  const set = record['set'] && typeof record['set'] === 'object' ? record['set'] as Record<string, unknown> : null;
  const total = set && typeof set['total'] === 'number' && Number.isInteger(set['total']) && set['total'] > 0 ? set['total'] : 0;
  return {
    slug,
    reports,
    ...(round ? { round } : {}),
    ...(followUpId && followUpTitle ? { followUp: { id: followUpId, title: followUpTitle } } : {}),
    ...(total ? { set: { total } } : {}),
  };
}

/** Keeps a well-formed record only. A record may name no company: a Premium task no company tags keeps its facts. */
export function normalizeTaskEvidence(value: unknown): TaskEvidence | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record['companies'])) return null;
  const companies = record['companies'].map(normalizeCompany).filter((company): company is TaskEvidenceCompany => !!company);
  const checks = record['checks'] && typeof record['checks'] === 'object' ? record['checks'] as Record<string, unknown> : null;
  const checkCount = checks && typeof checks['count'] === 'number' && checks['count'] > 0 ? Math.floor(checks['count']) : 0;
  const firstCheck = checks ? text(checks['first']) : '';
  const approaches = Array.isArray(record['approaches']) ? record['approaches'].map(text).filter(Boolean) : [];
  const range = record['range'] && typeof record['range'] === 'object' ? record['range'] as Record<string, unknown> : null;
  const from = range ? text(range['from']) : '';
  const to = range ? text(range['to']) : '';
  const reportCount = typeof record['reportCount'] === 'number' && record['reportCount'] >= 0
    ? Math.floor(record['reportCount'])
    : new Set(companies.flatMap((company) => company.reports.map((report) => report.url))).size;
  return {
    ...(checkCount && firstCheck ? { checks: { count: checkCount, first: firstCheck } } : {}),
    ...(approaches.length ? { approaches } : {}),
    companies,
    reportCount,
    ...(DATE_RE.test(from) && DATE_RE.test(to) ? { range: { from, to } } : {}),
  };
}

/** Keeps well-formed records only; a broken file degrades to an empty index instead of breaking the page. */
export function normalizeTaskEvidenceIndex(raw: unknown): TaskEvidenceIndex {
  if (!raw || typeof raw !== 'object') return emptyTaskEvidenceIndex();
  const tasks = (raw as Record<string, unknown>)['tasks'];
  if (!tasks || typeof tasks !== 'object') return emptyTaskEvidenceIndex();
  const out: Record<string, TaskEvidence> = {};
  for (const [key, value] of Object.entries(tasks as Record<string, unknown>)) {
    const evidence = normalizeTaskEvidence(value);
    if (evidence) out[key] = evidence;
  }
  return { schemaVersion: 1, tasks: out };
}

/** "2024-11" and "2024-11-03" become "Nov 2024"; anything else is empty. */
export function formatReportMonth(date: string | null | undefined): string {
  const match = DATE_RE.exec((date || '').trim());
  if (!match) return '';
  const month = Number(match[2]);
  if (month < 1 || month > 12) return '';
  return `${SHORT_MONTHS[month - 1]} ${match[1]}`;
}

/** "2019 to May 2026" across years, "Jul to Nov 2024" within one, "May 2026" for a single month. */
export function formatReportRange(range: { from: string; to: string } | null | undefined): string {
  if (!range) return '';
  const from = DATE_RE.exec(range.from.trim());
  const to = DATE_RE.exec(range.to.trim());
  if (!from || !to) return '';
  const toLabel = formatReportMonth(range.to);
  if (!toLabel) return '';
  if (from[1] !== to[1]) return `${from[1]} to ${toLabel}`;
  if (from[2] === to[2]) return toLabel;
  const fromMonth = Number(from[2]);
  if (fromMonth < 1 || fromMonth > 12) return toLabel;
  return `${SHORT_MONTHS[fromMonth - 1]} to ${toLabel}`;
}

/** "four" up to ten, digits beyond, as running prose counts things. */
export function numberWord(count: number): string {
  return Number.isInteger(count) && count >= 0 && count <= 10 ? NUMBER_WORDS[count] : String(count);
}

/** "Google", "Google and Netflix", "Google, Netflix and Waymo". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
