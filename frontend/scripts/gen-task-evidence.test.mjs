import assert from 'node:assert/strict';
import test from 'node:test';
import { approachTitles, buildFromRepo, buildTaskEvidence, checkNames, readCodingCatalog, renderTaskEvidence } from './gen-task-evidence.mjs';

const account = (url, date, label = 'Blind') => ({ label, url, kind: 'report', date });
const BANK = { label: 'Aced question bank', url: 'https://www.aced.io/guides/acme/questions', kind: 'report', date: '2026-10', reportForm: 'question-bank' };
const OFFICIAL = { label: 'Acme careers', url: 'https://acme.example/careers', kind: 'official', date: '2026-10' };

const debounceTests = [
  "describe('debounce', () => {",
  "  test('does not call synchronously', async () => {});",
  '  it("runs the latest \'call\' only", () => {});',
  "  test(`keeps this`, () => {});",
  "  test('it\\'s fine with an escaped quote', () => {});",
  '});',
].join('\n');

const catalog = [
  {
    tech: 'javascript',
    entry: {
      id: 'js-debounce',
      companies: ['google', 'netflix', 'Apple'],
      sources: [
        { label: 'LeetCode Discuss: Google onsite, spring 2019', url: 'https://leetcode.com/discuss/post/1/', company: 'google', publisher: 'LeetCode Discuss', date: '2019-07', note: 'A Google onsite account.' },
        { label: 'Blind: Google thread, December 2020', url: 'https://www.teamblind.com/post/g', company: 'Google', publisher: 'Blind', date: '2020-12' },
        { label: 'Taro: Netflix senior frontend, 2024', url: 'https://www.jointaro.com/x', company: 'netflix', publisher: 'Taro', date: '2024-11', note: 'A Netflix account.' },
        { label: 'No link', url: 'http://insecure.example/', company: 'netflix', publisher: 'X', date: '2024-01' },
      ],
      tests: debounceTests,
      solutionBlock: { approaches: [{ title: 'Approach 1: Timeout-based debounce (canonical)' }, { title: 'Approach 2:Cancel and flush' }, { title: '   ' }] },
    },
  },
  {
    tech: 'react',
    entry: {
      id: 'react-search',
      companies: ['meta'],
      frameworkTests: [{ id: 'a', name: 'Shows results' }, { id: 'b', name: 'Debounces input' }],
      tests: "it('ignored when steps exist', () => {})",
    },
  },
  { tech: 'javascript', entry: { id: 'js-untagged', companies: [], sources: [{ label: 'x', url: 'https://x.example/1', company: 'uber', publisher: 'X', date: '2025-01' }], tests: "test('a', () => {})" } },
  { tech: 'javascript', entry: { id: 'js-tags-only', companies: ['apple'], tests: "test('a', () => {})" } },
  { tech: 'javascript', entry: { id: 'js-premium-untagged', access: 'premium', companies: [], tests: "test('returns a promise', () => {})", solutionBlock: { approaches: [{ title: 'Approach 1: Recursive walk' }] } } },
  {
    tech: 'javascript',
    entry: {
      id: 'js-open-fallback',
      companies: ['apple', 'netflix', 'meta'],
      sources: [{ label: 'Taro: Netflix', url: 'https://www.jointaro.com/y', company: 'netflix', publisher: 'Taro', date: '2025-02' }],
      tests: "test('a', () => {})",
    },
  },
];

const processes = {
  google: {
    questions: [
      { id: 'g-old', round: 'Phone screen', kind: 'JavaScript', topic: 't', question: 'q', sources: [account('https://www.teamblind.com/post/g', '2020-12')], practice: { label: 'Debounce', path: '/javascript/coding/js-debounce' } },
      { id: 'g-new', round: 'Onsite', kind: 'JavaScript', topic: 't', question: 'q', sources: [account('https://leetcode.com/discuss/post/9/', '2023-03', 'LeetCode Discuss'), BANK, OFFICIAL], practice: { label: 'Debounce', path: '/javascript/coding/js-debounce' }, answerGuide: 'debounce-cancel-flush' },
    ],
  },
  meta: {
    questions: [
      { id: 'm-1', round: 'Initial technical screen', kind: 'JavaScript', topic: 't', question: 'q', sources: [account('https://frontendlead.com/discuss/t/1', '2025-08', 'FrontendLead'), account('https://frontendlead.com/discuss/t/2', '2025-10', 'FrontendLead')], practice: { label: 'Search', path: '/react/coding/react-search' } },
    ],
  },
  agoda: {
    questions: [{ id: 'a-1', kind: 'JavaScript', topic: 't', question: 'q', sources: [account('https://www.teamblind.com/post/a', '2024-02')], practice: { label: 'Debounce', path: '/javascript/coding/js-debounce' } }],
  },
  apple: { questions: [] },
};

