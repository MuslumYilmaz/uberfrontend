import assert from 'node:assert/strict';
import test from 'node:test';
import {
  findChangedItems,
  formatRecord,
  hintRulesFor,
  itemHashes,
  parseAnswerFiles,
  recordPath,
  recordProblem,
} from './coding-review-lib.mjs';

const reactItem = (overrides = {}) => ({
  id: 'react-counter',
  title: 'Counter',
  tags: ['state'],
  companies: [],
  importance: 3,
  difficulty: 'easy',
  description: { summary: 'Build a counter.', specs: { requirements: ['Show the count.'] } },
  sdk: { asset: 'assets/sb/react/question/react-counter.v1.json' },
  solutionAsset: 'assets/sb/react/solution/react-counter-solution.v1.json',
  frameworkTests: [{ id: 'inc', name: 'Increments', steps: [{ type: 'click', selector: '.inc' }] }],
  solutionBlock: { overview: 'Use state.', approaches: [{ title: 'useState', prose: 'Keep the count in state.' }] },
  updatedAt: '2026-11-01',
  ...overrides,
});

function repo(files) {
  return (filePath) => (filePath in files ? files[filePath] : null);
}

function catalogFiles(items, assets = {}) {
  return {
    'cdn/questions/react/coding.json': JSON.stringify(items),
    'cdn/sb/react/question/react-counter.v1.json': JSON.stringify({ files: { 'src/App.tsx': 'export default () => null;' } }),
    'cdn/sb/react/solution/react-counter-solution.v1.json': JSON.stringify({ files: { 'src/App.tsx': 'solution' } }),
    ...assets,
  };
}

test('metadata edits keep the hash, so they need no new review', () => {
  const read = repo(catalogFiles([]));
  const before = itemHashes(reactItem(), read);
  const after = itemHashes(reactItem({
    tags: ['state', 'hooks'],
    companies: ['meta'],
    sources: [{ label: 'x' }],
    seo: { title: 'New' },
    importance: 5,
    difficulty: 'intermediate',
    estimatedMinutes: 40,
    access: 'premium',
    premiumPreview: { summary: 'x' },
    updatedAt: '2026-11-25',
    solutionBlock: { overview: 'Rewritten prose.', approaches: [{ title: 'Other', prose: 'Other words.' }] },
  }), read);
  assert.deepEqual(after, before);
});

test('page text and checks move their own hash, and both move the item hash', () => {
  const read = repo(catalogFiles([]));
  const base = itemHashes(reactItem(), read);

  const page = itemHashes(reactItem({ description: { summary: 'Build a counter that stops at zero.' } }), read);
  assert.notEqual(page.pageHash, base.pageHash);
  assert.equal(page.checksHash, base.checksHash);
  assert.notEqual(page.hash, base.hash);

  const checks = itemHashes(reactItem({ frameworkTests: [] }), read);
  assert.equal(checks.pageHash, base.pageHash);
  assert.notEqual(checks.checksHash, base.checksHash);
  assert.notEqual(checks.hash, base.hash);
});

test('the hash reads the starter and solution assets, not only the catalog entry', () => {
  const base = itemHashes(reactItem(), repo(catalogFiles([])));
  const starterEdit = itemHashes(reactItem(), repo(catalogFiles([], {
    'cdn/sb/react/question/react-counter.v1.json': JSON.stringify({ files: { 'src/App.tsx': '// TODO' } }),
  })));
  assert.notEqual(starterEdit.pageHash, base.pageHash);
  const solutionEdit = itemHashes(reactItem(), repo(catalogFiles([], {
    'cdn/sb/react/solution/react-counter-solution.v1.json': JSON.stringify({ files: { 'src/App.tsx': 'other' } }),
  })));
  assert.notEqual(solutionEdit.checksHash, base.checksHash);
  // Key order inside JSON does not count as a change.
  const reordered = itemHashes(reactItem(), repo(catalogFiles([], {
    'cdn/sb/react/solution/react-counter-solution.v1.json': '{"files":{"src/App.tsx":"solution"}}',
  })));
  assert.equal(reordered.hash, base.hash);
});

