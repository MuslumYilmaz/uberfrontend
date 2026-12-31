import assert from 'node:assert/strict';
import test from 'node:test';
import { KNOWN_STALE, checkYears, datedAccounts, isFrontendAccount, lintCompanyYears, wholeRanges } from './lint-company-years.mjs';

const account = (id, date, role = 'Frontend engineer', extra = {}) => ({ label: 'LeetCode', url: `https://r.example/${id}`, kind: 'report', date, role, ...extra });
const process = (overrides = {}) => ({
  summary: 'The careers page lists three steps.', caveat: 'Each account is one loop.',
  variants: [{ title: 'Engineers', stages: [{ stage: 'Screen', sources: [account(1, '2020-03'), account(2, '2025-06')] }] }],
  questions: [{ id: 'a', sources: [account(3, '2026-02')] }],
  ...overrides,
});
const notes = (overrides = {}) => ({ slug: 'acme', description: 'Acme rounds.', hero: { subtitle: 'Acme rounds.' }, ...overrides });

test('counts a dated account once and leaves out banks, press reports, plans and official pages', () => {
  const table = process({ questions: [{ id: 'a', sources: [
    account(1, '2020-03'),
    account(4, '2026-12', undefined, { reportForm: 'question-bank' }),
    account(5, '2026-12', undefined, { reportForm: 'press' }),
    account(6, '2026-12', undefined, { label: 'Blind (plan)' }),
    { ...account(7, '2026-12'), kind: 'official' },
  ] }] });
  assert.deepEqual(datedAccounts(table).map((source) => source.date), ['2020-03', '2025-06']);
});

test('flags text a newer question has outgrown, in the overview and wherever the page says where its questions come from', () => {
  const errors = checkYears(notes({
    hero: { subtitle: 'Accounts from 2020 to 2025 describe a screen.' },
    faqs: { items: [{ question: 'Are they real?', answer: 'No. They come from posts on LeetCode between 2020 and 2025, in our words.' }] },
  }), process({ summary: 'The page lists three steps. Frontend accounts from 2020 to 2025 add the rounds.' }), 'acme');
  assert.deepEqual(errors.map((error) => error.split('] ')[0].slice(1)), ['hero.subtitle', 'faqs.items[0].answer', 'process.summary']);
  assert.match(errors[0], /ends in 2025, but the page cites an account from 2026$/);
  assert.match(errors[2], /a frontend account from 2026$/);
});

test('passes the same text once its range reaches the newest account', () => {
  assert.deepEqual(checkYears(notes({ hero: { subtitle: 'Accounts from 2020 to 2026 describe a screen.' } }), process(), 'acme'), []);
});

test('a sentence that says which accounts it means keeps its own years', () => {
  for (const text of [
    'Most accounts are from 2019 to 2022.',
    'Four accounts from 2020 to 2024 have a design round.',
    'Singapore graduate loops from 2020 to 2022 open with a test.',
    'Senior and lead frontend accounts from 2022 to 2024 describe an assessment.',
    'In the accounts from 2020 to 2024, a test often comes first.',
    'Accounts from 2020 and 2022 had two problems.',
  ]) assert.deepEqual(wholeRanges('hero.subtitle', text, 'acme'), [], text);
  // Under a round or a question, the heading sets the scope.
  assert.deepEqual(wholeRanges('roundSpotlights[0].lede[0]', 'Accounts from 2020 to 2025 describe it.', 'acme'), []);
});

test('an overview that names a newer year beside its range has already told the two apart', () => {
  assert.deepEqual(wholeRanges('process.summary', 'Accounts from 2020 to 2024 open with a test. A 2026 account had none.', 'acme'), []);
});

test('holds a sentence about frontend accounts to the newest frontend account', () => {
  const table = process({ questions: [{ id: 'a', sources: [account(3, '2026-02', 'Backend engineer')] }] });
  assert.equal(isFrontendAccount(account(3, '2026-02', 'Backend engineer')), false);
  assert.deepEqual(checkYears(notes({ hero: { subtitle: 'Acme frontend accounts from 2020 to 2025 describe a screen.' } }), table, 'acme'), []);
  assert.equal(checkYears(notes({ hero: { subtitle: 'Acme accounts from 2020 to 2025 describe a screen.' } }), table, 'acme').length, 1);
});

test('holds a chip that counts the reports to both ends, and any other chip to the newest account', () => {
  const chips = (...list) => checkYears(notes({ hero: { subtitle: 'Acme rounds.', chips: list } }), process(), 'acme');
  assert.deepEqual(chips('{#questions} reported questions', '{#reports} public reports, 2020–2026', 'Reported 2021–2026'), []);
  assert.deepEqual(chips('{#reports} public reports, 2021–2025'), [
    '[hero.chips[0]] ends in 2025, but the page cites an account from 2026',
    '[hero.chips[0]] starts in 2021, but the page cites an account from 2020',
  ]);
});

test('every guide passes, or is a known one that still has something to fix', () => {
  const { checked, failures, warnings } = lintCompanyYears();
  assert.ok(checked >= 50);
  assert.deepEqual(failures, []);
  assert.deepEqual([...new Set(warnings.map((warning) => warning.split(' ')[0]))].sort(), [...KNOWN_STALE].sort());
});
