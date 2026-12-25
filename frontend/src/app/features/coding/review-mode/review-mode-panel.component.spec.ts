import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReviewModeScenario } from '../../../core/models/review-mode.model';
import { ReviewModePanelComponent, readReviewDraft, reviewDraftKey } from './review-mode-panel.component';

const SCENARIO: ReviewModeScenario = {
  schemaVersion: '1.0.0',
  id: 'issues-review-v1',
  title: 'Issue list review',
  access: 'premium',
  format: 'review',
  sessionMinutes: 90,
  supportedQuestions: { vue: 'vue-issue-list-review' },
  mergeRequest: {
    title: 'Add the issue list',
    description: 'Lists open issues and filters them by label.',
    issue: { title: 'Issue list', requirements: ['Load the issues once.', 'Filter by label.'] },
    files: [
      { path: 'src/App.vue', before: '<template>\n  <p>Soon</p>\n</template>\n', after: '<template>\n  <ul></ul>\n</template>\n' },
      { path: 'src/App.spec.js', before: '', after: "it('renders', () => {});\n" },
    ],
  },
  sampleReview: {
    summary: 'Block on the repeated request.',
    comments: [
      { path: 'src/App.spec.js', line: 1, severity: 'minor', title: 'Empty test', body: 'Assert the list renders.', checked: false },
      { path: 'src/App.vue', line: 2, severity: 'blocker', title: 'Loads on every click', body: 'Load once on mount.', checked: true },
      { path: 'src/App.vue', line: 1, severity: 'minor', title: 'No heading', body: 'Name the list.', checked: false },
    ],
  },
};
const QUESTION_ID = 'vue-issue-list-review';
const FIND: ReviewModeScenario = {
  schemaVersion: '1.0.0',
  id: 'budget-case',
  title: 'Budget case',
  access: 'premium',
  format: 'find',
  sessionMinutes: 45,
  supportedQuestions: { javascript: 'js-debug-budget' },
  workedExample: { prompt: 'Work $100 a week by hand.', answer: '$433.33 a month.' },
  mergeRequest: {
    title: 'Find the bug in the budget',
    description: 'Find it without running the code.',
    issue: { title: 'What it should do', requirements: ['A weekly expense happens 52 times a year.'] },
    files: [{ path: 'budget.js', before: '', after: 'const weekly = 100;\nconst monthly = weekly * 4;\nexport default monthly;\n' }],
  },
  sampleReview: {
    summary: 'Line 2 counts four weeks a month.',
    comments: [
      { path: 'budget.js', line: 3, severity: 'minor', title: 'Not rounded', body: 'Round to cents.', checked: false },
      { path: 'budget.js', line: 2, severity: 'blocker', title: 'Four weeks a month', body: 'Use 52 / 12.', checked: true },
    ],
  },
};

const CHANGES: ReviewModeScenario = {
  schemaVersion: '1.0.0',
  id: 'orders-changes',
  title: 'Orders changes',
  access: 'premium',
  format: 'changes',
  sessionMinutes: 45,
  supportedQuestions: { react: 'react-orders-changes' },
  mergeRequest: {
    title: 'Three changes to the orders page',
    description: 'The assistant answered one request.',
    issue: { title: 'The request', requirements: ['Show the count of open orders.'] },
    files: [],
  },
  changes: [
    {
      id: 'count',
      title: 'Count without state',
      note: 'The count comes from the list now.',
      files: [{ path: 'src/App.tsx', before: 'const [count] = useState(0);\n', after: 'const count = orders.length;\n' }],
      sample: { verdict: 'accept', reason: 'The count follows the list.', check: 'Search for every read of the old count.' },
    },
    {
      id: 'sort',
      title: 'Sort the list',
      note: 'I also sorted the list.',
      files: [
        { path: 'src/App.tsx', before: 'const count = orders.length;\n', after: 'const count = orders.length;\norders.sort();\n' },
        { path: 'src/App.test.tsx', before: "it('lists');\n", after: "it('sorts');\n" },
      ],
      sample: { verdict: 'reject', reason: 'Nobody asked for it.', check: 'Read the request again.', repair: 'Take the sort out.' },
    },
  ],
  sampleReview: { summary: 'Keep one, take one out.', comments: [], message: 'Keep the count. Take the sort out.' },
};