test('an assistant\'s changes are part of the task they open on, and no other item\'s hash moves for a review mode', () => {
  const scenarioPath = 'cdn/questions/review-modes/counter.v1.json';
  const scenario = {
    format: 'changes',
    mergeRequest: { title: 'Two changes', description: 'Count the orders.' },
    changes: [{ id: 'count', title: 'Count', note: 'Counts.', files: [], sample: { verdict: 'fix', reason: 'Counts twice.' } }],
    sampleReview: { summary: 'Repair it.', message: 'Count once.' },
  };
  const read = (edit = {}) => repo(catalogFiles([], { [scenarioPath]: JSON.stringify({ ...scenario, ...edit }) }));
  const item = reactItem({ reviewModeAsset: 'assets/questions/review-modes/counter.v1.json', reviewModeFormat: 'changes' });
  const base = itemHashes(item, read());

  // The note and the diffs are what a solver reads; the sample verdict is what a solution is judged by.
  const note = itemHashes(item, read({ changes: [{ ...scenario.changes[0], note: 'Counts the open ones.' }] }));
  assert.notEqual(note.pageHash, base.pageHash);
  assert.equal(note.checksHash, base.checksHash);
  const verdict = itemHashes(item, read({ changes: [{ ...scenario.changes[0], sample: { verdict: 'reject', reason: 'Counts twice.' } }] }));
  assert.equal(verdict.pageHash, base.pageHash);
  assert.notEqual(verdict.checksHash, base.checksHash);
  // Sample prose is prose, as a solution's write-up is.
  const prose = itemHashes(item, read({ changes: [{ ...scenario.changes[0], sample: { verdict: 'fix', reason: 'It counts an order twice.' } }] }));
  assert.deepEqual(prose, base);

  // Pull requests are the task in the same way, the AI reviewer's comment on each one included.
  const pulls = (finding, worth) => repo(catalogFiles([], { [scenarioPath]: JSON.stringify({
    ...scenario,
    format: 'pulls',
    changes: [{ ...scenario.changes[0], finding, sample: { verdict: 'block', reason: 'Counts twice.', finding: worth } }],
  }) }));
  const pullsItem = { ...item, reviewModeFormat: 'pulls' };
  const pullsBase = itemHashes(pullsItem, pulls('No problems found.', 'It read the diff alone.'));
  const finding = itemHashes(pullsItem, pulls('The count is slow.', 'It read the diff alone.'));
  assert.notEqual(finding.pageHash, pullsBase.pageHash);
  assert.equal(finding.checksHash, pullsBase.checksHash);
  assert.deepEqual(itemHashes(pullsItem, pulls('No problems found.', 'It never opened the other file.')), pullsBase);

  // A merge request review shows its code in the starter, so its record stays with the hash it was written for.
  const review = reactItem({ reviewModeAsset: item.reviewModeAsset });
  assert.deepEqual(itemHashes(review, read()), itemHashes(reactItem(), read()));

  const files = (edit) => catalogFiles([item], { [scenarioPath]: JSON.stringify({ ...scenario, ...edit }) });
  const changed = findChangedItems({
    readBase: repo(files({})),
    readHead: repo(files({ mergeRequest: { title: 'Two changes', description: 'Count the open orders.' } })),
    changedPaths: [scenarioPath],
  });
  assert.deepEqual(changed.map((entry) => entry.id), ['react-counter']);
});

test('the push gate lists new items and items whose content changed, and nothing else', () => {
  const other = reactItem({ id: 'react-other', sdk: undefined, solutionAsset: undefined });
  const removed = reactItem({ id: 'react-removed', sdk: undefined, solutionAsset: undefined });
  const baseFiles = catalogFiles([reactItem(), other, removed]);
  const readBase = repo(baseFiles);

  const unrelated = findChangedItems({
    readBase,
    readHead: () => {
      throw new Error('a push with no catalog or asset change must not read the catalogs');
    },
    changedPaths: ['frontend/src/app/app.ts'],
  });
  assert.deepEqual(unrelated, []);

  const tagsOnly = findChangedItems({
    readBase,
    readHead: repo(catalogFiles([reactItem({ tags: ['new'] }), other])),
    changedPaths: ['cdn/questions/react/coding.json'],
  });
  assert.deepEqual(tagsOnly, []);

  const assetOnly = findChangedItems({
    readBase,
    readHead: repo(catalogFiles([reactItem(), other, removed], {
      'cdn/sb/react/question/react-counter.v1.json': JSON.stringify({ files: { 'src/App.tsx': '// TODO changed' } }),
    })),
    changedPaths: ['cdn/sb/react/question/react-counter.v1.json'],
  });
  assert.deepEqual(assetOnly.map((entry) => [entry.id, entry.isNew]), [['react-counter', false]]);

  const added = reactItem({ id: 'react-new', sdk: undefined, solutionAsset: undefined });
  const withNew = findChangedItems({
    readBase,
    readHead: repo(catalogFiles([reactItem(), other, added])),
    changedPaths: ['cdn/questions/react/coding.json'],
  });
  assert.deepEqual(withNew.map((entry) => [entry.tech, entry.kind, entry.id, entry.isNew]), [['react', 'coding', 'react-new', true]]);
});