const questionLists = { companies: { google: { total: 35 }, netflix: { total: 17 }, meta: { total: 37 }, agoda: { total: 9 } } };
const guideTitles = new Map([['google', new Map([['debounce-cancel-flush', 'Implement debounce with cancel and flush']])]]);

const build = () => buildTaskEvidence({ catalog, processes, questionLists, guideTitles });

test('the first reported tag leads, the rest keep tag order; an unreported first tag only leads when no tag has a report', () => {
  const { payload } = build();
  assert.deepEqual(payload.tasks['javascript/js-open-fallback'].companies.map((company) => company.slug), ['netflix', 'apple', 'meta']);
  assert.deepEqual(payload.tasks['javascript/js-tags-only'].companies.map((company) => company.slug), ['apple']);
});

test('a tagged task lists its companies in tag order with their reports newest first, de-duplicated by link', () => {
  const { payload } = build();
  const task = payload.tasks['javascript/js-debounce'];
  assert.deepEqual(task.companies.map((company) => company.slug), ['google', 'netflix', 'apple']);
  const [google, netflix, apple] = task.companies;
  // The Blind thread is both a task source and the account behind a guide row: one report. The 2023 account comes from the row.
  assert.deepEqual(google.reports.map((report) => report.url), [
    'https://leetcode.com/discuss/post/9/',
    'https://www.teamblind.com/post/g',
    'https://leetcode.com/discuss/post/1/',
  ]);
  assert.deepEqual(google.reports[0], { label: 'LeetCode Discuss', url: 'https://leetcode.com/discuss/post/9/', publisher: 'LeetCode Discuss', date: '2023-03' });
  assert.equal(google.reports[2].note, 'A Google onsite account.');
  assert.equal(google.round, 'Onsite', 'the round comes from the row with the newest account');
  assert.deepEqual(google.followUp, { id: 'debounce-cancel-flush', title: 'Implement debounce with cancel and flush' });
  assert.deepEqual(google.set, { total: 35 });
  assert.deepEqual(netflix, { slug: 'netflix', reports: [{ label: 'Taro: Netflix senior frontend, 2024', url: 'https://www.jointaro.com/x', publisher: 'Taro', date: '2024-11', note: 'A Netflix account.' }], set: { total: 17 } });
  assert.deepEqual(apple, { slug: 'apple', reports: [] }, 'a tag with no report and no guide keeps only its slug');
  assert.equal(task.reportCount, 4);
  assert.deepEqual(task.range, { from: '2019-07', to: '2024-11' });
});

test('checks come from the tests string or the framework steps, approaches lose their numbering', () => {
  const { payload } = build();
  assert.deepEqual(payload.tasks['javascript/js-debounce'].checks, { count: 4, first: 'does not call synchronously' });
  assert.deepEqual(checkNames(catalog[0].entry), ['does not call synchronously', "runs the latest 'call' only", 'keeps this', "it's fine with an escaped quote"]);
  assert.deepEqual(payload.tasks['javascript/js-debounce'].approaches, ['Timeout-based debounce (canonical)', 'Cancel and flush']);
  const search = payload.tasks['react/react-search'];
  assert.deepEqual(search.checks, { count: 2, first: 'Shows results' });
  assert.equal('approaches' in search, false);
  assert.deepEqual(approachTitles({}), []);
});