const PULLS: ReviewModeScenario = {
  ...CHANGES,
  id: 'orders-pulls',
  title: 'Orders pull requests',
  format: 'pulls',
  sessionMinutes: 55,
  supportedQuestions: { react: 'react-orders-pulls' },
  mergeRequest: {
    title: 'Two pull requests for the orders page',
    description: 'Both are open against main.',
    issue: { title: 'What the team expects', requirements: ['The list keeps its order.'] },
    files: [],
  },
  changes: [
    {
      id: 'price',
      title: 'Show prices in euros',
      note: 'Prices were bare numbers.',
      finding: 'The formatter in `price.ts` is created on every call.',
      files: [{ path: 'src/price.ts', before: 'export const price = String;\n', after: 'export const price = euros;\n' }],
      sample: { verdict: 'approve', reason: 'It only changes the text.', check: 'Read who calls it.', finding: 'Right, and no reason to wait.' },
    },
    {
      id: 'sort',
      title: 'Sort by name',
      note: 'People look for a name.',
      finding: 'No problems found.',
      files: [{ path: 'src/OrderList.tsx', before: 'orders;\n', after: 'orders.sort();\n' }],
      sample: {
        verdict: 'block', reason: 'It sorts the shared list.', check: 'Turn the sorting off again.',
        finding: 'It read the diff alone.', repair: 'Sort a copy.',
      },
    },
  ],
  sampleReview: { summary: 'One can merge.', comments: [], message: 'Merge the prices. The sorting has to wait.' },
};

