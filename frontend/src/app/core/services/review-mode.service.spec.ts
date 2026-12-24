import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { ReviewModeService } from './review-mode.service';

export const REVIEW_PAYLOAD = {
  schemaVersion: '1.0.0',
  id: 'issues-review-v1',
  title: 'Issue list review',
  access: 'premium',
  sessionMinutes: 90,
  supportedQuestions: { vue: 'vue-issue-list-review' },
  mergeRequest: {
    title: 'Add the issue list',
    description: 'Lists open issues and filters them by label.',
    issue: { title: 'Issue list', requirements: ['Load the issues once.', 'Filter by label.'] },
    files: [
      { path: 'src/App.vue', before: '<template></template>\n', after: '<template>\n  <ul></ul>\n</template>\n' },
      { path: 'src/App.spec.js', before: '', after: "it('renders', () => {});\n" },
    ],
  },
  sampleReview: {
    summary: 'Block on the repeated request.',
    comments: [
      { path: 'src/App.vue', line: 2, severity: 'blocker', title: 'Loads on every click', body: 'Load once on mount.', checked: true },
      { path: 'src/App.spec.js', line: 1, severity: 'minor', title: 'Empty test', body: 'Assert the list renders.' },
    ],
  },
};

describe('ReviewModeService', () => {
  let service: ReviewModeService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ReviewModeService);
  });

  it('keeps a complete scenario, with the files in order and unchecked comments marked as such', () => {
    const scenario = service.normalize(REVIEW_PAYLOAD);
    expect(scenario?.mergeRequest.files.map((file) => file.path)).toEqual(['src/App.vue', 'src/App.spec.js']);
    expect(scenario?.sampleReview.comments.map((comment) => comment.checked)).toEqual([true, false]);
    expect(scenario?.supportedQuestions).toEqual({ vue: 'vue-issue-list-review' });
  });

  it('drops a scenario that would render half a review', () => {
    // App.vue has three lines; the newline that ends the file is not a fourth.
    const pastTheEnd = { ...REVIEW_PAYLOAD, sampleReview: { ...REVIEW_PAYLOAD.sampleReview, comments: [{ ...REVIEW_PAYLOAD.sampleReview.comments[0], line: 4 }] } };
    expect(service.normalize(pastTheEnd)).toBeNull();
    const unknownFile = { ...REVIEW_PAYLOAD, sampleReview: { ...REVIEW_PAYLOAD.sampleReview, comments: [{ ...REVIEW_PAYLOAD.sampleReview.comments[0], path: 'src/Other.vue' }] } };
    expect(service.normalize(unknownFile)).toBeNull();
    const unchanged = { ...REVIEW_PAYLOAD, mergeRequest: { ...REVIEW_PAYLOAD.mergeRequest, files: [{ path: 'src/App.vue', before: 'x', after: 'x' }] } };
    expect(service.normalize(unchanged)).toBeNull();
    expect(service.normalize({ ...REVIEW_PAYLOAD, sessionMinutes: 0 })).toBeNull();
  });

  it('keeps the written review\'s own clock when the scenario gives one', () => {
    expect(service.normalize({ ...REVIEW_PAYLOAD, reviewMinutes: 60 })?.reviewMinutes).toBe(60);
    expect(service.normalize(REVIEW_PAYLOAD)?.reviewMinutes).toBeUndefined();
    expect(service.normalize({ ...REVIEW_PAYLOAD, reviewMinutes: 0 })).toBeNull();
    expect(service.normalize({ ...REVIEW_PAYLOAD, reviewMinutes: 'an hour' })).toBeNull();
  });

  it('keeps a find case on a plain JavaScript task: code read as it is, and an example worked by hand', () => {
    const find = {
      ...REVIEW_PAYLOAD,
      format: 'find',
      supportedQuestions: { javascript: 'js-debug-budget' },
      workedExample: { prompt: 'Work $100 a week by hand.', answer: '$433.33 a month.' },
      mergeRequest: { ...REVIEW_PAYLOAD.mergeRequest, files: [{ path: 'budget.js', after: 'const weekly = 100;\nconst monthly = weekly * 4;\n' }] },
      sampleReview: {
        summary: 'Line 2 counts four weeks a month.',
        comments: [{ path: 'budget.js', line: 2, severity: 'blocker', title: 'Four weeks a month', body: 'Use 52 / 12.', checked: true }],
      },
    };
    const scenario = service.normalize(find);
    expect(scenario?.format).toBe('find');
    expect(scenario?.supportedQuestions).toEqual({ javascript: 'js-debug-budget' });
    expect(scenario?.mergeRequest.files).toEqual([{ path: 'budget.js', before: '', after: 'const weekly = 100;\nconst monthly = weekly * 4;\n' }]);
    expect(scenario?.workedExample).toEqual({ prompt: 'Work $100 a week by hand.', answer: '$433.33 a month.' });
    expect(service.normalize(REVIEW_PAYLOAD)?.format).toBe('review');
    // A find case reads its code as it is; a file before it, half an example or an unknown format would render half a case.
    expect(service.normalize({ ...find, mergeRequest: { ...find.mergeRequest, files: [{ path: 'budget.js', before: 'x', after: 'y' }] } })).toBeNull();
    expect(service.normalize({ ...find, workedExample: { prompt: 'Work it by hand.' } })).toBeNull();
    expect(service.normalize({ ...find, format: 'quiz' })).toBeNull();
  });

  it('keeps an assistant\'s changes in order, each with its verdict, and drops a scenario that misses a part of one', () => {
    const accepted = {
      id: 'count',
      title: 'Count without state',
      note: 'The count comes from the list now.',
      files: [{ path: 'src/App.tsx', before: 'const [count] = useState(0);\n', after: 'const count = orders.length;\n' }],
      sample: { verdict: 'accept', reason: 'The count follows the list.', check: 'Search for every read of the old count.' },
    };
    const rejected = {
      id: 'sort',
      title: 'Sort the list',
      note: 'I also sorted the list.',
      files: [{ path: 'src/App.tsx', before: 'const count = orders.length;\n', after: 'const count = orders.length;\norders.sort();\n' }],
      sample: { verdict: 'reject', reason: 'Nobody asked for it.', check: 'Read the request again.', repair: 'Take the sort out.' },
    };
    const payload = {
      ...REVIEW_PAYLOAD,
      format: 'changes',
      mergeRequest: { ...REVIEW_PAYLOAD.mergeRequest, files: undefined },
      changes: [accepted, rejected],
      sampleReview: { summary: 'Keep the first, take out the second.', message: 'Keep the count. Take the sort out.' },
    };
    const scenario = service.normalize(payload);
    expect(scenario?.format).toBe('changes');
    expect(scenario?.changes?.map((change) => [change.id, change.sample.verdict, change.sample.repair])).toEqual([
      ['count', 'accept', undefined],
      ['sort', 'reject', 'Take the sort out.'],
    ]);
    expect(scenario?.sampleReview.message).toBe('Keep the count. Take the sort out.');
    // The page numbers the changes, so one incomplete change drops them all rather than renumbering the rest.
    const withSecond = (part: object) => service.normalize({ ...payload, changes: [accepted, { ...rejected, ...part }] });
    expect(withSecond({ note: ' ' })).toBeNull();
    expect(withSecond({ files: [] })).toBeNull();
    expect(withSecond({ files: [...rejected.files, { path: 'src/api.ts', before: 'x', after: 'x' }] })).toBeNull();
    expect(withSecond({ id: 'count' })).toBeNull();
    expect(withSecond({ sample: { ...rejected.sample, verdict: 'maybe' } })).toBeNull();
    // A change to repair or take out says how; an accepted one leaves nothing to do.
    expect(withSecond({ sample: { ...rejected.sample, repair: '' } })).toBeNull();
    expect(withSecond({ sample: { ...rejected.sample, verdict: 'accept' } })).toBeNull();
    expect(service.normalize({ ...payload, changes: [] })).toBeNull();
    expect(service.normalize({ ...payload, sampleReview: { summary: 'Keep the first.' } })).toBeNull();
    // The other formats still need files and comments of their own.
    expect(service.normalize({ ...payload, format: 'review' })).toBeNull();
    expect(service.normalize(REVIEW_PAYLOAD)?.changes).toBeUndefined();
  });

  it('keeps pull requests with an AI reviewer\'s comment each, and drops a scenario that mixes the formats up', () => {
    const approved = {
      id: 'price',
      title: 'Show prices in euros',
      note: 'Prices were bare numbers.',
      finding: 'The formatter is created on every call.',
      files: [{ path: 'src/price.ts', before: 'export const price = String;\n', after: 'export const price = euros;\n' }],
      sample: { verdict: 'approve', reason: 'It only changes the text.', check: 'Read who calls it.', finding: 'Right, and no reason to wait.' },
    };
    const blocked = {
      id: 'sort',
      title: 'Sort by name',
      note: 'People look for a name.',
      finding: 'No problems found.',
      files: [{ path: 'src/OrderList.tsx', before: 'orders;\n', after: 'orders.sort();\n' }],
      sample: { verdict: 'block', reason: 'It sorts the shared list.', check: 'Turn it off again.', finding: 'It read the diff alone.', repair: 'Sort a copy.' },
    };
    const payload = {
      ...REVIEW_PAYLOAD,
      format: 'pulls',
      mergeRequest: { ...REVIEW_PAYLOAD.mergeRequest, files: undefined },
      changes: [approved, blocked],
      sampleReview: { summary: 'One can merge.', message: 'Merge the prices.' },
    };
    const scenario = service.normalize(payload);
    expect(scenario?.format).toBe('pulls');
    expect(scenario?.changes?.map((entry) => [entry.finding, entry.sample.verdict, entry.sample.finding, entry.sample.repair])).toEqual([
      ['The formatter is created on every call.', 'approve', 'Right, and no reason to wait.', undefined],
      ['No problems found.', 'block', 'It read the diff alone.', 'Sort a copy.'],
    ]);
    const withSecond = (part: object) => service.normalize({ ...payload, changes: [approved, { ...blocked, ...part }] });
    // The comment and what it is worth come together, and a pull request has the verdicts of its own format.
    expect(withSecond({ finding: '' })).toBeNull();
    expect(withSecond({ sample: { ...blocked.sample, finding: '' } })).toBeNull();
    expect(withSecond({ sample: { ...blocked.sample, verdict: 'reject' } })).toBeNull();
    expect(withSecond({ sample: { ...blocked.sample, verdict: 'approve' } })).toBeNull();
    expect(withSecond({ sample: { ...blocked.sample, repair: '' } })).toBeNull();
    expect(service.normalize({ ...payload, format: 'changes' })).toBeNull();
    const change = { ...approved, finding: undefined, sample: { verdict: 'accept', reason: 'Fine.', check: 'Read it.' } };
    expect(service.normalize({ ...payload, format: 'changes', changes: [change] })).not.toBeNull();
    expect(service.normalize({ ...payload, format: 'changes', changes: [{ ...change, finding: 'No problems found.' }] })).toBeNull();
  });

  it('only loads files from the review-mode folder', async () => {
    expect(await firstValueFrom(service.load('assets/questions/pressure-modes/counter.v1.json'))).toBeNull();
  });
});