test('a record covers an item only for the same hash and a passing or skipped review', () => {
  const entry = { tech: 'react', id: 'react-counter', hashes: { hash: 'abc' } };
  assert.equal(recordPath('react', 'react-counter'), 'content-reviews/coding/react/react-counter.json');
  assert.equal(recordProblem(entry, null), 'no review record');
  assert.equal(recordProblem(entry, '{oops'), 'the review record is not valid JSON');
  assert.match(recordProblem(entry, formatRecord({ hash: 'old', mode: 'full', result: 'pass' })), /hash differs/);
  assert.match(recordProblem(entry, formatRecord({ hash: 'abc', mode: 'full', result: 'fail' })), /"fail"/);
  assert.match(recordProblem(entry, formatRecord({ hash: 'abc', mode: 'full', result: 'incomplete' })), /"incomplete"/);
  assert.equal(recordProblem(entry, formatRecord({ hash: 'abc', mode: 'full', result: 'pass' })), null);
  // A review finding blocks until someone accepts it with a reason, whatever the result field says.
  const reviewed = { hash: 'abc', mode: 'full', rules: { A1: 'pass', A4: 'review', B2: 'review' } };
  assert.match(recordProblem(entry, formatRecord({ ...reviewed, result: 'pass' })), /not accepted: A4, B2/);
  assert.match(recordProblem(entry, formatRecord({ ...reviewed, result: 'pass', accepted: { A4: 'covered by a fixture', B2: ' ' } })), /not accepted: B2$/);
  assert.equal(recordProblem(entry, formatRecord({ ...reviewed, result: 'pass', accepted: { A4: 'covered by a fixture', B2: 'notes are hints, kept on purpose' } })), null);
  assert.match(recordProblem(entry, formatRecord({ hash: 'abc', mode: 'full', result: 'pass', rules: { A1: 'fail' } })), /failed rules: A1/);
  assert.match(recordProblem(entry, formatRecord({ hash: 'abc', mode: 'skip', skipReason: ' ' })), /skipReason/);
  assert.equal(recordProblem(entry, formatRecord({ hash: 'abc', mode: 'skip', skipReason: 'typo in the summary' })), null);
});

test('gives the reviewer the hint rules of one item, and only those', () => {
  const rule = (ruleId, questionId, needle) => `  {
    ruleId: '${ruleId}',
    questionId: '${questionId}',
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['${needle}']),
    buildHint: () => ({
      actions: ['Look at the page.'],
    }),
  },`;
  const mine = [rule('counter-adds', 'react-counter', 'adds one'), rule('counter-resets', 'react-counter', 'resets')];
  const source = ['const QUESTION_HINT_RULES = [', mine[0], rule('other', 'react-counter-with-steps', 'steps'), mine[1], '];'].join('\n');
  assert.deepEqual(hintRulesFor('react-counter', source), mine);
  assert.deepEqual(hintRulesFor('react-unknown', source), []);
  assert.deepEqual(hintRulesFor('react-counter', null), []);
});

test('reads answer files whether the File line comes before the block or inside it', () => {
  const fence = '```';
  const before = `File: src/App.tsx\n${fence}tsx\nexport default 1;\n${fence}\n`;
  assert.deepEqual(parseAnswerFiles(before, null), { 'src/App.tsx': 'export default 1;' });
  const inside = `${fence}typescript\nFile: src/App.tsx\nexport default 2;\n${fence}\n`;
  assert.deepEqual(parseAnswerFiles(inside, null), { 'src/App.tsx': 'export default 2;' });
  const both = `File: src/App.css\n${fence}css\n.a {}\n${fence}\n\n${fence}tsx\n// File: src/App.tsx\nexport default 3;\n${fence}`;
  assert.deepEqual(parseAnswerFiles(both, null), { 'src/App.css': '.a {}', 'src/App.tsx': 'export default 3;' });
});

test('reads every file when empty lines separate a File line from its block', () => {
  const fence = '```';
  const spaced = `File: src/Feed.tsx\n\n${fence}tsx\nexport default 5;\n${fence}\n\nFile: src/App.css\n \t\n\n${fence}css\n.b {}\n${fence}\n`;
  assert.deepEqual(parseAnswerFiles(spaced, 'src/Feed.tsx'), { 'src/Feed.tsx': 'export default 5;', 'src/App.css': '.b {}' });
  // Text between the two still means that the line belongs to no block.
  assert.deepEqual(parseAnswerFiles(`File: src/App.css\nas given\n\n${fence}tsx\nexport default 6;\n${fence}`, 'src/Feed.tsx'), { 'src/Feed.tsx': 'export default 6;' });
});

test('reads a bare block as the default file, and nothing without one', () => {
  const bare = '```tsx\nexport default 4;\n```';
  assert.deepEqual(parseAnswerFiles(bare, 'src/App.tsx'), { 'src/App.tsx': 'export default 4;' });
  assert.deepEqual(parseAnswerFiles(bare, null), {});
  assert.deepEqual(parseAnswerFiles('No code here.', 'solution.js'), {});
});