describe('ReviewModePanelComponent', () => {
  let fixture: ComponentFixture<ReviewModePanelComponent>;
  let host: HTMLElement;

  const render = () => {
    fixture = TestBed.createComponent(ReviewModePanelComponent);
    fixture.componentRef.setInput('scenario', SCENARIO);
    fixture.componentRef.setInput('questionId', QUESTION_ID);
    fixture.detectChanges();
    host = fixture.nativeElement as HTMLElement;
  };
  const type = (testId: string, value: string) => {
    const field = host.querySelector(`[data-testid="${testId}"]`) as HTMLTextAreaElement;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const click = (testId: string) => {
    (host.querySelector(`[data-testid="${testId}"]`) as HTMLButtonElement).click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.removeItem(reviewDraftKey(QUESTION_ID));
    await TestBed.configureTestingModule({ imports: [ReviewModePanelComponent] }).compileComponents();
  });

  afterEach(() => localStorage.removeItem(reviewDraftKey(QUESTION_ID)));

  it('gives a review sent ahead its own clock, then starts the interview\'s when the review is handed in', () => {
    const renderTimed = () => {
      fixture = TestBed.createComponent(ReviewModePanelComponent);
      fixture.componentRef.setInput('scenario', { ...SCENARIO, reviewMinutes: 60 });
      fixture.componentRef.setInput('questionId', QUESTION_ID);
      fixture.detectChanges();
      host = fixture.nativeElement as HTMLElement;
    };
    const timer = () => host.querySelector('[data-testid="review-mode-timer"]')?.textContent?.trim();

    renderTimed();
    expect(timer()).toBe('Review: 60 of 60 min left');
    expect(readReviewDraft(QUESTION_ID)?.interviewStartedAt).toBeUndefined();
    click('review-mode-start-fixes');
    expect(timer()).toBe('Interview: 90 of 90 min left');
    expect(readReviewDraft(QUESTION_ID)?.interviewStartedAt).toEqual(jasmine.any(Number));
    fixture.destroy();

    // An hour and ten minutes into a review left open, its clock says how far over it is.
    localStorage.setItem(reviewDraftKey(QUESTION_ID), JSON.stringify({ open: true, startedAt: Date.now() - 70 * 60_000, phase: 'review', comments: {}, summary: '' }));
    renderTimed();
    expect(timer()).toBe('Review: time is up, 10 min over 60');
  });

  it('shows the request, a diff for each file and the session clock', () => {
    render();
    expect(host.querySelector('h1')?.textContent).toContain('Add the issue list');
    expect(host.textContent).toContain('Load the issues once.');
    expect(host.querySelector('[data-testid="review-mode-timer"]')?.textContent).toContain('90 of 90 min left');
    const first = host.querySelector('[data-testid="review-mode-file-0"]') as HTMLElement;
    expect(first.querySelectorAll('.review-mode__row--removed').length).toBe(1);
    expect(first.querySelectorAll('.review-mode__row--added').length).toBe(1);
    expect(first.querySelector('.review-mode__stats')?.textContent?.replace(/\s+/g, '')).toBe('+1-1');
    const added = host.querySelector('[data-testid="review-mode-file-1"]') as HTMLElement;
    expect(added.querySelectorAll('.review-mode__row--added').length).toBe(1);
  });

  it('keeps the comments on this device and carries them into the fix and compare steps', () => {
    render();
    type('review-mode-comment-0', 'L2: the list loads on every click');
    type('review-mode-summary', 'Block on the request.');
    expect(readReviewDraft(QUESTION_ID)?.comments['src/App.vue']).toBe('L2: the list loads on every click');

    click('review-mode-start-fixes');
    expect(readReviewDraft(QUESTION_ID)?.phase).toBe('fix');
    expect(host.textContent).toContain('L2: the list loads on every click');

    click('review-mode-compare');
    const sample = host.querySelector('[data-testid="review-mode-sample"]') as HTMLElement;
    // The blocker comes first, whatever order the file lists it in; then the files in the order the diff shows them.
    expect(Array.from(sample.querySelectorAll('.review-mode__comment-title')).map((title) => title.textContent))
      .toEqual(['Loads on every click', 'No heading', 'Empty test']);
    expect(sample.textContent).toContain('Checked in the workspace');
  });

  it('runs a find case: an example by hand, a reason for each marked line, then the sample answer and the fix', () => {
    localStorage.removeItem(reviewDraftKey('js-debug-budget'));
    fixture = TestBed.createComponent(ReviewModePanelComponent);
    fixture.componentRef.setInput('scenario', FIND);
    fixture.componentRef.setInput('questionId', 'js-debug-budget');
    fixture.detectChanges();
    host = fixture.nativeElement as HTMLElement;
    const phases: string[] = [];
    fixture.componentInstance.phaseChange.subscribe((phase) => phases.push(phase));

    expect(host.textContent).toContain('Case: find the bug');
    expect(host.textContent).toContain('A weekly expense happens 52 times a year.');
    // The code reads as it is, numbered, with no diff around it.
    expect(host.querySelectorAll('.review-mode__row--added, .review-mode__row--removed, .review-mode__row--gap').length).toBe(0);
    expect(host.querySelector('[data-testid="review-mode-findings"]')?.textContent).toContain('Mark a line number');
    type('review-mode-example', '100 × 52 / 12 = 433.33');

    // Marking a line opens a finding on it; unmarking drops it.
    click('review-mode-mark-0-3');
    expect(host.querySelector('[data-testid="review-mode-finding-3"]')).not.toBeNull();
    click('review-mode-mark-0-3');
    expect(host.querySelector('[data-testid="review-mode-finding-3"]')).toBeNull();
    click('review-mode-mark-0-2');
    expect(host.querySelector('[data-testid="review-mode-mark-0-2"]')?.getAttribute('aria-pressed')).toBe('true');
    type('review-mode-finding-2', 'Four weeks a month; use 52 / 12.');
    type('review-mode-summary', 'Line 2 undercounts every weekly cost.');
    const draft = readReviewDraft('js-debug-budget');
    expect(draft?.comments).toEqual({ 'budget.js#L2': 'Four weeks a month; use 52 / 12.' });
    expect(draft?.example).toBe('100 × 52 / 12 = 433.33');

    click('review-mode-compare');
    const sample = host.querySelector('[data-testid="review-mode-sample"]') as HTMLElement;
    // The bug first, then the risks, under the case's own labels.
    expect(Array.from(sample.querySelectorAll('.review-mode__severity')).map((label) => label.textContent)).toEqual(['The bug', 'A risk']);
    expect(sample.querySelector('[data-testid="review-mode-sample-example"]')?.textContent).toBe('$433.33 a month.');
    expect(sample.textContent).toContain('budget.js:2');
    expect(sample.textContent).toContain('Four weeks a month; use 52 / 12.');
    expect(sample.textContent).toContain('100 × 52 / 12 = 433.33');

    click('review-mode-start-fixes');
    expect(host.textContent).toContain('The code runs now');
    expect(phases).toEqual(['compare', 'fix']);
    localStorage.removeItem(reviewDraftKey('js-debug-budget'));
  });

  it('judges an assistant\'s changes one by one, and keeps the sample verdicts for the last step', () => {
    const questionId = 'react-orders-changes';
    localStorage.removeItem(reviewDraftKey(questionId));
    const renderChanges = () => {
      fixture = TestBed.createComponent(ReviewModePanelComponent);
      fixture.componentRef.setInput('scenario', CHANGES);
      fixture.componentRef.setInput('questionId', questionId);
      fixture.detectChanges();
      host = fixture.nativeElement as HTMLElement;
    };
    const pills = (testId: string) => Array.from(host.querySelectorAll(`[data-testid="${testId}"] .review-mode__severity`))
      .map((pill) => pill.textContent?.trim());
    const judged = () => host.querySelector('[data-testid="review-mode-judged"]')?.textContent?.trim();
    renderChanges();

    expect(host.textContent).toContain('Show the count of open orders.');
    // The first change is open for reading, the next one waits closed; each brings the assistant's note and its own diffs.
    const change = (index: number) => host.querySelector(`[data-testid="review-mode-change-${index}"]`) as HTMLDetailsElement;
    expect([change(0).open, change(1).open]).toEqual([true, false]);
    expect(change(1).textContent).toContain('I also sorted the list.');
    expect(Array.from(change(1).querySelectorAll('.review-mode__path')).map((path) => path.textContent)).toEqual(['src/App.tsx', 'src/App.test.tsx']);
    expect(change(1).querySelectorAll('.review-mode__row--added').length).toBe(2);
    // Both changes edit App.tsx, so each diff says which change it belongs to.
    expect(Array.from(host.querySelectorAll('.review-mode__diff')).map((diff) => diff.getAttribute('aria-label')))
      .toEqual(['Change 1 in src/App.tsx', 'Change 2 in src/App.tsx', 'Change 2 in src/App.test.tsx']);
    expect(judged()).toBe('You have judged 0 of 2 changes.');
    expect(pills('review-mode-change-0')).toEqual(['Not judged yet']);

    click('review-mode-verdict-0-accept');
    click('review-mode-verdict-1-fix');
    // A second thought replaces the first verdict.
    click('review-mode-verdict-1-reject');
    type('review-mode-comment-1', 'The request never mentions an order.');
    type('review-mode-summary', 'Take the sort out.');
    expect(judged()).toBe('You have judged 2 of 2 changes.');
    expect(pills('review-mode-change-1')).toEqual(['Reject']);
    expect(host.textContent).not.toContain('Nobody asked for it.');
    expect(readReviewDraft(questionId)?.verdicts).toEqual({ count: 'accept', sort: 'reject' });

    click('review-mode-start-fixes');
    expect(pills('review-mode-own-change-1')).toEqual(['Reject']);
    expect(host.textContent).toContain('The request never mentions an order.');
    expect(host.textContent).not.toContain('Nobody asked for it.');

    // The step and the verdicts come back after a reload.
    renderChanges();
    expect(pills('review-mode-own-change-0')).toEqual(['Accept']);
    click('review-mode-compare');
    expect(pills('review-mode-sample-change-0')).toEqual(['Accept', 'Accept']);
    expect(pills('review-mode-sample-change-1')).toEqual(['Reject', 'Reject']);
    const sample = host.querySelector('[data-testid="review-mode-sample"]')?.textContent;
    expect(sample).toContain('Nobody asked for it.');
    // A label and its text keep the space between them.
    expect(sample).toContain('How to find it. Read the request again.');
    expect(sample).toContain('What to do. Take the sort out.');
    expect(host.querySelector('[data-testid="review-mode-sample-message"]')?.textContent).toBe('Keep the count. Take the sort out.');
    localStorage.removeItem(reviewDraftKey(questionId));
  });

  it('approves or blocks pull requests beside an AI reviewer\'s comment, and weighs that comment only in the sample', () => {
    const questionId = 'react-orders-pulls';
    localStorage.removeItem(reviewDraftKey(questionId));
    fixture = TestBed.createComponent(ReviewModePanelComponent);
    fixture.componentRef.setInput('scenario', PULLS);
    fixture.componentRef.setInput('questionId', questionId);
    fixture.detectChanges();
    host = fixture.nativeElement as HTMLElement;
    const text = (testId: string) => host.querySelector(`[data-testid="${testId}"]`)?.textContent ?? '';

    expect(host.querySelector('.review-mode__eyebrow')?.textContent).toBe('Pull request review');
    // Each pull request brings what its author says, its diff and the AI reviewer's comment, in that order.
    const first = text('review-mode-change-0');
    const order = ['Prices were bare numbers.', 'export const price = euros;', 'The formatter in price.ts is created on every call.', 'Can it merge?'];
    expect(order.map((part) => first.indexOf(part))).toEqual(order.map((part) => first.indexOf(part)).sort((a, b) => a - b));
    expect(order.every((part) => first.includes(part))).toBeTrue();
    expect(host.querySelector('.review-mode__diff')?.getAttribute('aria-label')).toBe('Pull request 1 in src/price.ts');
    // Names from the code read as code.
    expect(host.querySelector('[data-testid="review-mode-change-0"] fa-inline-code code')?.textContent).toBe('price.ts');
    // Two verdicts here: an assistant's accept, fix and reject belong to the other format.
    expect(Array.from(host.querySelectorAll('input[type="radio"]')).map((input) => (input as HTMLInputElement).value))
      .toEqual(['approve', 'block', 'approve', 'block']);

    click('review-mode-verdict-0-approve');
    click('review-mode-verdict-1-block');
    type('review-mode-comment-1', 'sort() changes the list in place.');
    type('review-mode-summary', 'The sorting has to wait.');
    expect(text('review-mode-judged').trim()).toBe('You have judged 2 of 2 pull requests.');
    expect(readReviewDraft(questionId)?.verdicts).toEqual({ price: 'approve', sort: 'block' });
    expect(host.textContent).not.toContain('It read the diff alone.');

    click('review-mode-start-fixes');
    expect(text('review-mode-own-change-1')).toContain('sort() changes the list in place.');
    expect(host.textContent).not.toContain('It read the diff alone.');

    click('review-mode-compare');
    expect(text('review-mode-sample-change-1')).toContain("The AI reviewer's comment. It read the diff alone.");
    expect(text('review-mode-sample-change-1')).toContain('What to do. Sort a copy.');
    expect(text('review-mode-sample-message')).toBe('Merge the prices. The sorting has to wait.');
    localStorage.removeItem(reviewDraftKey(questionId));
  });

  it('reads only the verdicts it knows from a stored draft', () => {
    localStorage.setItem(reviewDraftKey(QUESTION_ID), JSON.stringify({
      open: true, startedAt: Date.now(), phase: 'review', comments: {}, summary: '',
      verdicts: { count: 'accept', price: 'block', sort: 'maybe', other: 3, proto: 'toString' },
    }));
    expect(readReviewDraft(QUESTION_ID)?.verdicts).toEqual({ count: 'accept', price: 'block' });
    // A draft from before the verdicts, or one with something else in their place, has none.
    localStorage.setItem(reviewDraftKey(QUESTION_ID), JSON.stringify({ open: true, startedAt: Date.now(), phase: 'review', comments: {}, summary: '' }));
    expect(readReviewDraft(QUESTION_ID)?.verdicts).toEqual({});
  });

  it('restores a draft, and leaving keeps the comments for the next start', () => {
    render();
    type('review-mode-comment-0', 'L2: cache the response');
    click('review-mode-start-fixes');

    render();
    expect(host.textContent).toContain('Implement the top fixes');

    let exited = false;
    fixture.componentInstance.exit.subscribe(() => (exited = true));
    click('review-mode-exit');
    expect(exited).toBeTrue();
    const draft = readReviewDraft(QUESTION_ID);
    expect(draft?.open).toBeFalse();
    expect(draft?.comments['src/App.vue']).toBe('L2: cache the response');
  });
});