test('a company a task tags without a source gets its reports and round from the guide rows that practise the task there', () => {
  const { payload } = build();
  const [meta] = payload.tasks['react/react-search'].companies;
  assert.equal(meta.round, 'Initial technical screen');
  assert.deepEqual(meta.reports.map((report) => [report.publisher, report.date]), [['FrontendLead', '2025-10'], ['FrontendLead', '2025-08']]);
  assert.equal('followUp' in meta, false);
  assert.deepEqual(meta.set, { total: 37 });
});

test('untagged tasks get no record and the rows and sources that point at them are warned about, as are tasks without a report', () => {
  const { payload, warnings } = build();
  assert.equal('javascript/js-untagged' in payload.tasks, false, 'a free task no company tags has no record');
  assert.deepEqual(payload.tasks['javascript/js-premium-untagged'], { checks: { count: 1, first: 'returns a promise' }, approaches: ['Recursive walk'], companies: [], reportCount: 0 }, 'a Premium task no company tags keeps its checks and approaches');
  assert.deepEqual(warnings.untaggedSources, ['/javascript/coding/js-untagged: 1 source(s) but no company tag']);
  assert.deepEqual(warnings.untaggedRows, ['/javascript/coding/js-debounce: agoda'], 'the agoda row is left out of the debounce record');
  assert.deepEqual(payload.tasks['javascript/js-tags-only'], { checks: { count: 1, first: 'a' }, companies: [{ slug: 'apple', reports: [] }], reportCount: 0 });
  assert.deepEqual(warnings.noReports, ['/javascript/coding/js-tags-only']);
});

test('a follow-up guide the company guide does not define fails the build', () => {
  assert.throws(() => buildTaskEvidence({ catalog, processes, questionLists, guideTitles: new Map() }), /google: the guide has no practice prompt "debounce-cancel-flush"/);
});

test('the repository build keys records by tech/id, carries no solution content and stays a lazy-load size', () => {
  const { payload, warnings } = buildFromRepo();
  const premiumKeys = new Set(readCodingCatalog().filter(({ entry }) => entry.access === 'premium').map(({ tech, entry }) => `${tech}/${entry.id}`));
  for (const key of premiumKeys) assert.ok(key in payload.tasks, `${key} is Premium and has a record`);
  const debounce = payload.tasks['javascript/js-debounce'];
  assert.equal(debounce.companies[0].slug, 'google', 'the first tag is the company a visitor sees open');
  assert.equal(debounce.companies.length, 7);
  assert.ok(debounce.reportCount >= 6);
  assert.equal(debounce.companies[0].followUp?.id, 'debounce-cancel-flush');
  const throttle = payload.tasks['javascript/js-throttle'];
  assert.equal(throttle.companies.find((company) => company.slug === 'binance')?.followUp?.id, 'throttle-which-calls-run');
  const meta = throttle.companies.find((company) => company.slug === 'meta');
  assert.ok(meta.reports.length >= 1 && meta.round, 'Meta has no task source; its guide rows supply the reports and the round');
  for (const [key, task] of Object.entries(payload.tasks)) {
    assert.match(key, /^(javascript|react|angular|vue|css|html)\/[a-z0-9-]+$/);
    assert.ok(task.companies.length >= 1 || premiumKeys.has(key), `${key} lists at least one company, or is a Premium task without tags`);
    for (const field of ['tests', 'testsTs', 'solutionBlock', 'starter', 'frameworkTests']) assert.equal(field in task, false, `${key} carries ${field}`);
    for (const company of task.companies) {
      assert.match(company.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      for (const report of company.reports) {
        assert.match(report.url, /^https:\/\//);
        assert.match(report.date, /^\d{4}-\d{2}(?:-\d{2})?$/);
        assert.ok(report.label && report.publisher);
      }
    }
  }
  assert.deepEqual(warnings.untaggedSources.filter((line) => !line.startsWith('/vue/coding/vue-dialog-on-demand')), [], 'every task source names a tagged company');
  // The file is fetched on client-side navigation only (the prerendered page carries its own record), so a few hundred
  // kilobytes on disk, about 60 KB gzipped, is the budget; split it per tech before raising this.
  assert.ok(renderTaskEvidence(payload).length < 400 * 1024, 'task-evidence.json stays under 400 KB');
  assert.deepEqual(JSON.parse(renderTaskEvidence(payload)), payload, 'the rendered text parses back to the whole payload');
});
