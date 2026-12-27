import type { FailureCategory, FailureHint } from '../models/editor-assist.model';
import { classifyFailureCategory } from './error-taxonomy.util';
import { normalizeErrorLine } from './failure-signature.util';
import failureExplainContent from './failure-explain-content.json';

type HintRule = {
  category: FailureCategory;
  hint: FailureHint;
};

type FailureSnapshot = {
  questionId: string;
  category: FailureCategory;
  errorLine: string;
  firstFailName: string;
  passCount: number;
  totalCount: number;
  failCount: number;
  failedTests: Array<{ name: string; errorLine: string }>;
  previousRun?: {
    passCount: number;
    totalCount: number;
    firstFailName?: string;
    signature?: string;
  };
};

/** What the run says about the code as a whole, before any check of the task counts. */
type CodeState = {
  /** The code is still the starter. */
  codeIsStarter?: boolean;
  /** The code could not be loaded, so no test ran. */
  codeDidNotLoad?: boolean;
  /** The tests import what the code exports by default, and there is no such export. */
  noDefaultExport?: boolean;
};

type QuestionHintRule = {
  ruleId: string;
  questionId: string;
  priority: number;
  matches: (snapshot: FailureSnapshot) => boolean;
  buildHint: (snapshot: FailureSnapshot) => FailureHint;
};

const KNOWN_FAILURE_CATEGORIES: FailureCategory[] = [
  'missing-return',
  'undefined-access',
  'wrong-function-call',
  'type-mismatch',
  'off-by-one',
  'async-promise-mismatch',
  'reference-error',
  'assertion-mismatch',
  'syntax-error',
  'timeout',
  'mutability-side-effect',
  'edge-case',
  'unknown',
];

const FAILURE_CATEGORY_SET = new Set<FailureCategory>(KNOWN_FAILURE_CATEGORIES);

const DEFAULT_FALLBACK_HINT: FailureHint = {
  ruleId: 'generic-debug',
  title: 'Start with the first failing test',
  why: 'The run produced a failure pattern that is not yet mapped to a specific rule.',
  actions: [
    'Read the first failing test name and expected value carefully.',
    'Log intermediate variables right before the failing assertion.',
    'Fix one failure at a time and re-run quickly.',
  ],
  confidence: 0.55,
};

const NO_DEFAULT_EXPORT_HINT: FailureHint = {
  ruleId: 'no-default-export',
  title: 'The tests cannot find your function',
  why: 'They import what your code exports by default, and there is no `export default` in it.',
  actions: [
    'Write `export default` in front of the function or class the task asks for, as the starter has it.',
    'Run the tests again before you change anything else. What fails then is about the task.',
  ],
  confidence: 0.97,
};

const NOTHING_BACK_HINT: FailureHint = {
  ruleId: 'nothing-back',
  title: 'The tests get nothing back from your code',
  why: 'They stop at `undefined`, or at something that is not a function, before they reach the rules of the task.',
  actions: [
    'Return the result from the function itself. A `return` inside a callback does not return from the function around it.',
    'If the task asks for a function, or for an object with methods, return exactly that, with the names the tests use.',
    'If the name in the message is one of your own, print its value right before that line.',
  ],
  confidence: 0.9,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isFailureHint(value: unknown): value is FailureHint {
  if (!isRecord(value)) return false;
  const ruleId = value['ruleId'];
  const title = value['title'];
  const why = value['why'];
  const actions = value['actions'];
  const confidence = value['confidence'];
  if (typeof ruleId !== 'string' || !ruleId.trim()) return false;
  if (typeof title !== 'string' || !title.trim()) return false;
  if (typeof why !== 'string' || !why.trim()) return false;
  if (!Array.isArray(actions)) return false;
  if (actions.some((item) => typeof item !== 'string' || !item.trim())) return false;
  if (typeof confidence !== 'number' || !Number.isFinite(confidence)) return false;
  if (confidence < 0 || confidence > 1) return false;
  return true;
}

function parseFailureExplainContent(raw: unknown): { hints: HintRule[]; fallbackHint: FailureHint } {
  if (!isRecord(raw)) {
    return { hints: [], fallbackHint: DEFAULT_FALLBACK_HINT };
  }

  const categoryHintsValue = raw['categoryHints'];
  const categoryHintsRaw = Array.isArray(categoryHintsValue) ? categoryHintsValue : [];
  const hints: HintRule[] = [];
  for (const item of categoryHintsRaw) {
    if (!isRecord(item)) continue;
    const categoryValue = item['category'];
    if (typeof categoryValue !== 'string') continue;
    const category = categoryValue as FailureCategory;
    if (!FAILURE_CATEGORY_SET.has(category)) continue;
    const hintValue = item['hint'];
    if (!isFailureHint(hintValue)) continue;
    hints.push({ category, hint: hintValue });
  }

  const fallbackValue = raw['fallbackHint'];
  const fallbackHint = isFailureHint(fallbackValue) ? fallbackValue : DEFAULT_FALLBACK_HINT;
  return { hints, fallbackHint };
}

const {
  hints: HINTS,
  fallbackHint: FALLBACK_HINT,
} = parseFailureExplainContent(failureExplainContent as unknown);

const HINT_BY_CATEGORY = new Map<FailureCategory, FailureHint>(
  HINTS.map((item) => [item.category, item.hint] as const),
);

function toLower(value: string): string {
  return String(value || '').trim().toLowerCase();
}

function includesAny(value: string, needles: string[]): boolean {
  const text = toLower(value);
  return needles.some((needle) => text.includes(toLower(needle)));
}

function anyFailingTestNameIncludes(snapshot: FailureSnapshot, needles: string[]): boolean {
  return snapshot.failedTests.some((item) => includesAny(item.name, needles));
}

function anyFailingErrorIncludes(snapshot: FailureSnapshot, needles: string[]): boolean {
  return snapshot.failedTests.some((item) => includesAny(item.errorLine, needles));
}

function improvedSincePrevious(snapshot: FailureSnapshot): boolean {
  if (!snapshot.previousRun) return false;
  return snapshot.passCount > snapshot.previousRun.passCount;
}

function buildProgressAwareWhy(snapshot: FailureSnapshot, base: string): string {
  if (improvedSincePrevious(snapshot) && snapshot.failCount > 0) {
    return `Good progress: some tests are now passing. ${base}`;
  }
  if (snapshot.failCount > 1) {
    return `Multiple tests are failing in the same run. ${base}`;
  }
  return base;
}

// Every Angular coding question: all of them use built-in control flow and signal-based solutions.
const ANGULAR_MODERN_TEMPLATE_QUESTION_IDS = [
  'angular-autocomplete-search-starter',
  'angular-chessboard-click-highlight',
  'angular-chips-input-autocomplete',
  'angular-contact-form-starter',
  'angular-control-value-accessor-stepper',
  'angular-counter-starter',
  'angular-debounced-search',
  'angular-dynamic-counter-buttons',
  'angular-dynamic-table-starter',
  'angular-faq-accordion',
  'angular-filterable-user-list',
  'angular-image-slider-starter',
  'angular-input-output-two-way',
  'angular-like-button',
  'angular-multi-step-form-starter',
  'angular-nested-checkboxes',
  'angular-nested-comments',
  'angular-pagination-table',
  'angular-progress-bar-thresholds',
  'angular-shopping-cart-mini',
  'angular-snake-game',
  'angular-star-rating',
  'angular-tabs-switcher',
  'angular-theme-toggle',
  'angular-tictactoe-starter',
  'angular-todo-list-starter',
  'angular-transfer-list',
] as const;

const AUTOCOMPLETE_CLOSING_HINT_RULES = ['angular-autocomplete-search-starter', 'vue-autocomplete-search'].map(
  (questionId): QuestionHintRule => ({
    ruleId: 'autocomplete-dropdown-stays-closed',
    questionId,
    priority: 100,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['selects option', 'outside click']),
    buildHint: (snapshot) => ({
      ruleId: 'autocomplete-dropdown-stays-closed',
      title: 'A pick or an outside click must close the dropdown for good',
      why: buildProgressAwareWhy(
        snapshot,
        'Filling the input with the picked city looks like a new query, so a debounced search can reopen the dropdown after it closed.',
      ),
      actions: [
        'Mark the picked value, then skip opening the dropdown when the search stream or watcher sees that same value.',
        'Clear the mark on the next real input event so typing still opens the dropdown.',
        'Listen for mousedown on the document and close only when the target is outside the component.',
      ],
      confidence: 0.82,
    }),
  }),
);

// The React, Angular and Vue Debounced Search tasks share the late-answer check; each framework ignores that answer its
// own way.
const DEBOUNCED_SEARCH_LATE_ANSWER_ACTIONS: ReadonlyArray<readonly [string, string[]]> = [
  ['react-debounced-search', [
    'Give each effect run its own `let isCurrent = true`, and set it to `false` in the cleanup the effect returns.',
    'Return early from the `then` and `catch` of `fakeApiSearch` while `isCurrent` is `false`, before any state is set.',
    'Clear the timeout in the same cleanup, so a search that has not started yet never starts.',
  ]],
  ['angular-debounced-search', [
    'Map each debounced term to its request with `switchMap`: a newer term unsubscribes from the request still running for the older one.',
    '`mergeMap` and `concatMap` keep every request alive, so the older answer still arrives and shows results for a query that was replaced.',
    'Without a pipeline, unsubscribe from the previous request before starting the next one.',
  ]],
  ['vue-debounced-search', [
    'Declare `let stale = false` inside the watcher callback, so each run has a flag of its own.',
    'Set `stale = true` in the cleanup the watcher callback receives as its third argument (`onInvalidate` in the starter, `onCleanup` in the Vue docs), next to `clearTimeout`.',
    'Return early from the `then` and `catch` of `fakeApiSearch` while `stale` is `true`.',
  ]],
];

const DEBOUNCED_SEARCH_LATE_ANSWER_HINT_RULES = DEBOUNCED_SEARCH_LATE_ANSWER_ACTIONS.map(
  ([questionId, actions]): QuestionHintRule => ({
    ruleId: 'debounced-search-late-answer',
    questionId,
    priority: 100,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['older search that ends late']),
    buildHint: (snapshot) => ({
      ruleId: 'debounced-search-late-answer',
      title: 'Ignore the answer to a query that was already replaced',
      why: buildProgressAwareWhy(
        snapshot,
        'The check types bob while the search for alice is still running. The alice answer arrives first, and it must not show, because only the bob search is current.',
      ),
      actions: [...actions],
      confidence: 0.85,
    }),
  }),
);

const ANGULAR_MODERN_TEMPLATE_HINT_RULES = ANGULAR_MODERN_TEMPLATE_QUESTION_IDS.map(
  (questionId): QuestionHintRule => ({
    ruleId: 'angular-modern-template-compile',
    questionId,
    priority: 130,
    matches: (snapshot) =>
      snapshot.category === 'syntax-error' ||
      anyFailingTestNameIncludes(snapshot, ['compile', 'template', 'preview', '@if', '@for', '@switch']) ||
      anyFailingErrorIncludes(snapshot, [
        'ng5002',
        'ng8001',
        'ng8002',
        'template parse',
        'unexpected closing tag',
        "can't bind to",
        'incomplete block',
        '@if',
        '@for',
        '@switch',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'angular-modern-template-compile',
      title: 'Fix the Angular template compilation contract first',
      why: buildProgressAwareWhy(
        snapshot,
        'Framework assertions cannot be trusted until the standalone component and its modern control-flow template compile and boot.',
      ),
      actions: [
        'Fix the first Angular compiler diagnostic, then check every `@if`, `@for`, or `@switch` block for balanced braces and a valid `track` expression.',
        'Verify standalone `imports` includes the forms modules, directives, or pipes the template actually uses; built-in control flow alone does not require `CommonModule`.',
        'Wait for the preview to boot successfully before debugging assertion mismatches, then re-run one behavior check at a time.',
      ],
      confidence: 0.92,
    }),
  }),
);

// In dev mode an uncalled signal renders as "[Signal: 0]" (or [Computed: …], [Input Signal: …], [Model Signal: …]),
// so a text check that finds that label points at a template that reads a signal without calling it.
const ANGULAR_SIGNAL_READ_HINT_RULES = ANGULAR_MODERN_TEMPLATE_QUESTION_IDS.map(
  (questionId): QuestionHintRule => ({
    ruleId: 'angular-signal-read-in-template',
    questionId,
    priority: 120,
    matches: (snapshot) =>
      anyFailingErrorIncludes(snapshot, ['[signal', '[computed', '[input signal', '[model signal', '[linkedsignal']),
    buildHint: (snapshot) => ({
      ruleId: 'angular-signal-read-in-template',
      title: 'Call a signal where the template reads it',
      why: buildProgressAwareWhy(
        snapshot,
        'The page shows a "[Signal: …]" label, which Angular prints when a template reads a signal without calling it.',
      ),
      actions: [
        'Write `count()` rather than `count` in interpolations: a signal is a function, and the template needs its value.',
        'Check property bindings as well: `[disabled]="isEmpty"` binds the function, which is always truthy, while `[disabled]="isEmpty()"` binds the boolean.',
        'Inputs, models and computed values read the same way, for example `rating()`, `value()` or `filteredUsers()` inside `@for`.',
      ],
      confidence: 0.9,
    }),
  }),
);

// These helpers settle a cancellation with an error named AbortError, and their tests check the rejection by name. A
// plain `new Error('Timeout')` keeps the name "Error", which the matcher reports as
// `Expected Error: Timeout to match {"name":"AbortError"}`.
const ABORT_ERROR_NAME_QUESTION_IDS = ['js-take-latest', 'js-fetch-json-timeout', 'js-stream-to-text'] as const;

const ABORT_ERROR_NAME_HINT_RULES = ABORT_ERROR_NAME_QUESTION_IDS.map(
  (questionId): QuestionHintRule => ({
    ruleId: 'abort-rejection-is-not-abort-error',
    questionId,
    priority: 120,
    matches: (snapshot) =>
      snapshot.failedTests.some(
        (item) => includesAny(item.errorLine, ['to match']) && includesAny(item.errorLine, ['"name":"AbortError"']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'abort-rejection-is-not-abort-error',
      title: 'Reject with an error named AbortError',
      why: buildProgressAwareWhy(
        snapshot,
        'The tests check the rejection by its name. A plain `new Error(...)` keeps the name "Error", so it fails even when the timing is right.',
      ),
      actions: [
        'When the signal already carries an AbortError as its reason, reject with that reason.',
        "Otherwise create the error and rename it: `const err = new Error('Timeout'); err.name = 'AbortError';`.",
        "Use the same kind of error on every cancellation path the task has (a timeout, the caller's signal, a newer call), so callers can tell a cancellation from a real failure.",
      ],
      confidence: 0.9,
    }),
  }),
);

const QUESTION_HINT_RULES: QuestionHintRule[] = [
  ...ANGULAR_MODERN_TEMPLATE_HINT_RULES,
  ...ANGULAR_SIGNAL_READ_HINT_RULES,
  ...ABORT_ERROR_NAME_HINT_RULES,
  {
    ruleId: 'angular-cva-writes-reach-view',
    questionId: 'angular-control-value-accessor-stepper',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['starts with', 'reset writes', 'disabling the form control']) ||
      anyFailingErrorIncludes(snapshot, ['ng01203', 'no value accessor']),
    buildHint: (snapshot) => ({
      ruleId: 'angular-cva-writes-reach-view',
      title: "Let the form's writes reach the OnPush stepper",
      why: buildProgressAwareWhy(
        snapshot,
        "The form calls writeValue and setDisabledState from outside the stepper's template, so an OnPush view only shows them when they land in signals.",
      ),
      actions: [
        'In `writeValue`, set the `value` signal, falling back to `min()` for `null`; in `setDisabledState`, set the `disabled` signal.',
        'Keep the `NG_VALUE_ACCESSOR` provider with `useExisting: forwardRef(() => QuantityStepperComponent)` and `multi: true`; without it `formControlName` throws NG01203.',
        'Store the callbacks from `registerOnChange` and `registerOnTouched`, and call the change callback from `step()` after clamping.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'angular-pagination-page-label',
    questionId: 'angular-pagination-table',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['starts on page 1 of 4', 'the page label follows']),
    buildHint: (snapshot) => ({
      ruleId: 'angular-pagination-page-label',
      title: 'Show five rows and a "Page X of Y" label',
      why: buildProgressAwareWhy(
        snapshot,
        'The checks count five table rows, look for the label "Page 1 of 4", click Next and then look for "Page 2 of 4".',
      ),
      actions: [
        'Render the label as `Page {{ currentPage() + 1 }} of {{ totalPages() }}`; the page index itself stays 0-based.',
        'Fill the table from a slice of `pageSize` users that starts at `currentPage() * pageSize`.',
        'Compute `totalPages` with `Math.ceil(users.length / pageSize)`, so the 20 users give 4 pages.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'angular-star-rating-radio-group',
    questionId: 'angular-star-rating',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['clicking a star', 'arrow keys move the rating']),
    buildHint: (snapshot) => ({
      ruleId: 'angular-star-rating-radio-group',
      title: 'Make the stars one radio group that the keyboard can move',
      why: buildProgressAwareWhy(
        snapshot,
        "The checks read each star's aria-checked and tabindex and press the arrow keys on a focused star, so the rating, the checked star and focus have to move together.",
      ),
      actions: [
        'Set the rating in `onRate`; with `rating = model(0)`, `rating.set(value)` also emits `ratingChange` for `[(rating)]`.',
        'Bind `role="radio"` and `[attr.aria-checked]="star === rating()"` on each star, so exactly one is checked; `aria-pressed` on every filled star does not pass.',
        'Give the checked star `tabindex="0"` (the first star while the rating is 0) and the rest `-1`.',
        'In the keydown handler, map Right and Down to +1 and Left and Up to -1, wrap past either end, set the rating and call `focus()` on the star you checked.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'angular-chessboard-size-on-change',
    questionId: 'angular-chessboard-click-highlight',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['board size applies on change']),
    buildHint: (snapshot) => ({
      ruleId: 'angular-chessboard-size-on-change',
      title: 'Apply the size on change and show the clamped number',
      why: buildProgressAwareWhy(
        snapshot,
        'The check commits whole sizes such as 12, 25, 30 and 1 and expects the board and the field to settle on the clamped size.',
      ),
      actions: [
        'Bind `(change)` on the size field rather than `(input)`, so a two-digit size is applied once it is complete.',
        'Clamp with `Math.max(minSize, Math.min(maxSize, Math.trunc(value)))`, and keep the current size for an empty or non-numeric field.',
        'Write the clamped number back into the field: `[value]` only updates it when the size changes, so 30 on a 20 by 20 board would stay on screen.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'angular-chessboard-single-selection',
    questionId: 'angular-chessboard-click-highlight',
    priority: 100,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['highlights only that cell']),
    buildHint: (snapshot) => ({
      ruleId: 'angular-chessboard-single-selection',
      title: 'Keep one selected key and clear it on resize',
      why: buildProgressAwareWhy(
        snapshot,
        'The check clicks two cells, expects one `cell--active` each time and the matching status line, then resizes and expects no selection.',
      ),
      actions: [
        'In `onCellClick(row, col)`, store `cellKey(row, col)` in `selectedKey`; the previous cell loses its class because its key no longer matches.',
        "Count rows and columns from 1 in the status: 'Selected: row 2, column 2' for the cell at index 9 of an 8 by 8 board.",
        'Set `selectedKey` back to `null` whenever the size changes.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'angular-nested-comments-reply-toggle',
    questionId: 'angular-nested-comments',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['a second click closes it']),
    buildHint: (snapshot) => ({
      ruleId: 'angular-nested-comments-reply-toggle',
      title: 'Let Reply close the box it opened',
      why: buildProgressAwareWhy(
        snapshot,
        'The check adds two comments, opens Reply on one and then the other, expects one box at a time, and then clicks the open Reply again to close it.',
      ),
      actions: [
        'In `toggleReply(id)`, store `null` when `activeReplyId()` already equals `id`, and `id` otherwise: `activeReplyId.update((active) => (active === id ? null : id))`.',
        'Render the box with `@if (activeReplyId() === comment.id)`, so one stored id means at most one open box.',
        'Bind `[attr.aria-expanded]` on the Reply button to the same comparison.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'vue-nested-checkboxes-parent-setter',
    questionId: 'vue-nested-checkboxes',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['checking the parent checks every child']),
    buildHint: (snapshot) => ({
      ruleId: 'vue-nested-checkboxes-parent-setter',
      title: "Let a click on the parent check every child",
      why: buildProgressAwareWhy(
        snapshot,
        'The check clicks the parent checkbox and expects it and all three children to be checked.',
      ),
      actions: [
        'Make `allChecked` a writable `computed`: `get` compares the checked count with the number of children, and `set(checked)` assigns `child.checked = checked` to every child.',
        'Bind the parent with `v-model="allChecked"`, so a click calls the setter; Vue tracks the flags changed in place.',
        'Bind `:indeterminate` to a computed that is true when some but not all children are checked.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-star-rating-radio-group',
    questionId: 'react-star-rating',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['clicking a star', 'arrow keys move the rating']),
    buildHint: (snapshot) => ({
      ruleId: 'react-star-rating-radio-group',
      title: 'Make the stars one radio group that the keyboard can move',
      why: buildProgressAwareWhy(
        snapshot,
        "The checks read each star's aria-checked and tabindex and press the arrow keys on a focused star, so the rating, the checked star and focus have to move together.",
      ),
      actions: [
        'Call `onChange(value)` in `handleRate`, so the parent state and the hint update.',
        'Render `role="radio"` and `aria-checked={star === rating}` on each star, so exactly one is checked; `aria-pressed` on every filled star does not pass.',
        'Give the checked star `tabIndex={0}` (the first star while the rating is 0) and the rest `-1`.',
        'In `handleKeyDown`, map Right and Down to +1 and Left and Up to -1, wrap past either end, call `onChange` and focus the new star through a `useRef` array that ref callbacks fill.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'vue-star-rating-radio-group',
    questionId: 'vue-star-rating',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['clicking a star', 'arrow keys move the rating']),
    buildHint: (snapshot) => ({
      ruleId: 'vue-star-rating-radio-group',
      title: 'Make the stars one radio group that the keyboard can move',
      why: buildProgressAwareWhy(
        snapshot,
        "The checks read each star's aria-checked and tabindex and press the arrow keys on a focused star, so the rating, the checked star and focus have to move together.",
      ),
      actions: [
        'Set `rating.value` in `handleRate` when the value is between 1 and `max`.',
        'Bind `role="radio"` and `:aria-checked="star === rating"` on each star, so exactly one is checked.',
        'Bind `:tabindex="star === tabStop ? 0 : -1"`, so only the checked star (the first one while the rating is 0) is in the Tab order.',
        'In `handleKeydown`, map Right and Down to +1 and Left and Up to -1, wrap past either end, set the rating and focus the new star through a function ref that stores each button at its index.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-nested-comments-reply-toggle',
    questionId: 'react-nested-comments',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['a second click closes it']),
    buildHint: (snapshot) => ({
      ruleId: 'react-nested-comments-reply-toggle',
      title: 'Let Reply close the box it opened',
      why: buildProgressAwareWhy(
        snapshot,
        'The check adds two comments, opens Reply on one and then the other, expects one box at a time, and then clicks the open Reply again to close it.',
      ),
      actions: [
        'In `toggleReply(id)`, store `null` when the open id already equals `id`, and `id` otherwise: `setActiveReplyId((active) => (active === id ? null : id))`.',
        'Render the box only when `activeReplyId === c.id`, so one stored id means at most one open box.',
        'Bind `aria-expanded` on the Reply button to the same comparison.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'vue-nested-comments-reply-toggle',
    questionId: 'vue-nested-comments',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['a second click closes it']),
    buildHint: (snapshot) => ({
      ruleId: 'vue-nested-comments-reply-toggle',
      title: 'Let Reply close the box it opened',
      why: buildProgressAwareWhy(
        snapshot,
        'The check adds two comments, opens Reply on one and then the other, expects one box at a time, and then clicks the open Reply again to close it.',
      ),
      actions: [
        'In `toggleReply(id)`, set `activeReplyId.value` to `null` when it already equals `id`, and to `id` otherwise.',
        'Render the box only when `activeReplyId.value === c.id`, so one stored id means at most one open box.',
        "Pass `'aria-expanded': activeReplyId.value === c.id` to the Reply button.",
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'vue-chessboard-size-on-change',
    questionId: 'vue-chessboard-click-highlight',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['board size applies on change']),
    buildHint: (snapshot) => ({
      ruleId: 'vue-chessboard-size-on-change',
      title: 'Apply the size on change and show the clamped number',
      why: buildProgressAwareWhy(
        snapshot,
        'The check commits whole sizes such as 12, 25, 30 and 1 and expects the board and the field to settle on the clamped size.',
      ),
      actions: [
        'Bind `@change` on the size field rather than `@input`, so a two-digit size is applied once it is complete.',
        'Clamp with `Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.trunc(value)))`, and keep the current size for an empty or non-numeric field.',
        'Write the clamped number back into the field: `:value` is written again only when the board re-renders, so 30 on a 20 by 20 board would stay on screen.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-chessboard-size-on-change',
    questionId: 'react-chessboard-click-highlight',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['board size applies on change']),
    buildHint: (snapshot) => ({
      ruleId: 'react-chessboard-size-on-change',
      title: 'Apply the size on the native change event and show the clamped number',
      why: buildProgressAwareWhy(
        snapshot,
        'The check commits whole sizes such as 12, 25, 30 and 1 and expects the board and the field to settle on the clamped size.',
      ),
      actions: [
        'Do the work in `applySize`: React\'s `onChange` runs on every keystroke, so the starter already calls `applySize` from the native `change` event (Enter, blur or the arrows).',
        'Clamp with `Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.trunc(value)))`, and keep the current size for an empty or non-numeric field.',
        'Call `setSizeText(String(clamped))` every time, so 30 on a 20 by 20 board is rewritten to 20 even though the size does not change.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-chessboard-single-selection',
    questionId: 'react-chessboard-click-highlight',
    priority: 100,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['highlights only that cell']),
    buildHint: (snapshot) => ({
      ruleId: 'react-chessboard-single-selection',
      title: 'Keep one selected key and clear it on resize',
      why: buildProgressAwareWhy(
        snapshot,
        'The check clicks two cells, expects one `cell--active` each time and the matching status line, then resizes and expects no selection.',
      ),
      actions: [
        'In `onSelectCell(row, col)`, call `setSelectedKey(toKey(row, col))`; the previous cell loses its class because its key no longer matches.',
        "Count rows and columns from 1 in the status: 'Selected: row 2, column 2' for the cell at index 9 of an 8 by 8 board.",
        'Call `setSelectedKey(null)` whenever the size changes.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'vue-chessboard-single-selection',
    questionId: 'vue-chessboard-click-highlight',
    priority: 100,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['highlights only that cell']),
    buildHint: (snapshot) => ({
      ruleId: 'vue-chessboard-single-selection',
      title: 'Keep one selected key and clear it on resize',
      why: buildProgressAwareWhy(
        snapshot,
        'The check clicks two cells, expects one `cell--active` each time and the matching status line, then resizes and expects no selection.',
      ),
      actions: [
        'In `onCellClick(row, col)`, store `cellKey(row, col)` in `selectedKey.value`; the previous cell loses its class because its key no longer matches.',
        "Count rows and columns from 1 in the status: 'Selected: row 2, column 2' for the cell at index 9 of an 8 by 8 board.",
        'Set `selectedKey.value` back to `null` whenever the size changes.',
      ],
      confidence: 0.8,
    }),
  },
  ...AUTOCOMPLETE_CLOSING_HINT_RULES,
  ...DEBOUNCED_SEARCH_LATE_ANSWER_HINT_RULES,
  {
    ruleId: 'react-fetch-list-states-request-union',
    questionId: 'react-fetch-list-states',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['empty state', 'retry recovers', 'loading state']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-fetch-list-states-request-union',
      title: 'Drive every branch from one request status',
      why: buildProgressAwareWhy(
        snapshot,
        'The empty, error and loading checks each expect exactly one status to be rendered, so parallel booleans or a missing reset leave the previous branch on screen.',
      ),
      actions: [
        "Hold the request in one union: `{ status: 'loading' } | { status: 'success'; members } | { status: 'empty' } | { status: 'error'; message }`.",
        "Set `{ status: 'loading' }` at the top of the effect and map an empty list to `empty`, a non-empty list to `success` and a rejection to `error`.",
        'Render the Retry button only on `error` and make it bump a counter that the effect depends on.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'react-fetch-list-states-default',
    questionId: 'react-fetch-list-states',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-fetch-list-states-default',
      title: 'Fetch in an effect and ignore stale responses',
      why: buildProgressAwareWhy(
        snapshot,
        'The rows appear only after `fetchTeam(mode)` resolves inside an effect that re-runs when the mode or the retry counter changes.',
      ),
      actions: [
        'Call `fetchTeam(mode)` inside `useEffect` with `[mode, attempt]` as dependencies.',
        'Flip a `cancelled` flag in the cleanup and return early in `.then` and `.catch` when it is set.',
        'Render one `.user-row` per member with `member.id` as the key.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-debug-api-misuse-root-causes',
    questionId: 'react-debug-api-misuse',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['first page', 'refetches', 'older query', 'failed request', 'count line', 'without matches']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-debug-api-misuse-root-causes',
      title: 'Check how the component reads, repeats and guards the API call',
      why: buildProgressAwareWhy(
        snapshot,
        'Each failing check maps to one misuse: the response field, the effect dependencies, the missing stale-response guard, or the missing catch.',
      ),
      actions: [
        'Type the `.then` callback as `SearchResponse` and read `items` and `total` instead of `results`.',
        'Depend on `[query]`, set the loading state at the top of the effect, and flip a `cancelled` flag in the cleanup.',
        'Add a `.catch` that stores the error message so the loading line disappears and the next search clears it.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'react-debug-api-misuse-default',
    questionId: 'react-debug-api-misuse',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-debug-api-misuse-default',
      title: 'Drive every branch from the latest search result',
      why: buildProgressAwareWhy(
        snapshot,
        'Rows, the count line, the empty state and the error line should all come from the state that the latest request produced.',
      ),
      actions: [
        'Keep one status union: loading, success with `items` and `total`, and error with a message.',
        'Render the rows and the count line only on success with `total > 0`, and the empty state only when `total === 0`.',
        'Read the count from `total`; the page shows at most five items.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-debug-transcript-sync-root-causes',
    questionId: 'react-debug-transcript-sync',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['filters the transcript', 'pause stops', 'double speed', 'previous language', 'position line']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-debug-transcript-sync-root-causes',
      title: 'Check what each effect captures, cleans up and depends on',
      why: buildProgressAwareWhy(
        snapshot,
        'Each failing check maps to one cause: the rate captured by the interval, the interval that is never cleared, the filter effect that depends on the lines only, or the transcript response that is never cancelled.',
      ),
      actions: [
        'List `rate` and the line count among the clock effect\'s dependencies and return a cleanup that calls `clearInterval`.',
        'Replace the filter effect and its state with `useMemo` over `[lines, query]`.',
        'Flip a `cancelled` flag in the transcript effect cleanup and return early in the `.then` when it is set.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'react-files-table-select-all-selection',
    questionId: 'react-files-table-select-all',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['select all covers', 'deselection on another page', 'select all follows', 'download enables']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-files-table-select-all-selection',
      title: 'Store the selection as a mode plus exceptions keyed by file id',
      why: buildProgressAwareWhy(
        snapshot,
        'Select all has to cover files on pages that were never rendered, and an untick on page two has to survive paging. A set of the current page ids can do neither; a mode of all with a set of unticked ids can.',
      ),
      actions: [
        'Hold `{ mode: \'none\' | \'all\', exceptions: Set<string> }` and toggle one id in the exceptions per row click.',
        'Treat a file as selected when it is available and the mode and the exceptions agree; count only matching available files.',
        'Derive the header state from that count, set `aria-checked="mixed"` in markup and `indeterminate` in an effect.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-files-table-select-all-default',
    questionId: 'react-files-table-select-all',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-files-table-select-all-default',
      title: 'Derive the visible rows from the filter, the sort and the page',
      why: buildProgressAwareWhy(
        snapshot,
        'The first page, the sort and the empty line all read one derived list: filter by name, sort by name or size, then slice the page.',
      ),
      actions: [
        'Compute the matching rows with `useMemo` over the filter and the sort key, and reset the page to one when the filter changes.',
        'Sort by `localeCompare` on names or by `sizeKb`, and press the matching sort button with `aria-pressed`.',
        'Render an `.empty` line instead of the table when nothing matches, and disable `.download` without a selection.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-webhook-deliveries-four-tasks-requests',
    questionId: 'react-webhook-deliveries-four-tasks',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['older source', 'legacy export', 'reloads the current source', 'failed refresh']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-webhook-deliveries-four-tasks-requests',
      title: 'Number every request, narrow the payload, and reproduce the refresh report',
      why: buildProgressAwareWhy(
        snapshot,
        'Three of the four tasks fail for one reason each: an answer from an older request still paints the screen, the legacy export is cast instead of narrowed, and Refresh does not reload the source the select shows.',
      ),
      actions: [
        'Keep a request counter in a ref, bump it per request and in the effect cleanup, and return early in `.then` and `.catch` when the number is no longer the newest.',
        'Replace the cast in `parseDeliveries` with `Array.isArray`, a record guard, `typeof` checks per field and a status allow-list, and count the records you drop.',
        'Switch to the legacy export, press Refresh and log the source the request uses; once it matches the select, keep the rows on screen while a refresh runs and when it fails.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-frame-player-controller-timer',
    questionId: 'js-frame-player-controller',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['every 1000 / fps', 'higher frame rate', 'pause holds', 'twice changes nothing', 'stops playback for good', 'its own frame']),
    buildHint: (snapshot) => ({
      ruleId: 'js-frame-player-controller-timer',
      title: 'Keep one pending timer, and clear it on every stop',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests count the frames shown after the fake clock moves: after play, after play or pause twice, after a pause, after destroy and with two players side by side.',
      ),
      actions: [
        'Schedule one timeout at a time and treat "a timeout is pending" as "playing", so play() while playing can return.',
        'Clear the pending timeout with clearTimeout before setting it to null; forgetting it does not cancel it.',
        'Stop scheduling after the last frame shows, and keep the frame, the rate and the timer inside createFramePlayer.',
        'After destroy(), return from play, seek and setFps before looking at their arguments.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-frame-player-controller-seek',
    questionId: 'js-frame-player-controller',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['seek shows', 'seek while playing', 'last frame while playing', 'starts again from frame 0', 'single frame', 'seek throws', 'bad seek']),
    buildHint: (snapshot) => ({
      ruleId: 'js-frame-player-controller-seek',
      title: 'Validate, show the frame, then re-time',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests seek while paused and while playing, seek to the last frame, play from the last frame and pass indexes that are not frames, also while playing.',
      ),
      actions: [
        'Throw a RangeError for anything but an integer from 0 to frameCount - 1, before changing the frame or touching the timer.',
        'Call renderFrame at once, and while playing clear the pending timeout and schedule a new one, or stop on the last frame.',
        'On play() while the last frame shows, show frame 0 first and then play on.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-frame-player-controller-callback',
    questionId: 'js-frame-player-controller',
    priority: 98,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['call the player back']),
    buildHint: (snapshot) => ({
      ruleId: 'js-frame-player-controller-callback',
      title: 'Settle the timer before you call renderFrame',
      why: buildProgressAwareWhy(snapshot, 'This test pauses, seeks and destroys the player from inside renderFrame, then counts the frames that follow.'),
      actions: [
        'In the tick, schedule the next frame or stop first, and call renderFrame last, so nothing after it can undo a pause or a destroy.',
        'Do the same in play() and seek(): change the frame and the timer, then show the frame, so a seek from inside renderFrame leaves one timer.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-frame-player-controller-rate',
    questionId: 'js-frame-player-controller',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['setFps']),
    buildHint: (snapshot) => ({
      ruleId: 'js-frame-player-controller-rate',
      title: 'Restart the countdown when the rate changes',
      why: buildProgressAwareWhy(snapshot, 'These tests change the rate while playing and while paused, set the same rate again while playing, and pass rates that are not positive numbers.'),
      actions: [
        'Store the new rate, and while playing clear the pending timeout and schedule again, so the next frame comes 1000 / fps ms after the call, even when the rate did not change.',
        'Throw a RangeError for 0, negative, NaN, Infinity and non-numbers, and keep the old rate.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-frame-player-controller-default',
    questionId: 'js-frame-player-controller',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-frame-player-controller-default',
      title: 'Show frame 0 and check the options first',
      why: buildProgressAwareWhy(
        snapshot,
        'Every test creates a player on the fake clock and expects frame 0 to show once at creation before anything else.',
      ),
      actions: [
        'Throw a RangeError for a frameCount that is not a positive integer or an fps that is not a positive, finite number, and a TypeError when renderFrame is not a function.',
        'Call renderFrame(0) once, then return the seven methods, with play() moving to the next frame every 1000 / fps ms.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-named-task-scheduler-lanes',
    questionId: 'js-named-task-scheduler',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['one after another', 'side by side', 'throws or rejects', 'schedule more work', 'own lanes and listeners']),
    buildHint: (snapshot) => ({
      ruleId: 'js-named-task-scheduler-lanes',
      title: 'Keep one queue per name, and start the next task when one settles',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests read the order in which tasks start and end on the fake clock, for one name, for two names, after a failure and when a task schedules more work.',
      ),
      actions: [
        'Keep a lane per name with the running task and a queue; start a task only when its lane has nothing running.',
        'When a task settles, successfully or not, free its lane and start the next task under that name.',
        'Call the task inside try, so a task that throws at once rejects like one that rejects later, and keep the lanes and the listeners inside createScheduler.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-named-task-scheduler-cancel',
    questionId: 'js-named-task-scheduler',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['cancel aborts', 'its own signal', 'ignores its signal', 'rejects later', 'clear aborts', 'leave other names alone', 'nothing running']),
    buildHint: (snapshot) => ({
      ruleId: 'js-named-task-scheduler-cancel',
      title: 'Settle a cancelled task once, then move its lane on',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests cancel and clear while tasks run, check the AbortError, the signal and the cancel events, and let a cancelled task resolve or reject late.',
      ),
      actions: [
        "Give every task an AbortController of its own. On cancel, abort the running task's controller, reject its promise with the signal's reason, a DOMException named AbortError, and start the next task right away.",
        'Mark every job once it settles, and ignore whatever a cancelled task returns or throws later: no event, and its lane stays with the next task.',
        'On clear, reject the queued tasks as well, with one cancel event each and no start, and leave every other name alone.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-named-task-scheduler-events',
    questionId: 'js-named-task-scheduler',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['fires start', 'removes that listener']),
    buildHint: (snapshot) => ({
      ruleId: 'js-named-task-scheduler-events',
      title: 'Fire one start and one ending event per task',
      why: buildProgressAwareWhy(snapshot, 'These tests record every event across a done, an error and a cancel, and remove one of two listeners halfway.'),
      actions: [
        'Fire start when a task begins, then done with its value, error with its error, or cancel.',
        "Report a finished or cancelled task before the next task under its name starts, and return a function from on that removes that one listener.",
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-named-task-scheduler-default',
    questionId: 'js-named-task-scheduler',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-named-task-scheduler-default',
      title: 'Run the tasks of one name in order first',
      why: buildProgressAwareWhy(
        snapshot,
        'Every test schedules tasks on the fake clock and reads when each one starts and how its promise settles.',
      ),
      actions: [
        'Return a promise from schedule that settles as the task does, and call the task with an AbortSignal.',
        'Throw a TypeError, or reject with one, for a name that is not a non-empty string or a task that is not a function.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-text-editor-undo-redo-history',
    questionId: 'js-text-editor-undo-redo',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['undo puts back', 'redo puts back', 'walk the history', 'drops the edits', 'changes nothing', 'not an edit', 'report whether', 'canUndo and canRedo', 'its own undo step', 'own text and history']),
    buildHint: (snapshot) => ({
      ruleId: 'js-text-editor-undo-redo-history',
      title: 'Record each edit with the cursor on both sides',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests make edits, move the cursor, undo and redo, and read the text and the cursor after every step.',
      ),
      actions: [
        'Store each edit as where it happened, the text it removed and inserted, and the cursor before and after it.',
        'Undo reverts the latest edit and restores the cursor from before it; redo applies it again and restores the cursor from after it.',
        'Empty the redo stack on every new edit, skip calls that change nothing, and leave the history alone when the cursor moves.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-text-editor-undo-redo-buffer',
    questionId: 'js-text-editor-undo-redo',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['starts with the given text', 'insert types', 'delete removes', 'moveCursor stays']),
    buildHint: (snapshot) => ({
      ruleId: 'js-text-editor-undo-redo-buffer',
      title: 'Keep the text and the cursor in step',
      why: buildProgressAwareWhy(snapshot, 'These tests read the text and the cursor after inserting, deleting and moving at the start, the middle and the end.'),
      actions: [
        'Start the cursor at the end of the starting text, and move it past what insert types.',
        'Delete only back to the start of the text and move the cursor to where the deleted text began.',
        'Clamp moveCursor to 0 and the length of the text.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-text-editor-undo-redo-arguments',
    questionId: 'js-text-editor-undo-redo',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['throws a TypeError', 'throws a RangeError']),
    buildHint: (snapshot) => ({
      ruleId: 'js-text-editor-undo-redo-arguments',
      title: 'Check every argument before changing anything',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests pass text that is not a string and counts or positions that are not whole numbers, Infinity included, then check that nothing was recorded and redo still works.',
      ),
      actions: [
        'Throw a TypeError from the constructor and insert when the text is not a string, null included.',
        'Throw a RangeError from delete unless the count is an integer of 0 or more, and from moveCursor unless the position is an integer; Number.isInteger rejects NaN and Infinity.',
        'Check before touching the text, the cursor or either stack, so a refused call leaves undo and redo as they were.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-text-editor-undo-redo-default',
    questionId: 'js-text-editor-undo-redo',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-text-editor-undo-redo-default',
      title: 'Keep a text and a cursor first',
      why: buildProgressAwareWhy(snapshot, 'Every test creates an editor and reads getText() and getCursor() after each call.'),
      actions: [
        'Store the starting text and put the cursor at its end, then make insert and delete change the text at the cursor.',
        'Throw a TypeError for text that is not a string and a RangeError for a count or position that is not a whole number, before changing anything.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-frame-sequence-player-timer',
    questionId: 'react-frame-sequence-player',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['one still at a time', 'Replay starts over', 'no second timer', 'Switching cameras', 'leaves no timer running']),
    buildHint: (snapshot) => ({
      ruleId: 'react-frame-sequence-player-timer',
      title: 'Let one effect own the playback timer',
      why: buildProgressAwareWhy(
        snapshot,
        'The playback checks wait for the still to move on, then look for any timer still running after a pause, the last still, a camera switch or unmounting.',
      ),
      actions: [
        'Start the interval in an effect that runs while playing, and clear it in that effect\'s cleanup rather than in the click handler.',
        'Move to the next still with a functional update; the callback was created by an older render, so `index` inside it is old.',
        'On the last still, set playing to false so the cleanup runs, and let the button read `Replay` there.',
        'Reset the still and the play state wherever a camera starts loading.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'react-frame-sequence-player-timeline',
    questionId: 'react-frame-sequence-player',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['marker shows its still', 'range input follows', 'Arrow keys step']),
    buildHint: (snapshot) => ({
      ruleId: 'react-frame-sequence-player-timeline',
      title: 'Drive the timeline, the range input and the keys from one index',
      why: buildProgressAwareWhy(
        snapshot,
        'The timeline checks click markers by their time, read `aria-current` and the range input\'s value, and press keys with focus on `.player`.',
      ),
      actions: [
        'Name each `.marker` with `timeLabel` in `aria-label`, and give only the current one `aria-current="true"`.',
        'Change only the index on a marker click, so playback carries on or stays paused.',
        'Give `.scrubber` `min` 1 and `max` M, with the still\'s number as its value.',
        'Make `.player` focusable with `tabIndex` 0 and handle ArrowLeft, ArrowRight and `\' \'` in its `onKeyDown`, within the first and last still.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-frame-sequence-player-default',
    questionId: 'react-frame-sequence-player',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-frame-sequence-player-default',
      title: 'Load the camera\'s stills with one state at a time',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check starts by waiting for `Frame 1 of 16` in `.position`, so the stills have to load before playback, the timeline or the keys can be checked.',
      ),
      actions: [
        'Call `fetchFrames(camera)` in an effect keyed on the camera, and show `Loading frames…`, `Could not load frames` with `.retry`, or `No frames for this camera` one at a time.',
        'Render the current still as `img.frame` with `Frame N at HH:MM`, and `Frame N of M` in `.position` with its `timeLabel` in `.time`.',
        'Let Retry load the same camera again, for example by bumping a counter the effect depends on.',
        'Drop an answer that arrives after the camera changed, for example with a flag the effect\'s cleanup clears.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-event-log-design-spec-layout',
    questionId: 'react-event-log-design-spec',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['type scale', 'spacing, border and radius', 'side by side', 'under the preview', 'scrolls sideways']),
    buildHint: (snapshot) => ({
      ruleId: 'react-event-log-design-spec-layout',
      title: 'Compare each failing value with the token it comes from',
      why: buildProgressAwareWhy(
        snapshot,
        'The style checks read computed values at 1024, 600 and 375 px wide, so a browser default or a nearby number shows up as a failure with the value it found.',
      ),
      actions: [
        'Read the failure message: it names the class, the property and the value the page computed, so set that property on that class to the spec\'s token.',
        'Reset what a `button` brings by default on `.event-row`: font, padding, border and background.',
        'Put the 900 px breakpoint on `.events-screen`, with 24 px between the two columns above it and 16 px between the stacked parts below it.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'react-event-log-design-spec-behaviour',
    questionId: 'react-event-log-design-spec',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['building time zone', 'Clicking a row', 'Filter by title input', 'selection stays']),
    buildHint: (snapshot) => ({
      ruleId: 'react-event-log-design-spec-behaviour',
      title: 'Check the time zone, the pressed state and the filter',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks read text and attributes, not styles: the local times, `aria-pressed` on every row, the preview\'s picture and the filtered rows.',
      ),
      actions: [
        'Format `at * 1000` with `Intl.DateTimeFormat` and `timeZone: TIME_ZONE`, then lower-case the day period.',
        'Give every row `aria-pressed`, `true` on the selected one and `false` on the rest, and take the preview\'s `src` and `alt` from the selected event.',
        'Compare only the title with the typed text, both in one case, and show `.no-events` when no row is left.',
        'Keep the selected event\'s id rather than its place in the filtered list, so the selection survives the filter and a filtered row selects its own event.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-event-log-design-spec-default',
    questionId: 'react-event-log-design-spec',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-event-log-design-spec-default',
      title: 'Build the markup with the spec\'s class names first',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check starts by counting four `.event-row` buttons, so the structure has to be in place before any style can be compared.',
      ),
      actions: [
        'Render `.preview` and `.event-panel` inside `.events-screen`, with `input.filter` above `.event-list`.',
        'Render one `button.event-row` per event with `img.event-thumb`, `.event-title`, `.event-subtitle`, `.event-meta` and `.event-time`.',
        'Then style the parts one by one from the spec\'s tokens.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-grid-rectangle-selection-mouse',
    questionId: 'react-grid-rectangle-selection',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['drag selects', 'drag works in any direction', 'Shift and a click']),
    buildHint: (snapshot) => ({
      ruleId: 'react-grid-rectangle-selection-mouse',
      title: 'Keep where the selection started and move only where it ends',
      why: buildProgressAwareWhy(
        snapshot,
        'The drag and Shift-click checks press on one cell, pass over others with the button down and release on a last one, in every direction.',
      ),
      actions: [
        'Hold the cell where the selection started and the cell where it is now, and derive the rectangle with the smaller and larger row and column.',
        'While the button is down, move only the second cell to the cell under the pointer; end the drag on a `mouseup` anywhere.',
        'With Shift, keep the first cell and move the second one to the cell clicked.',
      ],
      confidence: 0.83,
    }),
  },
  {
    ruleId: 'react-grid-rectangle-selection-keys',
    questionId: 'react-grid-rectangle-selection',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Arrow keys move', 'Shift and an arrow', 'Escape clears', 'makes it the active cell', 'one tab stop']),
    buildHint: (snapshot) => ({
      ruleId: 'react-grid-rectangle-selection-keys',
      title: 'Move the active cell, its tabindex and the real focus together',
      why: buildProgressAwareWhy(
        snapshot,
        'The keyboard checks focus a cell, press arrow keys and then read the summary, `tabindex` and which cell holds focus.',
      ),
      actions: [
        'Handle the keys on the sheet, clamp the next cell to the edges, and call `focus()` on it.',
        'Give the active cell `tabindex="0"` and every other cell `-1`.',
        'Without Shift, select the new cell alone; with Shift, keep where the selection started. Escape clears the selection.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-grid-rectangle-selection-default',
    questionId: 'react-grid-rectangle-selection',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-grid-rectangle-selection-default',
      title: 'Select one cell on a press and show it',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check reads `aria-selected` on the cells and the text of `.selection-summary`, so a single selected cell has to show in both first.',
      ),
      actions: [
        'Keep the selection in state and set `aria-selected` to `true` or `false` on every cell from it.',
        'Select a cell when the mouse goes down on it; the checks press and release like a hand does.',
        'Write `.selection-summary` as `No cells selected`, `C3 · 1 cell` or `B2:D6 · 15 cells`.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-json-tree-viewer-tree',
    questionId: 'react-json-tree-viewer',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['nested object', 'Arrays show', 'Deep values', 'stays collapsed']),
    buildHint: (snapshot) => ({
      ruleId: 'react-json-tree-viewer-tree',
      title: 'Recurse into containers and key the toggle state by path',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks open and close nodes by their `data-path`, at any depth, and change the text while a node is collapsed.',
      ),
      actions: [
        'Build child paths as `${path}.${key}` and `${path}[${index}]` and pass them down to one recursive component.',
        'Keep the collapsed paths in one set in the screen, not an open flag inside each node, so a parse error in between does not reset them.',
        'Render `{}` or `[]` with no toggle for an empty container, and `1 key` or `1 item` in the singular.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'react-json-tree-viewer-default',
    questionId: 'react-json-tree-viewer',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-json-tree-viewer-default',
      title: 'Render the parsed value as entries with paths',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check starts by counting five `.json-entry` items for the track sample: the root and its four keys.',
      ),
      actions: [
        'Parse the text with `JSON.parse` inside a try, and render `.json-error` when it fails.',
        'Render one `li.json-entry` per value with `data-path`, the key in `.json-key` and a primitive in `.json-value` as `JSON.stringify` writes it.',
        'Give each non-empty container a `.json-toggle` with `aria-expanded`, and a `.json-summary` such as `{…} 4 keys` when collapsed.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-nested-todo-outliner-moves',
    questionId: 'react-nested-todo-outliner',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Enter adds', 'Tab moves', 'Shift and Tab', 'Backspace in an empty', 'Escape leaves']),
    buildHint: (snapshot) => ({
      ruleId: 'react-nested-todo-outliner-moves',
      title: 'Change the tree, then focus the item where it rendered',
      why: buildProgressAwareWhy(
        snapshot,
        'The keyboard checks press a key in an item and then read where items sit by position and which input has focus.',
      ),
      actions: [
        'Indent to the end of the previous sibling\'s children; outdent to right after the parent, leaving later siblings with the parent.',
        'Keep the id of the item to focus in state and focus its input in an effect after the update; an item that moved is a new element.',
        'Remove on Backspace only when the item is empty and has no children, and send focus to `.add-item` on Escape.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'react-nested-todo-outliner-default',
    questionId: 'react-nested-todo-outliner',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-nested-todo-outliner-default',
      title: 'Render the items as nested lists of inputs',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check starts by counting five `.item-text` inputs, at two levels of nesting.',
      ),
      actions: [
        'Render `ul.outline` with one `li.outline-item` per item: an `.item-done` checkbox, then an `.item-text` input, then `ul.outline-children` for its children.',
        'Strike a done item\'s input through with `text-decoration: line-through` on the input itself.',
        'Count done items over every level for `.outline-count`.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-command-palette-sources-documents',
    questionId: 'react-command-palette-sources',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['debounce has passed', 'slower answer', 'failed document search', 'nothing matches']),
    buildHint: (snapshot) => ({
      ruleId: 'react-command-palette-sources-documents',
      title: 'Let only the latest query write the documents',
      why: buildProgressAwareWhy(
        snapshot,
        'The document checks look for results too early, wait for a slow answer to an older query, and make the search fail on purpose.',
      ),
      actions: [
        'Start the search in an effect keyed on the query, behind a `DEBOUNCE_MS` timer, and clear the timer in the effect\'s cleanup.',
        'Pass an `AbortController` signal and abort it in the cleanup, or drop answers for a query that is no longer current.',
        'Ignore an `AbortError`; show `.palette-error` only for a real failure, and keep the command and date options on screen.',
      ],
      confidence: 0.83,
    }),
  },
  {
    ruleId: 'react-command-palette-sources-local',
    questionId: 'react-command-palette-sources',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['ranked by where', 'Date phrases', 'Arrow keys, Home and End', 'chooses an option', 'source order']),
    buildHint: (snapshot) => ({
      ruleId: 'react-command-palette-sources-local',
      title: 'Rank, parse and navigate one option list',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks read the order of the command options, the date label for each phrase, and which option is active as the keys move.',
      ),
      actions: [
        'Rank commands 0 for a prefix, 1 for a word start, 2 for a match anywhere, then sort by rank and list order.',
        'For `next <weekday>`, count to the first such day after today, so the same weekday is seven days away.',
        'Keep one active index over commands, the date and documents; wrap at both ends, and point `aria-activedescendant` at the active option.',
        'List the commands, then the date, then the documents, and set the active index back to the first option whenever the query changes.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-command-palette-sources-default',
    questionId: 'react-command-palette-sources',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-command-palette-sources-default',
      title: 'Render the options as a combobox and a listbox',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check reads `.palette-option` elements with their `data-source`, inside a `role="listbox"` list the input controls.',
      ),
      actions: [
        'Give `.palette-input` `role="combobox"`, `aria-controls` and `aria-expanded`, and render `.palette-list` with `role="listbox"`.',
        'Render each option as `.palette-option` with `role="option"`, a unique `id` and `data-source` of `command`, `date` or `document`.',
        'Write the chosen option\'s result in `.last-action`.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-toast-notifications-countdowns',
    questionId: 'react-toast-notifications',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['own duration', 'keep their own time', 'at most three toasts']),
    buildHint: (snapshot) => ({
      ruleId: 'react-toast-notifications-countdowns',
      title: 'Give each shown toast its own countdown, closed by id',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks count the toasts in the middle of each countdown, close one from its button while the others run, and send five toasts at once.',
      ),
      actions: [
        'Start a toast\'s timer when it becomes one of the first `MAX_VISIBLE` toasts, not when `show` is called, with its own `duration` or `DEFAULT_DURATION`.',
        'Close a toast by its id, so a timer never removes whichever toast now sits where it used to be.',
        'Keep each countdown outside render, for example in a ref keyed by id, so closing one toast does not restart the others.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'react-toast-notifications-pause-cleanup',
    questionId: 'react-toast-notifications',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['time it had left', 'no timer running']),
    buildHint: (snapshot) => ({
      ruleId: 'react-toast-notifications-pause-cleanup',
      title: 'Pause with the time that is left, and clear every timer you start',
      why: buildProgressAwareWhy(
        snapshot,
        'The hover check keeps the pointer on one toast past its timeout and then times how long it stays; the last check counts the timers still pending.',
      ),
      actions: [
        'On mouse enter, clear that toast\'s timeout and store the time it had left; on mouse leave, start a timeout for that time.',
        'Pause only the toast under the pointer; the others keep counting.',
        'Clear a toast\'s timeout when its close button removes it, and clear every timeout in an effect cleanup when the provider unmounts.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-toast-notifications-default',
    questionId: 'react-toast-notifications',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-toast-notifications-default',
      title: 'Render the toasts in a polite live region',
      why: buildProgressAwareWhy(snapshot, 'Every check reads `.toast` elements inside `.toast-region`, oldest first.'),
      actions: [
        'Keep the toasts in state; `show` appends one with its kind, `info` by default, and its duration.',
        'Render them inside `.toast-region` with `aria-live="polite"`, each as a `.toast` with `data-kind`, a `.toast-message` and a `.toast-close` button labelled Dismiss notification.',
        'Render only the first `MAX_VISIBLE` toasts; the rest wait in the list.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-memory-card-game-turn-back',
    questionId: 'react-memory-card-game',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['for the delay', 'already face up', 'flip-back still waiting', 'no flip-back timer']),
    buildHint: (snapshot) => ({
      ruleId: 'react-memory-card-game-turn-back',
      title: 'Turn a mismatch back on a timer you can cancel',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks look at the board while two different cards wait to turn back, click during the wait, and press Restart or unmount before the timer fires.',
      ),
      actions: [
        'Ignore a click when the card is not face down, or when two cards are already waiting to turn back.',
        'For a mismatch, start one `FLIP_BACK_MS` timeout that turns exactly those two cards face down, and keep its id in a ref.',
        'Clear that timeout in Restart before resetting the game, and in an effect cleanup when the game unmounts.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'react-memory-card-game-moves-win',
    questionId: 'react-memory-card-game',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['one move', 'number of moves']),
    buildHint: (snapshot) => ({
      ruleId: 'react-memory-card-game-moves-win',
      title: 'Count a move per pair and derive the win',
      why: buildProgressAwareWhy(snapshot, 'The checks read `.moves` after each pair, and `.status` only after the last pair is matched.'),
      actions: [
        'Add one move when the second card of a pair turns face up, whether it matches or not.',
        'Show `.status` with `You won in N moves!` only when every card is matched, derived from the cards on each render.',
        'Restart sets the moves back to 0 and removes `.status`.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-memory-card-game-default',
    questionId: 'react-memory-card-game',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-memory-card-game-default',
      title: 'Drive each card from a state of its own',
      why: buildProgressAwareWhy(snapshot, 'Every check reads each `.card`\'s `data-state`, its `.card-face` text and its `aria-label`.'),
      actions: [
        'Keep a state for every card: `hidden`, `flipped` or `matched`.',
        'Render `data-state`, and when the card is face up its symbol in `.card-face` and as its `aria-label`; a face-down card is labelled Hidden card.',
        'Turn a face-down card face up when it is clicked.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-live-task-list-feed',
    questionId: 'react-live-task-list',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['while the list was loading', 'while your task is pending', 'no server timer running']),
    buildHint: (snapshot) => ({
      ruleId: 'react-live-task-list-feed',
      title: 'Merge the change feed into the list, and stop listening on unmount',
      why: buildProgressAwareWhy(
        snapshot,
        'The live checks switch to a busy server whose team adds and removes tasks before the list arrives, adds one while yours is pending and later replays a change; the last check counts the server timers left after the board unmounts.',
      ),
      actions: [
        'Subscribe for the board\'s whole life and keep the events that come before the list; apply them in order on top of the list when it arrives.',
        'Add an event\'s task only when its id is not on the list yet, and remove tasks by id.',
        'Apply every change, yours and the team\'s, to the latest list with a state updater, not to a copy taken when an add started.',
        'Return the unsubscribe function from the effect, so a scenario switch or an unmount stops the listener.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'react-live-task-list-add',
    questionId: 'react-live-task-list',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['at once as pending', 'failed task back']),
    buildHint: (snapshot) => ({
      ruleId: 'react-live-task-list-add',
      title: 'Add at once, then settle or roll back by a temporary id',
      why: buildProgressAwareWhy(
        snapshot,
        'The add checks look for the pending row right after the click, then for the stored id and a single row after the server announces it, or for the row gone with a message.',
      ),
      actions: [
        'Ignore a blank title; otherwise add a row with a temporary id, the author You and `data-pending="true"`, and clear the input.',
        'When `api.add` resolves, replace the row that has the temporary id with the stored task, which has no `data-pending`; when it rejects, remove the row and show Could not add with the title.',
        'Clear the message on the next add.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-live-task-list-default',
    questionId: 'react-live-task-list',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-live-task-list-default',
      title: 'Show the request state and the rows the server gives',
      why: buildProgressAwareWhy(snapshot, 'Every check reads `.loading`, `.empty`, `.error` with `.retry`, and each `li.task` with its `data-id`, `.task-title` and `.task-author`.'),
      actions: [
        'Keep a load state of loading, failed or ready, and render `.loading`, `.error` with a `.retry` button, or `.empty` from it.',
        'Render each task as `li.task` with `data-id`, `.task-title` and `.task-author`, in the order the server gives them.',
        'Retry goes back to loading and calls `api.list` again.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-dice-roller-count',
    questionId: 'react-dice-roller',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['counts the die up', 'disabled and shows Rolling', 'lands at once', 'uses up no roll']),
    buildHint: (snapshot) => ({
      ruleId: 'react-dice-roller-count',
      title: 'Count the die up to the number, one timeout per face',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks read the face, its label and its pips in the middle of a roll, read Roll and the result while the die counts, roll a 1, and click Roll during a count.',
      ),
      actions: [
        'Call rollDie once per roll, show face 1 at once and schedule the next face every TICK_MS until the face is the number.',
        'Land as soon as the face is the number, so a roll of 1 lands in the same click.',
        'Disable Roll while the die counts and return early from the click handler, so a click meanwhile uses up no roll.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-dice-roller-history-timers',
    questionId: 'react-dice-roller',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['last three rolls', 'no timer after a roll']),
    buildHint: (snapshot) => ({
      ruleId: 'react-dice-roller-history-timers',
      title: 'Keep the newest rolls first and clear the pending timeout',
      why: buildProgressAwareWhy(snapshot, 'The history check rolls four times and reads three entries; the timer check counts the timers left after a roll and after an unmount.'),
      actions: [
        'Put each landed number at the front of the history and cut it to HISTORY_SIZE.',
        'Keep the pending timeout id in a ref, clear it when the roll lands, and clear it in an unmount cleanup.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'react-dice-roller-default',
    questionId: 'react-dice-roller',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-dice-roller-default',
      title: 'Roll, count the die up, then show the result',
      why: buildProgressAwareWhy(snapshot, 'Every check clicks Roll and reads data-face, the label and the pips of .die, then .result and .history.'),
      actions: [
        'Keep the face, whether a roll is running and the history in state.',
        'Set data-face and aria-label Die showing N on .die and render that many Pips.',
        'Show Rolling… while the die counts and You rolled N once it lands.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-poll-percentages-math',
    questionId: 'react-poll-percentages',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['add up to 100']),
    buildHint: (snapshot) => ({
      ruleId: 'react-poll-percentages-math',
      title: 'Floor every share, then hand out the missing points',
      why: buildProgressAwareWhy(snapshot, 'With 5, 5, 2 and 1 of 13 votes, rounding each share gives 38, 38, 15 and 8, which adds up to 99.'),
      actions: [
        'Floor every share and count how many points are still missing from 100.',
        'Give those points one each to the largest remainders; on a tie, the option listed first goes first.',
        'Set each bar\'s inline width to the same percentage, and mark the row the server says your vote is on.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'react-poll-percentages-flow',
    questionId: 'react-poll-percentages',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['until an option is chosen', 'Voting…', 'Change vote', 'failed vote', 'tallies the server returns']),
    buildHint: (snapshot) => ({
      ruleId: 'react-poll-percentages-flow',
      title: 'Drive the button from the choice and the request',
      why: buildProgressAwareWhy(snapshot, 'These checks read Vote before a choice and while the vote is sent, change the vote, fail the first vote on purpose, and let someone else vote meanwhile.'),
      actions: [
        'Disable Vote while no option is chosen and while a vote runs, and label it Voting… meanwhile.',
        'Keep the chosen option when the results show, so Change vote brings the form back with it checked.',
        'On a rejected vote, keep the form and the choice and show the error; clear the error when the next vote is sent.',
        'Show the options and the total from the server\'s reply, which can include other people\'s votes, not from OPTIONS.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-poll-percentages-default',
    questionId: 'react-poll-percentages',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-poll-percentages-default',
      title: 'Choose, vote, then show the server\'s tallies',
      why: buildProgressAwareWhy(snapshot, 'Every check clicks the radio inputs and Vote, then reads the results the server sent back.'),
      actions: [
        'Render one radio input per option, named poll, with the option id as its value.',
        'Prevent the page reload on submit and call api.vote once with the chosen id.',
        'Replace the form with one .result per option: label, percentage, bar, your row marked and the total.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-code-entry-focus',
    questionId: 'react-code-entry',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['moves focus to the next box', 'Backspace in an empty box', 'spread their digits']),
    buildHint: (snapshot) => ({
      ruleId: 'react-code-entry-focus',
      title: 'Write digits from the changed box on, and move focus through refs',
      why: buildProgressAwareWhy(snapshot, 'These checks type on the focused box, press Backspace and the arrow keys, and set several characters at once as a paste would.'),
      actions: [
        'Keep only the digits of a new value and write them into the boxes from the changed one on; then focus the box after the last one written.',
        'In an empty box, Backspace clears the box before it and focuses it; on a digit it leaves focus where it is. ArrowLeft and ArrowRight focus the neighbours and stop at the ends.',
        'Keep a ref to every box, so focus can move without querying the page.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-code-entry-refocus',
    questionId: 'react-code-entry',
    priority: 110,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingErrorIncludes(snapshot, ['active element was body']),
    buildHint: (snapshot) => ({
      ruleId: 'react-code-entry-refocus',
      title: 'Move focus once the boxes are enabled again',
      why: buildProgressAwareWhy(snapshot, 'After a wrong code the check expects focus on the first box. A box that is still disabled ignores focus, so the page ends with nothing focused.'),
      actions: [
        'Clear the boxes and switch the check state back, then focus the first box after that render, for example from an effect that runs when the state becomes rejected.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-code-entry-check',
    questionId: 'react-code-entry',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['send the code once', 'wrong code']),
    buildHint: (snapshot) => ({
      ruleId: 'react-code-entry-check',
      title: 'Send the code once, then restart cleanly after a wrong one',
      why: buildProgressAwareWhy(snapshot, 'The checks count the calls to verify under the form, read the status while the code is checked, and try a wrong code.'),
      actions: [
        'Call verify from the change that fills the last box, not from an effect that can run again.',
        'Disable the boxes and show Checking… until the reply; then show the outcome.',
        'After a wrong code, clear the boxes and focus the first one once it is enabled again.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-code-entry-default',
    questionId: 'react-code-entry',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-code-entry-default',
      title: 'Four labelled boxes driven by one array of digits',
      why: buildProgressAwareWhy(snapshot, 'Every check reads the four .digit boxes, their values and which one has focus, and the .status region.'),
      actions: [
        'Render CODE_LENGTH input.digit boxes with inputMode numeric and the label Digit N of 4; the first has autoComplete one-time-code.',
        'Control each box from an array of digits and send every change through one function.',
        'Keep .status as a role="status" region for Checking… and the outcome.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'css-loading-spinner-turn',
    questionId: 'css-loading-spinner',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['turns every 0.8s']),
    buildHint: (snapshot) => ({
      ruleId: 'css-loading-spinner-turn',
      title: 'One rotation keyframe, run linearly without end',
      why: buildProgressAwareWhy(snapshot, 'The turn check reads the animation\'s duration, timing, repeat count and play state, and that it rotates the ring.'),
      actions: [
        'Write @keyframes that end at a full turn: transform: rotate(360deg), or rotate: 360deg.',
        'Run it with animation: <name> 0.8s linear infinite; the default ease timing would slow every turn.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'css-loading-spinner-label',
    questionId: 'css-loading-spinner',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['clipped 1px box']),
    buildHint: (snapshot) => ({
      ruleId: 'css-loading-spinner-label',
      title: 'Hide the label from sight, not from screen readers',
      why: buildProgressAwareWhy(
        snapshot,
        'The label check reads the hidden text\'s box, position, overflow, wrapping and clip, that it is still displayed, and that it stays in the status region for screen readers.',
      ),
      actions: [
        'Make .visually-hidden an absolutely positioned 1px by 1px box with overflow: hidden and white-space: nowrap.',
        'Clip it with clip-path: inset(50%), and never use display: none or visibility: hidden for it.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-loading-spinner-default',
    questionId: 'css-loading-spinner',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'css-loading-spinner-default',
      title: 'A 48px ring with a blue arc',
      why: buildProgressAwareWhy(snapshot, 'The ring check measures .spinner at 48 by 48 pixels and reads its border widths, colours and radius.'),
      actions: [
        'Give .spinner a width and height of 48px; the given border-box sizing keeps the border inside them.',
        'Use a 4px solid #e5e7eb border, a #2563eb top border and border-radius: 50%.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-connect-four-lines',
    questionId: 'react-connect-four',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['four across', 'four down', 'four on a diagonal', 'five in a row', 'right half of the board', 'not four in a row']),
    buildHint: (snapshot) => ({
      ruleId: 'react-connect-four-lines',
      title: 'Count matching discs both ways from the new disc, in four directions',
      why: buildProgressAwareWhy(snapshot, 'The win checks complete lines across, down and on both diagonals, one with the last disc inside the line, and one puts discs at the end of a row and the start of the next.'),
      actions: [
        'After each drop, walk from the new disc both ways across, down and along both diagonals, counting the discs of its colour.',
        'Stop at the edge of the board by checking the row and the column, so a line never runs from one row into the next.',
        'On four or more, store the winner and the cells of the line, mark them with data-win="true" and disable every drop button.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-connect-four-end',
    questionId: 'react-connect-four',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['is a draw', '42nd disc', 'Restart']),
    buildHint: (snapshot) => ({
      ruleId: 'react-connect-four-end',
      title: 'End on a full board, and reset everything on Restart',
      why: buildProgressAwareWhy(snapshot, 'The draw check plays all 42 discs without a line, another game wins with its 42nd disc, and the restart check restarts after a win and in the middle of a game.'),
      actions: [
        'Look for a win before a draw: only a full board with no line is a draw. Then disable every drop button.',
        'Restart sets the board, the win and the player to move back, so Red moves first again.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-connect-four-default',
    questionId: 'react-connect-four',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-connect-four-default',
      title: 'Drop discs to the lowest empty cell and take turns',
      why: buildProgressAwareWhy(snapshot, 'Every check clicks the .drop buttons by position and reads data-disc on the .cell elements and the .status text.'),
      actions: [
        'Keep the board, the player to move and the win in state.',
        'Put each disc in the last empty cell of its column, read from the top, and pass the turn.',
        'Disable a column\'s .drop once its top cell is taken.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-minesweeper-open',
    questionId: 'react-minesweeper',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['eight neighbours', 'empty area']),
    buildHint: (snapshot) => ({
      ruleId: 'react-minesweeper-open',
      title: 'Count all eight neighbours, then open empty areas outward',
      why: buildProgressAwareWhy(snapshot, 'These checks open numbered cells, a corner cell and an empty area, and read the number of every opened cell.'),
      actions: [
        'Count the mines among the up to eight cells around each cell, corners included, and stay on the board at its edges.',
        'When an opened cell has no mines around it, open its hidden neighbours too and go on from every empty one; numbered cells open but stop the spread.',
        'Leave flagged cells alone while the area opens.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-minesweeper-flags-end',
    questionId: 'react-minesweeper',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['flag mode', 'loses', 'wins', 'New game']),
    buildHint: (snapshot) => ({
      ruleId: 'react-minesweeper-flags-end',
      title: 'Keep the flags, the mode and the result in state',
      why: buildProgressAwareWhy(snapshot, 'These checks flag cells in flag mode, open a mine, open every safe cell, and start a new game.'),
      actions: [
        'In flag mode a click toggles a flag on a hidden or flagged cell; outside it, a flagged cell ignores clicks. Mines left is the mines minus the flags.',
        'Opening a mine shows every unflagged mine and loses; opening the last safe cell wins. Disable every cell either way.',
        'New game hides every cell, turns flag mode off and starts playing again.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-minesweeper-default',
    questionId: 'react-minesweeper',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-minesweeper-default',
      title: 'Open a cell when it is clicked',
      why: buildProgressAwareWhy(snapshot, 'Every check clicks the .cell buttons by position and reads their data-state, their text and .status.'),
      actions: [
        'Keep what each cell shows in state, starting with every cell hidden.',
        'Set data-state and the label from cellLabel on each .cell, and show its number once it is open.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-journey-date-calendar-grid',
    questionId: 'react-journey-date-calendar',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['under its weekday', 'Lays out every month', 'one month at a time']),
    buildHint: (snapshot) => ({
      ruleId: 'react-journey-date-calendar-grid',
      title: 'Work out each month from Date',
      why: buildProgressAwareWhy(snapshot, 'These checks count the blanks and the days of every month from February 2028 to February 2029, and step back from January 2029 to December 2028.'),
      actions: [
        'A month has as many days as day 0 of the next month says: new Date(year, month + 1, 0).getDate().',
        'getDay() counts from Sunday; shift it so that Monday is 0 and Sunday is 6, and put that many .blank cells before the 1st.',
        'Move months by building the 1st of the next or previous month and reading its year and month back, so December leads to January.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-journey-date-calendar-choice',
    questionId: 'react-journey-date-calendar',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['before today', 'Choosing a day', 'chosen date']),
    buildHint: (snapshot) => ({
      ruleId: 'react-journey-date-calendar-choice',
      title: 'Keep the chosen date apart from the month on screen',
      why: buildProgressAwareWhy(snapshot, 'These checks read the disabled days, choose days, and change months after a choice.'),
      actions: [
        'Disable the days before TODAY, and Previous month while today\'s month shows.',
        'Store the chosen Date, mark a day pressed only when its year, month and day match it, and show it with formatDate.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-journey-date-calendar-default',
    questionId: 'react-journey-date-calendar',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-journey-date-calendar-default',
      title: 'Render the month of TODAY',
      why: buildProgressAwareWhy(snapshot, 'Every check reads .month-label, the .blank and .day cells in .days, and .selected-date.'),
      actions: [
        'Keep the year and month on screen in state, starting at TODAY.',
        'Render a button.day per day with its number as text and formatDate as its accessible name, and mark today with aria-current="date".',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-doc-outline-tree',
    questionId: 'react-doc-outline',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Nests each entry', 'telling repeated headings apart']),
    buildHint: (snapshot) => ({
      ruleId: 'react-doc-outline-tree',
      title: 'Build the tree with a stack, and number repeated ids',
      why: buildProgressAwareWhy(snapshot, 'These checks read the ids of the headings and count the entries at each depth, with a repeated Overview and an h3 right under an h1.'),
      actions: [
        'Count each slug as it appears and add -2, -3 and so on to repeats.',
        'Walk the headings once with a stack of open entries: pop those of the same level or deeper, join the one left on top, then push the new entry.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-doc-outline-focus-fold',
    questionId: 'react-doc-outline',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['moves focus', 'toggle']),
    buildHint: (snapshot) => ({
      ruleId: 'react-doc-outline-focus-fold',
      title: 'Focus the heading, and keep the folding state above the tree',
      why: buildProgressAwareWhy(snapshot, 'These checks click entries and read focus and aria-current, then fold and unfold entries and count what shows.'),
      actions: [
        'Give the headings tabIndex={-1}, focus the heading of the clicked entry, and keep one current id for aria-current="location".',
        'Keep the collapsed entries in one set in App, so a sub-entry stays collapsed while its parent is folded.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-doc-outline-default',
    questionId: 'react-doc-outline',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-doc-outline-default',
      title: 'List the headings in .outline',
      why: buildProgressAwareWhy(snapshot, 'Every check reads the .entry buttons in .outline or the headings in .doc.'),
      actions: [
        'Give each heading with text an id from slugify.',
        'Render a button.entry per heading with text, in document order, in the ul of .outline.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-drag-drop-board-drop',
    questionId: 'react-drag-drop-board',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Dropping a card', 'drop that leaves']),
    buildHint: (snapshot) => ({
      ruleId: 'react-drag-drop-board-drop',
      title: 'Make cards draggable and let the columns accept the drop',
      why: buildProgressAwareWhy(snapshot, 'These checks drag cards with the browser\'s drag events onto a column\'s list and onto other cards.'),
      actions: [
        'Make each card draggable and put its key in the data transfer on dragstart.',
        'Cancel dragover on the columns, or the browser never fires drop there; read the key back in drop.',
        'Insert the card before the card under the pointer, or at the end of the column, its own included, and leave the board alone when no column\'s order would change.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-drag-drop-board-buttons',
    questionId: 'react-drag-drop-board',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Move buttons', 'announced']),
    buildHint: (snapshot) => ({
      ruleId: 'react-drag-drop-board-buttons',
      title: 'Give every move a button and an announcement',
      why: buildProgressAwareWhy(snapshot, 'These checks click the move buttons and read their names, their disabled states and the status line, then drop a card on a column the buttons emptied.'),
      actions: [
        'Name each button Move <key> to <column>, and disable it where there is no column to move to.',
        'Move the card to the end of that column, and after a real move set the status to <key> moved to <column>.',
        'Keep a column on the board, with its list and a count of 0, after its last card leaves, so it still takes a drop.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-drag-drop-board-default',
    questionId: 'react-drag-drop-board',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-drag-drop-board-default',
      title: 'Keep the board as one ordered list of issues',
      why: buildProgressAwareWhy(snapshot, 'Every check reads each column\'s cards in order by data-key, and the counts.'),
      actions: [
        'Keep the issues in state and render each column from them, in order.',
        'Show the number of cards in each column\'s .count.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'html-fix-broken-page-tree',
    questionId: 'html-fix-broken-page',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['intro keeps its list', 'items of a list', 'join link', 'heading sits']),
    buildHint: (snapshot) => ({
      ruleId: 'html-fix-broken-page-tree',
      title: 'Fix the tree the browser builds from your HTML',
      why: buildProgressAwareWhy(snapshot, 'These checks read the page as the browser parsed it, which can differ from the source as written.'),
      actions: [
        'A list cannot sit inside a paragraph, and list items need a list around them.',
        'Close every element you open, or what follows ends up inside it.',
        'Headings go one level at a time below the h1.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'html-fix-broken-page-names',
    questionId: 'html-fix-broken-page',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['text alternative', 'named by its label', 'send their values']),
    buildHint: (snapshot) => ({
      ruleId: 'html-fix-broken-page-names',
      title: 'Give the image, the button and the fields what they need',
      why: buildProgressAwareWhy(snapshot, 'These checks find the logo, the menu button and the fields the way a screen reader does, then read their attributes and labels.'),
      actions: [
        'An informative image needs alt text, and aria-hidden removes a control from screen readers.',
        'A label\'s for must match its field\'s id, and no element earlier in the page may use that id.',
        'A field needs a name to be sent and an email field needs type email. Join stays the form\'s submit button; a button that should only empty the form needs another type.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'html-fix-broken-page-default',
    questionId: 'html-fix-broken-page',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'html-fix-broken-page-default',
      title: 'Fix the HTML, not the CSS',
      why: buildProgressAwareWhy(snapshot, 'Every check reads the page your HTML produces with the given styles.'),
      actions: [
        'Keep the class names and the text, and change only the markup.',
        'Compare the browser\'s elements panel with your source to see what it repaired.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'vue-dialog-on-demand-lifecycle',
    questionId: 'vue-dialog-on-demand',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['answers true', 'answer false', 'Focus moves']),
    buildHint: (snapshot) => ({
      ruleId: 'vue-dialog-on-demand-lifecycle',
      title: 'Resolve on close, then clean up and give focus back',
      why: buildProgressAwareWhy(snapshot, 'These checks close the dialog every way it can close, count the dialogs and hosts left in the page, and read focus.'),
      actions: [
        'Pass an onClose prop to createApp: it listens to the dialog\'s close event.',
        'In that listener unmount the app, remove the host, focus the element that had focus before, and resolve with the answer.',
        'Right after mounting, focus the confirm button.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'vue-dialog-on-demand-centred',
    questionId: 'vue-dialog-on-demand',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['middle of the viewport', 'middle of a viewport']),
    buildHint: (snapshot) => ({
      ruleId: 'vue-dialog-on-demand-centred',
      title: 'Fix the backdrop to the viewport and centre the dialog in it',
      why: buildProgressAwareWhy(snapshot, 'These checks measure the backdrop and the dialog in an 800 by 600 viewport, then the dialog again in a 1200 by 900 one.'),
      actions: [
        'Give .dialog-backdrop position: fixed and inset: 0.',
        'Centre .dialog in it across and down, for example as a one-cell grid with place-items: center, without stretching it to the full height.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'vue-dialog-on-demand-default',
    questionId: 'vue-dialog-on-demand',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'vue-dialog-on-demand-default',
      title: 'Mount the dialog yourself, outside the templates',
      why: buildProgressAwareWhy(snapshot, 'Every check opens the dialog through Delete draft and looks for it in a host at the end of the body.'),
      actions: [
        'Create a div.dialog-host, append it to document.body and mount ConfirmDialog there with createApp(ConfirmDialog, props).',
        'Return a promise and keep its resolve for the close listener.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'css-iceland-flag-paint-order',
    questionId: 'css-iceland-flag',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingErrorIncludes(snapshot, ['paints over .band-', 'shows at an opacity', 'is hidden', 'does not show']),
    buildHint: (snapshot) => ({
      ruleId: 'css-iceland-flag-paint-order',
      title: 'Let the white cross show over the blue and the red over the white',
      why: buildProgressAwareWhy(
        snapshot,
        'The cross checks look at points of each band, where white lies over the blue and red over the white, and expect that band itself there, fully opaque.',
      ),
      actions: [
        'Drop any z-index on the bands. In markup order the white spans paint over the flag\'s blue and the red spans over the white.',
        'Keep every band visible and fully opaque: no opacity below 1 on it or on `.flag`, no visibility: hidden, and no negative z-index that sends it behind `.flag`.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'css-iceland-flag-measure',
    questionId: 'css-iceland-flag',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['white cross', 'red cross']) || anyFailingErrorIncludes(snapshot, ['from the left edge', 'from the top edge']),
    buildHint: (snapshot) => ({
      ruleId: 'css-iceland-flag-measure',
      title: 'Measure every band from the flag',
      why: buildProgressAwareWhy(snapshot, 'The cross checks measure each band from the top-left corner of `.flag`, within a pixel.'),
      actions: [
        'Make `.flag` the containing block with `position: relative`, so absolutely positioned bands are measured from it.',
        'The white bands are 40px thick and start 70px from the left and top edges; the red bands are 20px thick and start 80px in. Each runs the full width or height.',
        'Keep the red spans after the white ones and add no z-index, so red paints on top.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-iceland-flag-default',
    questionId: 'css-iceland-flag',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'css-iceland-flag-default',
      title: 'Size the flag and use the exact colors',
      why: buildProgressAwareWhy(snapshot, 'The field check reads the size of `.flag`, and every check reads exact background colors.'),
      actions: [
        'Give `.flag` a width of 250px, a height of 180px and the background #02529c.',
        'Use #ffffff for the white bands and #dc1e35 for the red ones.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-webhook-deliveries-four-tasks-default',
    questionId: 'react-webhook-deliveries-four-tasks',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-webhook-deliveries-four-tasks-default',
      title: 'Show one request state at a time and derive the table from it',
      why: buildProgressAwareWhy(
        snapshot,
        'The request-state, filter and retry checks all read one state object and one derived list: loading, ready, empty or error decides the status line, and the filter decides which rows and which count show.',
      ),
      actions: [
        'Hold `{ kind: \'loading\' | \'ready\' | \'empty\' | \'error\' }` next to the rows and render `.status--loading`, `.empty`, `.status--error` with `.retry`, or `.count` from it.',
        'Derive `visible` with `useMemo` over the rows and the filter, and read `N of M deliveries` from both lengths.',
        'On `.retry-delivery`, map the row to `pending` with functional `setDeliveries`, call `retryDelivery`, and map the answer in when it arrives.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-order-book-socket-feed-sequence',
    questionId: 'react-order-book-socket-feed',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['late snapshot', 'lost message', 'burst', 'outlives its scenario']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-order-book-socket-feed-sequence',
      title: 'Queue by seq, resync on a gap, and draw on a timer',
      why: buildProgressAwareWhy(
        snapshot,
        'The later checks fail for one reason each: messages that arrive before the snapshot are lost or applied twice, a missing seq goes unnoticed, every message renders, or a timer outlives the scenario.',
      ),
      actions: [
        'Queue every message and drain only after a snapshot: drop seq at or below `lastSeq`, apply `lastSeq + 1`, and treat anything newer as a gap.',
        'On a gap, show `Resyncing…`, count it, and run the first load again while the old book stays on screen.',
        'Change the maps per message but draw from a 100 ms `setInterval`, keep `ref={bookRef}` on `.book`, and clear the timer with the connection in the effect cleanup.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-order-book-socket-feed-default',
    questionId: 'react-order-book-socket-feed',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-order-book-socket-feed-default',
      title: 'Build the book from the snapshot, then apply each delta',
      why: buildProgressAwareWhy(
        snapshot,
        'The first checks read one projection of the book: the best ten levels per side, best first, the spread and the seq of the newest message the book includes.',
      ),
      actions: [
        'Load the snapshot\'s levels into two maps keyed by price, and set a level\'s size from each message, deleting it at 0.',
        'Sort bids high to low and asks low to high, slice ten, and render `.price` with two decimals and `.size`.',
        'Show `Spread` as best ask minus best bid with two decimals, `Last update #N` for the newest seq the book includes, and `Live` once the snapshot is in.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-virtualized-list-recycling-scroll',
    questionId: 'react-virtualized-list-recycling',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['Scrolling to payment', 'partly hidden top row', 'Go moves the list', 'Go leaves the list', 'reuses the same']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-virtualized-list-recycling-scroll',
      title: 'Keep the first visible row in state, and key rows by their place in the pool',
      why: buildProgressAwareWhy(
        snapshot,
        'The scrolling and jump checks read one window built from the first visible row, and they read it as soon as the range line changes. The recycling check counts the row elements ever created, so a key per payment adds one for every row that scrolls in.',
      ),
      actions: [
        'In `onScroll`, set `firstVisible` to `floor((scrollTop + 0.5) / ROW_HEIGHT)` capped at index 9,990, directly rather than through `requestAnimationFrame`, and derive `start = clamp(firstVisible - OVERSCAN, 0, ITEM_COUNT - POOL_SIZE)`.',
        'On Go, accept only digits from 1 up, write the capped position to `listRef.current.scrollTop`, set the row from it, and report the result or the error in `.jump-status`.',
        'Key each row by its position in the pool (`offset`), so the same twenty elements are rewritten instead of new ones being created.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-virtualized-list-recycling-default',
    questionId: 'react-virtualized-list-recycling',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-virtualized-list-recycling-default',
      title: 'Render twenty rows inside a full-height spacer',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check starts from the same window: twenty `.row` elements from payment 1 inside a labelled list, with `Showing 1–10 of 10,000` above them.',
      ),
      actions: [
        'Map `POOL_SIZE` indexes from the window start instead of all of `PAYMENTS`.',
        'Keep the spacer at `ITEM_COUNT * ROW_HEIGHT` and translate each row to `index * ROW_HEIGHT`.',
        'Keep the list\'s role, label and tabIndex, give each row `data-id`, `aria-posinset` and `aria-setsize`, and format the range with `Intl.NumberFormat(\'en-US\')`.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-file-upload-dropzone-progress-drop',
    questionId: 'react-file-upload-dropzone-progress',
    priority: 100,
    // On the untouched starter every check fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['drop zone lights', 'Only PNG and JPEG', 'file picker accepts']),
    buildHint: (snapshot) => ({
      ruleId: 'react-file-upload-dropzone-progress-drop',
      title: 'Try the drop zone and the picker the way the checks do',
      why: buildProgressAwareWhy(
        snapshot,
        'The drop checks send dragenter, dragover, dragleave and drop on `.dropzone`, on its text and elsewhere on the page, some with text instead of files, and choose files in `.picker`. They require file drags to be cancelled and read `data-active`, the picker\'s attributes, the new `.upload` rows, the `.rejections` list and where focus goes after Remove.',
      ),
      actions: [
        'Drag a file from the text inside the zone to outside it: the zone should stay active until the drag has left all of it.',
        'Drop several files that each break a different rule, and compare the messages and their order with the page.',
        'Choose two files with the same name: they should make two rows, and removing one should leave the other and move focus to a neighbouring Remove.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-file-upload-dropzone-progress-upload',
    questionId: 'react-file-upload-dropzone-progress',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['upload at once', 'Cancel and Remove stop', 'preview URL']),
    buildHint: (snapshot) => ({
      ruleId: 'react-file-upload-dropzone-progress-upload',
      title: 'Follow one upload from drop to unmount',
      why: buildProgressAwareWhy(
        snapshot,
        'The upload checks wait for each `.upload-status` text, read the progress bar\'s `aria-valuenow`, click Cancel, Retry and Remove while uploads run and check where focus goes, also when an upload ends while its Cancel has focus, look for timers still running, and read the preview URL counts on the body.',
      ),
      actions: [
        'Drop two files at once and watch both rows: they should move together, 25% at a time.',
        'Cancel or remove a running upload, then check that nothing keeps running for it.',
        'Tab to a running upload\'s Cancel and let it finish or fail: focus should land on that row\'s Remove or Retry, not on the page.',
        'Watch `data-preview-urls-created` on the body while a row uploads: it should not grow when the row renders again.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-file-upload-dropzone-progress-default',
    questionId: 'react-file-upload-dropzone-progress',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-file-upload-dropzone-progress-default',
      title: 'Start from the drop',
      why: buildProgressAwareWhy(
        snapshot,
        'The starter never cancels dragover, uploads nothing and accepts any file. Most checks drop files on `.dropzone`, so start with the drop: cancel dragover and drop, check each file, and start its upload.',
      ),
      actions: [
        'Cancel `dragover` and `drop` on `.dropzone`.',
        'Send dropped and chosen files through one function that checks them and adds a row for each accepted one.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-role-aware-routes-guard',
    questionId: 'react-role-aware-routes',
    priority: 100,
    // On the untouched starter every check fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['session loads', 'never renders']),
    buildHint: (snapshot) => ({
      ruleId: 'react-role-aware-routes-guard',
      title: 'Watch the address while the session loads and after a refusal',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks type paths before the session loads and as a role without access, then read the address, `.page-loading`, `.access-notice` and the `data-loads-*` counts on the body. They press Back from the Dashboard a refusal led to, and later from another page back onto it.',
      ),
      actions: [
        'Type a path in the first half second, before `fetchSession` answers: the address should stay on it.',
        'As Sam, open /settings and watch `data-loads-settings` on the body: it should stay 0.',
        'After a refusal, follow a link and press Back: the Dashboard should come back without the notice.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-role-aware-routes-session',
    questionId: 'react-role-aware-routes',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['signing in returns', 'role change']),
    buildHint: (snapshot) => ({
      ruleId: 'react-role-aware-routes-session',
      title: 'Follow the session through sign-in, sign-out and a role change',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks ask for a page while signed out, sign in, press Back, sign out, and save the signed-in user\'s own role. The last one unmounts App and reads `data-session-listeners` and `data-history-listeners` on the body.',
      ),
      actions: [
        'Signed out, ask for /audit-log, sign in as Ana, then press Back: you should land on the Dashboard, not on Sign in.',
        'As Ana, save your own role as support on your edit page: once the session reports it, the page and the sidebar should change, and Back should reach Users.',
        'Remove every listener and timer you add when App unmounts.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-role-aware-routes-links',
    questionId: 'react-role-aware-routes',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['sidebar and the links', 'whole segments']),
    buildHint: (snapshot) => ({
      ruleId: 'react-role-aware-routes-links',
      title: 'Compare the sidebar, the links and the address for each account',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks read the `.nav-link` list and its `aria-current` as different accounts, count the `.new-refund` and `.edit-user` links, and type paths such as /refunds/new, /users/2/edit, /users-export, /tickets/42/notes and /tickets//42.',
      ),
      actions: [
        'Sign in as each demo account and compare the sidebar and the page links with `ROLE_PERMISSIONS`.',
        'Open /tickets/42 and check that Tickets is the only link marked current.',
        'Type paths that only start like a route, such as /users-export: they should show Page not found.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-role-aware-routes-default',
    questionId: 'react-role-aware-routes',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-role-aware-routes-default',
      title: 'Start with what the console shows first',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check begins before the session has loaded, then reads the address, the sidebar and the page title. Compare what the console shows with the task\'s rules, one demo account at a time.',
      ),
      actions: [
        'Watch the console in the first half second, before `fetchSession` answers.',
        'Type paths into the address bar as well as following links.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-voice-service-wiring-jobs',
    questionId: 'react-voice-service-wiring',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['only the newest job', 'when Studio unmounts']),
    buildHint: (snapshot) => ({
      ruleId: 'react-voice-service-wiring-jobs',
      title: 'Follow each job after it is cancelled, replaced or left behind',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks mostly use Slow jobs. One cancels a job and counts the timers still running, then starts a job over another and reads the status and the clip after the moment the old jobs would have finished. The other replaces a job, switches the scenario, starts a third job and unmounts the app, then counts the timers again.',
      ),
      actions: [
        'Cancel a slow job: the status should read Ready with no error at once, and the job\'s timers should stop.',
        'Start a job, then press Generate again with new text: until the new job ends, the status should read Generating… and no clip should appear.',
        'Replace a slow job, switch the scenario, start another job and unmount the app: no timer of any of the three jobs should keep running.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-voice-service-wiring-results',
    questionId: 'react-voice-service-wiring',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['progress the job reports', 'ERROR_MESSAGES text']),
    buildHint: (snapshot) => ({
      ruleId: 'react-voice-service-wiring-results',
      title: 'Compare what the panel shows with what the job reported',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks sample `.progress` in the middle of a slow job, read the clip and its voice, look for a percentage left from an earlier job when the next one starts, and run the Quota used up and Text rejected scenarios, reading `.error` and `.status`.',
      ),
      actions: [
        'Watch `.progress` during a slow job: it should move through 10%, 20% and on, and start empty for the next job.',
        'With Quota used up, the error should read the `ERROR_MESSAGES` text for `quota-exceeded`, not the error\'s message.',
        'Start a second job after a clip or a failure: both should disappear as it starts.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-voice-service-wiring-voices',
    questionId: 'react-voice-service-wiring',
    priority: 100,
    // On the untouched starter every check fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Loads the voices', 'voices fail', 'character limit']),
    buildHint: (snapshot) => ({
      ruleId: 'react-voice-service-wiring-voices',
      title: 'Check the voices and the limit before the first job',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks type text while the voices load and after they fail, read the selected voice once they arrive, and check whether Generate is enabled for blank text and for text at and just over each voice\'s limit, trailing spaces included. One starts with the voices down, then presses Load voices again.',
      ),
      actions: [
        'Reload and watch the status go from Loading voices… to Ready, with the first voice selected.',
        'Pick Kit and type 41 characters, then 40: Generate should go from disabled to enabled.',
        'Switch to Voices down at first and press Load voices again.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-voice-service-wiring-default',
    questionId: 'react-voice-service-wiring',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-voice-service-wiring-default',
      title: 'Start from the types and the first render',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check begins when Studio mounts, before the voices have loaded, and reads the panel its props describe. Read the service and panel types, then compare what the panel shows with the task\'s rules, one scenario at a time.',
      ),
      actions: [
        'Read `SpeechService` and `SpeakerPanelProps` before writing code.',
        'Watch the panel in the first half second, before `listVoices` answers.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-living-room-home-focus',
    questionId: 'react-living-room-home',
    priority: 100,
    // On the untouched starter every check fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Left and Right move', 'keep the column', 'still loading', 'arriving on a focused', 'arrive after focus']),
    buildHint: (snapshot) => ({
      ruleId: 'react-living-room-home-focus',
      title: 'Drive the rows with the arrow keys alone',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks press the arrow keys where focus is and read which `.tile` or `.row-placeholder` has focus: along a row and past its ends, down through rows of different lengths, and onto a row whose titles have not arrived yet.',
      ),
      actions: [
        'From the sixth tile of Trending now, press Down three times: New this week\'s sixth tile, the last documentary, then Family nights\' sixth tile.',
        'From the first row, press Down three times quickly: the Documentaries placeholder should take focus, then a documentary at the kept column when the row loads.',
        'Leave a loading row before it arrives: focus should stay where you moved it.',
        'When the rows appear, The Lighthouse Keeper should already have focus.',
        'Open and close a title on a short row, then press Down: the column you chose with Left and Right should still hold.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-living-room-home-details',
    questionId: 'react-living-room-home',
    priority: 95,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['opens the focused title']),
    buildHint: (snapshot) => ({
      ruleId: 'react-living-room-home-details',
      title: 'Open and close the details with the remote',
      why: buildProgressAwareWhy(
        snapshot,
        'This check presses Enter on a tile, moves between `.play` and `.watchlist` with every arrow, presses Enter on both, and closes the details with Escape and with Backspace, reading where focus goes each time.',
      ),
      actions: [
        'Open a title from a lower row and press every arrow: focus should stay on the two buttons, and Back should return to that title.',
        'Close the details with Escape and with Backspace: focus should be back on the tile you opened.',
        'Press Play and My list, open another title, then the first again: My list is kept per title, and the status starts empty.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-living-room-home-loading',
    questionId: 'react-living-room-home',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['first tile takes focus', 'load their titles once', 'image fails']),
    buildHint: (snapshot) => ({
      ruleId: 'react-living-room-home-loading',
      title: 'Watch what loads, and when',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks read `.home-loading`, the rows and their titles, the first focus, the `data-set-*` request counts on the body as focus moves down and back, and the `.tile-fallback` of the titles whose artwork is broken.',
      ),
      actions: [
        'Check that a loading line shows first, then six rows in order, with the first tile focused.',
        'Watch `data-set-docs` on the body: it should become 1 when focus reaches Trending now, and stay 1.',
        'Look at Night Market in New this week: its artwork does not load, so the tile should show its name instead of the image.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-living-room-home-default',
    questionId: 'react-living-room-home',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-living-room-home-default',
      title: 'Use the keyboard alone',
      why: buildProgressAwareWhy(
        snapshot,
        'The starter is built for a mouse, and the checks drive the home with the arrow keys, Enter and Back alone, pressed where focus is.',
      ),
      actions: [
        'Click the preview once so it receives your keys (a click on a tile opens it), then use only the keyboard.',
        'Watch which element has focus after each key.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-modal-tooltip-portal-dialog',
    questionId: 'react-modal-tooltip-portal',
    priority: 100,
    // On the untouched starter every check fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['modal dialog outside #root', 'return focus to Delete project', 'Tab and Shift+Tab', 'page is inert']),
    buildHint: (snapshot) => ({
      ruleId: 'react-modal-tooltip-portal-dialog',
      title: 'Try the dialog by hand, the way the checks do',
      why: buildProgressAwareWhy(
        snapshot,
        'The dialog checks look for `[role="dialog"]` inside `.modal-backdrop` and outside `#root`, follow focus from Delete project into the field and back, press Tab through the dialog, and read `inert` and `modal-open` after every kind of close and after an unmount.',
      ),
      actions: [
        'Check that the dialog is named by `.modal-title` through `aria-labelledby`.',
        'Click the backdrop, then select the typed name and release over the backdrop, then press on the backdrop and release over the field: only the first should close the dialog.',
        'After each kind of close, look at what still has `inert` or `modal-open`, and where focus is.',
        'Press Tab and Shift+Tab at both ends of the dialog, with Delete this project disabled and enabled.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-modal-tooltip-portal-tooltip',
    questionId: 'react-modal-tooltip-portal',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Info tooltips', 'above near the bottom']),
    buildHint: (snapshot) => ({
      ruleId: 'react-modal-tooltip-portal-tooltip',
      title: 'Watch a tooltip while you hover, focus and scroll',
      why: buildProgressAwareWhy(
        snapshot,
        'The tooltip checks look for `[role="tooltip"]` outside `#root` after a hover or a focus, follow the button\'s `aria-describedby` to it while it shows, and measure where it sits against its button before and after `.settings` scrolls.',
      ),
      actions: [
        'Check that the tooltip appears on both hover and focus, and that only its own button names it, and only while it shows.',
        'Use only the `.tooltip` class on the portaled tooltip; the starter\'s `.tooltip-inline` transform shifts it.',
        'Scroll `.settings` while a tooltip shows: it should follow its button while the button is in view, and stay hidden once the button is scrolled out until it is hovered or focused again.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-modal-tooltip-portal-default',
    questionId: 'react-modal-tooltip-portal',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-modal-tooltip-portal-default',
      title: 'Move both layers out of the clipping card',
      why: buildProgressAwareWhy(
        snapshot,
        'The card\'s slide-in transform pins the dialog\'s fixed backdrop to the card, and the scrolling `.settings` panel clips the tooltips. Every check reads the dialog or a tooltip in `document.body`, so start by moving both there.',
      ),
      actions: [
        'Render the dialog and each tooltip with `createPortal(…, document.body)` instead of inside `.card`.',
        'Keep the class names, `.page` as App\'s root element, and the `.status` text after a confirmed delete.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-listing-booking-widget-quote',
    questionId: 'react-listing-booking-widget',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['three-night stay', 'nightly fee', 'on or before check-in', 'overlap a booking']),
    buildHint: (snapshot) => ({
      ruleId: 'react-listing-booking-widget-quote',
      title: 'Derive one quote from the dates and the guests',
      why: buildProgressAwareWhy(
        snapshot,
        'The nightly line, the total, the date error, the booked message and Book now all describe one stay. Compute it once from the two dates and the guest count, and every check that reads them agrees.',
      ),
      actions: [
        'Count nights in whole UTC days: parse the ISO date parts with `Date.UTC`, subtract and divide by a day.',
        'Price a night at `nightlyPrice + Math.max(0, guests - includedGuests) * extraGuestFee`, and add the cleaning fee once to the total.',
        'Return invalid when the nights are not positive and booked when `checkIn < range.to && range.from < checkOut` for a range; show no total and disable `.book` in both cases.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'react-listing-booking-widget-default',
    questionId: 'react-listing-booking-widget',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-listing-booking-widget-default',
      title: 'Confirm in a dialog that takes focus and gives it back',
      why: buildProgressAwareWhy(
        snapshot,
        'The dialog checks read the summary, the focused element and the booked message: Book now opens the dialog, focus moves in, and closing it puts focus back on Book now.',
      ),
      actions: [
        'Render `role="dialog"` with `aria-modal="true"` and a title, and focus `.confirm` in an effect when it opens.',
        'Close on Escape from the dialog `onKeyDown` and on Cancel, then focus `.book` again.',
        'Confirm closes the dialog, shows `.booked-message` with the dates and disables `.book`.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-debug-transcript-sync-default',
    questionId: 'react-debug-transcript-sync',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-debug-transcript-sync-default',
      title: 'Drive the highlight, the time and the position line from one position state',
      why: buildProgressAwareWhy(
        snapshot,
        'The highlighted line, the time and the position line should all read the same clamped position, and the clock should be the only thing that moves it.',
      ),
      actions: [
        'Clamp the position to the number of lines in the updater and derive `finished` from it.',
        'Stop playing when `finished` turns true, so the cleanup clears the interval.',
        'Render `Line {activeIndex + 1} of {total}` from the same index the highlight uses.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-autocomplete-engine-latest-query',
    questionId: 'js-autocomplete-engine',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['waits for the debounce', 'older query', 'cache without a new request', 'cancel clears', 'below minLength']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-autocomplete-engine-latest-query',
      title: 'Let only the latest query reach the callback',
      why: buildProgressAwareWhy(
        snapshot,
        'Each failing check maps to one guard: the debounce that restarts on every update, the request id that outdates a slow response, the cache answered before the wait, or the cancel that clears both.',
      ),
      actions: [
        'In `update`, clear the pending timer and bump a request id before anything else; keep the normalised text as the latest query.',
        'Take a fresh id when the debounce fires and compare it, with the latest query, in both promise handlers before emitting.',
        'Answer short queries with `idle` and cached queries with `ready` before starting a timer.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-autocomplete-engine-default',
    questionId: 'js-autocomplete-engine',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-autocomplete-engine-default',
      title: 'Rank deterministically and keep one state shape',
      why: buildProgressAwareWhy(
        snapshot,
        'Every emission carries query, status, items and message; the ranking decides the order and the cap, and a rejection becomes the error state.',
      ),
      actions: [
        'Split matches into prefix and substring buckets, sort each with `localeCompare`, drop duplicates by lower-cased name, then cap at `maxResults`.',
        'Emit `error` with the rejection message and an empty list; the next `update` clears it.',
        'Store ranked results in the cache keyed by the normalised query and evict the oldest entry past `cacheSize`.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-select-compound-api-parts',
    questionId: 'react-select-compound-api',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['closes after a choice', 'replaces the single value', 'disabled option', 'toggles values', 'selected labels', 'custom content', 'escape closes']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-select-compound-api-parts',
      title: 'Let the root own open state and give every part the same context',
      why: buildProgressAwareWhy(
        snapshot,
        'Each check reads a different part, but all of them depend on one shared state: the open flag, the selected values and the labels options register.',
      ),
      actions: [
        'Provide `open`, `selected`, `labels`, `toggleOpen`, `choose` and `registerOption` from `SelectRoot` through context.',
        'In `choose`, toggle the value in multi mode and replace it and close the list in single mode; skip disabled options.',
        'Register each option label in `React.useLayoutEffect`, keep the listbox mounted with `hidden={!open}`, and close on Escape in the root `onKeyDown`.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'react-select-compound-api-default',
    questionId: 'react-select-compound-api',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-select-compound-api-default',
      title: 'Keep the value controlled and the ARIA states in sync',
      why: buildProgressAwareWhy(
        snapshot,
        'The parent owns the value, so the parts should derive what they show from `value` and mirror it in `aria-selected`, `aria-expanded` and `aria-multiselectable`.',
      ),
      actions: [
        'Normalize the value to an array: `multiple ? value : value === null ? [] : [value]`.',
        'Set `aria-expanded` on the trigger, `aria-selected` and `aria-disabled` on options, and `aria-multiselectable` on the listbox in multi mode.',
        'Show the selected labels joined by commas in the trigger, or the placeholder when nothing is selected.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-implement-usememo-context-parts',
    questionId: 'react-implement-usememo-context',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['computes once', 'recomputes only', 'loads the users once', 'reload shows loading', 'failed load']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-implement-usememo-context-parts',
      title: 'Cache in a ref, and let the provider own the request',
      why: buildProgressAwareWhy(
        snapshot,
        'The memo checks count factory calls and the context checks count requests, so recomputing on every render or fetching in every consumer both show up.',
      ),
      actions: [
        'Keep `{ deps, value }` in `useRef` and call the factory only when nothing is cached or a dependency changed by `Object.is`.',
        'Call `fetchUsers()` in one `useEffect` inside `UsersProvider` that depends on an `attempt` counter, and let `reload` bump it.',
        'Set `loading` at the start of each load, store `success` or `error`, and drop stale responses with a `cancelled` flag.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'react-implement-usememo-context-default',
    questionId: 'react-implement-usememo-context',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-implement-usememo-context-default',
      title: 'Compare dependencies like React does and keep the context value stable',
      why: buildProgressAwareWhy(
        snapshot,
        'React compares dependencies with `Object.is` and recomputes when the dependency count changes; consumers re-render whenever the context value identity changes.',
      ),
      actions: [
        'Write `sameDeps(previous, next)`: same length and `Object.is` for every pair.',
        'Wrap `reload` in `useCallback` and memoize `{ state, reload }` with `useMemoized`.',
        'Throw a clear error in `useUsers` when it runs outside `UsersProvider`.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-battery-site-layout-rules',
    questionId: 'react-battery-site-layout',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['follow the quantities', 'one transformer', 'never exceed 100', 'small devices', 'largest devices', 'invalid quantities', 'reset clears']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-battery-site-layout-rules',
      title: 'Derive the whole site from the raw quantities',
      why: buildProgressAwareWhy(
        snapshot,
        'Every number on screen comes from the same device list: validated batteries plus one transformer per two batteries, rounded up.',
      ),
      actions: [
        'Parse each quantity as a whole number from 0 to 50 and count invalid input as 0 while showing `.qty-error`.',
        'Add `Math.ceil(batteries / 2)` transformers, then sum the cost and the net energy over all devices.',
        'Sort a copy largest first and put each device into the first row with room, never above 100 ft; render `data-width` on each row.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'react-file-explorer-tree',
    questionId: 'react-file-explorer',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['folders first', 'aria-expanded', 'empty folder', 'only that file', 'one tab stop', 'enters a folder', 'Enter toggles', 'Collapse all']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-file-explorer-tree',
      title: 'Render the visible tree and move one tab stop through it',
      why: buildProgressAwareWhy(
        snapshot,
        'Folders are nodes with a children array, every level sorts folders first, and the keyboard walks a flat list of the items that are on screen.',
      ),
      actions: [
        'Check `node.children !== undefined` for folders and sort with `localeCompare` and `sensitivity: \'base\'`.',
        'Write `role="treeitem"`, `aria-level`, `data-path`, `aria-expanded` on folders and `aria-selected` on files.',
        'Give exactly one item `tabIndex` 0 and move it with focus; if a collapse hides it, use the nearest visible ancestor.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'react-battery-site-layout-default',
    questionId: 'react-battery-site-layout',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-battery-site-layout-default',
      title: 'Keep only the input in state',
      why: buildProgressAwareWhy(
        snapshot,
        'Totals, rows and the land size stay correct when one `useMemo` recomputes them from the quantity strings on every change.',
      ),
      actions: [
        'Hold the raw input strings in state; never store totals or rows next to them.',
        'Format money with `toLocaleString(\'en-US\')` and energy with `Number(value.toFixed(2))`.',
        'Make Reset write the empty quantities back to state.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-file-explorer-default',
    questionId: 'react-file-explorer',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-file-explorer-default',
      title: 'Keep open folders in a set and derive the rest',
      why: buildProgressAwareWhy(
        snapshot,
        'The open folder ids, the selected path and the active id are the only state; rows, levels and the tab stop all follow from them.',
      ),
      actions: [
        'Store open folders in a `Set` of ids and render children inside `role="group"` only when a folder is open.',
        'Handle clicks on the `.row`, not on the list item, so nested items do not toggle their ancestors.',
        'Use one `onKeyDown` on the tree and find the item with `event.target.closest(\'[role="treeitem"]\')`.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-vanilla-dropdown-port-listener-cleanup',
    questionId: 'react-vanilla-dropdown-port',
    priority: 110,
    matches: (snapshot) => anyFailingErrorIncludes(snapshot, ['leaked']),
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-dropdown-port-listener-cleanup',
      title: 'Remove the document listener in destroy() and in the effect cleanup',
      why: buildProgressAwareWhy(
        snapshot,
        'Both unmount checks count every listener still attached to `document` after the preview unmounts, so a missing removal in either version fails both.',
      ),
      actions: [
        'Store the class handlers as arrow-function fields and pass the same functions to `removeEventListener` in `destroy()`.',
        "In React, add the listener inside `useEffect` and return `() => document.removeEventListener('click', handler)`.",
        'Keep the given wrapper: it calls `picker.destroy()` when the preview unmounts.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'react-vanilla-dropdown-port-contract',
    questionId: 'react-vanilla-dropdown-port',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['renders closed', 'mouse choice', 'arrow keys', 'escape', 'as text', 'own state']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-dropdown-port-contract',
      title: 'Render the same picker contract from one reducer in both versions',
      why: buildProgressAwareWhy(
        snapshot,
        'Every check runs once against the class and once against the component, so both must render the same classes, ids and ARIA attributes and take their state from `pickerReducer`.',
      ),
      actions: [
        'Implement `pickerReducer` first: toggle, close, choose, and the ArrowDown, ArrowUp, Home, End, Enter and Escape keys, returning the same object when nothing changes.',
        'Give options the ids `<idPrefix>-opt-<index>`, keep the list mounted with `hidden` while closed, and set `aria-activedescendant` only while open.',
        'Write labels with `textContent`, call `onChange` only when `selectedIndex` changes, and focus the trigger after a mouse choice.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-vanilla-dropdown-port-default',
    questionId: 'react-vanilla-dropdown-port',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-dropdown-port-default',
      title: 'Build the class once, then move its state and listeners into React',
      why: buildProgressAwareWhy(
        snapshot,
        'The class creates its nodes once and updates them in `render()`; the React version keeps the same reducer and markup and replaces the listeners with handlers and one effect.',
      ),
      actions: [
        'Create the trigger, list and options in the constructor and update text and attributes in place, so the focused trigger is never replaced.',
        "Handle option clicks with one listener on the list and `closest('[role=\"option\"]')`.",
        'In React, use `useReducer(pickerReducer, …)` and run the reducer in the handler to decide whether to report a change.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'css-flexbox-navbar-responsive-layout',
    questionId: 'css-flexbox-navbar',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['nav', 'navbar', 'links', 'cta', 'flex', 'wrap', '480', 'overflow', 'focus']) ||
      anyFailingErrorIncludes(snapshot, ['nav', 'navbar', 'links', 'cta', 'flex', 'wrap', '480', 'overflow', 'focus']),
    buildHint: (snapshot) => ({
      ruleId: 'css-flexbox-navbar-responsive-layout',
      title: 'Use Flexbox for the responsive navbar contract',
      why: buildProgressAwareWhy(snapshot, 'This prompt is testing layout strategy, not a hidden navigation toggle.'),
      actions: [
        'Start with `.nav { display:flex; align-items:center; gap:... }` so brand, links, and CTA share one Flexbox row.',
        'Pick one desktop strategy: centered `.links { display:flex; flex:1; justify-content:center; }` or content-sized links plus `.cta { margin-left:auto; }`.',
        'At `max-width:480px`, stack or wrap the layout without hiding links, then verify the CTA remains reachable.',
        'Keep keyboard focus visibility with the default outline or an explicit `:focus-visible` style.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'css-grid-card-gallery-track-sizing',
    questionId: 'css-grid-card-gallery',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'gallery',
        'grid',
        'columns',
        '2 columns',
        '4 columns',
        'gap',
        'overflow',
        'auto-fit',
        'minmax',
      ]) ||
      anyFailingErrorIncludes(snapshot, [
        '.gallery',
        'display: grid',
        'grid-template-columns',
        'repeat(2',
        'repeat(4',
        'gap',
        'overflow',
        'auto-fit',
        'minmax',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'css-grid-card-gallery-track-sizing',
      title: 'Match the required CSS Grid card contract',
      why: buildProgressAwareWhy(
        snapshot,
        'This prompt expects exact 2-to-4 Grid tracks, with the auto-fit/minmax version kept as a production variant.',
      ),
      actions: [
        'Start with `.gallery { display:grid; gap:1rem; grid-template-columns:repeat(2, minmax(0, 1fr)); }`.',
        'At `min-width:1024px`, switch only the gallery to `repeat(4, minmax(0, 1fr))` for the required solution.',
        'Add `.card { min-width:0; }` and heading wrapping so long card titles do not force horizontal overflow.',
        'Do not use the `auto-fit/minmax(220px, 1fr)` production variant when the tests expect exact 2-to-4 columns.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-sleep-return-promise',
    questionId: 'js-sleep',
    priority: 120,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['returns a promise']) ||
      anyFailingErrorIncludes(snapshot, ['to be "function"', "to be 'function'", 'to be function']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sleep-return-promise',
      title: 'sleep must return a Promise',
      why: buildProgressAwareWhy(snapshot, 'The function contract should always be Promise-based.'),
      actions: [
        'Return `new Promise((resolve) => { ... })` directly from `sleep`.',
        'Resolve inside `setTimeout`, do not return from inside the callback only.',
        'Re-run and verify the "returns a promise" test passes before timing tests.',
      ],
      confidence: 0.96,
    }),
  },
  {
    ruleId: 'js-sleep-delay-timing',
    questionId: 'js-sleep',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['resolves after at least the delay', 'does not resolve synchronously']) ||
      anyFailingErrorIncludes(snapshot, ['elapsed', 'to be true']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sleep-delay-timing',
      title: 'Delay timing is too short or inconsistent',
      why: buildProgressAwareWhy(snapshot, 'The Promise resolves before the expected minimum delay.'),
      actions: [
        'Use `setTimeout(resolve, ms)` with the same `ms` input, no unit conversion.',
        'Avoid immediate resolve paths that bypass the timer.',
        'Measure elapsed time around `await sleep(ms)` to confirm it is at least `ms`.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-capitalize-words-spacing',
    questionId: 'js-capitalize-words',
    priority: 120,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['preserves multiple spaces']),
    buildHint: (snapshot) => ({
      ruleId: 'js-capitalize-words-spacing',
      title: 'Word transform is changing spacing',
      why: buildProgressAwareWhy(snapshot, 'This case expects capitalization without collapsing or trimming spaces.'),
      actions: [
        'Preserve separators exactly as they are; transform words only.',
        'If using `split`, split with a space delimiter and keep empty segments, then join with spaces.',
        'Verify leading/trailing and repeated spaces are unchanged in output.',
      ],
      confidence: 0.95,
    }),
  },
  {
    ruleId: 'js-capitalize-words-basics',
    questionId: 'js-capitalize-words',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['simple sentence', 'mixed casing', 'empty input']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-capitalize-words-basics',
      title: 'Capitalize each word while keeping non-word structure',
      why: buildProgressAwareWhy(snapshot, 'Current output likely misses return value normalization or casing per token.'),
      actions: [
        'Return a string in all branches, including empty input.',
        'Uppercase first character and lowercase the rest for each word token.',
        'Fix one failing example end-to-end, then apply same transform across all tokens.',
      ],
      confidence: 0.88,
    }),
  },
  {
    ruleId: 'js-reverse-string-loop-bounds',
    questionId: 'js-reverse-string',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['reverses simple strings', 'empty input', 'single character']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-reverse-string-loop-bounds',
      title: 'Reverse logic likely has index boundary issues',
      why: buildProgressAwareWhy(snapshot, 'A reverse loop usually fails when start/end conditions are off by one.'),
      actions: [
        'Iterate from `str.length - 1` down to `0` inclusive.',
        'Build output with `out += str[i]` and return `out`.',
        'Re-test with `""` and `"x"` to confirm boundary handling.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-count-vowels-case',
    questionId: 'js-count-vowels',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['uppercase vowels', 'mixed case']) ||
      anyFailingErrorIncludes(snapshot, ['to be 5']),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-vowels-case',
      title: 'Vowel check is missing case normalization',
      why: buildProgressAwareWhy(snapshot, 'Uppercase and mixed-case inputs should count the same vowels.'),
      actions: [
        'Normalize input once (`toLowerCase`) before scanning.',
        'Count only `a,e,i,o,u`; ignore consonants, spaces, and punctuation.',
        'Confirm with `AEIOU` and `A quick brown fox` before full rerun.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-flatten-once-depth',
    questionId: 'js-flatten-once',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['simple nested array', 'mixed array contents']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-flatten-once-depth',
      title: 'Function is flattening too deep or not flattening arrays consistently',
      why: buildProgressAwareWhy(snapshot, 'This task requires one-level flattening only.'),
      actions: [
        'When item is an array, push its direct children only (`item.forEach`, which also skips holes).',
        'Do not recurse into nested grandchildren (`[4]` should remain nested in sample).',
        'Keep non-array values unchanged and preserve original order.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-flatten-once-holes',
    questionId: 'js-flatten-once',
    priority: 100,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['sparse array', 'holes']),
    buildHint: (snapshot) => ({
      ruleId: 'js-flatten-once-holes',
      title: 'Holes in a sparse array become undefined',
      why: buildProgressAwareWhy(snapshot, '`flat(1)` skips the holes of a sparse array, while `for...of` and spread read each hole as `undefined`.'),
      actions: [
        'Loop with `forEach` at both levels: it visits only the indexes an array has.',
        'Or keep an index loop and skip a missing index with `i in arr`.',
        'Check with `[1, , [2, , 3]]`, which should give `[1, 2, 3]`.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-unique-array-order',
    questionId: 'js-unique-array',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['removes duplicates', 'already-unique', 'mixed types', 'empty', 'nan']) ||
      anyFailingErrorIncludes(snapshot, ['to equal']),
    buildHint: (snapshot) => ({
      ruleId: 'js-unique-array-order',
      title: 'Deduplication should preserve first-seen order and strict identity',
      why: buildProgressAwareWhy(snapshot, 'Expected output keeps first occurrence order, including mixed types like `1` vs `"1"`.'),
      actions: [
        'Track seen values and append only first occurrences.',
        'Use strict equality semantics (`Set` works well for this case).',
        'Verify `[1, \"1\", 1]` becomes `[1, \"1\"]`.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-sum-numbers-filter',
    questionId: 'js-sum-numbers',
    priority: 115,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['ignores non-numeric values', 'ignores numeric strings']) ||
      anyFailingErrorIncludes(snapshot, ['to be 12', 'to be 40']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sum-numbers-filter',
      title: 'Sum should include numbers only',
      why: buildProgressAwareWhy(snapshot, 'Non-number values and numeric strings should be excluded from the total.'),
      actions: [
        'Filter with `typeof x === \"number\"` and `Number.isFinite(x)` before summing.',
        'Do not coerce strings like `"20"` into numbers for this task.',
        'Use `0` as the initial reducer value to handle empty arrays.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-retry-with-delay-attempts',
    questionId: 'js-retry-with-delay',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['last error', 'single attempt', 'synchronous throw', 'first successful', 'without retrying']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-retry-with-delay-attempts',
      title: 'Make exactly retries + 1 attempts and surface the last error',
      why: buildProgressAwareWhy(snapshot, 'The first attempt runs immediately, each failure may be followed by another attempt while attempts remain, and the final failure must reject with its own error.'),
      actions: [
        'Start every attempt with `Promise.resolve().then(() => fn())` so a synchronous throw becomes a rejection.',
        'Resolve the outer promise on the first success and never call `fn` again after that.',
        'Count attempts so that `retries = 0` means one attempt, and reject with the error from the last failure.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-build-tree-from-flat-list-linking',
    questionId: 'js-build-tree-from-flat-list',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['before their parents', 'parent is missing', 'does not mutate', 'children array', 'input order']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-build-tree-from-flat-list-linking',
      title: 'Copy every node into a map first, then link by parentId',
      why: buildProgressAwareWhy(snapshot, 'Linking only works once every node exists, and copying keeps the input untouched while giving every node a children array.'),
      actions: [
        'First pass: `nodes.set(item.id, { ...item, children: [] })` for every record.',
        'Second pass over the original list: push each node into its parent\'s `children`, or into `roots` when `parentId` is empty or unknown.',
        'Never add `children` to the input objects; the nodes must be new objects.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-dubbing-review-status-verdicts',
    questionId: 'js-dubbing-review-status',
    priority: 100,
    // File and project roll-ups build on the line statuses, so a wrong line transition is the first thing to fix.
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'new version',
        'own version count',
        'on the line now',
        'sends an approved line back',
        'only a new recording',
        'approval into a change request',
        'voids the recording',
        'never recorded',
        'same recording twice',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-dubbing-review-status-verdicts',
      title: "Get each line's own status right first",
      why: buildProgressAwareWhy(
        snapshot,
        'These tests read only line statuses and return values while lines are recorded, edited, approved and sent back, with verdicts on older, newer and never-made takes.',
      ),
      actions: [
        'Count takes per line: record adds 1, returns the new number and sets needs-review, whatever the line was.',
        'Let approve and requestChanges apply only to the current take of a line that is needs-review or approved; otherwise return false and change nothing.',
        'Let edit set needs-recording, keep the version and return nothing, so the take the line had can no longer be reviewed.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-dubbing-review-status-rollup',
    questionId: 'js-dubbing-review-status',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'rolls that up',
        'approved only when every',
        'outranks',
        'follow every kind of change',
        'no lines counts',
        'many changes across many files',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-dubbing-review-status-rollup',
      title: 'Roll up from every line, in one fixed order',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests read fileStatus and projectStatus as lines change: changes-requested first, then needs-recording, then needs-review, and approved only when every line is approved or there are none.',
      ),
      actions: [
        'Give a file the first of changes-requested, needs-recording and needs-review that any of its lines has, and approved when none does.',
        'Do the same for the project over every line.',
        "If you keep counts, take the line out of the count of the status it really had on every change, in its file and in the project.",
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-dubbing-review-status-edges',
    questionId: 'js-dubbing-review-status',
    priority: 92,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['unknown line and file', 'input arrays']),
    buildHint: (snapshot) => ({
      ruleId: 'js-dubbing-review-status-edges',
      title: 'Check unknown ids and the input',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests pass ids the board does not know to every method that takes one, including names a plain object inherits and a line id used as a file id, and compare the input before and after every kind of call.',
      ),
      actions: [
        'Throw for an unknown line or file id before any other check, even when the version could never match.',
        'Keep lines and files in separate stores (Maps, or Object.create(null) objects checked with Object.hasOwn), so neither an inherited name such as constructor nor an id of the other kind is taken for a known one.',
        'Build your own maps and copies instead of changing, sorting or freezing the input.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-dubbing-review-status-review-list',
    questionId: 'js-dubbing-review-status',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['toReview']),
    buildHint: (snapshot) => ({
      ruleId: 'js-dubbing-review-status-review-list',
      title: 'List only the lines waiting for review, in order',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests read toReview before and after recordings and verdicts, with several lines of one file waiting at once and approved lines recorded again.',
      ),
      actions: [
        'Include only lines whose status is needs-review, and only the files that have one.',
        "Keep the files in input order and each file's lines in script order: not the order they were recorded in, and not sorted.",
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-dubbing-review-status-default',
    questionId: 'js-dubbing-review-status',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-dubbing-review-status-default',
      title: 'Start with one line and one file',
      why: buildProgressAwareWhy(snapshot, 'Most tests build a project, record and review some of its lines, and then read statuses or the review list.'),
      actions: [
        'Make every line start as needs-recording, and let fileStatus and projectStatus say the same for a file or project with lines while nothing is recorded.',
        "Then make record return 1 for a line's first take and set the line to needs-review.",
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-debug-spoken-prefix-review-table',
    questionId: 'js-debug-spoken-prefix-review',
    priority: 100,
    // The junior's table throws whenever the speech is shorter than the text, which is most calls.
    matches: (snapshot) =>
      anyFailingErrorIncludes(snapshot, [
        'properties of undefined',
        'undefined is not an object',
        'is undefined',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-debug-spoken-prefix-review-table',
      title: 'An index runs past the end of an array',
      why: buildProgressAwareWhy(
        snapshot,
        'A test threw while reading or writing a property of undefined, which usually means an index ran past what an array holds.',
      ),
      actions: [
        'If you still have the junior\'s table, compare how many rows it builds with how far the loop that walks the rows goes.',
        'Fixing the table stops the crash but keeps a longest common subsequence; check the tests that follow before you keep it.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-debug-spoken-prefix-review-prefix',
    questionId: 'js-debug-spoken-prefix-review',
    priority: 97,
    // Repeats are handled and no space is left over, yet captions that a repeat's letters could stretch still fail:
    // the code takes letters from further on, as a longest common subsequence does.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['said twice at the end', 'come again later', 'long reply']) &&
      !anyFailingTestNameIncludes(snapshot, ['stuttered letter', 'on a space']),
    buildHint: (snapshot) => ({
      ruleId: 'js-debug-spoken-prefix-review-prefix',
      title: 'A common subsequence is not a prefix',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests repeat words whose letters also appear later in the intended text, dozens of times in the long one. A common subsequence may take those letters from further on; the caption may not.',
      ),
      actions: [
        'Work "I can can" against "I can help you book an air ticket" by hand: which letters does a longest common subsequence take, and which belong in the caption?',
        'Grow the caption only from the start of the intended text, one character at a time, in the order the spoken text says them.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-debug-spoken-prefix-review-words',
    questionId: 'js-debug-spoken-prefix-review',
    priority: 96,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['whole words only', 'on a space', 'first word', 'whole text']),
    buildHint: (snapshot) => ({
      ruleId: 'js-debug-spoken-prefix-review-words',
      title: 'Cut the caption back to whole words',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests stop the speech inside a word or right after a space, and say all of the text or none of it.',
      ),
      actions: [
        'A word counts once its last letter has been said: the text ends there, or a space comes next. Otherwise cut back to the last space.',
        'Never leave that space at the end of the caption.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-debug-spoken-prefix-review-repeats',
    questionId: 'js-debug-spoken-prefix-review',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'words said so far',
        'stuttered letter',
        'starts like the next word',
        'longer reading',
        'inside a repeat',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-debug-spoken-prefix-review-repeats',
      title: 'Let only the spoken side move past a repeat',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests repeat a word or a phrase, restart a word, double a letter, and end on repeats whose letters could also be the next words.',
      ),
      actions: [
        'Keep one position in each text. When the characters match, both move on; when they do not, the spoken character is part of a repeat.',
        'Compare characters, not words: a doubled letter or a restarted word is not a whole word said twice.',
        'Never drop a doubled word up front: when a repeat could also be the next words, the caption takes the longer reading.',
        'Letters inside a repeat still count, in order, and so do spaces: "I can can" against "I can a lot" reaches "a", but "I cana" does not.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-debug-spoken-prefix-review-default',
    questionId: 'js-debug-spoken-prefix-review',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-debug-spoken-prefix-review-default',
      title: 'Start from the worked example',
      why: buildProgressAwareWhy(snapshot, 'Each test gives an intended text and what the agent said, and expects the caption.'),
      actions: [
        'Make "I can can" against "I can help you book an air ticket" return "I can" first.',
        'Then try "I can can help you book", where the speech goes on past the repeat.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-folder-access-over-time-precedence',
    questionId: 'js-folder-access-over-time',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'nearer folder overrides',
        'nearest folder decides',
        "user's own rule beats",
        'deny for any of',
        'group rule on a nearer folder',
        'another branch',
        'only other users and groups',
        'does not depend on which change is newer',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-folder-access-over-time-precedence',
      title: 'Write the precedence down, then walk from the file upward',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests set rules on folders at different depths and for users and groups, recorded in both orders, then check which one decides: the nearest folder with a rule in force for the user, the user before their groups on that folder, and deny between groups.',
      ),
      actions: [
        "Walk from the file's folder towards the root and return at the first folder that has a rule in force for the user; pass over folders whose rules name only others.",
        "On that folder, check the user's own rule before the rules of their groups; between groups, a deny wins.",
        'Do not compare timestamps across folders: a newer change further up does not beat a nearer folder.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-folder-access-over-time-history',
    questionId: 'js-folder-access-over-time',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'later change replaces',
        'out of order',
        'same timestamp',
        'clearing a rule',
        'long history',
        'separate histories',
        'group rules follow their own history',
        'lets their groups on that folder decide',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-folder-access-over-time-history',
      title: 'Find the change in force at that moment',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests record changes out of time order, at the same timestamp and with null to clear a rule, then ask about moments before, at and after each change.',
      ),
      actions: [
        'Keep the changes in timestamp order, and make sure a later call at the same timestamp ends up after the earlier one.',
        'A change counts from its own timestamp: at that exact moment it is already in force.',
        "A cleared or future rule is no rule for that subject: the user's groups on that folder decide, and without them the folders above.",
        'Keep a separate history for each folder and each user or group.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-folder-access-over-time-edges',
    questionId: 'js-folder-access-over-time',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['unknown file', 'rejects an effect', 'same name', 'input arrays', 'folder id no file']),
    buildHint: (snapshot) => ({
      ruleId: 'js-folder-access-over-time-edges',
      title: 'Check the edges: unknown ids, bad arguments and the input',
      why: buildProgressAwareWhy(
        snapshot,
        "These tests ask about a file that does not exist and a user in no group, set a rule on a folder no file sits under, pass bad effects, subjects and times to setRule, give a user the same name as a group, and compare every own key of the input before and after a few calls.",
      ),
      actions: [
        'Return false for a file id that is not in files; judge a user in no group by their own rules; accept a rule on any folder id.',
        "Throw a TypeError from setRule, before storing anything, for an effect other than 'allow', 'deny' or null, a subject that is not exactly { user } or { group } with a string id, or a time that is not a finite number: NaN, Infinity and -Infinity included.",
        'Keep user and group rules apart even when the ids are the same string, and build your own maps instead of changing the input.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-folder-access-over-time-membership',
    questionId: 'js-folder-access-over-time',
    priority: 92,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['group rule applies']),
    buildHint: (snapshot) => ({
      ruleId: 'js-folder-access-over-time-membership',
      title: "Find each user's groups",
      why: buildProgressAwareWhy(snapshot, 'This test gives a rule to a whole group and checks two members and one user outside it.'),
      actions: ["groups maps a group to its members; turn it round once, when the object is created, into a map from a user to the user's groups."],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-folder-access-over-time-default',
    questionId: 'js-folder-access-over-time',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-folder-access-over-time-default',
      title: 'Get the basic walk right first',
      why: buildProgressAwareWhy(
        snapshot,
        'Every test builds the same small drive (root, projects, dub-es, dub-fr and admin), sets a few rules, then calls canAccess.',
      ),
      actions: [
        'Make canAccess return false when no folder on the path has a rule.',
        'Then let an allow on root reach every file below it, from its timestamp on.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-valid-parentheses-stack',
    questionId: 'js-valid-parentheses',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['wrong kind', 'wrong order', 'never closed', 'nothing open', 'not brackets', 'not a string']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-valid-parentheses-stack',
      title: 'Keep a stack of the closers you still expect',
      why: buildProgressAwareWhy(snapshot, 'The most recent unmatched opener has to close first, which is last in, first out. Counting each bracket kind cannot see the order, so it accepts "([)]".'),
      actions: [
        'Push `)`, `]` or `}` when you read `(`, `[` or `{`.',
        'On a closer, pop and compare: a different value, or `undefined` from an empty stack, means the string is invalid.',
        'Skip every other character, and return `true` only when the stack is empty at the end.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-longest-substring-without-repeating-window',
    questionId: 'js-longest-substring-without-repeating',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['never before the current start', 'not a subsequence', 'linear time', 'not a string']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-substring-without-repeating-window',
      title: 'Slide a window that never holds a repeat',
      why: buildProgressAwareWhy(snapshot, 'A substring is contiguous, so the answer is the widest window with no repeated character. Restarting the scan at every repeat is correct but quadratic, and long input runs out of time.'),
      actions: [
        'Keep `start`, the first index of the window, and the last index of each character in a `Map`.',
        'When `s[i]` was last seen at or after `start`, move `start` to that index plus one; an index before `start` must not move it back ("abba").',
        'Measure `i - start + 1` at every step, and throw a `TypeError` before the loop for input that is not a string.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-color-contrast-ratio-formula',
    questionId: 'js-color-contrast-ratio',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['published values', 'green above red', 'linear segment', 'near miss', 'maximum, 21', 'argument order']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-color-contrast-ratio-formula',
      title: 'Linearize, weight, then divide lighter by darker',
      why: buildProgressAwareWhy(snapshot, 'Contrast is computed on linear light, not on the stored 0 to 255 values, and the lighter luminance always goes on top, so the ratio runs from 1 to 21.'),
      actions: [
        'Divide each channel by 255, then use `c / 12.92` up to 0.04045 and `((c + 0.055) / 1.055) ** 2.4` above it.',
        'Weight the linear channels with 0.2126, 0.7152 and 0.0722 to get the relative luminance.',
        'Return `(lighter + 0.05) / (darker + 0.05)` without rounding it.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-json-stringify-rules',
    questionId: 'js-json-stringify',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['NaN and the infinities', 'values without a JSON form', 'toJSON', 'shared references', 'lone surrogates', 'control characters']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-json-stringify-rules',
      title: 'Let each container decide what undefined means',
      why: buildProgressAwareWhy(snapshot, 'A value with no JSON form serializes to undefined: arrays write null in its place, objects drop the property, and the top level returns undefined.'),
      actions: [
        "Call `value.toJSON(key)` first when it exists, with `''` as the key for the root.",
        "Return `'null'` for `NaN` and the infinities, and `undefined` for functions, symbols and `undefined`.",
        'Detect cycles with the ancestors on the current branch and pop each container when you leave it.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-filter-tree-render-indented-prune',
    questionId: 'js-filter-tree-render-indented',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['drops every node', 'root matches', 'case-sensitive', 'empty needle', 'does not mutate']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-filter-tree-render-indented-prune',
      title: 'Prune matching subtrees before rendering',
      why: buildProgressAwareWhy(snapshot, 'A node whose value contains the needle must disappear with its whole subtree; a matching root yields an empty string, and an empty needle prunes nothing.'),
      actions: [
        'Check `value.includes(needle)` when you visit a node and skip its children when it matches.',
        "Return `''` when the root itself matches, and treat an empty needle as keep-everything.",
        'Keep the comparison case-sensitive and never mutate the input nodes.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-compact-falsy',
    questionId: 'js-compact',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['common falsy values', 'removes null', 'nan']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-compact-falsy',
      title: 'Falsy filtering is incomplete',
      why: buildProgressAwareWhy(snapshot, '`compact` should remove all falsy values (`0`, `false`, `\"\"`, `null`, `undefined`, `NaN`).'),
      actions: [
        'Filter with truthiness (`Boolean(value)`) to remove every falsy entry.',
        'Verify that `NaN` is removed as well.',
        'Keep original order of remaining values.',
      ],
      confidence: 0.87,
    }),
  },
  {
    ruleId: 'js-arrays-equal-contract',
    questionId: 'js-arrays-equal',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['different element order', 'different lengths', 'mixed type differences']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-arrays-equal-contract',
      title: 'Array equality contract should be strict and index-based',
      why: buildProgressAwareWhy(snapshot, 'Equality here means same length and same value at each index with strict comparison.'),
      actions: [
        'Return false early when lengths differ.',
        'Compare each index with strict equality (`!==`).',
        'Do not sort arrays before comparison; order matters.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-debounce-trailing-delay',
    questionId: 'js-debounce',
    priority: 130,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['does not call synchronously', 'runs after delay']),
    buildHint: (snapshot) => ({
      ruleId: 'js-debounce-trailing-delay',
      title: 'Debounce should wait for the trailing timer',
      why: buildProgressAwareWhy(
        snapshot,
        'The base debounce contract schedules work after the delay instead of calling `fn` in the wrapper body.',
      ),
      actions: [
        'Return a wrapper function and schedule `fn` inside `setTimeout`.',
        'Do not call `fn` before the timer callback runs.',
        'Check that the calls array is still empty immediately after invoking the debounced function.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-debounce-args-lost',
    questionId: 'js-debounce',
    priority: 140,
    matches: (snapshot) => anyFailingErrorIncludes(snapshot, ['expected [undefined]']),
    buildHint: () => ({
      ruleId: 'js-debounce-args-lost',
      title: 'The value of the call does not reach `fn`',
      why: 'The timer calls `fn`, but without the arguments that the test passed to the wrapper, so the test sees `undefined`.',
      actions: [
        'Take the arguments in the wrapper you return, for example with `...args`.',
        'Pass them on when the timer fires. `fn.apply(this, args)` passes on the `this` of the call too.',
      ],
      confidence: 0.95,
    }),
  },
  {
    ruleId: 'js-debounce-reset',
    questionId: 'js-debounce',
    priority: 120,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'rapid calls only run the latest argument',
        'after the final delay',
        'resets timer on rapid calls',
        'only last executes',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-debounce-reset',
      title: 'Latest call is not winning the debounce window',
      why: buildProgressAwareWhy(snapshot, 'Rapid calls should cancel previous timers so only the latest invocation runs after the final delay.'),
      actions: [
        'Store timer id in closure scope and `clearTimeout(timer)` before scheduling a new one.',
        'Assign `timer = setTimeout(...)` on every call.',
        'Validate with A -> B -> C calls: execution should remain empty until C has waited the full delay.',
      ],
      confidence: 0.95,
    }),
  },
  {
    ruleId: 'js-debounce-args-this',
    questionId: 'js-debounce',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'preserves this context and arguments',
        'passes arguments',
        'preserves this',
        'all arguments of the last call',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-debounce-args-this',
      title: 'Debounced callback is losing args or context',
      why: buildProgressAwareWhy(snapshot, 'The delayed invocation should keep both call arguments and `this` binding.'),
      actions: [
        'Return a regular function wrapper (not arrow) if `this` must be preserved.',
        'Inside timeout use `fn.apply(this, args)`.',
        'Keep the `this` and the whole `args` array of every call, so the call that fires is the last one, with all of its arguments.',
        "The test calls the wrapper as `debounced.call({ tag: 'search-box' }, 'react')` and expects `'search-box:react'` after the delay: the object it was called on, then its argument.",
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-deep-equal-kinds-and-keys',
    questionId: 'js-deep-equal',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'treats different types as unequal',
        'requires the same set of keys',
        'compares nan, -0 and regexp details',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-deep-equal-kinds-and-keys',
      title: 'Compare the kind of each value and its full set of keys',
      why: buildProgressAwareWhy(
        snapshot,
        'The checks compare a Date with `{}`, an array with an object, objects with missing or extra keys, `NaN` inside arrays, and RegExps with different patterns or flags.',
      ),
      actions: [
        'Return `false` when `Object.prototype.toString.call(a)` and `Object.prototype.toString.call(b)` differ, so a Date never equals a plain object.',
        'Compare `Object.keys` lengths before recursing: an extra key, or a key that holds `undefined`, makes two objects different.',
        'Treat `NaN` as equal only to `NaN`, keep `0` and `-0` equal as `===` does, and compare RegExp `source` and `flags`. `JSON.stringify` gets all three wrong.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-throttle-leading-only',
    questionId: 'js-throttle',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['calls fn with the this value', 'drops calls made during the interval']),
    buildHint: (snapshot) => ({
      ruleId: 'js-throttle-leading-only',
      title: 'Run the first call at once and drop the rest of the window',
      why: buildProgressAwareWhy(
        snapshot,
        'The checks call the throttled function as a method and expect `this` to be that object, and they expect a call made during the interval never to run, not even when the interval ends.',
      ),
      actions: [
        'Return a regular `function` and call `fn.apply(this, args)`; an arrow wrapper loses the caller\'s `this`.',
        'Ignore calls while the window is open instead of saving one for later: this throttle is leading-only.',
        'Measure the window with `Date.now()` or with a cooldown timer; the checks move time with fake timers, so either works.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-lru-update-recency',
    questionId: 'js-create-lru-cache',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['updating a key makes it the most recent', 'updating a key at capacity']),
    buildHint: (snapshot) => ({
      ruleId: 'js-lru-update-recency',
      title: 'Treat an update as a use, and evict only when the size grows',
      why: buildProgressAwareWhy(
        snapshot,
        'The checks update a key and then add another one, expecting the updated key to stay, and update a key at capacity, expecting nothing to be evicted.',
      ),
      actions: [
        'In `set`, delete the key before setting it again, so the `Map` moves it to the most recent end.',
        'Evict after the write, and only while `map.size > maxSize`; updating a stored key does not grow the size.',
        '`keys()` lists keys from least to most recently used, and `size()` is a method.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-concurrency-pool-slots',
    questionId: 'js-concurrency-map-limit',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'starts the next item as soon as a slot frees up',
        'fail-fast starts no new items',
        'rejects a limit below 1',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-concurrency-pool-slots',
      title: 'Refill each slot at once, and stop after a fail-fast error',
      why: buildProgressAwareWhy(
        snapshot,
        'The checks move fake time and look at which items have started: a finished item frees its slot for the next one right away, and after a fail-fast error no new item starts.',
      ),
      actions: [
        'Run `limit` runners that each take the next index as soon as their item settles; waiting for a whole batch leaves slots empty.',
        'Set a `failed` flag on the first fail-fast error and check it before taking the next index.',
        'An invalid `limit` may throw or reject, so an `async` function that throws for it passes.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'js-bind-own-prototype',
    questionId: 'js-implement-bind',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['its own prototype object']),
    buildHint: (snapshot) => ({
      ruleId: 'js-bind-own-prototype',
      title: 'Give the bound function a prototype of its own',
      why: buildProgressAwareWhy(
        snapshot,
        'The check adds a method to the bound prototype and expects the original prototype to stay untouched, while instances still pass `instanceof`.',
      ),
      actions: [
        'Set `boundFn.prototype = Object.create(fn.prototype)` instead of `boundFn.prototype = fn.prototype`.',
        'Point the new prototype\'s `constructor` at `boundFn`, so it describes the bound function.',
      ],
      confidence: 0.88,
    }),
  },
  {
    ruleId: 'js-once-called-flag',
    questionId: 'js-once',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['first call returned undefined']),
    buildHint: (snapshot) => ({
      ruleId: 'js-once-called-flag',
      title: 'Record the first call with a flag, not with the result',
      why: buildProgressAwareWhy(
        snapshot,
        'The check wraps a function that returns `undefined` and calls the wrapper twice; the function must still run only once.',
      ),
      actions: [
        'Keep a separate `called` boolean and set it the first time.',
        'Return the cached result on every later call, even when it is `undefined`.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-memoize-cache-key',
    questionId: 'js-memoize-function',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['uses every argument in the cache key', 'caches falsy results']),
    buildHint: (snapshot) => ({
      ruleId: 'js-memoize-cache-key',
      title: 'Key the cache by every argument, and trust has()',
      why: buildProgressAwareWhy(
        snapshot,
        'The checks call with arguments that share a first value, and cache functions that return `0` and `undefined`.',
      ),
      actions: [
        'Build the key from all arguments, for example `JSON.stringify(args)`.',
        'Check `cache.has(key)` before computing; `cache.get(key) || ...` computes falsy results again on every call.',
        'If you nest one `Map` per argument instead, store the result under a `Symbol` key: a string key such as `\'result\'` can also be an argument.',
      ],
      confidence: 0.88,
    }),
  },
  {
    ruleId: 'js-three-sum-sorted-triplets',
    questionId: 'js-three-sum',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['triplet in non-decreasing order']),
    buildHint: (snapshot) => ({
      ruleId: 'js-three-sum-sorted-triplets',
      title: 'Build each triplet in sorted order',
      why: buildProgressAwareWhy(snapshot, 'The check expects every returned triplet to be in non-decreasing order, as the task asks.'),
      actions: [
        'Sort a copy of the input first: the two-pointer scan then builds each triplet as `[arr[i], arr[l], arr[r]]`, already in order.',
        'If you collect triplets another way, sort each one before returning it.',
      ],
      confidence: 0.88,
    }),
  },
  {
    ruleId: 'js-merge-without-sort',
    questionId: 'js-merge-sorted-arrays',
    priority: 110,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['without sorting the combined array']),
    buildHint: (snapshot) => ({
      ruleId: 'js-merge-without-sort',
      title: 'Merge with two pointers instead of sorting',
      why: buildProgressAwareWhy(
        snapshot,
        'The check replaces `Array.prototype.sort` with a function that throws, so any call to `sort` fails it.',
      ),
      actions: [
        'Walk both arrays with an index each and push the smaller of the two front values.',
        'When one array runs out, append what is left of the other.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-sleep-default',
    questionId: 'js-sleep',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-sleep-default',
      title: 'Focus on the sleep contract first',
      why: buildProgressAwareWhy(snapshot, 'Stabilize Promise return behavior, then validate timing semantics.'),
      actions: [
        'Pass the Promise contract test before optimizing timing behavior.',
        'Change one thing per run and re-check elapsed timing.',
        'Keep implementation minimal to avoid mixed async patterns.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-capitalize-words-default',
    questionId: 'js-capitalize-words',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-capitalize-words-default',
      title: 'Transform words without changing sentence structure',
      why: buildProgressAwareWhy(snapshot, 'For this problem, casing changes should not alter spacing layout.'),
      actions: [
        'Keep separators untouched and transform token text only.',
        'Handle empty input with a direct string return.',
        'Verify with mixed-case and multi-space examples.',
      ],
      confidence: 0.73,
    }),
  },
  {
    ruleId: 'js-reverse-string-default',
    questionId: 'js-reverse-string',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-reverse-string-default',
      title: 'Use a single backward pass',
      why: buildProgressAwareWhy(snapshot, 'Most failures here come from index boundaries or missing return.'),
      actions: [
        'Iterate backward once and append chars in order.',
        'Confirm edge cases: empty and single-character strings.',
        'Avoid extra transformations until core loop passes.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-count-vowels-default',
    questionId: 'js-count-vowels',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-count-vowels-default',
      title: 'Normalize input and count vowel membership',
      why: buildProgressAwareWhy(snapshot, 'This question is mostly about consistent character normalization.'),
      actions: [
        'Normalize once, then scan with a simple vowel set.',
        'Count only vowels, not all letters.',
        'Check uppercase and mixed-case examples explicitly.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-flatten-once-default',
    questionId: 'js-flatten-once',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-flatten-once-default',
      title: 'Flatten one level only',
      why: buildProgressAwareWhy(snapshot, 'The contract is single-depth flattening with order preservation.'),
      actions: [
        'Expand direct child arrays only.',
        'Do not recurse into nested grandchildren.',
        'Recheck expected output shape for nested arrays.',
      ],
      confidence: 0.73,
    }),
  },
  {
    ruleId: 'js-unique-array-default',
    questionId: 'js-unique-array',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-unique-array-default',
      title: 'Deduplicate while preserving first appearances',
      why: buildProgressAwareWhy(snapshot, 'Result order should mirror first time each value appears.'),
      actions: [
        'Use a seen set to keep first occurrences only.',
        'Keep strict type distinctions (`1` vs `"1"`).',
        'Check both numeric and string duplicate cases.',
      ],
      confidence: 0.73,
    }),
  },
  {
    ruleId: 'js-sum-numbers-default',
    questionId: 'js-sum-numbers',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-sum-numbers-default',
      title: 'Filter then sum numeric values only',
      why: buildProgressAwareWhy(snapshot, 'This problem expects strict numeric filtering before reduction.'),
      actions: [
        'Exclude strings/booleans/null from the accumulator.',
        'Use a stable numeric reducer starting from 0.',
        'Verify empty-array behavior returns 0.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-retry-with-delay-default',
    questionId: 'js-retry-with-delay',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-retry-with-delay-default',
      title: 'Delay only between attempts',
      why: buildProgressAwareWhy(snapshot, 'The pause belongs between a failure and the next attempt; the first attempt starts at once and the final failure rejects without waiting.'),
      actions: [
        'Schedule the next attempt with `setTimeout(..., delayMs)` only when attempts remain.',
        'Return a promise that settles once: the first success resolves it, the last failure rejects it.',
        'Keep the attempt counter in a closure or loop variable rather than module state.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-build-tree-from-flat-list-default',
    questionId: 'js-build-tree-from-flat-list',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-build-tree-from-flat-list-default',
      title: 'Index first, link second, keep input order',
      why: buildProgressAwareWhy(snapshot, 'Two passes over the list make order of appearance irrelevant and keep siblings in their original order.'),
      actions: [
        'Use a `Map` keyed by `id` so parent lookups are constant time and numeric ids keep their type.',
        'Iterate the original list in the second pass so roots and siblings keep input order.',
        'Treat `parentId` that is `null`, `undefined` or unknown as a root.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-valid-parentheses-default',
    questionId: 'js-valid-parentheses',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-valid-parentheses-default',
      title: 'One pass, one stack, empty at the end',
      why: buildProgressAwareWhy(snapshot, 'A single loop with a stack handles nesting, wrong-order closers and stray closers, and a loop never overflows on deep input.'),
      actions: [
        'Throw a `TypeError` before the loop when the input is not a string.',
        'Treat the empty string as valid: nothing was opened, so nothing is left open.',
        'Avoid recursion; thousands of nested brackets must still work.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-longest-substring-without-repeating-default',
    questionId: 'js-longest-substring-without-repeating',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-substring-without-repeating-default',
      title: 'One pass, one window, measured at every step',
      why: buildProgressAwareWhy(snapshot, 'Each character enters the window once and the start only moves forward, so one loop over the string is enough, even for 100,000 characters.'),
      actions: [
        'Return `0` for the empty string: no character, no window.',
        'Count a space or a symbol like any other character.',
        'Avoid nested loops that restart at every index; a long string without repeats makes them quadratic.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-color-contrast-ratio-default',
    questionId: 'js-color-contrast-ratio',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-color-contrast-ratio-default',
      title: 'Validate the hex string before the math',
      why: buildProgressAwareWhy(snapshot, 'Every later step assumes three clean channels, so anything that is not #rgb or #rrggbb has to be rejected first.'),
      actions: [
        'Test the shape with `/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i` and throw a `TypeError` otherwise.',
        'Expand `#abc` to `#aabbcc` before parsing the pairs.',
        'Leave rounding to the UI; a pass or fail comparison needs the raw ratio.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-json-stringify-default',
    questionId: 'js-json-stringify',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-json-stringify-default',
      title: 'Normalize the value, then dispatch on its type',
      why: buildProgressAwareWhy(snapshot, 'Every value goes through the same steps: toJSON, unwrap boxed primitives, then one branch per type.'),
      actions: [
        "Read values as `holder[key]` and start from `{ '': value }` so the root behaves like any child.",
        'Unwrap `Number`, `String` and `Boolean` objects before the type switch.',
        'Throw a `TypeError` for BigInt values and for a container that is already among its ancestors.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-filter-tree-render-indented-default',
    questionId: 'js-filter-tree-render-indented',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-filter-tree-render-indented-default',
      title: 'Render depth-first with two spaces per level',
      why: buildProgressAwareWhy(snapshot, 'The output is one line per surviving node in pre-order, indented by depth and joined with newlines.'),
      actions: [
        "Indent each line with `'  '.repeat(depth)` and keep siblings in their original order.",
        "Join the collected lines with `'\\n'` so there is no trailing newline.",
        'Treat a node without a `children` array as a leaf.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-compact-default',
    questionId: 'js-compact',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-compact-default',
      title: 'Keep only truthy entries',
      why: buildProgressAwareWhy(snapshot, 'The output should remove every falsy variant consistently.'),
      actions: [
        'Filter by truthiness to remove all falsy values.',
        'Keep original order of truthy items.',
        'Validate with `NaN`, `0`, empty string, and nullish values.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-arrays-equal-default',
    questionId: 'js-arrays-equal',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-arrays-equal-default',
      title: 'Compare arrays strictly by length and index',
      why: buildProgressAwareWhy(snapshot, 'This equality check is deterministic and order-sensitive.'),
      actions: [
        'Fail fast on length mismatch.',
        'Compare each pair using strict equality.',
        'Keep order significance; do not reorder inputs.',
      ],
      confidence: 0.73,
    }),
  },
  {
    ruleId: 'js-debounce-default',
    questionId: 'js-debounce',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-debounce-default',
      title: 'Implement debounce as one timer in closure',
      why: buildProgressAwareWhy(snapshot, 'Correct debounce behavior depends on clear-and-reschedule semantics.'),
      actions: [
        'Keep a single timer reference in the wrapper closure.',
        'Clear previous timer before setting a new one.',
        'Ensure delayed call forwards args and context.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'react-autocomplete-async-keyboard-a11y',
    questionId: 'react-autocomplete-search-starter',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'empty',
        'loading',
        'no results',
        'error',
        'stale',
        'arrow',
        'enter',
        'escape',
        'pointer',
        'outside',
        'aria',
        'cleanup',
      ]) ||
      anyFailingErrorIncludes(snapshot, [
        'combobox',
        'listbox',
        'aria-activedescendant',
        'stale',
        'no results',
        'loading',
        'pointer',
        'listener',
        'timer',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'react-autocomplete-async-keyboard-a11y',
      title: 'Treat autocomplete as async state plus combobox behavior',
      why: buildProgressAwareWhy(
        snapshot,
        'This prompt tests debounce, stale-response protection, keyboard navigation, ARIA wiring, and cleanup together.',
      ),
      actions: [
        'Model `query`, `results`, `status`, `isOpen`, and `activeIndex` separately so loading, no-results, and error states do not overlap.',
        'Use effect cleanup for the debounce timer, and also guard resolved async work with a request id or ignore flag.',
        'Keep DOM focus on the input; drive ArrowUp/ArrowDown/Enter/Escape through `activeIndex` and `aria-activedescendant`.',
        'Use pointer or mousedown selection before outside-close timing can swallow option selection.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-number-clamp-range',
    questionId: 'js-number-clamp',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['below lower', 'above upper', 'bounds', 'within range']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-number-clamp-range',
      title: 'Clamp should enforce inclusive lower/upper bounds',
      why: buildProgressAwareWhy(snapshot, 'The value should pass through unchanged only when already inside the range.'),
      actions: [
        'Apply lower bound first (`Math.max(value, min)`), then upper bound (`Math.min(..., max)`).',
        'Keep bounds inclusive so exact min/max values remain valid.',
        'Recheck below-range, above-range, and on-boundary examples.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-number-clamp-default',
    questionId: 'js-number-clamp',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-number-clamp-default',
      title: 'Implement clamp as a pure bounds check',
      why: buildProgressAwareWhy(snapshot, 'This question is mostly about handling all bound positions consistently.'),
      actions: [
        'Return the original value when it is already in range.',
        'Clamp to `min` when below and `max` when above.',
        'Verify exact-boundary cases explicitly.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-max-char-frequency',
    questionId: 'js-max-char',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['most common', 'multiple repetitions', 'tie', 'empty']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-max-char-frequency',
      title: 'Frequency counting or tie-breaking is off',
      why: buildProgressAwareWhy(snapshot, 'Track counts reliably and keep deterministic first-seen tie behavior.'),
      actions: [
        'Build a character-frequency map in one pass.',
        'Update winner only when count is strictly greater to preserve first tie winner.',
        'Return empty string for empty input.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-max-char-default',
    questionId: 'js-max-char',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-max-char-default',
      title: 'Count characters, then pick the highest frequency',
      why: buildProgressAwareWhy(snapshot, 'This problem depends on stable counting and tie handling.'),
      actions: [
        'Use an object/map to accumulate counts.',
        'Track the best character while iterating counts.',
        'Keep deterministic behavior for ties.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-shallow-clone-invalid-root-guard',
    questionId: 'js-shallow-clone',
    priority: 140,
    matches: (snapshot) => anyFailingTestNameIncludes(snapshot, ['throws typeerror for null and primitives']),
    buildHint: (snapshot) => ({
      ruleId: 'js-shallow-clone-invalid-root-guard',
      title: 'Guard null and primitive root values first',
      why: buildProgressAwareWhy(snapshot, 'The base contract accepts only object and array containers, and `typeof null` needs a separate check.'),
      actions: [
        'Start with `if (value === null || typeof value !== "object") throw new TypeError(...)`.',
        'Place the guard before the array and object clone branches.',
        'Verify `null`, `undefined`, numbers, strings, and booleans all throw `TypeError`.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-shallow-clone-new-container',
    questionId: 'js-shallow-clone',
    priority: 130,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'returns a different array reference',
        'returns a different object reference',
        'top-level mutation on the clone does not mutate the original',
        'does not mutate the original container while cloning',
        'handles empty arrays and objects',
        'clones arrays shallowly',
        'clones objects shallowly',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-shallow-clone-new-container',
      title: 'Return a new top-level container',
      why: buildProgressAwareWhy(snapshot, 'A shallow clone must be equal in contents but not the same array or object reference.'),
      actions: [
        'For arrays, return `Object.assign(new Array(value.length), value)` so the clone is new while holes, length, and custom enumerable properties are preserved.',
        'For objects, return `Object.assign({}, value)` so top-level writes to the clone do not mutate the original container.',
        'Do not return `value` directly and do not mutate the input while copying.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-shallow-clone-nested-references',
    questionId: 'js-shallow-clone',
    priority: 120,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'preserves nested object references',
        'preserves nested array references',
        'nested mutation through the clone is visible through the original',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-shallow-clone-nested-references',
      title: 'Keep nested references shared',
      why: buildProgressAwareWhy(snapshot, 'This prompt is intentionally shallow, so nested objects and arrays should not be recursively cloned.'),
      actions: [
        'Copy only the top-level array or object container.',
        'Avoid recursion, `structuredClone()`, and JSON serialization for this base prompt.',
        'Check that `copy.nested === original.nested` remains true after cloning.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-shallow-clone-own-enumerable-properties',
    questionId: 'js-shallow-clone',
    priority: 115,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'copies own enumerable symbol properties',
        'preserves sparse array shape and custom enumerable properties',
        'does not copy prototype properties',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-shallow-clone-own-enumerable-properties',
      title: 'Copy own enumerable properties only',
      why: buildProgressAwareWhy(snapshot, '`Object.assign` copies own enumerable string and symbol properties while ignoring inherited prototype properties.'),
      actions: [
        'Use `Object.assign({}, value)` or object spread for the object branch.',
        'For arrays, assign into `new Array(value.length)` so present indexes and custom enumerable string/symbol properties are copied without filling holes.',
        'Avoid `Object.keys(value)` alone if symbol keys need to be copied.',
        'Avoid `for...in` because it can include inherited prototype properties.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-shallow-clone-contract',
    questionId: 'js-shallow-clone',
    priority: 90,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['shallowly']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-shallow-clone-contract',
      title: 'Clone one level and preserve shallow semantics',
      why: buildProgressAwareWhy(snapshot, 'Shallow clone means new top-level container, own enumerable properties copied, and nested references shared.'),
      actions: [
        'Guard invalid root values before cloning.',
        'Use `Object.assign(new Array(value.length), value)` for arrays and `Object.assign({}, value)` for objects.',
        'Do not recurse or use deep-clone helpers for this prompt.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-shallow-clone-default',
    questionId: 'js-shallow-clone',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-shallow-clone-default',
      title: 'Separate array/object branches for shallow cloning',
      why: buildProgressAwareWhy(snapshot, 'Correct branch handling avoids mutation and preserves shallow semantics.'),
      actions: [
        'Branch with `Array.isArray(value)` first.',
        'Handle plain object cloning in a separate branch.',
        'Fail fast on unsupported input types.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-once-wrapper',
    questionId: 'js-once',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['only once', 'first result', 'preserves this context']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-once-wrapper',
      title: 'Once wrapper should cache first result and stop re-invocation',
      why: buildProgressAwareWhy(snapshot, 'The wrapped function should execute exactly once with stable return value thereafter.'),
      actions: [
        'Store `called` flag and cached `result` in closure state.',
        'Invoke underlying function only on first call and cache the output.',
        'Use `fn.apply(this, args)` to preserve call-site context.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-once-default',
    questionId: 'js-once',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-once-default',
      title: 'Implement once with closure state',
      why: buildProgressAwareWhy(snapshot, 'This question is mainly closure-based call gating.'),
      actions: [
        'Track whether the wrapped function has already run.',
        'Cache and return the first result on later calls.',
        'Keep the wrapper transparent for args/context.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-object-create-prototype',
    questionId: 'js-object-create',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['prototype', 'null prototype', 'invalid prototype']) ||
      anyFailingErrorIncludes(snapshot, ['typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-object-create-prototype',
      title: 'Prototype wiring or validation is incorrect',
      why: buildProgressAwareWhy(snapshot, 'Object creation should support valid prototypes (including null) and reject invalid ones.'),
      actions: [
        'Validate `proto` is object/function/null before creation.',
        'Create with `Object.create(proto)` to set prototype correctly.',
        'Copy optional props after creation and guard invalid props input.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-object-create-default',
    questionId: 'js-object-create',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-object-create-default',
      title: 'Create object from prototype with safe input checks',
      why: buildProgressAwareWhy(snapshot, 'This task combines prototype semantics with defensive validation.'),
      actions: [
        'Create via `Object.create` instead of mutating `__proto__`.',
        'Allow null prototype explicitly.',
        'Throw clear `TypeError` for invalid prototype input.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-update-at-index-immutable',
    questionId: 'js-update-at-index',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['immutably', 'out of range', 'non-array']) ||
      anyFailingErrorIncludes(snapshot, ['typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-update-at-index-immutable',
      title: 'Immutable update contract is not fully respected',
      why: buildProgressAwareWhy(snapshot, 'The function should always return a new array and preserve original input.'),
      actions: [
        'Start with a shallow copy (`arr.slice()`) and modify only the copy.',
        'Return unchanged copy when index is out of range.',
        'Throw `TypeError` when input is not an array.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-update-at-index-default',
    questionId: 'js-update-at-index',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-update-at-index-default',
      title: 'Update by copying first, then replacing one slot',
      why: buildProgressAwareWhy(snapshot, 'This question is an immutable array update pattern.'),
      actions: [
        'Never write into the original array.',
        'Guard index boundaries before assignment.',
        'Return new array in all paths.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-throttle-timing',
    questionId: 'js-throttle',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['ignores rapid calls', 'interval spacing', 'proper intervals', 'passes arguments']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-throttle-timing',
      title: 'Throttle window logic is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'Throttle should run immediately, then ignore calls until the wait window expires.'),
      actions: [
        'Track `lastCallTime` (or equivalent) in closure state.',
        'Call only when `now - lastCallTime >= wait`.',
        'Forward latest call arguments to the executed invocation.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-throttle-default',
    questionId: 'js-throttle',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-throttle-default',
      title: 'Throttle should gate execution frequency',
      why: buildProgressAwareWhy(snapshot, 'This task is mostly about enforcing time-window execution correctly.'),
      actions: [
        'Run first call immediately.',
        'Block intermediate calls within the wait window.',
        'Allow execution again once interval elapses.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-deep-clone-types',
    questionId: 'js-deep-clone',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['nested objects', 'arrays correctly', 'date and regexp', 'primitives']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-deep-clone-types',
      title: 'Deep clone is missing one or more type branches',
      why: buildProgressAwareWhy(snapshot, 'A robust deep clone should recurse through objects/arrays and handle special built-ins.'),
      actions: [
        'Return primitives directly.',
        'Clone arrays/objects recursively, not by reference.',
        'Handle `Date` and `RegExp` with explicit constructors.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-deep-clone-default',
    questionId: 'js-deep-clone',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-deep-clone-default',
      title: 'Implement deep clone via recursive branching',
      why: buildProgressAwareWhy(snapshot, 'This problem requires per-type recursion strategy.'),
      actions: [
        'Handle primitive/object/array/date/regexp paths separately.',
        'Recurse into child values for arrays/objects.',
        'Verify cloned output does not share nested references.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-deep-equal-structures',
    questionId: 'js-deep-equal',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['primitives', 'nested objects', 'order matters', 'date and regexp', 'null vs undefined']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-deep-equal-structures',
      title: 'Deep comparison branch order is likely incorrect',
      why: buildProgressAwareWhy(snapshot, 'Deep equal should handle primitives first, then structured recursive comparisons.'),
      actions: [
        'Handle strict equality and `NaN` edge case early.',
        'Compare arrays by length/order, then recurse index by index.',
        'Compare object keys count and recursively compare each property.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-deep-equal-default',
    questionId: 'js-deep-equal',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-deep-equal-default',
      title: 'Walk values recursively with explicit type guards',
      why: buildProgressAwareWhy(snapshot, 'Most failures come from missing a special-case branch in the comparison tree.'),
      actions: [
        'Guard null/object/array/date/regexp paths explicitly.',
        'Use recursion for nested members.',
        'Keep order-sensitive array comparison.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-flatten-depth-control',
    questionId: 'js-flatten-depth',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['one level', 'two levels', 'depth 0', 'fully flattens', 'already flat', 'non-nested']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-flatten-depth-control',
      title: 'Depth handling is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'Flatten should remove nesting only up to the requested depth and keep structure beyond that.'),
      actions: [
        'For `depth === 0`, return a shallow copy of input.',
        'Recurse only when current item is an array and depth > 0.',
        'Decrease depth on recursive calls and preserve item order.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-flatten-depth-default',
    questionId: 'js-flatten-depth',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-flatten-depth-default',
      title: 'Treat depth as a strict recursion budget',
      why: buildProgressAwareWhy(snapshot, 'This problem is mainly about precise depth decrement behavior.'),
      actions: [
        'Flatten only while depth remains positive.',
        'Keep non-array items as-is.',
        'Validate with depth 0, 1, and large depth examples.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-curry-function-arity',
    questionId: 'js-curry-function',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['curries', 'partial application', 'mixed grouping', '2-argument', 'single-argument']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-curry-function-arity',
      title: 'Currying arity check or argument accumulation is off',
      why: buildProgressAwareWhy(snapshot, 'Curried wrapper should collect arguments until function arity is satisfied.'),
      actions: [
        'Compare collected argument count with `fn.length`.',
        'If not enough args, return a function that accumulates the next chunk.',
        'When enough args exist, execute original function with merged args.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-curry-function-default',
    questionId: 'js-curry-function',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-curry-function-default',
      title: 'Implement currying via recursive argument collection',
      why: buildProgressAwareWhy(snapshot, 'This problem is mostly about arity-aware wrapper recursion.'),
      actions: [
        'Accumulate args across invocations.',
        'Stop wrapping and execute once arity is met.',
        'Support mixed grouping patterns consistently.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-memoize-function-cache',
    questionId: 'js-memoize-function',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['caches results', 'different arguments', 'multiple argument']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-memoize-function-cache',
      title: 'Memoization cache keying is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'Same argument set should hit cache; different sets should compute independently.'),
      actions: [
        'Build a deterministic key from arguments (for this kata, JSON serialization is acceptable).',
        'Return cached value when key already exists.',
        'Store freshly computed result before returning.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-memoize-function-default',
    questionId: 'js-memoize-function',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-memoize-function-default',
      title: 'Use a cache map keyed by call arguments',
      why: buildProgressAwareWhy(snapshot, 'Memoization depends on stable keying and lookup-before-compute flow.'),
      actions: [
        'Check cache before invoking the wrapped function.',
        'Persist result for the current args key.',
        'Keep separate entries for distinct argument tuples.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-compose-order',
    questionId: 'js-compose',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['right-to-left', 'single function', 'identity', 'multiple arguments', 'type transformation']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-compose-order',
      title: 'Compose execution order is likely reversed',
      why: buildProgressAwareWhy(snapshot, 'Compose should apply functions from right to left.'),
      actions: [
        'Call rightmost function with all original arguments.',
        'Feed each intermediate result into the next function on the left.',
        'Return identity function when compose receives no functions.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-compose-default',
    questionId: 'js-compose',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-compose-default',
      title: 'Treat compose as right-to-left function piping',
      why: buildProgressAwareWhy(snapshot, 'This task is mainly order-of-application correctness.'),
      actions: [
        'Start from the rightmost function result.',
        'Iterate leftward over remaining functions.',
        'Keep identity behavior for empty input list.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-group-by-buckets',
    questionId: 'js-group-by',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['numbers by', 'strings by', 'objects by property', 'empty object']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-group-by-buckets',
      title: 'Grouping buckets are not being created or appended correctly',
      why: buildProgressAwareWhy(snapshot, 'Each computed key should map to an array containing matching items.'),
      actions: [
        'Compute group key with `keyFn(item)` for every element.',
        'Initialize bucket array when key appears first time.',
        'Push item into its bucket while preserving original traversal order.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-group-by-default',
    questionId: 'js-group-by',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-group-by-default',
      title: 'Build result as key -> array buckets',
      why: buildProgressAwareWhy(snapshot, 'This problem is about deterministic bucket construction from callback keys.'),
      actions: [
        'Use an object/map as accumulator.',
        'Create missing buckets lazily.',
        'Return empty container for empty input.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-event-emitter-subscriptions',
    questionId: 'js-event-emitter-mini',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['listener when event is emitted', 'removes listener', 'multiple listeners', 'unknown events/listeners']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-event-emitter-subscriptions',
      title: 'Emitter subscription lifecycle is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'Listeners should register, deregister, and emit reliably without side effects.'),
      actions: [
        'Store listeners per event name in an internal map.',
        'Remove exact listener references in `off`.',
        'In `emit`, iterate over a snapshot copy and no-op for unknown events.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-event-emitter-default',
    questionId: 'js-event-emitter-mini',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-event-emitter-default',
      title: 'Model emitter as event-name to listener-list',
      why: buildProgressAwareWhy(snapshot, 'Most failures come from missing event-list bookkeeping.'),
      actions: [
        'Initialize per-event arrays lazily.',
        'Keep `off` idempotent when event/listener is missing.',
        'Emit all subscribed listeners with provided args.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-concurrency-map-limit-scheduler',
    questionId: 'js-concurrency-map-limit',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['preserves order', 'concurrency limit', 'fail-fast', 'all-settled', 'limit < 1']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-concurrency-map-limit-scheduler',
      title: 'Scheduler is violating order, limit, or strategy behavior',
      why: buildProgressAwareWhy(snapshot, 'This utility must coordinate worker execution and result placement deterministically.'),
      actions: [
        'Validate `limit >= 1` before starting.',
        'Write results by original item index to preserve output order.',
        'Handle `fail-fast` vs `all-settled` with explicit error branches.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-concurrency-map-limit-default',
    questionId: 'js-concurrency-map-limit',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-concurrency-map-limit-default',
      title: 'Use a bounded worker pool with indexed result writes',
      why: buildProgressAwareWhy(snapshot, 'This task is mainly queue coordination plus strategy-specific error handling.'),
      actions: [
        'Run at most `limit` workers concurrently.',
        'Track next index atomically inside workers.',
        'Resolve only after all items are handled for the chosen strategy.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-abortable-helpers-control-flow',
    questionId: 'js-abortable-helpers',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['withTimeout', 'withAbort', 'composeAbort']) ||
      anyFailingErrorIncludes(snapshot, ['timeout', 'aborted']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-abortable-helpers-control-flow',
      title: 'Timeout/abort race handling is incomplete',
      why: buildProgressAwareWhy(snapshot, 'Abortable helpers require deterministic first-settled behavior with proper listener cleanup.'),
      actions: [
        'In timeout wrapper, guard with a settled flag and clear timer on completion.',
        'In abort wrapper, reject immediately if already aborted and remove listeners after settle.',
        'For a composed signal, preserve the first abort reason and handle already-aborted inputs.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-abortable-helpers-default',
    questionId: 'js-abortable-helpers',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-abortable-helpers-default',
      title: 'Treat timeout and abort as competing completion signals',
      why: buildProgressAwareWhy(snapshot, 'This question is mostly about race safety and cleanup discipline.'),
      actions: [
        'Track settled state to avoid double resolve/reject.',
        'Detach abort listeners after completion.',
        'Keep helper behavior deterministic for already-aborted signals.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-streaming-ndjson-parser-buffering',
    questionId: 'js-streaming-ndjson-parser',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['chunk boundaries', 'last line', 'blank lines', 'malformed lines']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-streaming-ndjson-parser-buffering',
      title: 'Line buffering/parsing across chunks is incorrect',
      why: buildProgressAwareWhy(snapshot, 'NDJSON parser must preserve partial lines and continue after malformed entries.'),
      actions: [
        'Accumulate chunk text in a buffer and split by newline.',
        'Parse only complete non-empty lines; keep remainder for next chunk.',
        'On parse failure call `onError` and continue processing.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-streaming-ndjson-parser-default',
    questionId: 'js-streaming-ndjson-parser',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-streaming-ndjson-parser-default',
      title: 'Process stream as buffered lines, not full payload',
      why: buildProgressAwareWhy(snapshot, 'This task is primarily chunk-boundary-safe line parsing.'),
      actions: [
        'Keep an internal tail buffer between chunks.',
        'Parse each full line with guarded `JSON.parse`.',
        'Finalize remaining buffer on stream flush.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-array-prototype-map-spec',
    questionId: 'js-array-prototype-map',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['callbackFn is not a function', 'identity', 'square', 'skips holes', 'thisArg', 'length snapshot']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-prototype-map-spec',
      title: 'myMap does not fully follow spec-like behavior',
      why: buildProgressAwareWhy(snapshot, 'Map should preserve holes, bind context, and iterate over snapshot length.'),
      actions: [
        'Validate callback type and throw `TypeError` for non-functions.',
        'Capture initial `length` once and iterate numeric indices up to it.',
        'Only map own indices (`hasOwnProperty`) so holes remain holes in output.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-array-prototype-map-default',
    questionId: 'js-array-prototype-map',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-prototype-map-default',
      title: 'Implement myMap with length snapshot and hole-awareness',
      why: buildProgressAwareWhy(snapshot, 'Most failures come from sparse-array or callback-contract details.'),
      actions: [
        'Coerce receiver to object and read `length` once.',
        'Call callback with `(value, index, source)` and optional `thisArg`.',
        'Preserve output length and sparse structure.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-array-prototype-reduce-spec',
    questionId: 'js-array-prototype-reduce',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['initialValue', 'without initialValue', 'leading holes', 'sparse arrays', 'passes index', 'empty array']) ||
      anyFailingErrorIncludes(snapshot, ['typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-prototype-reduce-spec',
      title: 'myReduce accumulator initialization or sparse handling is off',
      why: buildProgressAwareWhy(snapshot, 'Reduce behavior changes significantly depending on whether initial value is provided.'),
      actions: [
        'If no initial value, find first existing element as accumulator or throw on empty.',
        'Skip holes by checking own properties before callback invocation.',
        'Pass `(acc, value, index, array)` exactly to callback.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-array-prototype-reduce-default',
    questionId: 'js-array-prototype-reduce',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-prototype-reduce-default',
      title: 'Split myReduce into init phase and iteration phase',
      why: buildProgressAwareWhy(snapshot, 'Clear initialization logic prevents most reduce edge-case bugs.'),
      actions: [
        'Handle initial accumulator selection first.',
        'Iterate over valid indices only.',
        'Enforce empty-without-initial error path.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-array-prototype-filter-spec',
    questionId: 'js-array-prototype-filter',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'filters even',
        'empty array',
        'thisarg',
        'sparse',
        'snapshots length',
        'deleted before their turn',
        'callback is not a function',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['is not a function', 'typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-prototype-filter-spec',
      title: 'myFilter needs spec-like callback and sparse-array handling',
      why: buildProgressAwareWhy(
        snapshot,
        'Filter should iterate over snapshot length, skip holes, and call callback with the right context.',
      ),
      actions: [
        'Throw `TypeError` when callback is not a function.',
        'Read `length` once, iterate indices, and process only own properties (`hasOwnProperty`).',
        'Call `callbackFn.call(thisArg, value, index, array)` and push values only when callback returns truthy.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-array-prototype-filter-default',
    questionId: 'js-array-prototype-filter',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-prototype-filter-default',
      title: 'Implement myFilter with length snapshot and hole checks',
      why: buildProgressAwareWhy(snapshot, 'Most failures here come from callback contract and sparse-array iteration details.'),
      actions: [
        'Validate inputs first (`this` and callback).',
        'Snapshot length before loop and skip missing indices.',
        'Return a new result array without mutating the source.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-array-foreach-spec',
    questionId: 'js-array-foreach',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'iterates in order',
        'thisarg',
        'sparse arrays',
        'snapshots length',
        'deleted before their turn',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['arr must be an array', 'callbackfn must be a function']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-foreach-spec',
      title: 'arrayForEach loop semantics are off',
      why: buildProgressAwareWhy(
        snapshot,
        'forEach-like behavior requires stable order, optional thisArg binding, and sparse-array awareness.',
      ),
      actions: [
        'Validate `arr` is an array and `callbackFn` is a function.',
        'Snapshot `arr.length` once before iteration.',
        'Visit only existing indices and call `callbackFn.call(thisArg, value, index, arr)`.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-array-foreach-default',
    questionId: 'js-array-foreach',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-foreach-default',
      title: 'Treat arrayForEach as side-effect iteration only',
      why: buildProgressAwareWhy(snapshot, 'This utility is about correct iteration behavior rather than return values.'),
      actions: [
        'Loop from index 0 to snapshot length.',
        'Skip holes with own-property checks.',
        'Do not build or return a transformed array.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-array-sort-numeric-order',
    questionId: 'js-array-sort',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'ascending',
        'descending',
        'does not mutate',
        'empty and single-element',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-sort-numeric-order',
      title: 'sortNumbers likely uses wrong comparator or mutates input',
      why: buildProgressAwareWhy(snapshot, 'Numeric sorting requires explicit compare logic and defensive cloning.'),
      actions: [
        'Clone first (for example with spread) so original array remains unchanged.',
        'Use numeric comparator `a - b` for ascending and `b - a` for descending.',
        'Keep edge behavior deterministic for empty/single-element arrays.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-array-sort-default',
    questionId: 'js-array-sort',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-sort-default',
      title: 'Use clone + numeric comparator for sortNumbers',
      why: buildProgressAwareWhy(snapshot, 'Default string sort behavior is a common source of wrong numeric output.'),
      actions: [
        'Avoid in-place sort on the original input.',
        'Choose comparator based on `ascending` flag.',
        'Return the sorted clone.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-create-counter-closure-state',
    questionId: 'js-create-counter',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['increments sequentially', 'negative', 'independent state']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-counter-closure-state',
      title: 'Counter state is not preserved correctly across calls',
      why: buildProgressAwareWhy(snapshot, 'This question is about closure state and per-instance isolation.'),
      actions: [
        'Capture `n` in an outer scope and return an inner function.',
        'Return current value before incrementing for each call.',
        'Ensure each `createCounter` call gets its own independent `n`.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-create-counter-default',
    questionId: 'js-create-counter',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-counter-default',
      title: 'Implement counter using a closure',
      why: buildProgressAwareWhy(snapshot, 'Global/shared state between counters is usually the root cause here.'),
      actions: [
        'Keep state in function scope, not module scope.',
        'Increment exactly once per invocation.',
        'Return number values directly.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-is-object-empty-type-branching',
    questionId: 'js-is-object-empty',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'non-empty object',
        'empty object',
        'non-empty array',
        'empty array',
        'throws typeerror',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-is-object-empty-type-branching',
      title: 'isEmpty should branch arrays, objects, and invalid inputs',
      why: buildProgressAwareWhy(snapshot, 'This utility needs explicit runtime type handling before checking emptiness.'),
      actions: [
        'Return `obj.length === 0` for arrays.',
        'For plain objects, use `Object.keys(obj).length === 0`.',
        'Throw `TypeError` for non-object/non-array inputs.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-is-object-empty-default',
    questionId: 'js-is-object-empty',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-is-object-empty-default',
      title: 'Separate emptiness checks by runtime type',
      why: buildProgressAwareWhy(snapshot, 'Mixing object and array logic often produces false positives.'),
      actions: [
        'Check `Array.isArray` first.',
        'Then handle object branch with `Object.keys`.',
        'Guard invalid primitives with a thrown error.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-add-two-promises-await-both',
    questionId: 'js-add-two-promises',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'sum of positive numbers',
        'negative and positive',
        'zero values',
        'immediately resolved',
        'rejects when one promise rejects',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['rejected', 'promise']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-add-two-promises-await-both',
      title: 'addTwoPromises should await both values concurrently',
      why: buildProgressAwareWhy(snapshot, 'The function should resolve with sum and propagate rejection from either input promise.'),
      actions: [
        'Use `await Promise.all([promise1, promise2])` to resolve both concurrently.',
        'Return numeric sum of the two resolved values.',
        'Do not swallow errors; let rejections propagate.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-add-two-promises-default',
    questionId: 'js-add-two-promises',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-add-two-promises-default',
      title: 'Resolve both promises and add their values',
      why: buildProgressAwareWhy(snapshot, 'Most failures here come from not awaiting both promises correctly.'),
      actions: [
        'Resolve both inputs before arithmetic.',
        'Return a number, not a promise of partial state.',
        'Keep behavior consistent for negative and zero values.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-promise-all-order-and-rejection',
    questionId: 'js-promise-all',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'in order',
        'empty array',
        'any promise rejects',
        'not an array',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['typeerror', 'reject']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-promise-all-order-and-rejection',
      title: 'promiseAll is missing order, empty-input, or reject behavior',
      why: buildProgressAwareWhy(snapshot, 'A correct Promise.all clone preserves index order and rejects on first failure.'),
      actions: [
        'Reject with `TypeError` when input is not an array.',
        'Resolve immediately with `[]` when array is empty.',
        'Store resolved values by original index and reject fast on first error.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-promise-all-default',
    questionId: 'js-promise-all',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-promise-all-default',
      title: 'Aggregate promise results by index with a completion counter',
      why: buildProgressAwareWhy(snapshot, 'This task is mostly about bookkeeping and fail-fast error flow.'),
      actions: [
        'Normalize each item with `Promise.resolve`.',
        'Track remaining completions and resolve when it reaches zero.',
        'Keep one reject path for any failure.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-implement-bind-constructor-semantics',
    questionId: 'js-implement-bind',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'binds this',
        'partial application',
        'called with new',
        'instanceof original',
        'constructor return object',
        'inherited receiver',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['is not a function', 'prototype']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-implement-bind-constructor-semantics',
      title: 'myBind must handle normal calls and constructor calls differently',
      why: buildProgressAwareWhy(snapshot, 'This scoped helper needs argument pre-binding plus reliable classic-constructor detection and prototype preservation.'),
      actions: [
        'Return a wrapper that applies `fn` with bound args plus call-time args.',
        'Use `new.target` inside the wrapper; do not infer construction from `this instanceof boundFn`.',
        'When the wrapper is constructed, ignore `thisArg` and use the new instance.',
        'Bridge an object-valued `fn.prototype` for the documented classic-constructor subset; classes and native bound-function exotic semantics are out of scope.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-implement-bind-default',
    questionId: 'js-implement-bind',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-implement-bind-default',
      title: 'Build myBind as wrapper + prototype bridge',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from missing constructor behavior or partial-arg forwarding.'),
      actions: [
        'Capture `fn`, `thisArg`, and pre-bound args in closure.',
        'Detect wrapper construction with `new.target`.',
        'Preserve the prototype chain only for the documented classic function-constructor subset.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-implement-new-operator-rules',
    questionId: 'js-implement-new',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'classic functions',
        'es classes',
        'bound targets',
        'new.target',
        'non-object prototypes',
        'object and function return overrides',
        'nonconstructable targets',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['constructor']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-implement-new-operator-rules',
      title: 'myNew is not delegating complete construction semantics',
      why: buildProgressAwareWhy(snapshot, 'Classes, bound targets, new.target, prototype fallback, and return overrides require the internal [[Construct]] operation.'),
      actions: [
        'Use `Reflect.construct(Constructor, args)` as the construction primitive.',
        'Let Reflect validate constructability and handle classes, bound targets, and `new.target`.',
        'Let native construction apply prototype fallback plus object/function return overrides.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-implement-new-default',
    questionId: 'js-implement-new',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-implement-new-default',
      title: 'Implement myNew with Reflect.construct',
      why: buildProgressAwareWhy(snapshot, 'Object.create plus apply is only a restricted classic-function approximation.'),
      actions: [
        'Pass the target and argument list to `Reflect.construct`.',
        'Do not pre-filter with `typeof`; callable targets are not always constructable.',
        'Allow the runtime to throw TypeError for nonconstructable targets.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-implement-instanceof-prototype-walk',
    questionId: 'js-implement-instanceof',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'prototype chain',
        'works for arrays',
        'works for functions',
        'primitives and null/undefined',
        'object.create(null)',
        'constructor is not a function',
        'primitive-left early return',
        'non-object prototype',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['typeerror', 'prototype']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-implement-instanceof-prototype-walk',
      title: 'myInstanceOf should walk prototype chain with strict guards',
      why: buildProgressAwareWhy(
        snapshot,
        'Correct behavior depends on constructor validation and iterative prototype traversal.',
      ),
      actions: [
        'Before inspecting the left value, throw `TypeError` unless the right-hand side is callable with an object/function prototype.',
        'After that right-hand-side validation, return false for primitives, `null`, and `undefined`.',
        'Walk `Object.getPrototypeOf(obj)` chain and compare against `Constructor.prototype`.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-implement-instanceof-default',
    questionId: 'js-implement-instanceof',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-implement-instanceof-default',
      title: 'Implement myInstanceOf with guarded prototype traversal',
      why: buildProgressAwareWhy(snapshot, 'This question is mostly about edge-case guards around standard prototype walking.'),
      actions: [
        'Validate both the callable constructor and its object/function prototype first.',
        'Handle non-object values as immediate false.',
        'Traverse until `null` prototype or match is found.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-delegated-events-1-target-matching',
    questionId: 'js-delegated-events-1',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'matches selector',
        'nested targets',
        'closest',
        'no match',
        'cleanup removes',
        'invalid args',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['closest', 'contains', 'typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-delegated-events-1-target-matching',
      title: 'delegate should match via closest and cleanup listeners safely',
      why: buildProgressAwareWhy(
        snapshot,
        'This level focuses on target-to-ancestor matching plus deterministic listener teardown.',
      ),
      actions: [
        'Validate `root`, `eventType`, `selector`, and `handler` inputs before registration.',
        'Use `target.closest(selector)` and ensure the match belongs to `root` via containment checks.',
        'Return cleanup function that removes the exact listener reference.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-delegated-events-1-default',
    questionId: 'js-delegated-events-1',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-delegated-events-1-default',
      title: 'Model delegate as one listener + selector match bridge',
      why: buildProgressAwareWhy(snapshot, 'Most failures here are from matching wrong nodes or missing cleanup behavior.'),
      actions: [
        'Listen once on root, not on each child.',
        'Resolve match from event target to closest candidate.',
        'Keep teardown idempotent and exact.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-delegated-events-2-options-flow',
    questionId: 'js-delegated-events-2',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'capture',
        'once',
        'does not remove',
        'idempotent',
        'invalid args',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['capture', 'once', 'typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-delegated-events-2-options-flow',
      title: 'delegate options (`capture`/`once`) are not enforced correctly',
      why: buildProgressAwareWhy(snapshot, 'Medium-level delegate requires option-aware add/remove behavior with once semantics.'),
      actions: [
        'Normalize `capture` and pass it to both `addEventListener` and `removeEventListener`.',
        'For `once`, cleanup only after a successful selector match.',
        'Make cleanup idempotent using a removed flag.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-delegated-events-2-default',
    questionId: 'js-delegated-events-2',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-delegated-events-2-default',
      title: 'Treat once/capture as listener lifecycle controls',
      why: buildProgressAwareWhy(snapshot, 'Incorrect listener removal timing is the common bug on this level.'),
      actions: [
        'Register one root listener with normalized capture flag.',
        'Invoke handler only for matched elements inside root.',
        'Cleanup only when required by options or explicit teardown.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-delegated-events-3-boundary-and-ignore',
    questionId: 'js-delegated-events-3',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'ignore',
        'until',
        'closest match',
        'text node target',
        'stopPropagation',
        'capture option',
        'once removes',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['stoppropagation', 'parentelement', 'typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-delegated-events-3-boundary-and-ignore',
      title: 'Hard delegate traversal rules (ignore/until/stop/once) are out of sync',
      why: buildProgressAwareWhy(
        snapshot,
        'This level depends on precise ancestor walking order and boundary checks.',
      ),
      actions: [
        'Start from element target, or `parentElement` when target is text node.',
        'Apply `ignore` and `until` during ancestor traversal before choosing match.',
        'Call `stopPropagation` before handler when configured, and cleanup on first successful `once` match.',
      ],
      confidence: 0.95,
    }),
  },
  {
    ruleId: 'js-delegated-events-3-default',
    questionId: 'js-delegated-events-3',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-delegated-events-3-default',
      title: 'Implement hard delegate with explicit traversal helpers',
      why: buildProgressAwareWhy(snapshot, 'Splitting start/match/ignore helpers prevents most logic-order bugs.'),
      actions: [
        'Create helper for resolving traversal start node.',
        'Create helper for closest match under optional boundary.',
        'Create helper for ignore checks before handler invocation.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'js-dom-walk-text-content-1-dfs-order',
    questionId: 'js-dom-walk-text-content-1',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'document order',
        'nullish input',
        'text node root',
        'nodeValue',
        'missing childNodes',
        'deeply nested',
        'nullish children',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-walk-text-content-1-dfs-order',
      title: 'collectText should do defensive DFS over text nodes',
      why: buildProgressAwareWhy(snapshot, 'The output is a deterministic depth-first text concatenation task.'),
      actions: [
        'Return empty string for nullish nodes.',
        'For text nodes (`nodeType === 3`), coerce `nodeValue` safely to string or empty.',
        'Traverse `childNodes` in order with defensive checks for missing/null children.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-dom-walk-text-content-1-default',
    questionId: 'js-dom-walk-text-content-1',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-walk-text-content-1-default',
      title: 'Build collectText as a guarded tree walk',
      why: buildProgressAwareWhy(snapshot, 'Most misses are null-handling and node-type branching issues.'),
      actions: [
        'Check nullish node first.',
        'Handle text node branch separately.',
        'Iterate children in stable order and concatenate results.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-dom-walk-text-content-2-boundary-walk',
    questionId: 'js-dom-walk-text-content-2',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'node itself',
        'closest matching ancestor',
        'boundary',
        'nullish node',
        'case-insensitive',
        'multiple classes',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-walk-text-content-2-boundary-walk',
      title: 'closestWithin ancestor matching or boundary stop is incorrect',
      why: buildProgressAwareWhy(snapshot, 'This function must combine simple selector matching with inclusive boundary control.'),
      actions: [
        'Walk from current node upward and test selector at each step.',
        'Stop when boundary is reached (inclusive stop before walking above it).',
        'Support `.class`, `tag`, and `tag.class` with case-insensitive tag checks.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-dom-walk-text-content-2-default',
    questionId: 'js-dom-walk-text-content-2',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-walk-text-content-2-default',
      title: 'Split closestWithin into match helper + ancestor loop',
      why: buildProgressAwareWhy(snapshot, 'Selector parsing and boundary logic are easier to debug when separated.'),
      actions: [
        'Implement a small `matchesSimple` helper first.',
        'Then run ancestor loop with boundary check.',
        'Return first matching node or null.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-dom-walk-text-content-3-selector-chain',
    questionId: 'js-dom-walk-text-content-3',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'throws on invalid args',
        'matches tag selector',
        'matches class selector',
        'matches id selector',
        'tag.class',
        'descendant selector chains',
        'document order',
        'extra whitespace',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['selector', 'typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-walk-text-content-3-selector-chain',
      title: 'queryAll selector parsing or descendant-chain matching is incomplete',
      why: buildProgressAwareWhy(snapshot, 'This level requires robust step parsing plus ancestor-aware chain matching.'),
      actions: [
        'Validate root/selector and normalize selector whitespace.',
        'Parse selector into simple steps (`tag`, `.class`, `#id`, `tag.class`).',
        'Collect matches in document order by checking each candidate against full ancestor chain.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-dom-walk-text-content-3-default',
    questionId: 'js-dom-walk-text-content-3',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-walk-text-content-3-default',
      title: 'Treat queryAll as parse + walk + chain-match pipeline',
      why: buildProgressAwareWhy(snapshot, 'Hard-selector bugs usually come from mixing parsing and traversal in one block.'),
      actions: [
        'Build parser for selector steps first.',
        'Traverse elements only (skip text nodes).',
        'Evaluate descendant chain from last step backwards.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-selector-polyfill-matches-1-token-rules',
    questionId: 'js-selector-polyfill-matches-1',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['matches tag', 'matches id', 'matches class', 'tag.class', 'defensive']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-selector-polyfill-matches-1-token-rules',
      title: 'matchesSimple token parsing is incorrect for id/class/tag cases',
      why: buildProgressAwareWhy(snapshot, 'The matcher should be deterministic for single-token selectors and defensive on invalid input.'),
      actions: [
        'Return false for invalid node or empty selector.',
        'Handle `#id` and `.class` tokens with empty-token guards.',
        'Handle `tag` and `tag.class` with case-insensitive tag comparison.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-selector-polyfill-matches-1-default',
    questionId: 'js-selector-polyfill-matches-1',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-selector-polyfill-matches-1-default',
      title: 'Implement matchesSimple with explicit token branches',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from missing branch guards for empty id/class tokens.'),
      actions: [
        'Trim selector once.',
        'Branch by first character (`#`, `.`, or tag path).',
        'Keep default return path false for unsupported forms.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-recover-bst-swapped-nodes-inorder-anomalies',
    questionId: 'js-recover-bst-swapped-nodes',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'non-adjacent swapped',
        'adjacent swapped',
        'swap involving root',
        'null or single-node',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['inorder', 'undefined']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-recover-bst-swapped-nodes-inorder-anomalies',
      title: 'recoverBST is not tracking inversion nodes correctly',
      why: buildProgressAwareWhy(snapshot, 'Correct fix needs inorder anomaly detection with first/second misplaced pointers.'),
      actions: [
        'Run inorder traversal and compare each node with previous node.',
        'Store first inversion predecessor as `first`, and current node as `second` on each inversion.',
        'Swap `first.val` and `second.val` once traversal completes.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-recover-bst-swapped-nodes-default',
    questionId: 'js-recover-bst-swapped-nodes',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-recover-bst-swapped-nodes-default',
      title: 'Use inorder monotonicity to locate swapped nodes',
      why: buildProgressAwareWhy(snapshot, 'This problem is primarily about inversion detection, not rebuilding the tree.'),
      actions: [
        'Track previous node during inorder traversal.',
        'Capture misplaced nodes from one or two inversions.',
        'Swap values and return original root reference.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'js-selector-polyfill-closest-2-ancestor-resolution',
    questionId: 'js-selector-polyfill-closest-2',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'returns itself',
        'closest matching ancestor',
        'id selector',
        'case-insensitive',
        'multiple classes',
        'invalid inputs',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-selector-polyfill-closest-2-ancestor-resolution',
      title: 'closestSimple should climb ancestors with robust simple-selector matching',
      why: buildProgressAwareWhy(snapshot, 'The function should return nearest match (including self) or null for invalid paths.'),
      actions: [
        'Guard nullish node or empty selector early with null.',
        'Reuse simple matcher for `#id`, `.class`, `tag`, `tag.class`.',
        'Walk `parentNode` upward and return first match.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-selector-polyfill-closest-2-default',
    questionId: 'js-selector-polyfill-closest-2',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-selector-polyfill-closest-2-default',
      title: 'Implement closestSimple as loop + matchesSimple helper',
      why: buildProgressAwareWhy(snapshot, 'Most misses come from selector guards or ancestor loop termination.'),
      actions: [
        'Normalize selector and reject empty tokens.',
        'Check current node before moving to parent.',
        'Return null when no match exists in ancestor chain.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-selector-polyfill-qsa-3-validated-dfs-chain',
    questionId: 'js-selector-polyfill-qsa-3',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'invalid args',
        'unsupported selector syntax',
        'includes root',
        'class and #id',
        'tag.class',
        'descendant chains',
        'document order',
        'extra whitespace',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['unsupported selector', 'invalid selector', 'typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-selector-polyfill-qsa-3-validated-dfs-chain',
      title: 'queryAllSimple needs stronger selector validation and chain matching',
      why: buildProgressAwareWhy(snapshot, 'Hard polyfill requires strict unsupported-syntax rejection plus ordered DFS matching.'),
      actions: [
        'Validate selector and reject unsupported syntax (`>`, `:`, `[]`, etc.).',
        'Parse steps and evaluate descendant chains against ancestor context.',
        'Traverse elements in document order and include root when it matches.',
      ],
      confidence: 0.95,
    }),
  },
  {
    ruleId: 'js-selector-polyfill-qsa-3-default',
    questionId: 'js-selector-polyfill-qsa-3',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-selector-polyfill-qsa-3-default',
      title: 'Build queryAllSimple as validated parse + DFS matcher',
      why: buildProgressAwareWhy(snapshot, 'The stable approach is validating syntax first, then matching each element against parsed steps.'),
      actions: [
        'Reject invalid root/selector inputs early.',
        'Parse selector into simple validated steps.',
        'DFS all element nodes and keep matches in traversal order.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'js-get-by-path-1-fallback-semantics',
    questionId: 'js-get-by-path-1',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'dot path',
        'array path',
        'numeric segment',
        'fallback',
        'empty path',
        'nullish intermediates',
        'present-but-undefined',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-get-by-path-1-fallback-semantics',
      title: 'getByPath traversal or fallback behavior is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'This helper must distinguish missing keys from existing keys whose value is undefined.'),
      actions: [
        'Normalize path into segments and short-circuit empty path by returning input object.',
        'At each segment, return fallback only when key is missing or traversal hits nullish intermediate.',
        'If key exists and value is `undefined`, return `undefined` (do not replace with fallback).',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-get-by-path-1-default',
    questionId: 'js-get-by-path-1',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-get-by-path-1-default',
      title: 'Implement getByPath as guarded segment traversal',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from path normalization and fallback edge cases.'),
      actions: [
        'Convert string/array path into consistent segments.',
        'Walk one segment at a time with nullish checks.',
        'Use fallback only for truly missing traversal paths.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-set-by-path-2-immutable-container-build',
    questionId: 'js-set-by-path-2',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'immutably',
        'array index path',
        'creates missing containers',
        'empty path replaces root',
        'primitive intermediates',
        'array path input',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-set-by-path-2-immutable-container-build',
      title: 'setByPath must clone on write and create containers by next segment',
      why: buildProgressAwareWhy(snapshot, 'This helper requires immutable updates and dynamic object/array container creation.'),
      actions: [
        'Return replacement value directly for empty path.',
        'Clone each visited object/array before writing to avoid mutating original input.',
        'When path segment is missing, create array for numeric next segment, otherwise object.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-set-by-path-2-default',
    questionId: 'js-set-by-path-2',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-set-by-path-2-default',
      title: 'Split setByPath into path parse + recursive immutable set',
      why: buildProgressAwareWhy(snapshot, 'Most bugs here come from accidental mutation or wrong container type decisions.'),
      actions: [
        'Parse path once and recurse by index.',
        'Shallow-clone current container before child assignment.',
        'Rebuild only touched branches and return new root.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-deep-clone-cycles-3-reference-graph',
    questionId: 'js-deep-clone-cycles-3',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'simple objects deeply',
        'circular references',
        'shared references',
        'arrays with cycles',
        'primitives as-is',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-deep-clone-cycles-3-reference-graph',
      title: 'deepClone is not preserving cycle/shared-reference topology',
      why: buildProgressAwareWhy(snapshot, 'Correct deep cloning requires memoizing source->clone mapping during traversal.'),
      actions: [
        'Use `Map`/`WeakMap` to remember already-cloned objects.',
        'Return memoized clone immediately when revisiting a node to preserve cycles.',
        'Clone arrays/objects recursively while leaving primitives unchanged.',
      ],
      confidence: 0.95,
    }),
  },
  {
    ruleId: 'js-deep-clone-cycles-3-default',
    questionId: 'js-deep-clone-cycles-3',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-deep-clone-cycles-3-default',
      title: 'Treat deepClone as graph clone, not plain tree clone',
      why: buildProgressAwareWhy(snapshot, 'Without memoization, cycles recurse forever and shared refs duplicate incorrectly.'),
      actions: [
        'Guard primitive values first.',
        'Memoize clone before recursing into children.',
        'Reuse memoized nodes for repeated references.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'js-querystring-parse-1-normalization',
    questionId: 'js-querystring-parse-1',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'basic key-value',
        'treats + as space',
        'last value when keys repeat',
        'missing =',
        'empty keys',
        'malformed encoding',
        'empty input',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-querystring-parse-1-normalization',
      title: 'parseQueryString decoding or overwrite semantics are wrong',
      why: buildProgressAwareWhy(snapshot, 'This parser should safely decode and keep only the last value for repeated keys.'),
      actions: [
        'Strip optional leading `?`, split by `&`, and skip empty parts.',
        'Treat no `=` as empty-string value and ignore empty decoded keys.',
        'Decode `+` as space, use safe decode fallback, and overwrite repeated keys with latest value.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-querystring-parse-1-default',
    questionId: 'js-querystring-parse-1',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-querystring-parse-1-default',
      title: 'Implement parseQueryString as safe split/decode/assign',
      why: buildProgressAwareWhy(snapshot, 'Common misses are malformed decode handling and repeated-key semantics.'),
      actions: [
        'Normalize input and early-return `{}` on empty query.',
        'Safely decode key/value tokens.',
        'Assign key to latest value.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-querystring-stringify-2-order-and-filtering',
    questionId: 'js-querystring-stringify-2',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'stable key ordering',
        'encodes keys and values',
        'skips undefined',
        'includes null',
        'repeats key for array values',
        'booleans',
        'empty object',
        'throws on non-object input',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-querystring-stringify-2-order-and-filtering',
      title: 'stringifyQueryString ordering, filtering, or encoding is off',
      why: buildProgressAwareWhy(snapshot, 'Stringifier must sort keys, encode values, and handle null/undefined/array rules precisely.'),
      actions: [
        'Validate plain-object input and throw on invalid root types.',
        'Sort keys, skip `undefined`, convert `null` to empty string.',
        'For array values, emit repeated `key=value` pairs in array order.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-querystring-stringify-2-default',
    questionId: 'js-querystring-stringify-2',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-querystring-stringify-2-default',
      title: 'Build stringifyQueryString via sorted key iteration',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from edge handling (`undefined`, arrays, encoding).'),
      actions: [
        'Sort object keys first for deterministic output.',
        'Normalize each value to string form with null/undefined rules.',
        'Join emitted pairs with `&`.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-querystring-parse-3-nested-path-assign',
    questionId: 'js-querystring-parse-3',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'repeated keys into arrays',
        'bracket arrays',
        'nested objects',
        'nested arrays',
        'mixes forms',
        'decodes + and percent',
        'missing =',
        'empty input',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-querystring-parse-3-nested-path-assign',
      title: 'parseQueryStringAdvanced path parsing/assignment is incomplete',
      why: buildProgressAwareWhy(snapshot, 'Advanced parsing needs bracket-path tokenization and consistent array/object merge behavior.'),
      actions: [
        'Parse keys like `a[b][]` into path segments.',
        'Create next container type from upcoming segment (`[]` => array, otherwise object).',
        'On repeated terminal keys, convert scalar to array and append subsequent values.',
      ],
      confidence: 0.95,
    }),
  },
  {
    ruleId: 'js-querystring-parse-3-default',
    questionId: 'js-querystring-parse-3',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-querystring-parse-3-default',
      title: 'Treat advanced query parse as decode + key-path assignment',
      why: buildProgressAwareWhy(snapshot, 'Most issues come from nested path container decisions and repeated-key merging.'),
      actions: [
        'Decode token safely first.',
        'Build path array from bracket notation.',
        'Assign value through path with merge-on-repeat semantics.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'js-add-strings-carry-loop',
    questionId: 'js-add-strings',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'small numbers',
        'carry across digits',
        'different lengths',
        'very large numbers',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-add-strings-carry-loop',
      title: 'addStrings digit/carry loop is not handling all positions',
      why: buildProgressAwareWhy(snapshot, 'String addition requires right-to-left traversal with persistent carry.'),
      actions: [
        'Iterate from both string ends while either index or carry remains.',
        'Convert char digits using charCode/subtraction and sum with carry.',
        'Append `sum % 10`, update carry with integer division, then reverse result.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-add-strings-default',
    questionId: 'js-add-strings',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-add-strings-default',
      title: 'Implement addStrings as manual column addition',
      why: buildProgressAwareWhy(snapshot, 'Most bugs here are missed carry or stop-condition errors.'),
      actions: [
        'Walk both strings from right to left.',
        'Track carry every iteration.',
        'Reverse accumulated digits at the end.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-lodash-get-path-resolution',
    questionId: 'js-lodash-get',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'reads nested values',
        'bracket notation',
        'default when missing',
        'default for null root',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-lodash-get-path-resolution',
      title: 'get path parsing or default-return semantics are incorrect',
      why: buildProgressAwareWhy(snapshot, 'lodash.get-style behavior depends on robust segment parsing and null-safe traversal.'),
      actions: [
        'Parse dot/bracket syntax into segments before traversal.',
        'Return default when intermediate is nullish or key is missing.',
        'If final resolved value is `undefined`, return default value.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-lodash-get-default',
    questionId: 'js-lodash-get',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-lodash-get-default',
      title: 'Implement get as segment parse + null-safe walk',
      why: buildProgressAwareWhy(snapshot, 'Most misses come from bracket parsing and undefined/default handling.'),
      actions: [
        'Tokenize path using regex or path-array input.',
        'Traverse with nullish guards at each step.',
        'Return default for missing/undefined results.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-three-sum-two-pointer-dedupe',
    questionId: 'js-three-sum',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['unique triplets', 'all zeros', 'empty when no triplets']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-three-sum-two-pointer-dedupe',
      title: 'threeSum duplicate-skipping or pointer movement is wrong',
      why: buildProgressAwareWhy(snapshot, 'Correct 3Sum uses sorted array with two-pointer sweep and duplicate suppression.'),
      actions: [
        'Sort input copy first; iterate base index `i` while skipping duplicate bases.',
        'Use `l/r` pointers and adjust based on sum comparison to zero.',
        'After finding triplet, skip duplicate `l` and `r` values before continuing.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-three-sum-default',
    questionId: 'js-three-sum',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-three-sum-default',
      title: 'Use sorted + two-pointer strategy for 3Sum',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from duplicate handling, not the base sum check itself.'),
      actions: [
        'Sort once and loop base index.',
        'Search complement with inward pointers.',
        'Deduplicate emitted triplets.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-merge-sorted-arrays-two-pointer',
    questionId: 'js-merge-sorted-arrays',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['merges two sorted arrays', 'empty arrays', 'duplicates']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-merge-sorted-arrays-two-pointer',
      title: 'mergeSortedArrays pointer merge logic is incomplete',
      why: buildProgressAwareWhy(snapshot, 'Merge should consume both inputs in ascending order and append leftovers.'),
      actions: [
        'Maintain two indices (`i`, `j`) and compare current elements.',
        'Push smaller/equal element then advance corresponding pointer.',
        'After loop, append remaining tail from whichever array is not exhausted.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-merge-sorted-arrays-default',
    questionId: 'js-merge-sorted-arrays',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-merge-sorted-arrays-default',
      title: 'Implement mergeSortedArrays with classic merge step',
      why: buildProgressAwareWhy(snapshot, 'Most bugs are off-by-one pointer updates or missed tail appends.'),
      actions: [
        'Run merge loop while both arrays have remaining items.',
        'Handle equal values deterministically.',
        'Append remaining values from the unfinished array.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-valid-anagram-frequency-check',
    questionId: 'js-valid-anagram',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'detects anagrams',
        'detects non-anagrams',
        'empty strings',
        'lengths differ',
        'frequencies differ',
        'repeats',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-valid-anagram-frequency-check',
      title: 'Anagram frequency counting is incorrect',
      why: buildProgressAwareWhy(snapshot, 'Anagram checks require equal lengths and exact character count matching.'),
      actions: [
        'Return false immediately when lengths differ.',
        'Build a frequency map from first string and decrement with second.',
        'Fail when decrement hits missing/negative count and ensure all counts balance.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-valid-anagram-default',
    questionId: 'js-valid-anagram',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-valid-anagram-default',
      title: 'Use frequency-map comparison for anagram validation',
      why: buildProgressAwareWhy(snapshot, 'Most misses are length guard or repeated-character count mismatches.'),
      actions: [
        'Guard unequal lengths first.',
        'Count characters in first input.',
        'Consume counts using second input and validate zeroed map.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-median-of-array-sort-midpoint',
    questionId: 'js-median-of-array',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'odd length',
        'even length',
        'negatives',
        'duplicates',
        'empty array returns nan',
        'does not mutate original input',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['nan']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-median-of-array-sort-midpoint',
      title: 'Median calculation misses midpoint or empty-array behavior',
      why: buildProgressAwareWhy(snapshot, 'Median should be computed from sorted copy with separate odd/even handling.'),
      actions: [
        'Sort a cloned array numerically (`a - b`) to avoid mutating input.',
        'Return middle element for odd length; average the two middle values for even length.',
        'Return `NaN` for empty input.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-median-of-array-default',
    questionId: 'js-median-of-array',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-median-of-array-default',
      title: 'Implement median via sorted copy and index math',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from in-place sort side effects or wrong even-length averaging.'),
      actions: [
        'Clone before sorting.',
        'Compute midpoint using floor(length / 2).',
        'Branch odd/even length explicitly.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-dom-renderer-node-normalization',
    questionId: 'js-dom-renderer',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'creates elements with props and nested children',
        'handles string children',
        'keeps numeric children and skips null',
        'returns a text node for null input',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-renderer-node-normalization',
      title: 'render node normalization is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'Renderer should normalize null/primitive/object nodes with stable prop and child handling.'),
      actions: [
        'Return empty text node for nullish input; text node for string/number input.',
        'Map `className` prop to `class` attribute and skip nullish prop values.',
        'Render children recursively, preserving numeric children and skipping nulls.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-dom-renderer-default',
    questionId: 'js-dom-renderer',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-renderer-default',
      title: 'Implement render as recursive node transformer',
      why: buildProgressAwareWhy(snapshot, 'Most issues come from child normalization and prop mapping edge cases.'),
      actions: [
        'Handle primitive/null branches before element branch.',
        'Create element and set normalized attributes.',
        'Recurse through children in order.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-timer-manager-registry-lifecycle',
    questionId: 'js-timer-manager',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'runs scheduled callback',
        'clears a specific timer',
        'clears all timers',
        'returns unique ids',
        'ignores unknown clear',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-timer-manager-registry-lifecycle',
      title: 'Timer registry bookkeeping is incorrect',
      why: buildProgressAwareWhy(snapshot, 'Custom timer manager needs stable id mapping and consistent clear semantics.'),
      actions: [
        'Assign unique ids and map each id to native timeout handle.',
        'On callback fire, delete id from registry before/after invoking callback.',
        'Implement clear-one and clear-all as no-throw operations for unknown ids.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-timer-manager-default',
    questionId: 'js-timer-manager',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-timer-manager-default',
      title: 'Treat timer manager as id-to-handle map',
      why: buildProgressAwareWhy(snapshot, 'Most bugs are stale entries and inconsistent clear behavior.'),
      actions: [
        'Track handles in a map keyed by custom id.',
        'Delete entries on clear and completion.',
        'Use iteration to clear all active handles.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-timer-manager-and-dom-renderer-combo',
    questionId: 'js-timer-manager-and-dom-renderer',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'render builds nested dom',
        'className',
        'preserves numbers',
        'skips null children',
        'clearalltimeouts is callable',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-timer-manager-and-dom-renderer-combo',
      title: 'Combined timer/dom utility misses render normalization or clear-all contract',
      why: buildProgressAwareWhy(snapshot, 'This mixed exercise expects a safe `clearAllTimeouts` plus deterministic render behavior.'),
      actions: [
        'Keep `clearAllTimeouts` callable and side-effect-safe even with empty registry.',
        'Map `className` to `class` and preserve numeric child text.',
        'Skip null children while rendering nested structures recursively.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-timer-manager-and-dom-renderer-default',
    questionId: 'js-timer-manager-and-dom-renderer',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-timer-manager-and-dom-renderer-default',
      title: 'Split responsibilities: timeout cleanup + recursive render',
      why: buildProgressAwareWhy(snapshot, 'This task is easier when timer and DOM logic stay clearly separated.'),
      actions: [
        'Implement timer cleanup helper independently.',
        'Implement render with primitive/null/object branches.',
        'Verify attribute and children normalization.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-dom-find-node-traversal',
    questionId: 'js-dom-find-node',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'finds a node by predicate',
        'returns null when not found',
        'returns root when it matches',
        'finds deep nested node',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-find-node-traversal',
      title: 'findNode traversal or base cases are wrong',
      why: buildProgressAwareWhy(snapshot, 'Node search must check root first, then traverse descendants deterministically.'),
      actions: [
        'Return null on null root.',
        'Check predicate on current node before traversing children.',
        'Traverse children recursively/iteratively and return first match.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-dom-find-node-default',
    questionId: 'js-dom-find-node',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-find-node-default',
      title: 'Implement findNode as pre-order search',
      why: buildProgressAwareWhy(snapshot, 'Most failures are missed root check or wrong child traversal order.'),
      actions: [
        'Guard null root.',
        'Evaluate predicate at current node.',
        'Search children until first match.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-dom-twin-node-structure-alignment',
    questionId: 'js-dom-twin-node',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'corresponding node in twin tree',
        'target is root',
        'missing target',
        'missing roots',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-twin-node-structure-alignment',
      title: 'findTwin is not preserving positional alignment across twin trees',
      why: buildProgressAwareWhy(snapshot, 'Twin-node lookup requires matching child index traversal between two isomorphic trees.'),
      actions: [
        'Return null when either root is missing.',
        'If current node in tree A equals target, return current node in tree B.',
        'Traverse both children arrays by index and recurse on aligned pairs.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-dom-twin-node-default',
    questionId: 'js-dom-twin-node',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-twin-node-default',
      title: 'Traverse twin trees in lockstep',
      why: buildProgressAwareWhy(snapshot, 'Most misses come from traversing one tree without aligned index mapping.'),
      actions: [
        'Keep recursion parameters as paired nodes from A/B trees.',
        'Check identity match on A-side node.',
        'Recurse through aligned children indices.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-stack-queue-implementation-semantics',
    questionId: 'js-stack-queue-implementation',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'push/pop/peek/size',
        'empty peek',
        'enqueue/dequeue/peek/size',
        'empty dequeue',
        'queue remains correct after many dequeues',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-stack-queue-implementation-semantics',
      title: 'Stack/Queue operation semantics are inconsistent',
      why: buildProgressAwareWhy(snapshot, 'Implementation must preserve LIFO/FIFO behavior and empty-state contracts.'),
      actions: [
        'Stack: `push`, `pop`, `peek`, `size` with `undefined` on empty pop/peek.',
        'Queue: dequeue from head in FIFO order and keep accurate size.',
        'Maintain queue correctness after many dequeues (head offset/compaction edge).',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-stack-queue-implementation-default',
    questionId: 'js-stack-queue-implementation',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-stack-queue-implementation-default',
      title: 'Separate Stack and Queue invariants clearly',
      why: buildProgressAwareWhy(snapshot, 'Most bugs are mixed LIFO/FIFO behavior or incorrect empty handling.'),
      actions: [
        'Implement stack with tail operations.',
        'Implement queue with head pointer for efficient dequeues.',
        'Keep `peek`/`size` consistent with current internal state.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-palindrome-check-normalization',
    questionId: 'js-palindrome-check',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'simple palindromes',
        'ignores non-alphanumerics',
        'handles digits',
        'non-palindrome',
        'empty and symbol-only strings',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-palindrome-check-normalization',
      title: 'Palindrome normalization or pointer comparison is incorrect',
      why: buildProgressAwareWhy(snapshot, 'This check must normalize case and non-alphanumerics before two-pointer comparison.'),
      actions: [
        'Lowercase and strip non-alphanumeric characters first.',
        'Use two pointers from both ends and compare until they cross.',
        'Treat empty normalized string as palindrome.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-palindrome-check-default',
    questionId: 'js-palindrome-check',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-palindrome-check-default',
      title: 'Implement palindrome check as normalize + two-pointer loop',
      why: buildProgressAwareWhy(snapshot, 'Most misses are from skipping normalization steps.'),
      actions: [
        'Normalize to lowercase alphanumeric string.',
        'Compare mirrored characters with two indices.',
        'Return false on first mismatch, true otherwise.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-maze-path-bfs-reachability',
    questionId: 'js-maze-path',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'finds path in grid',
        'returns false when blocked',
        'start equals end',
        'start or end is a wall',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-maze-path-bfs-reachability',
      title: 'Maze reachability traversal misses boundary or wall checks',
      why: buildProgressAwareWhy(snapshot, 'Path existence requires visited tracking with directional exploration on valid cells.'),
      actions: [
        'Reject when start/end are wall cells.',
        'Use BFS/DFS with bounds checks and visited matrix.',
        'Return true on reaching end coordinate; false when frontier exhausts.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-maze-path-default',
    questionId: 'js-maze-path',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-maze-path-default',
      title: 'Treat maze path as grid graph traversal',
      why: buildProgressAwareWhy(snapshot, 'Most errors are from revisiting cells or missing boundary guards.'),
      actions: [
        'Initialize visited state from start.',
        'Explore four directions with bounds/wall checks.',
        'Stop early when end is reached.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-take-latest-abort-sequencing',
    questionId: 'js-take-latest',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'latest call',
        'propagates errors',
        'aborts the previous controller',
        'does not abort a controller after its call has completed',
        'stale finally cannot clear',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['aborterror', 'stale', 'cancelled']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-take-latest-abort-sequencing',
      title: 'takeLatest cancellation sequencing is incorrect',
      why: buildProgressAwareWhy(snapshot, 'Only the most recent invocation should resolve, and only a previous call that is still in flight should be aborted.'),
      actions: [
        'Track active call id and `AbortController` for the latest invocation.',
        'Abort previous controller before starting a new call.',
        'Reject stale results/errors when call id no longer matches latest id.',
        'In finally, clear the stored controller only when it is identical to this call’s controller.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-take-latest-default',
    questionId: 'js-take-latest',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-take-latest-default',
      title: 'Implement takeLatest as id-gated abortable wrapper',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from stale promise completion winning over the latest call.'),
      actions: [
        'Increment a call sequence id per invocation.',
        'Abort previous in-flight request.',
        'Resolve/reject only if call id is still current.',
        'Use identity-guarded finally cleanup so completed controllers are not retained and stale completion cannot clear newer state.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-promise-any-aggregate-rejection',
    questionId: 'js-promise-any',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'first fulfillment',
        'array hole',
        'sparse array',
        'aggregateerror',
        'empty input',
        'iteration order',
        'non-array synchronous iterables',
        'non-iterable input',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['aggregateerror', 'typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-promise-any-aggregate-rejection',
      title: 'promiseAny fulfillment/rejection contract is incomplete',
      why: buildProgressAwareWhy(snapshot, 'Promise.any consumes an iterable, treats sparse holes as undefined, and preserves reason order.'),
      actions: [
        'Consume the synchronous iterable with `for...of`; do not combine array length with `forEach`.',
        'Use a sentinel remaining count so empty input and sparse arrays settle correctly.',
        'Store rejection reasons by iteration index and reject with native `AggregateError` only when all reject.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-promise-any-default',
    questionId: 'js-promise-any',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-promise-any-default',
      title: 'Model promiseAny as first-success wins',
      why: buildProgressAwareWhy(snapshot, 'Most bugs are around sparse iteration, empty input, and stable rejection ordering.'),
      actions: [
        'Normalize each item with `Promise.resolve`.',
        'Short-circuit on first fulfillment.',
        'Count iterated entries and aggregate indexed reasons on full failure.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-poll-until-timeout-abort-loop',
    questionId: 'js-poll-until',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'check becomes truthy',
        'check never settles',
        'full interval past the deadline',
        'abort during an in-flight check',
        'synchronous throws',
        'asynchronous rejections',
        'cleans timers',
        'timeout',
        'aborted',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['timeout', 'aborterror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-poll-until-timeout-abort-loop',
      title: 'pollUntil retry/timeout/abort flow is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'Polling needs an independent deadline and one terminal path for success, check failure, timeout, or abort.'),
      actions: [
        'Keep separate retry and deadline timers so timeout does not depend on `check()` settling.',
        'Mark settled before clearing timers/listeners and resolving or rejecting.',
        'Check settled state immediately after each await; schedule only while still pending.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-poll-until-default',
    questionId: 'js-poll-until',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-poll-until-default',
      title: 'Split pollUntil into attempt loop + cancellation guards',
      why: buildProgressAwareWhy(snapshot, 'Most misses are timer cleanup and abort listener lifecycle.'),
      actions: [
        'Route success, check failure, timeout, and abort through one idempotent settle helper.',
        'Start the deadline independently, then run the first check immediately.',
        'Clear both timer handles and remove the abort listener on every terminal path.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-fetch-json-timeout-signal-bridge',
    questionId: 'js-fetch-json-timeout',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'resolves json',
        'non-ok status',
        'aborts on timeout',
        'external abort signal',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['http', 'aborterror', 'timeout']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-fetch-json-timeout-signal-bridge',
      title: 'fetchJson timeout/abort bridging is incorrect',
      why: buildProgressAwareWhy(snapshot, 'This helper should combine timeout controller with external signal and HTTP status checks.'),
      actions: [
        'Create internal `AbortController` and bridge external abort signal to it.',
        'Set timeout that aborts with timeout-specific abort reason when configured.',
        'Throw on non-OK responses and return parsed JSON for successful responses.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-fetch-json-timeout-default',
    questionId: 'js-fetch-json-timeout',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-fetch-json-timeout-default',
      title: 'Implement fetchJson as abort-aware fetch wrapper',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from not cleaning timeout/signal listeners correctly.'),
      actions: [
        'Resolve fetcher from options/global fetch.',
        'Attach timeout and external abort to one controller signal.',
        'Cleanup timeout/listeners in `finally`.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-stream-to-text-decoder-flow',
    questionId: 'js-stream-to-text',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'concatenates chunks',
        'multibyte characters',
        'rejects on abort',
        'releases the reader lock',
        'decoder construction fails',
        'already-aborted signal',
        'invalid stream input',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['readablestream', 'aborterror', 'typederror', 'typeerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-stream-to-text-decoder-flow',
      title: 'streamToText reader/decoder/abort handling is incomplete',
      why: buildProgressAwareWhy(snapshot, 'Streaming decode must preserve multibyte boundaries while every post-getReader path releases the reader lock.'),
      actions: [
        'Validate stream has `getReader()` and throw `TypeError` otherwise.',
        'Enter try/finally immediately after getReader, then construct TextDecoder inside that cleanup scope.',
        'Decode each chunk in streaming mode, flush once at end, and handle abort by cancelling the reader.',
        'Always remove the abort listener and call `reader.releaseLock()` in finally.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-stream-to-text-default',
    questionId: 'js-stream-to-text',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-stream-to-text-default',
      title: 'Treat streamToText as read loop + streaming decoder',
      why: buildProgressAwareWhy(snapshot, 'Most bugs are decoder flushing and abort race handling.'),
      actions: [
        'Loop reader until done.',
        'Decode chunks in stream mode.',
        'Detach abort listeners and release the reader lock in finally.',
      ],
      confidence: 0.77,
    }),
  },
  {
    ruleId: 'js-storage-ttl-cache-expiry-and-corruption',
    questionId: 'js-storage-ttl-cache',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'without ttl',
        'expires values',
        'corrupted json',
        'remove deletes key',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['json', 'null']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-storage-ttl-cache-expiry-and-corruption',
      title: 'TTL cache retrieval/expiry/corruption handling is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'Cache should parse payload safely, expire entries at read time, and clean bad records.'),
      actions: [
        'Store `{ value, exp }`-style payload with nullable expiry timestamp.',
        'On read, remove and return null for expired or malformed entries.',
        'Keep `remove` as direct key deletion passthrough.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-storage-ttl-cache-default',
    questionId: 'js-storage-ttl-cache',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-storage-ttl-cache-default',
      title: 'Implement TTL cache as thin storage adapter',
      why: buildProgressAwareWhy(snapshot, 'Most misses are timestamp comparison and malformed JSON cleanup.'),
      actions: [
        'Serialize values with optional expiration time.',
        'Validate payload shape during reads.',
        'Evict on expiry or parse failure.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-escape-html-entity-map',
    questionId: 'js-escape-html',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'special characters',
        'safe text unchanged',
        'existing entities',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-escape-html-entity-map',
      title: 'escapeHtml replacement map or order is incorrect',
      why: buildProgressAwareWhy(snapshot, 'Escaping should map all HTML special chars, including `&` before entity-like sequences.'),
      actions: [
        'Convert input to string and replace ampersand, angle brackets, double quote, and apostrophe.',
        'Ensure ampersands are escaped before other substitutions, even in existing entity-like text.',
        'Leave text without escapable chars unchanged.',
        'Use this encoder only for the documented HTML text-content context; live DOM text should use `textContent`.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-escape-html-default',
    questionId: 'js-escape-html',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-escape-html-default',
      title: 'Implement escapeHtml via character mapping',
      why: buildProgressAwareWhy(snapshot, 'Most failures are missing one of the required entity replacements.'),
      actions: [
        'Define a map for ampersand, angle brackets, double quote, and apostrophe.',
        'Use one regex replace over the stringified input.',
        'Return transformed string directly.',
        'Do not reuse this output as URL, event-handler, style/CSS, or unquoted-attribute validation.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-validate-username-rule-enforcement',
    questionId: 'js-validate-username',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'accepts valid usernames',
        'invalid length',
        'uppercase or invalid chars',
        'leading digit',
        'trailing underscore',
        'consecutive underscores',
        'non-string values',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-validate-username-rule-enforcement',
      title: 'Username rule validation misses one or more constraints',
      why: buildProgressAwareWhy(snapshot, 'Validation combines type, length, charset, start/end, and underscore sequence rules.'),
      actions: [
        'Reject non-string inputs and enforce length bounds first.',
        'Enforce lowercase-start + allowed chars (`[a-z0-9_]`).',
        'Reject trailing underscore and consecutive underscores.',
      ],
      confidence: 0.93,
    }),
  },
  {
    ruleId: 'js-validate-username-default',
    questionId: 'js-validate-username',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-validate-username-default',
      title: 'Implement username checks as ordered guard clauses',
      why: buildProgressAwareWhy(snapshot, 'Most issues come from missing edge guards after regex pass.'),
      actions: [
        'Type and length guards first.',
        'Apply main character-pattern regex.',
        'Handle trailing/double underscore edge cases.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'js-safe-json-parse-fallback-contract',
    questionId: 'js-safe-json-parse',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'valid json objects and arrays',
        'valid primitives',
        'fallback on invalid json',
        'fallback for non-string input',
        'default fallback',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-safe-json-parse-fallback-contract',
      title: 'safeJsonParse fallback behavior is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'This helper should parse valid JSON and return fallback on parse/type failure.'),
      actions: [
        'Return fallback immediately when input is not a string.',
        'Wrap `JSON.parse` in try/catch and return fallback on exceptions.',
        'Use `null` as default fallback when fallback argument is omitted.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-safe-json-parse-default',
    questionId: 'js-safe-json-parse',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-safe-json-parse-default',
      title: 'Implement safeJsonParse as guarded try/catch',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from not honoring fallback on invalid/non-string inputs.'),
      actions: [
        'Type-check text input first.',
        'Attempt `JSON.parse` in try/catch.',
        'Return fallback from all failure paths.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-measure-duration-sync-async-errors',
    questionId: 'js-measure-duration',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'measures sync functions',
        'measures async functions',
        'propagates errors',
        'propagates async rejections',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-measure-duration-sync-async-errors',
      title: 'measure wrapper is not timing/promisifying function execution correctly',
      why: buildProgressAwareWhy(snapshot, 'Wrapper should support sync/async functions uniformly and rethrow errors.'),
      actions: [
        'Capture start/end timestamps around `await Promise.resolve().then(fn)`.',
        'Return `{ result, durationMs }` for successful execution.',
        'Allow sync throws and async rejections to propagate without swallowing.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-measure-duration-default',
    questionId: 'js-measure-duration',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-measure-duration-default',
      title: 'Implement measure with unified sync/async execution path',
      why: buildProgressAwareWhy(snapshot, 'Most bugs come from measuring only sync paths or masking errors.'),
      actions: [
        'Read start time before invoking function.',
        'Await normalized function result.',
        'Compute duration from end-start and return with result.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-create-cleanup-bag-lifecycle',
    questionId: 'js-create-cleanup-bag',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'disposes remaining cleanups',
        'dispose is idempotent',
        'add after dispose runs immediately',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['cleanup must be a function']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-cleanup-bag-lifecycle',
      title: 'Cleanup bag lifecycle behavior is inconsistent',
      why: buildProgressAwareWhy(snapshot, 'This utility should be idempotent and leak-safe across add/remove/dispose flows.'),
      actions: [
        'Store cleanups in a `Set` and return a remover that deletes only once.',
        'Make `dispose()` idempotent and run each remaining cleanup exactly once.',
        'If `add()` is called after dispose, run the cleanup immediately and keep bag size at 0.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-create-cleanup-bag-default',
    questionId: 'js-create-cleanup-bag',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-cleanup-bag-default',
      title: 'Implement createCleanupBag with idempotent dispose semantics',
      why: buildProgressAwareWhy(snapshot, 'Most failures come from not coordinating remove/dispose edge cases.'),
      actions: [
        'Track callbacks in a Set with constant-time add/remove.',
        'Guard `dispose()` so repeated calls are safe.',
        'Treat add-after-dispose as immediate cleanup execution.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-format-date-timezone-intl-contract',
    questionId: 'js-format-date-timezone',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'formats date in different time zones',
        'accepts a timestamp',
        'throws on invalid date',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['invalid date', 'rangerror']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-format-date-timezone-intl-contract',
      title: 'Timezone formatter is not honoring date/timeZone contract',
      why: buildProgressAwareWhy(snapshot, 'This helper should normalize input and build YYYY-MM-DD from Intl parts.'),
      actions: [
        'Normalize input with `date instanceof Date ? date : new Date(date)`.',
        'Throw on invalid dates using `Number.isNaN(d.getTime())`.',
        'Use `Intl.DateTimeFormat(...).formatToParts` and reassemble `year-month-day`.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-format-date-timezone-default',
    questionId: 'js-format-date-timezone',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-format-date-timezone-default',
      title: 'Implement timezone formatting with Intl.DateTimeFormat parts',
      why: buildProgressAwareWhy(snapshot, 'Most issues are from UTC-only formatting or missing invalid-date checks.'),
      actions: [
        'Normalize Date/timestamp input first.',
        'Build output from `year/month/day` formatToParts values.',
        'Return a strict `YYYY-MM-DD` string for all valid inputs.',
      ],
      confidence: 0.73,
    }),
  },
  {
    ruleId: 'js-create-spy-function-recording-and-this',
    questionId: 'js-create-spy-function',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'records calls and arguments',
        'delegates to the implementation and returns its value',
        'preserves this binding when used as a method',
        'reset clears recorded calls',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['is not a function']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-spy-function-recording-and-this',
      title: 'Spy metadata or delegation behavior is incorrect',
      why: buildProgressAwareWhy(snapshot, 'Spy must record calls/this and preserve behavior when implementation exists.'),
      actions: [
        'Push each call args into `spy.calls` and receiver into `spy.thisValues`.',
        'Delegate using `impl.apply(this, args)` to preserve method `this`.',
        'Expose `callCount`, `lastCall`, and `reset` with correct empty-state behavior.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-create-spy-function-default',
    questionId: 'js-create-spy-function',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-spy-function-default',
      title: 'Implement createSpy as callable function with attached state',
      why: buildProgressAwareWhy(snapshot, 'Most failures happen when call tracking and passthrough logic diverge.'),
      actions: [
        'Return a function object, not a plain object wrapper.',
        'Attach state arrays and helper methods directly on that function.',
        'Keep no-impl return value as `undefined` while still recording calls.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-create-deferred-promise-settle-contract',
    questionId: 'js-create-deferred-promise',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'returns promise, resolve, and reject controls',
        'does not settle before resolve or reject is called',
        'resolves when resolve is called',
        'rejects with the exact reason when reject is called',
        'adopts another promise when resolving',
        'only the first settlement wins',
        'then callbacks do not run synchronously after resolve',
      ]) ||
      anyFailingErrorIncludes(snapshot, [
        'expected promise to reject',
        'to be "function"',
        "to be 'function'",
        'to be false',
        'to be pending',
        'to be first',
      ]) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-deferred-promise-settle-contract',
      title: 'createDeferred() does not expose Promise settle controls correctly',
      why: buildProgressAwareWhy(snapshot, 'The returned { promise, resolve, reject } object should expose one native Promise and its captured settle controls.'),
      actions: [
        'Capture `resolve` and `reject` from `new Promise((res, rej) => ...)`.',
        'Return `{ promise, resolve, reject }` from the factory.',
        'Do not wrap `resolve` values manually; native Promise behavior handles adoption, first-settlement wins, and async callbacks.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-create-deferred-promise-default',
    questionId: 'js-create-deferred-promise',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-deferred-promise-default',
      title: 'Implement createDeferred() by exposing Promise settle controls',
      why: buildProgressAwareWhy(snapshot, 'Most bugs are from missing resolver capture or wrong returned shape.'),
      actions: [
        'Declare `resolve` and `reject` variables outside the Promise constructor.',
        'Assign them inside executor and return all three fields.',
        'Keep the function minimal; Promise already handles pending state, first-settlement wins, and microtask timing.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-create-lru-cache-eviction-and-recency',
    questionId: 'js-create-lru-cache',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'throws for invalid maxsize',
        'evicts least-recently-used on overflow',
        'get refreshes recency',
        'updating an existing key does not grow size',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['maxsize must be a positive integer']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-lru-cache-eviction-and-recency',
      title: 'LRU recency updates or eviction order is incorrect',
      why: buildProgressAwareWhy(snapshot, 'Map insertion order must be maintained carefully on both get and set.'),
      actions: [
        'Validate `maxSize` as a positive integer before creating cache.',
        'On `get`, refresh recency via delete+set before returning value.',
        'On `set`, touch key then evict the oldest key while size exceeds limit.',
      ],
      confidence: 0.91,
    }),
  },
  {
    ruleId: 'js-create-lru-cache-default',
    questionId: 'js-create-lru-cache',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-create-lru-cache-default',
      title: 'Implement LRU with Map insertion-order operations',
      why: buildProgressAwareWhy(snapshot, 'Most issues are from not refreshing key order consistently.'),
      actions: [
        'Use a single internal `Map` as source of truth.',
        'Treat updates as recency refresh, not a separate append.',
        'Expose predictable `size`, `clear`, and `keys` helpers.',
      ],
      confidence: 0.73,
    }),
  },
  {
    ruleId: 'js-run-with-perf-budget-timing-and-validation',
    questionId: 'js-run-with-perf-budget',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'times sync functions and returns ok status',
        'times async functions and awaits the result',
        'clamps negative duration to 0',
        'throws on invalid inputs',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['budgetms must be a non-negative number', 'fn must be a function']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-run-with-perf-budget-timing-and-validation',
      title: 'Perf budget runner has timing or input-validation gaps',
      why: buildProgressAwareWhy(snapshot, 'Function should normalize sync/async paths and compute non-negative duration.'),
      actions: [
        'Validate `fn` and `budgetMs` upfront and throw `TypeError` on invalid input.',
        'Measure around `await`ed execution so async work is included in duration.',
        'Clamp `durationMs` with `Math.max(0, end - start)` before computing `ok`.',
      ],
      confidence: 0.92,
    }),
  },
  {
    ruleId: 'js-run-with-perf-budget-default',
    questionId: 'js-run-with-perf-budget',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-run-with-perf-budget-default',
      title: 'Implement runWithPerfBudget with unified sync/async timing',
      why: buildProgressAwareWhy(snapshot, 'Most mistakes come from measuring only sync code or skipping input guards.'),
      actions: [
        'Read start/end from injected `now` function.',
        'Await `fn` result when it is promise-like.',
        'Return `{ ok, durationMs, value }` with deterministic duration logic.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-resolve-package-exports-conditional-resolution',
    questionId: 'js-resolve-package-exports',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'resolves string exports',
        'resolves conditional exports with browser + kind',
        'falls back to module/main when exports is missing',
        'throws when nothing can be resolved',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['unable to resolve package entry']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-resolve-package-exports-conditional-resolution',
      title: 'Package entry resolver is missing conditional export precedence',
      why: buildProgressAwareWhy(snapshot, 'Resolution should prefer exports conditions, then deterministic module/main fallbacks.'),
      actions: [
        'Build candidate conditions in order: `...conditions`, `kind`, `default`.',
        'Resolve nested conditional targets recursively and support root `exports[\".\"]`.',
        'Fallback to `module` for import and `main` otherwise; throw if unresolved.',
      ],
      confidence: 0.9,
    }),
  },
  {
    ruleId: 'js-resolve-package-exports-default',
    questionId: 'js-resolve-package-exports',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-resolve-package-exports-default',
      title: 'Implement resolvePackageEntry with explicit fallback chain',
      why: buildProgressAwareWhy(snapshot, 'Most failures are from treating exports as a flat string only.'),
      actions: [
        'Handle both string and object forms of `exports`.',
        'Keep condition matching deterministic and recursive.',
        'Do not silently return undefined when no entry resolves.',
      ],
      confidence: 0.73,
    }),
  },
  {
    ruleId: 'js-sanitize-href-url-allowlist-security',
    questionId: 'js-sanitize-href-url',
    priority: 110,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, [
        'dangerous schemes with mixed casing',
        'raw, encoded, and embedded ascii controls',
        'every literal backslash',
        'same-origin relative urls',
        'documented explicit schemes',
        'empty or malformed input',
      ]) ||
      anyFailingErrorIncludes(snapshot, ['javascript:', 'data:', 'vbscript:']) ||
      snapshot.failCount >= 2,
    buildHint: (snapshot) => ({
      ruleId: 'js-sanitize-href-url-allowlist-security',
      title: 'href sanitizer is allowing unsafe protocols or blocking safe URLs',
      why: buildProgressAwareWhy(snapshot, 'Reject ambiguous bytes, then enforce scheme and origin policy on the browser-parsed URL.'),
      actions: [
        'Reject raw or percent-encoded ASCII controls and any backslash instead of repairing input.',
        'Parse explicit URLs directly and relative input against the reserved trusted HTTPS base.',
        'Allowlist the final parsed scheme and require relative input to retain the trusted origin.',
      ],
      confidence: 0.94,
    }),
  },
  {
    ruleId: 'js-sanitize-href-url-default',
    questionId: 'js-sanitize-href-url',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-sanitize-href-url-default',
      title: 'Implement sanitizeHrefUrl as strict allowlist sanitizer',
      why: buildProgressAwareWhy(snapshot, 'Most bugs come from relying on string checks without normalization.'),
      actions: [
        'Reject controls and backslashes before ordinary outer-whitespace trimming.',
        'Allow only parsed `http`, `https`, `mailto`, and `tel` schemes.',
        'Return `null` for unknown, malformed, cross-origin relative, or ambiguous inputs.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'react-countdown-timer-interval-lifecycle',
    questionId: 'react-countdown-timer',
    priority: 100,
    matches: (snapshot) =>
      anyFailingTestNameIncludes(snapshot, ['pause', 'reset', 'zero', 'done']) ||
      anyFailingErrorIncludes(snapshot, ['interval', 'running', 'paused', 'done']),
    buildHint: (snapshot) => ({
      ruleId: 'react-countdown-timer-interval-lifecycle',
      title: 'Run one interval per running phase and derive completion from state',
      why: buildProgressAwareWhy(snapshot, 'Pause, reset and completion all work by changing status; the interval effect must follow status and clean up after itself.'),
      actions: [
        'Create the interval inside a `useEffect` that depends on `status`, return early unless it is `running`, and clear the interval in the cleanup.',
        'Tick with `setRemaining((value) => (value > 0 ? value - 1 : 0))` so the callback never reads a stale closure.',
        'Move to `done` in an effect when `remaining` reaches 0 while running, and let `reset` restore the chosen duration with status `ready`.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'react-countdown-timer-default',
    questionId: 'react-countdown-timer',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-countdown-timer-default',
      title: 'Model the timer as status plus remaining seconds',
      why: buildProgressAwareWhy(snapshot, 'Most bugs come from managing the interval imperatively in several handlers.'),
      actions: [
        'Keep `duration`, `remaining` and a `status` of ready, running, paused or done as state.',
        'Let the buttons change only `status`; let one effect own the interval.',
        'Disable Start while running or at zero, Pause unless running, and Reset when nothing changed.',
      ],
      confidence: 0.74,
    }),
  },
  {
    ruleId: 'js-promise-polyfill-timing',
    questionId: 'js-promise-polyfill',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'runs the executor at once',
        'after the current synchronous code',
        'order they were registered',
        'before a timer',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-promise-polyfill-timing',
      title: 'Check when your callbacks run',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests log around then, resolve and reject, register several callbacks on one promise, and queue a timer before a chain starts. The executor runs during the constructor; callbacks run later, after the synchronous code, before any timer, in the order they were registered.',
      ),
      actions: [
        'Call the executor inside the constructor, not later.',
        'Never call a callback from inside then, resolve or reject, even when the promise has already settled: queue it.',
        'Queue the callbacks so that they run before a timer that was waiting already: a timer turn is too late.',
        'Keep the callbacks of one promise in a list that runs first in, first out.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-promise-polyfill-resolution',
    questionId: 'js-promise-polyfill',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'waits for a promise a callback returns',
        'built-in promise given',
        'then method',
        'primitives',
        "thenable's first call",
        'ignores later resolve and reject',
        'a throw that comes after resolve',
        'reading then',
        'calling then',
        'resolved with itself',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-promise-polyfill-resolution',
      title: 'Send every value through one resolution step',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests resolve promises with MyPromises, built-in promises, objects and functions that have a then method, values whose then is not a function, getters that throw, thenables that answer twice or throw after answering, and the promise itself.',
      ),
      actions: [
        'Use the same step for the executor resolve and for what a callback returns.',
        'Refuse the promise itself with a TypeError, and fulfil at once with anything that is not an object or a function.',
        'Read then once, inside try, and follow the value only when what you read is a function, calling it with the value as this.',
        'Give each thenable a pair of functions of which only the first call counts, and remember that resolve with a pending promise already counts as the first call: a later call or throw changes nothing.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-promise-polyfill-chaining',
    questionId: 'js-promise-polyfill',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'executor is not a function',
        'settles once',
        'executor throws',
        'returns a new promise',
        'callback that throws',
        'no callback for it',
        'reject keeps',
        'catch handles',
        'finally',
        'MyPromise.resolve returns',
        'await',
        'not a built-in',
        'global Promise is replaced',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-promise-polyfill-chaining',
      title: 'Build the chain and the helpers on then',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests chain then, catch and finally with and without callbacks, throw inside callbacks and the executor, reject with promises, use MyPromise.resolve, MyPromise.reject, await and the built-in Promise.resolve, and replace the global Promise for a moment while MyPromise runs.',
      ),
      actions: [
        'Let then return a new MyPromise that settles with what the callback returns or throws; a missing callback passes the value or the reason on unchanged.',
        'Make catch a then with only the second callback, and let finally call its callback without arguments, wait for what it returns, then pass the original result on unless the callback failed.',
        'Return a MyPromise unchanged from MyPromise.resolve, and never follow the reason given to reject.',
        'Throw a TypeError for an executor that is not a function, and use no built-in Promise inside MyPromise: do not extend it, wrap it or use it to queue callbacks.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-promise-polyfill-default',
    questionId: 'js-promise-polyfill',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-promise-polyfill-default',
      title: 'Start with the state and the executor',
      why: buildProgressAwareWhy(
        snapshot,
        'Every test creates MyPromise instances and reads how they settle through then, so the constructor, resolve, reject and then come first.',
      ),
      actions: [
        'Keep a state (pending, fulfilled or rejected) and a result, and call the executor at once with a resolve and a reject function.',
        'Then let then store its callbacks while the promise is pending, and run them, later, once it settles.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-chainable-ride-queue-timing',
    questionId: 'js-chainable-ride-queue',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'logs nothing during the calls',
        'waits the given seconds',
        'rest waits like drive',
        'fractions of a second',
        'while the driver waits',
        'after the queue has run out',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-chainable-ride-queue-timing',
      title: 'Run the queue one step at a time',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests read the log right after the calls, right before and at the end of each drive and rest, after calls made during a wait, and after calls made once the queue has run out.',
      ),
      actions: [
        'Let each call only add a step to a queue; log nothing inside the call itself.',
        'Start working through the queue once the code making the calls has finished, and stop at each wait until a timer of seconds times 1000 ms ends it.',
        'Count each wait from the end of the step before it, not from the moment the call was made.',
        'When the queue runs out, make sure the next call starts it again.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-chainable-ride-queue-checks',
    questionId: 'js-chainable-ride-queue',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['not in the car', 'already in the car', 'not a non-empty string', 'any non-empty string', 'not a finite number']),
    buildHint: (snapshot) => ({
      ruleId: 'js-chainable-ride-queue-checks',
      title: 'Check each call before you queue it',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests drop riders who were never picked up or are already gone, pick up a rider twice, pass empty or non-string names, names made of spaces, and negative, infinite, NaN or string seconds, with valid calls before and after.',
      ),
      actions: [
        'Keep a set of who will be in the car once every call made so far has run, and update it at the call.',
        'Throw a TypeError for a name that is not a string or is empty, before you look at the car; any other string is a valid name, as it is. Throw a RangeError for a car that does not allow the call.',
        'Throw a RangeError for seconds that are not a finite number of 0 or more, without converting strings.',
        'Throw before you push anything, so a refused call leaves the queue and the car as they were.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-chainable-ride-queue-setup',
    questionId: 'js-chainable-ride-queue',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['returns the driver', 'console.log', 'every driver separate']),
    buildHint: (snapshot) => ({
      ruleId: 'js-chainable-ride-queue-setup',
      title: 'Keep the state on each driver, and return it from every call',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests chain calls, run two drivers at once, and create a driver without a log function or with a value that is not one.',
      ),
      actions: [
        'Return the driver itself from pick, drop, drive and rest.',
        'Keep the queue, the car and the log on the instance, never in variables shared by every driver.',
        'Fall back to console.log only when the log is left out, and throw a TypeError for any other value that is not a function, falsy ones included.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-chainable-ride-queue-default',
    questionId: 'js-chainable-ride-queue',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-chainable-ride-queue-default',
      title: 'Queue the calls, then run them',
      why: buildProgressAwareWhy(
        snapshot,
        'Every test makes calls on a driver, then moves the fake clock and reads the lines the driver logged.',
      ),
      actions: [
        "Make every method return the driver, and queue 'online' first from the constructor.",
        'Then run the queued steps in order after the current code has finished, logging each pick-up and drop-off.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-dependency-task-runner-order',
    questionId: 'js-dependency-task-runner',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'no dependencies at once',
        'any number of tasks side by side',
        'as soon as the last task',
        'only once the last task',
        'freed by one finished task',
        'listed twice',
        'plain value',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-dependency-task-runner-order',
      title: 'Start each task the moment its last dependency finishes',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests read which tasks have started right before and right after a dependency finishes, mix fast and slow tasks that do not depend on each other, start five at once and free four with one finish, list a dependency twice next to a slower one, and return plain values from run.',
      ),
      actions: [
        'Keep, for each task, how many of its dependencies have not finished, and start it when that number reaches zero.',
        'Do not wait for a whole level of tasks, and do not cap how many run at once: a task depends only on the tasks it lists.',
        'Keep the tasks that each task frees in input order, and count a repeated dependency once.',
        'Treat whatever run returns, a promise or a plain value, the same way, and resolve only after the last task has finished.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-dependency-task-runner-failure',
    questionId: 'js-dependency-task-runner',
    priority: 95,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['failed task', 'first task that failed', 'exactly the value a task failed with']),
    buildHint: (snapshot) => ({
      ruleId: 'js-dependency-task-runner-failure',
      title: 'Let a failure stop only what depends on it',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests fail a task while others are running, throw from run before it returns, fail two tasks at different times, and fail with undefined and null.',
      ),
      actions: [
        'Never start a task whose dependency failed, nor anything that depends on that task; keep starting every other task.',
        'Treat a throw from run like a rejected promise.',
        'Settle only when no task is running, and reject with exactly what the task that failed first rejected with or threw, even undefined or null: keep a separate flag that says a task has failed.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-dependency-task-runner-input',
    questionId: 'js-dependency-task-runner',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['cycle', 'unknown task', 'cannot run', 'empty list', 'unchanged']),
    buildHint: (snapshot) => ({
      ruleId: 'js-dependency-task-runner-input',
      title: 'Check the whole graph before starting anything',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests pass cycles of one, two and three tasks next to tasks that could run, dependencies on ids that do not exist, malformed tasks and duplicate ids, an empty list, and compare every own key of the input before and after a run.',
      ),
      actions: [
        'Reject with a TypeError before the first task starts, as a rejected promise, never a throw.',
        'Find a cycle by walking the dependencies and noticing when you come back to a task on the path you are on.',
        'Write the cycle from its task that comes first in the input, following dependencies, and end with that task again.',
        'Build your own maps and counters instead of changing the tasks or their deps arrays.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-dependency-task-runner-default',
    questionId: 'js-dependency-task-runner',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-dependency-task-runner-default',
      title: 'Start with tasks that depend on nothing',
      why: buildProgressAwareWhy(
        snapshot,
        'Every test passes a list of tasks to runTasks, moves the fake clock, and reads which tasks have started and how the returned promise settled.',
      ),
      actions: [
        'Call run for every task with no dependencies, in input order, and resolve with their ids once all of them have finished.',
        'Then start each other task when the last task it depends on finishes.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-thousands-separator-grouping',
    questionId: 'js-thousands-separator',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['counted from the right', 'in front of the first group', 'minus sign']),
    buildHint: (snapshot) => ({
      ruleId: 'js-thousands-separator-grouping',
      title: 'Count the groups from the last digit of the integer part',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests format integers with one to ten digits, positive and negative, and check where the separators land: between groups of three counted from the right, never in front of the first group, and never between the minus sign and the digits.',
      ),
      actions: [
        'Take the minus sign off before you count digits, and put it back in front at the end.',
        'Start counting at the last digit: 1234 is 1,234, not 123,4.',
        'Make sure a first group of exactly three digits, as in 123456, gets nothing in front of it.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-thousands-separator-notation',
    questionId: 'js-thousands-separator',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['fraction digits', 'exponent notation', 'NaN, Infinity', 'MAX_SAFE_INTEGER', '0 and -0']),
    buildHint: (snapshot) => ({
      ruleId: 'js-thousands-separator-notation',
      title: 'Group only the integer digits String writes',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests pass decimals with long fractions, integers past Number.MAX_SAFE_INTEGER, -0, values String writes in exponent notation, and NaN and Infinity. The expected text is always String(value) with separators added to the plain integer digits, or String(value) unchanged.',
      ),
      actions: [
        'Compare your output with String(value) for the failing value: removing your separators should give it back exactly.',
        'Keep everything after the decimal point out of the grouping.',
        'Text with an e in it, NaN, Infinity and -Infinity have no plain integer digits: return them as they are.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-thousands-separator-arguments',
    questionId: 'js-thousands-separator',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'separator it is given',
        'several characters',
        'as plain text',
        'undefined separator',
        'not a number',
        'not a string',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-thousands-separator-arguments',
      title: 'Check the arguments and use the separator as given',
      why: buildProgressAwareWhy(
        snapshot,
        "These tests pass separators such as ' ', '.', a no-break space, ', ', '--', '$&' and '', leave the separator undefined, and pass values and separators of the wrong type, including values that have nothing to group, such as 12, NaN and 1e21.",
      ),
      actions: [
        "Only a missing or undefined separator becomes ','. An empty string is a valid separator, and null is an error.",
        'Insert every character of the separator as it is. A replacement string passed to replace() reads $& and $1 as patterns, not as text.',
        'Check both arguments before any early return, so formatThousands(12, null) throws as well.',
        'Throw a TypeError for a value whose typeof is not number: numeric strings, BigInts and Number objects included.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-thousands-separator-default',
    questionId: 'js-thousands-separator',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-thousands-separator-default',
      title: 'Start with positive integers',
      why: buildProgressAwareWhy(
        snapshot,
        'Most tests build on one step: putting a separator between groups of three digits of a positive integer.',
      ),
      actions: [
        "Make formatThousands(1234567) return '1,234,567' and formatThousands(999) return '999' first.",
        'Then handle the sign, the fraction and the values that have no plain integer digits.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-trim-by-hand-whitespace-set',
    questionId: 'js-trim-by-hand',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'tabs, line feeds and carriage returns',
        'Unicode spaces',
        'vertical tab',
        'byte order mark',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-trim-by-hand-whitespace-set',
      title: 'Count exactly four characters as whitespace',
      why: buildProgressAwareWhy(
        snapshot,
        "These tests put tabs, line feeds and carriage returns at the ends, which must go, and the no-break space, the em space, the thin space, the line separator, the ideographic space, the vertical tab, the form feed and the byte order mark, which must stay.",
      ),
      actions: [
        "Treat ' ', '\\t', '\\n' and '\\r' as whitespace, and nothing else.",
        'A Windows line ending is two characters, a carriage return and a line feed: both go.',
        'Stop trimming at the first character that is not one of the four, even if it looks like a space.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-trim-by-hand-ends',
    questionId: 'js-trim-by-hand',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['at the start and at the end', 'between other characters', 'all-whitespace']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trim-by-hand-ends',
      title: 'Remove whole runs at the ends, and only at the ends',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests put runs of several whitespace characters at one or both ends, keep whitespace between words, and pass strings made only of whitespace.',
      ),
      actions: [
        'Keep removing while the next character at an end is whitespace, not only once.',
        'Whitespace with other characters on both sides of it stays where it is.',
        "When every character is whitespace, the two ends meet and the result is ''. Check what your code returns for ' '.",
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-trim-by-hand-type',
    questionId: 'js-trim-by-hand',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['not a string']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trim-by-hand-type',
      title: 'Refuse anything that is not a string',
      why: buildProgressAwareWhy(snapshot, 'This test passes null, undefined, a number, an array and a String object.'),
      actions: ['Throw a TypeError before trimming when typeof text is not string, instead of converting the argument.'],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-trim-by-hand-default',
    questionId: 'js-trim-by-hand',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-trim-by-hand-default',
      title: 'Find where the kept text starts and ends',
      why: buildProgressAwareWhy(
        snapshot,
        'Every test compares the returned string with the input minus its leading and trailing whitespace.',
      ),
      actions: [
        "Make trimWhitespace('  hello  ') return 'hello' first.",
        'Then handle tabs and line breaks, a string of whitespace only, and arguments that are not strings.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-currency-to-cents-format',
    questionId: 'js-currency-to-cents',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'groups of three',
        'with or without the dollar sign',
        'leading zeros',
        'no digit after it',
        'lone sign',
        'no digit before the dot',
        'spaces, a plus sign',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-currency-to-cents-format',
      title: 'Read the parts in their fixed order, and nothing else',
      why: buildProgressAwareWhy(
        snapshot,
        "These tests pass amounts with and without '$', negative amounts with no '$', whole dollars with leading zeros, commas in the right and the wrong places, dots with too few or too many digits after them, empty strings, a lone sign or dollar sign, and strings with spaces, signs or letters where the format has none.",
      ),
      actions: [
        "Take an optional '-', then an optional '$', then at least one digit of whole dollars, then optionally '.' and one or two digits. Any other character anywhere is a SyntaxError.",
        'A comma closes a group: the first group has one to three digits, every later one exactly three, and the last group before the dot or the end needs three as well.',
        'Do not skip anything to be forgiving: a space at either end is an error too.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-currency-to-cents-value',
    questionId: 'js-currency-to-cents',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['tenths', 'converts whole dollars', 'negative after a leading minus', 'not -0', 'cent exact']),
    buildHint: (snapshot) => ({
      ruleId: 'js-currency-to-cents-value',
      title: 'Build the cents as an integer, digit by digit',
      why: buildProgressAwareWhy(
        snapshot,
        "These tests check the number you return: whole dollars, one or two cent digits, negative amounts, a negative amount of zero, and amounts close to Number.MAX_SAFE_INTEGER, where a single cent shows.",
      ),
      actions: [
        "A single digit after the dot is tenths: '.5' is 50 cents, '.05' is 5.",
        'Multiply by 10 and add each digit; a float multiplied by 100 cannot hold every cent of a very large amount.',
        "An amount of zero has no sign: '-$0.00' returns 0, and Object.is(-0, 0) is false.",
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-currency-to-cents-errors',
    questionId: 'js-currency-to-cents',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['RangeError', 'also too large', 'not a string']),
    buildHint: (snapshot) => ({
      ruleId: 'js-currency-to-cents-errors',
      title: 'Throw the error type that matches the problem',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests pass arguments that are not strings, well-formed amounts one cent past the limit and far past it, and long strings that are both malformed and too large.',
      ),
      actions: [
        'A value that is not a string is a TypeError, before anything else.',
        'Compare the total with Number.MAX_SAFE_INTEGER only after the whole string has been read, so a malformed string is always a SyntaxError.',
        'A well-formed amount past the limit on either side of zero is a RangeError, never a rounded number.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-currency-to-cents-default',
    questionId: 'js-currency-to-cents',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-currency-to-cents-default',
      title: 'Start with whole dollars',
      why: buildProgressAwareWhy(
        snapshot,
        'Every test either expects a number of cents or a specific error type, so the parser needs both a result and a clear refusal.',
      ),
      actions: [
        "Make currencyToCents('$42') return 4200 first, reading the digits one character at a time.",
        "Then add the cents after a dot, the minus sign, the comma groups, and a SyntaxError for any character the format has no place for.",
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-hash-map-class-buckets',
    questionId: 'js-hash-map-class',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'share a bucket',
        'same object',
        'still found after',
        'negative hash',
        'bucket by bucket',
        'order within a bucket',
        'end of its bucket',
        'very large hashes',
        'built-in Map',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-hash-map-class-buckets',
      title: 'Follow each key to its bucket',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests pass their own hash, so they know the bucket of every key: they make keys collide, use negative and very large hashes, grow the table, read the keys back in bucket order, and take the built-in Map and Set away while they run.',
      ),
      actions: [
        'Take the remainder of the whole hash by the bucket count, without cutting it to 32 bits, and move a negative remainder up into 0 to bucketCount - 1.',
        'Keep every key that lands in a bucket in a list of your own, not in a built-in Map or Set, and tell keys apart by comparing the keys, not their hashes.',
        'When the table doubles, move every key to the bucket the new count gives it, and keep the order of the keys inside each bucket.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-hash-map-class-keys',
    questionId: 'js-hash-map-class',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['NaN is a key', '0 and -0', 'the string "1"', 'takes any number', 'not a string or a number']),
    buildHint: (snapshot) => ({
      ruleId: 'js-hash-map-class-keys',
      title: 'Match keys as Map does',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests use NaN, 0 and -0, the number 1 next to the string "1", fractions and infinities as keys, and keys that the default hash refuses.',
      ),
      actions: [
        'NaN must find NaN and 0 must find -0, while the number 1 and the string "1" stay two keys: neither === nor Object.is gives all three on its own.',
        'Make the default hash turn every number into an integer, fractions and infinities included, and throw a TypeError for keys that are neither strings nor numbers.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-hash-map-class-growth',
    questionId: 'js-hash-map-class',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'doubles the bucket count',
        'never changes the bucket count',
        'starts with 8',
        'cannot be changed from outside',
        'rejects a bucketCount',
        'rejects a hash',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-hash-map-class-growth',
      title: 'Grow at the stated point, and only there',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests read bucketCount after every set, replace values one key below the threshold, delete keys, try to overwrite size and bucketCount, and pass bad options.',
      ),
      actions: [
        'Check the load only after a set added a new key: grow when size is greater than three quarters of bucketCount, not when it equals it.',
        'Never grow on a replaced value, and never shrink on delete.',
        'Expose size and bucketCount as getters, and throw a RangeError for a bucket count that is not a positive integer and a TypeError for a hash that is not a function.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-hash-map-class-default',
    questionId: 'js-hash-map-class',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-hash-map-class-default',
      title: 'Store and find one key first',
      why: buildProgressAwareWhy(snapshot, 'Every test creates a HashMap, sets a few keys and reads them back through get, has, size or the iterators.'),
      actions: [
        'Create bucketCount empty buckets in the constructor, 8 by default, and make set put an entry in the bucket its hash picks.',
        'Make get and has search that one bucket, make delete report whether it removed something, and let set return the map.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-flatten-object-keys-cycles',
    questionId: 'js-flatten-object-keys',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['circular reference', 'appears in two places', 'levels deep', 'input unchanged']),
    buildHint: (snapshot) => ({
      ruleId: 'js-flatten-object-keys-cycles',
      title: 'Tell a cycle from a shared object, without touching the input',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests pass objects and arrays that contain themselves, directly or two levels down, objects that appear under two different keys, objects nested 200 levels deep without any cycle, and an input whose every own key, hidden and symbol keys included, is compared before and after the call.',
      ),
      actions: [
        'A cycle is a container the walk reaches while it is still inside that same container. Something you saw on an earlier branch is not a cycle, and neither is depth alone.',
        'Keep what you need to know about visited containers in your own structure, not on the objects themselves.',
        'A stack overflow is a RangeError: detect the cycle before it happens and throw a TypeError.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-flatten-object-keys-leaves',
    questionId: 'js-flatten-object-keys',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['empty object or array', 'null, undefined', 'class instances', 'null prototype', 'array indexes']),
    buildHint: (snapshot) => ({
      ruleId: 'js-flatten-object-keys-leaves',
      title: 'Decide what to open and what to keep',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests mix arrays, empty objects and arrays, null and undefined values, Dates, functions, Maps, a class instance with fields, and objects created with Object.create(null).',
      ),
      actions: [
        'Open arrays and plain objects, those whose prototype is Object.prototype or null, and nothing else.',
        'A container with no keys is a value: keep it under its own path.',
        "typeof null is 'object', and so is typeof of a Date, a Map or a class instance: none of them is opened.",
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-flatten-object-keys-order',
    questionId: 'js-flatten-object-keys',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['depth-first', 'not a plain object']),
    buildHint: (snapshot) => ({
      ruleId: 'js-flatten-object-keys-order',
      title: 'Follow the input order, and check the input first',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests compare Object.keys of the result with the depth-first order of the input, and pass null, undefined, a number, a string, a boolean, a function, a Date, a Map, a Set, a regular expression and a class instance as the input.',
      ),
      actions: [
        'Finish everything under a key before moving on to the next key of the same object.',
        'Throw a TypeError before walking when the input is not a plain object or an array.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-flatten-object-keys-default',
    questionId: 'js-flatten-object-keys',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-flatten-object-keys-default',
      title: 'Build the dotted keys first',
      why: buildProgressAwareWhy(
        snapshot,
        'Every test compares the result with an object whose keys are paths joined with dots.',
      ),
      actions: [
        "Make flattenObject({ a: { b: { c: 1 } }, d: 2 }) return { 'a.b.c': 1, d: 2 } first, carrying the path down as you go.",
        'Then add arrays, empty containers, values that are not plain objects, and cycles.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-expect-matchers-equality',
    questionId: 'js-expect-matchers',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'toBe passes only',
        'toEqual compares arrays',
        'toEqual compares plain objects',
        'toEqual compares primitives',
        'set to undefined',
        'array with a plain object',
        'any other object',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-expect-matchers-equality',
      title: 'Settle what equal means for each kind of value',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests compare NaN, 0 and -0, arrays of different lengths, objects with keys in another order or set to undefined, arrays against objects, and dates and class instances.',
      ),
      actions: [
        'Use one rule for primitives in toBe and toEqual: NaN equals NaN, 0 does not equal -0.',
        'Compare arrays by length and then item by item; compare only objects whose prototype is Object.prototype or null by their keys, from both sides.',
        'Leave out properties whose value is undefined before counting keys, but never array items; any other object equals only itself.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-expect-matchers-throw',
    questionId: 'js-expect-matchers',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'throws anything',
        'returns normally',
        'calls the function once',
        'only toThrow calls',
        'toThrow with a class',
        'toThrow with a string',
        'not.toThrow passes',
        'not a function',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-expect-matchers-throw',
      title: 'Call the function once and remember whether it threw',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests throw errors, strings, undefined and objects with and without a string message, expect a class or part of a message, count the calls, and pass values that are not functions.',
      ),
      actions: [
        'Call the function inside toThrow, each time toThrow runs and never earlier, and set a flag in the catch block: a function may throw undefined, null or 0.',
        'Match a class with instanceof, and a string against the message property when it is a string, or the thrown value as text otherwise.',
        'Throw a TypeError for a value that is not a function before any check runs, so not cannot turn it into a pass.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-expect-matchers-report',
    questionId: 'js-expect-matchers',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['returns undefined', 'named AssertionError', 'messages', 'not passes exactly', 'reading not']),
    buildHint: (snapshot) => ({
      ruleId: 'js-expect-matchers-report',
      title: 'Report a failure the same way from every matcher',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests read what a passing matcher returns, the name and message of the error a failing one throws, and whether reading not changes the matchers it came from.',
      ),
      actions: [
        "Return nothing from a passing matcher, and throw an Error with the name 'AssertionError' from a failing one.",
        'Build each message from format() and the words of the matcher, with not before to in the inverted set.',
        'Give not its own set of matchers instead of a flag on the plain set.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-expect-matchers-default',
    questionId: 'js-expect-matchers',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-expect-matchers-default',
      title: 'Make toBe pass and fail first',
      why: buildProgressAwareWhy(snapshot, 'Every test calls check(value) and then a matcher, and expects undefined when the check passes or an AssertionError when it fails.'),
      actions: [
        'Return an object whose toBe compares actual and expected with Object.is and throws an AssertionError when they differ.',
        'Then add toEqual and toThrow, and a not property with the same three matchers, inverted.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-dom-to-html-string-escaping',
    questionId: 'js-dom-to-html-string',
    priority: 100,
    // On the untouched starter every test fails; the default hint fits that first run better.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['escapes &', 'escapes attribute values', 'number as text', '0 and the empty string', 'renders nothing']),
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-to-html-string-escaping',
      title: 'Escape every character once, and keep 0',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests put each of the five special characters, several times over, into text and attribute values, and pass 0, the empty string, null and the booleans as children and values.',
      ),
      actions: [
        'Replace every match, not only the first, and make sure the ampersand of an entity you already wrote is not escaped a second time.',
        'Escape attribute values with the same rule as text.',
        'Leave out only null, undefined, true and false: 0 and the empty string are real values.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-dom-to-html-string-elements',
    questionId: 'js-dom-to-html-string',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['void element', 'bare attribute name', 'order given', 'without children', 'children inside it']),
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-to-html-string-elements',
      title: 'Follow the HTML rules for tags and attributes',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests read the exact text of void elements, boolean attributes, attributes in a given order and elements with no children.',
      ),
      actions: [
        'Write the thirteen void elements as an opening tag only, with no slash, and throw when one of them has children.',
        'For true write the attribute name alone; for false, null and undefined leave the attribute out.',
        'Keep the attributes in the order attrs gives them, and give every other element a closing tag, even with no children.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-dom-to-html-string-input',
    questionId: 'js-dom-to-html-string',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['not a valid name', 'attribute name that is not valid', 'attribute value that is not', 'node that is not', 'input unchanged']),
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-to-html-string-input',
      title: 'Refuse what cannot be written safely',
      why: buildProgressAwareWhy(
        snapshot,
        'These tests pass tags and attribute names with spaces, quotes and brackets, attribute values that are arrays, objects or functions, nodes that are functions or nested arrays, and compare the input before and after.',
      ),
      actions: [
        'Check tag names and attribute names against the patterns on the page before writing them, and throw a TypeError when they do not match.',
        'Accept only strings, numbers, booleans, null and undefined as attribute values, and only elements, strings, numbers, booleans, null and undefined as nodes.',
        'Read defaults into local variables instead of writing them onto the nodes you were given.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-dom-to-html-string-default',
    questionId: 'js-dom-to-html-string',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-dom-to-html-string-default',
      title: 'Render one element with text first',
      why: buildProgressAwareWhy(snapshot, 'Every test passes a node to toHtml and compares the exact string it returns, or expects a TypeError.'),
      actions: [
        'Make a string return itself, escaped, and an element return its opening tag, its rendered children and its closing tag.',
        'Then add the attributes, the void elements and the checks that throw a TypeError.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-fewest-coins-table',
    questionId: 'js-fewest-coins',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['tricky coin sets', 'no combination', 'large amounts', 'simple amounts', 'exhaustive']),
    buildHint: (snapshot) => ({
      ruleId: 'js-fewest-coins-table',
      title: 'Build the answer for every total from 0 up',
      why: buildProgressAwareWhy(snapshot, 'Taking the largest coin first fails coin sets like [1, 3, 4] for 6, and recursion without memory recomputes the same totals until the test times out.'),
      actions: [
        'Keep an array where index t holds the fewest coins for the total t: 0 at index 0, an unreachable marker such as `Infinity` everywhere else.',
        'For each total from 1 up, try every coin that fits and keep the smallest count from the total one coin below, plus one.',
        'Return -1 when the entry for the amount is still unreachable at the end.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-fewest-coins-default',
    questionId: 'js-fewest-coins',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-fewest-coins-default',
      title: 'Validate, then settle the easy amounts',
      why: buildProgressAwareWhy(snapshot, 'Every test calls fewestCoins with a coin array and an amount; the contract for 0, unreachable amounts and bad input is fixed before the search starts.'),
      actions: [
        'Throw a `TypeError` before any work when coins is not a non-empty array of positive integers or amount is not a non-negative integer.',
        'An amount of 0 needs 0 coins, whatever the coins are.',
        'Read the coins array; do not sort or change it.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-linked-list-toolkit-pointers',
    questionId: 'js-linked-list-toolkit',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['first node', 'correct head', 'same head', 'strict equality', 'existing node objects', 'first occurrence', 'array model']),
    buildHint: (snapshot) => ({
      ruleId: 'js-linked-list-toolkit-pointers',
      title: 'Move pointers, not values',
      why: buildProgressAwareWhy(snapshot, 'A node leaves the list when the node before it stops pointing at it, so the previous node is what to track, and the head needs its own answer because nothing points at it.'),
      actions: [
        'In deleteNode, return `head.next` when the head matches; otherwise walk a `previous` pointer until `previous.next` matches, then set `previous.next = previous.next.next` and stop.',
        'In removeDuplicates, keep a `Set` of values seen so far; unlink a node whose value is in the set, and only advance `previous` when a node survives.',
        'Return the same head object whenever it survives; do not rebuild the list from an array.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-linked-list-toolkit-default',
    questionId: 'js-linked-list-toolkit',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-linked-list-toolkit-default',
      title: 'Get the node shape and the loops right first',
      why: buildProgressAwareWhy(snapshot, 'Every test builds lists with fromArray and reads them with toArray, so those two have to agree on the shape { value, next } before the edits can be checked.'),
      actions: [
        'Build nodes as plain objects `{ value, next }` with the last `next` set to `null`, and return `null` for an empty array.',
        'Walk lists with a loop that follows `next` until `null`; recursion overflows on long lists.',
        'Throw a `TypeError` before any work when the head is neither `null` nor an object with a `next` property.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-circular-linked-list-tail',
    questionId: 'js-circular-linked-list',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['last node', 'relinks the tail', 'same head', 'strict equality', 'never matches NaN', 'existing nodes', 'ring closed', 'first node', 'array model', 'built by hand']),
    buildHint: (snapshot) => ({
      ruleId: 'js-circular-linked-list-tail',
      title: 'Find the tail, then edit in place',
      why: buildProgressAwareWhy(snapshot, 'The tail is the node whose next is the head. Inserting means slipping the new node between the tail and the head; removing the head means pointing the tail past it and returning the next node.'),
      actions: [
        'Walk from the head until `node.next === head`; that node is the tail. Stop walks when you are back at the head, never on `null`.',
        'In insert, set the new node\'s next to the head and the tail\'s next to the new node, and return the same head.',
        'In remove, when the head matches: return `null` if the tail is the head, otherwise set `tail.next = head.next` and return `head.next`. Otherwise walk a previous pointer and unlink with one assignment.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-circular-linked-list-default',
    questionId: 'js-circular-linked-list',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-circular-linked-list-default',
      title: 'Build the ring first, then the walks',
      why: buildProgressAwareWhy(snapshot, 'Every test builds rings with fromArray and reads them with toArray, so the shape { value, next } with the last next pointing at the head has to be right before insert and remove can be checked.'),
      actions: [
        'Link the values in order and point the last node at the first; a single node points at itself; return `null` for an empty array.',
        'Read a ring with a loop that starts at the head and stops when it is back at the head; recursion overflows on long rings.',
        'Throw a `TypeError` for a head that is neither `null` nor an object with `next`, and for a chain that reaches `null` instead of the head.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-linked-list-merge-and-reverse-pointers',
    questionId: 'js-linked-list-merge-and-reverse',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['ascending', 'values tie', 'Infinity', 'reuses', 'full group', 'shorter than k', 'relinks', 'equal to the length', 'array model']),
    buildHint: (snapshot) => ({
      ruleId: 'js-linked-list-merge-and-reverse-pointers',
      title: 'Move the nodes you have; check a group before you reverse it',
      why: buildProgressAwareWhy(snapshot, 'A merge attaches the smaller head each step and the leftover list at the end, taking the first list\'s node on a tie; a group reversal must first confirm k nodes exist, then reconnect both ends.'),
      actions: [
        'In mergeSorted, keep a tail pointer, attach `b` only when `b.value < a.value` (strictly), advance the list you took from, and attach whatever is left of the other list when one runs out.',
        'In reverseInGroups, walk k nodes ahead first; if fewer remain, stop. Reverse the k nodes with a prev pointer seeded as the node after the group, then point the node before the group at the new group head.',
        'Return the same node objects; never build new ones.',
        'End every list: the merged tail and the last node of the final group must point at the rest of the list or at null, never back into the group, or a walk over the result never finishes.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-linked-list-merge-and-reverse-default',
    questionId: 'js-linked-list-merge-and-reverse',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-linked-list-merge-and-reverse-default',
      title: 'Settle the empty cases and the k rule first',
      why: buildProgressAwareWhy(snapshot, 'Every test builds lists with the given fromArray and reads them with toArray; the empty cases and the k check decide several tests on their own.'),
      actions: [
        'mergeSorted(null, b) returns b itself and mergeSorted(a, null) returns a itself; both null gives null.',
        'reverseInGroups throws a `TypeError` unless k is an integer of at least 1; k of 1 leaves the list as it is.',
        'Walk lists with loops; recursion overflows on 20,000 nodes.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-interval-toolkit-order',
    questionId: 'js-interval-toolkit',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['only touch', 'fewest intervals', 'rooms a set', 'any order', 'two hundred thousand', 'brute-force', 'negative and decimal']),
    buildHint: (snapshot) => ({
      ruleId: 'js-interval-toolkit-order',
      title: 'One overlap rule, then sort before you decide',
      why: buildProgressAwareWhy(snapshot, 'Two intervals overlap only when each starts strictly before the other ends; the removals question is safe to answer greedily once the intervals are sorted by end, and the rooms question once starts and ends are sorted apart.'),
      actions: [
        'Write the overlap test as `start < otherEnd && otherStart < end`, with strict comparisons, and use it everywhere.',
        'For the fewest removals, sort a copy by end time and keep an interval when its start is at or after the last kept end; the answer is the length minus the kept count.',
        'For rooms, sort the starts and the ends separately; walking the starts, a start at or after the earliest unfinished end frees a room, any other start opens one.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-interval-toolkit-default',
    questionId: 'js-interval-toolkit',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-interval-toolkit-default',
      title: 'Settle the input contract first',
      why: buildProgressAwareWhy(snapshot, 'Every test passes plain [start, end] arrays in any order and expects them back unchanged; the empty list and the touching rule decide several tests on their own.'),
      actions: [
        'Throw a `TypeError` for anything that is not an array of two finite numbers with start < end, before any other work.',
        'Never sort the caller\'s array in place; sort a copy.',
        'An empty list gives false, 0 and 0; intervals that only touch do not overlap.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-binary-search-toolkit-bounds',
    questionId: 'js-binary-search-toolkit',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['first occurrence', 'rotated', 'square root', 'million', 'brute-force', 'decimals', 'halves the search', 'without Math.sqrt', 'repeated values', 'two thousand large integer square roots', 'infinite targets']),
    buildHint: (snapshot) => ({
      ruleId: 'js-binary-search-toolkit-bounds',
      title: 'State the invariant, then move one bound',
      why: buildProgressAwareWhy(snapshot, 'Each search keeps a range that must still hold the answer; a step that moves the wrong bound, or that compares with the wrong inequality, either skips the first occurrence or loops forever.'),
      actions: [
        'For the first occurrence, narrow a half-open range to the first index whose value is at least the target: a middle value below the target moves `low` past it, anything else moves `high` onto it; then compare once.',
        'In a rotated array, compare the first element of the range with the middle (using <=) to find the sorted half, and keep that half only when the target lies inside its range.',
        'For the square root, search the integers from 0 to 94,906,266 and keep the largest candidate whose square is at most n.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-binary-search-toolkit-default',
    questionId: 'js-binary-search-toolkit',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-binary-search-toolkit-default',
      title: 'Settle the contract first',
      why: buildProgressAwareWhy(snapshot, 'Every test passes plain arrays and numbers and expects -1 for a miss; the empty array and the validation rules decide several tests on their own.'),
      actions: [
        'Return -1 for an empty array or a target outside the values; never read past the ends.',
        'Throw a `TypeError` before any work for a non-array, a target that is not a number (NaN included), or an n that is not a non-negative safe integer.',
        'Do not change the input arrays.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-min-stack-and-sort-a-stack-invariant',
    questionId: 'js-min-stack-and-sort-a-stack',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['every moment', 'repeated smallest', 'smallest value is at the bottom', 'repeated, negative', 'thousands', 'array model', 'array sort', 'fifty thousand', 'three thousand', 'infinities']),
    buildHint: (snapshot) => ({
      ruleId: 'js-min-stack-and-sort-a-stack-invariant',
      title: 'Pay for min() on the way in; sort by sinking each value',
      why: buildProgressAwareWhy(snapshot, 'The minimum can be answered in one read if every push records the minimum of everything below it; the sort works when each value sinks past the larger values of a second stack kept in order.'),
      actions: [
        'Keep a second stack of minimums: push onto it when the value is <= its top (so repeats get their own entry), and pop it when the popped value equals its top.',
        'In sortStack, pop from a copy of the input; while the sorted stack\'s top is larger than the value, move that top back onto the input, then push the value.',
        'Return undefined from pop, peek and min on an empty stack, and a new array from sortStack.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-min-stack-and-sort-a-stack-default',
    questionId: 'js-min-stack-and-sort-a-stack',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-min-stack-and-sort-a-stack-default',
      title: 'Get the plain stack right first',
      why: buildProgressAwareWhy(snapshot, 'Every test starts with new MinStack() and plain arrays of numbers; push, pop, peek and size on an array are the base that min() and the sort build on.'),
      actions: [
        'Back MinStack with an array: push appends, pop removes the last element, peek reads it, size is the length.',
        'Throw a `TypeError` in push and sortStack for anything that is not a number, NaN included, before changing anything.',
        'Copy the input array in sortStack so the caller\'s array stays as it was.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-next-greater-and-daily-temperatures-stack',
    questionId: 'js-next-greater-and-daily-temperatures',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['next greater', 'nothing greater', 'equal values', 'warmer temperature', 'five thousand', 'brute-force']),
    buildHint: (snapshot) => ({
      ruleId: 'js-next-greater-and-daily-temperatures-stack',
      title: 'Keep a stack of indices that are still waiting',
      why: buildProgressAwareWhy(snapshot, 'One pass is enough when the stack holds the indices whose answer is unknown, in decreasing order of value: the current value resolves every waiting index it strictly beats and none of the others.'),
      actions: [
        'Pre-fill the result with null (or 0), then for each index pop waiting indices whose value is strictly less than the current one and write the answer for each; then push the current index.',
        'Use a strict comparison: an equal value is not greater.',
        'For daysUntilWarmer, write the index difference (current index minus the popped index) instead of the value.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-next-greater-and-daily-temperatures-default',
    questionId: 'js-next-greater-and-daily-temperatures',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-next-greater-and-daily-temperatures-default',
      title: 'Settle the shape of the answer first',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a new array of the same length, null or 0 for the last element, and the input untouched.'),
      actions: [
        'Return a new array of the same length; the last entry is always null for nextGreater and 0 for daysUntilWarmer.',
        'Throw a `TypeError` for anything but a real array (typed arrays and array-like objects included) and for any element that is missing or not a number, NaN included, before any work.',
        'Do not change the input array.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-ways-to-climb-stairs-recurrence',
    questionId: 'js-ways-to-climb-stairs',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['one or two steps', 'one, two or three', 'different orders', 'no combination', 'larger than the staircase', 'tall staircase', 'brute-force', 'whatever order']),
    buildHint: (snapshot) => ({
      ruleId: 'js-ways-to-climb-stairs-recurrence',
      title: 'Count where the last move came from',
      why: buildProgressAwareWhy(snapshot, 'The ways to reach a stair are the sum of the ways to reach each stair exactly one move below it, with one way to stand at the bottom; order counts on its own because different last steps come from different stairs.'),
      actions: [
        'Fill a table from ways[0] = 1 upwards, adding ways[stair - step] for every step size that is not larger than the stair.',
        'Do not hard-code ways[1] = 1 and do not count unordered combinations; test waysToClimbWith(5, [2, 3]) which must be 2.',
        'For a tall staircase, reuse each stair\'s count instead of recomputing it: a table or a memo, never plain recursion.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-ways-to-climb-stairs-default',
    questionId: 'js-ways-to-climb-stairs',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-ways-to-climb-stairs-default',
      title: 'Settle the contract before counting',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a number: 1 for no stairs, 0 for a top no mix of steps can reach, and an untouched step list.'),
      actions: [
        'Return 1 for n = 0 and 0 when no combination of steps lands exactly on the top.',
        'Throw a `TypeError` for an n that is not a non-negative integer, or steps that are not a non-empty array of distinct positive integers, before any work.',
        'Do not sort or change the steps array.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-best-time-to-buy-and-sell-stock-running-minimum',
    questionId: 'js-best-time-to-buy-and-sell-stock',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['single trade', 'buy and sell days', 'no later day', 'after buying', 'profits tie', 'decimal prices', 'very large prices', 'hundred thousand', 'brute-force']),
    buildHint: (snapshot) => ({
      ruleId: 'js-best-time-to-buy-and-sell-stock-running-minimum',
      title: 'Carry the lowest price so far through one pass',
      why: buildProgressAwareWhy(snapshot, 'For each sell day the only buy day that matters is the cheapest earlier one, so a running minimum replaces the search over every pair; the days come from remembering the index of that minimum.'),
      actions: [
        'Walk the prices once: a strictly lower price becomes the new buy candidate (remember its day); otherwise compare price minus the lowest with the best profit.',
        'Replace the best trade only when the profit is strictly larger, so ties keep the earliest buy day and then the earliest sell day.',
        'Return 0 and null when the best profit never rose above 0; never sell before buying and never compare only adjacent days.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-best-time-to-buy-and-sell-stock-default',
    questionId: 'js-best-time-to-buy-and-sell-stock',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-best-time-to-buy-and-sell-stock-default',
      title: 'Settle the shape of the answer first',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a number from maxProfit and either null or { buy, sell, profit } with day indices from bestTrade.'),
      actions: [
        'bestTrade returns day indices, not prices, and null (not an object with profit 0) when no later day is higher.',
        'Throw a `TypeError` for a non-array or any price that is not a finite number, before any work.',
        'Do not change the prices array.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-run-length-compression-runs',
    questionId: 'js-run-length-compression',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['each run', 'first appearance', 'decompresses', 'round-trips', 'single characters', 'case-sensitive', 'hundred thousand', 'brute-force', 'malformed encoding']),
    buildHint: (snapshot) => ({
      ruleId: 'js-run-length-compression-runs',
      title: 'Walk the text run by run, count first',
      why: buildProgressAwareWhy(snapshot, 'Each run becomes its length followed by its character, totals come from counting into a Map in first-appearance order, and the decoder reads digits as the count and the next code point as the character.'),
      actions: [
        'Use Array.from(text) so an emoji is one character, then scan with two indices: the start of the run and the first position that differs.',
        'Always write the count, even 1, and write it before the character; for compressTotals count into a Map and write the entries in insertion order.',
        'In decompress, read a maximal run of digits as the count and the next character as the symbol; the count must not start with 0 and must be followed by a character.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-run-length-compression-default',
    questionId: 'js-run-length-compression',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-run-length-compression-default',
      title: 'Settle the contract before encoding',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a string back, the empty string for the empty string, and a TypeError for a non-string, a digit in a text to compress or a malformed encoding.'),
      actions: [
        'Return \'\' for \'\' in all three functions.',
        'Throw a `TypeError` for a non-string argument and for a digit inside a text passed to compressRuns or compressTotals.',
        'In decompress, throw a `TypeError` for a missing count, a count starting with 0, or a count with no non-digit character after it.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-word-abbreviation-walk',
    questionId: 'js-word-abbreviation',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['four or more letters', 'three letters', 'every word', 'preserves case', 'code point', 'stands for a word', 'leading zero', 'round-trips', 'hundred thousand', 'generated']),
    buildHint: (snapshot) => ({
      ruleId: 'js-word-abbreviation-walk',
      title: 'Group letters into words and read numbers whole',
      why: buildProgressAwareWhy(snapshot, 'A word is a maximal run of letters from any script, counted by code point; it becomes first letter, letters in between, last letter once it has four or more. The matcher reads a run of digits as one number and must end exactly at the end of the word.'),
      actions: [
        'Iterate Array.from(text) and test each code point with /^\\p{L}$/u; abbreviate a group of letters when it closes and copy every other character through.',
        'Write letters.length - 2 between the first and last letter, and leave words of up to three letters alone.',
        'In matchesAbbreviation, treat a maximal digit run as one count, reject a count that starts with 0 or runs past the word, and return true only when both indices end together.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-word-abbreviation-default',
    questionId: 'js-word-abbreviation',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-word-abbreviation-default',
      title: 'Settle the contract before abbreviating',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a string from the two abbreviate functions, a boolean from matchesAbbreviation, and a TypeError for a non-string or a word that is not letters only.'),
      actions: [
        'Return \'\' for an empty text and true for matchesAbbreviation(\'\', \'\').',
        'Throw a `TypeError` when an argument is not a string, and when abbreviateWord gets an empty string or anything that is not letters only.',
        'Do not split on spaces: hyphens, punctuation and digits separate words and must stay where they are.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-first-missing-positive-slots',
    questionId: 'js-first-missing-positive',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['smallest missing', 'without positives', 'duplicates', 'unsorted', 'same answer in place', 'inside the array', 'copying built-in', 'huge values', 'hundred thousand', 'generated']),
    buildHint: (snapshot) => ({
      ruleId: 'js-first-missing-positive-slots',
      title: 'Only values from 1 to n can matter',
      why: buildProgressAwareWhy(snapshot, 'n numbers cover at most n positives, so the answer is between 1 and n + 1 and every negative, zero, duplicate or large value can be ignored; record which small values appear and count up from 1.'),
      actions: [
        'firstMissingPositive: put the numbers in a Set (or mark a table of n + 2 booleans for values in 1..n) and count up from 1 until a value is missing; never size anything by the largest value.',
        'firstMissingPositiveInPlace: swap each value v in 1..n into index v - 1 while that slot does not already hold v, then return the first index whose value is not index + 1, or n + 1.',
        'Do not return max + 1 and do not start counting at the smallest positive present; [7, 8, 9] gives 1.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-first-missing-positive-default',
    questionId: 'js-first-missing-positive',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-first-missing-positive-default',
      title: 'Settle the contract before counting',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a positive integer, 1 for an empty array, an unchanged array from firstMissingPositive and the same numbers (in any order) after firstMissingPositiveInPlace.'),
      actions: [
        'Return 1 for an empty array or one without positives.',
        'firstMissingPositive must not change the array; firstMissingPositiveInPlace may reorder it but must not overwrite values or build a Set, Map, typed array, table or copy.',
        'Throw a `TypeError` for a non-array or any element that is not an integer, before any work.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-array-warm-ups-contract',
    questionId: 'js-array-warm-ups',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['second largest', 'no second distinct', 'smallest split', 'no split', 'sorts an array', 'decimals and negative', 'one million', 'brute-force', 'built-in sort', 'sums exactly']),
    buildHint: (snapshot) => ({
      ruleId: 'js-array-warm-ups-contract',
      title: 'Each question is one pass once its rule is exact',
      why: buildProgressAwareWhy(snapshot, 'Second largest means the second largest distinct value; a split needs two non-empty parts and reports the first balancing index; sorting three values needs no general sort.'),
      actions: [
        'secondLargest: keep largest and second starting at -Infinity; a value above largest demotes it, a value strictly between them becomes second, equal values change nothing; return null when second never moved.',
        'equalSumSplitIndex: take the total once, then for i from 1 to length - 1 add nums[i - 1] to a left sum and return the first i where left equals total minus left; otherwise -1.',
        'sortThreeValues: count the 0s, 1s and 2s and write them back in order, or partition a copy with low, mid and high pointers.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-array-warm-ups-default',
    questionId: 'js-array-warm-ups',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-array-warm-ups-default',
      title: 'Settle the shape of each answer first',
      why: buildProgressAwareWhy(snapshot, 'Every test expects null, -1 or [] for the empty cases, untouched inputs, and a TypeError for anything that is not an array of the allowed values.'),
      actions: [
        'Return null, -1 and [] for an empty array; never change the array you were given, and return a new array from sortThreeValues.',
        'Throw a `TypeError` for a non-array, for a non-finite number in secondLargest or equalSumSplitIndex, and for anything other than 0, 1 and 2 in sortThreeValues.',
        'Work with negative numbers and decimals in the first two functions.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-repeated-character-runs-shape',
    questionId: 'js-repeated-character-runs',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['every run', 'at the edges', 'reachable by dropping', 'never empties', 'no dictionary word', 'dictionary order', 'hundred thousand', 'brute-force']),
    buildHint: (snapshot) => ({
      ruleId: 'js-repeated-character-runs-shape',
      title: 'Compare run shapes instead of searching deletions',
      why: buildProgressAwareWhy(snapshot, 'Deleting repeated letters can only shorten a run, so a word is reachable exactly when it has the same run characters as the text, each run no longer than the text\'s, and it is shorter than the text.'),
      actions: [
        'Scan with the start of the current run and the first index that differs; report [start, end] only when the run is at least two long, and close the last run at the end of the string.',
        'Compress the text and each word into (character, length) runs and compare position by position; reject a word whose length is not smaller than the text\'s.',
        'Iterate a Set of the dictionary so the result keeps dictionary order without duplicates.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-repeated-character-runs-default',
    questionId: 'js-repeated-character-runs',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-repeated-character-runs-default',
      title: 'Settle the contract before scanning',
      why: buildProgressAwareWhy(snapshot, 'Every test expects inclusive [start, end] string indices from findRuns and an array of words from wordsByDroppingRepeats, empty when nothing matches.'),
      actions: [
        'Return [] for an empty text, a single character or a text without repeats; indices are positions in the string and the end index is inclusive.',
        'Never include the text itself and never let a run vanish: \'aab\' can become \'ab\' but not \'b\'.',
        'Throw a `TypeError` for a non-string text or a dictionary that is not an array of non-empty strings, before any work.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-word-break-reachability',
    questionId: 'js-word-break',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['can be split', 'inserts spaces', 'cannot be split', 'often as needed', 'several exist', 'long texts', 'brute-force']),
    buildHint: (snapshot) => ({
      ruleId: 'js-word-break-reachability',
      title: 'Ask which positions a dictionary word can reach',
      why: buildProgressAwareWhy(snapshot, 'A position is reachable when some dictionary word ends there and starts at an earlier reachable position, with position 0 reachable by definition; the last position answers the question, and remembering the word that reached each position rebuilds one split.'),
      actions: [
        'Fill a reachable table from position 0, looking back at most the longest word; mark a position when a reachable start plus a dictionary word covers the gap.',
        'Do not take the longest matching word greedily and do not remove a word once used; `aaab` with `aa`, `aaa`, `ab` and `aaaaaa` with `aa` show why.',
        'For a long text that cannot be split, a table or a memo keyed by position keeps the work linear in the text; plain recursion explodes.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-word-break-default',
    questionId: 'js-word-break',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-word-break-default',
      title: 'Settle the contract before splitting',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a boolean from canBreak and a string from insertSpaces: the empty text is already split, no split gives an empty string, and the dictionary array stays as it was.'),
      actions: [
        'Return true and \'\' for the empty text; return \'\' (not null) when no split exists.',
        'Match case-sensitively; put the words in a Set so duplicates vanish and lookups are constant time.',
        'Throw a `TypeError` for a non-string text or a dictionary that is not an array of non-empty strings, before any work; never sort or change the dictionary.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-product-of-others-and-rotate-passes',
    questionId: 'js-product-of-others-and-rotate',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['product of the other elements', 'zeros and negatives', 'decimals in the product', 'wrapping k', 'negative k', 'single-element', 'changes the given array', '1,200,000', 'brute-force']),
    buildHint: (snapshot) => ({
      ruleId: 'js-product-of-others-and-rotate-passes',
      title: 'Prefix times suffix; normalise k before rotating',
      why: buildProgressAwareWhy(snapshot, 'The product of the others is the product of everything before a position times everything after it, which two passes give without dividing; a rotation only makes sense once k is reduced to 0..length-1, which also turns a negative k into a right rotation.'),
      actions: [
        'productOfOthers: write the running product of earlier elements in a forward pass, then multiply in the running product of later elements in a backward pass; dividing a total breaks as soon as the array holds a 0.',
        'Compute shift = ((k % n) + n) % n (0 for an empty array); rotate returns the last shift elements followed by the rest.',
        'rotateInPlace: reverse the whole array, then the first shift elements, then the remainder, and return the same array.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-product-of-others-and-rotate-default',
    questionId: 'js-product-of-others-and-rotate',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-product-of-others-and-rotate-default',
      title: 'Settle the shape of each answer first',
      why: buildProgressAwareWhy(snapshot, 'Every test expects new arrays from productOfOthers and rotate, the same array object back from rotateInPlace, and a TypeError for a non-array, a non-finite element or a non-integer k.'),
      actions: [
        'Return [] for an empty array and [1] for the product of a single element; rotateInPlace must return the array it was given, mutated.',
        'Never write to the input of productOfOthers or rotate, not even temporarily, and return a new array every time.',
        'Throw a `TypeError` for a non-array, a non-finite number, or a k that is not an integer, before any work.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-subsets-and-permutations-listing',
    questionId: 'js-subsets-and-permutations',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['every subset', 'order in the input', 'repeated values', 'any kind', '65,536', 'subset rules', 'distinct number once', 'starts a number with 0', '362,880', 'exhaustive search']),
    buildHint: (snapshot) => ({
      ruleId: 'js-subsets-and-permutations-listing',
      title: 'Build each answer from a smaller one',
      why: buildProgressAwareWhy(snapshot, 'The subsets of n items are the subsets of the first n - 1 items, each taken without and with the last item; the numbers made from some digits are found by choosing which digit comes first, then arranging the digits left over.'),
      actions: [
        'Start from one empty subset and, for each item in order, add a copy of every subset so far with that item appended at the end.',
        'For numberPermutations, choose each distinct digit value once per place, from 0 up to 9, and never choose 0 for the first place unless n is 0.',
        'Record a copy of any working array; keep the values themselves, without converting or copying them.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-subsets-and-permutations-default',
    questionId: 'js-subsets-and-permutations',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-subsets-and-permutations-default',
      title: 'Settle the shape of each answer first',
      why: buildProgressAwareWhy(snapshot, 'Every test expects new arrays: an array of subsets that always includes the empty one, and an ascending array of numbers, with a TypeError for bad input before any work.'),
      actions: [
        'Return [[]] for an empty array and [0] for n = 0; numbers are numbers, not digit strings.',
        'Never change items, and never hand back an array from an earlier call.',
        'Throw a `TypeError` when items is not a real array or has an empty slot, and when n is not an integer from 0 to 999,999,999.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-thesaurus-class-groups',
    questionId: 'js-thesaurus-class',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['merges groups', 'alphabetical order', 'by prefix', 'stores each word once', 'group of one', 'relation model', '20,000 words']),
    buildHint: (snapshot) => ({
      ruleId: 'js-thesaurus-class-groups',
      title: 'One record per group, and join the smaller group into the larger',
      why: buildProgressAwareWhy(snapshot, 'Every word belongs to exactly one group, and adding a list only ever joins groups. Point each word at its group, and when a list touches two groups, move the words of the smaller one so long chains of joins stay fast.'),
      actions: [
        'Map each word to its group (a shared Set works); a list that touches several stored groups joins all of them.',
        'relatedTo copies the group without the word and sorts it; search collects every stored word that starts with the prefix and sorts the result.',
        'Store each word once: a repeated word, in one list or across calls, changes nothing.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-thesaurus-class-default',
    questionId: 'js-thesaurus-class',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-thesaurus-class-default',
      title: 'Settle the contract of each method first',
      why: buildProgressAwareWhy(snapshot, 'The checks create new Thesaurus objects and call the four methods with lowercase words; unknown words give false or [], and anything that is not a word throws a TypeError.'),
      actions: [
        'areRelated returns true for a stored word and itself, and false whenever either word is unknown.',
        'Return a new array from relatedTo and search on every call, and never keep or change the array passed to addRelated.',
        'Throw a `TypeError` for anything that is not a string of the letters a to z, and check a whole list before storing any of it.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-tree-right-view-and-deepest-leaves-depths',
    questionId: 'js-tree-right-view-and-deepest-leaves',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['seen from the right', 'left subtree', 'greatest depth', 'zero and negative', 'known by construction', '200,000', 'at most 30 times']),
    buildHint: (snapshot) => ({
      ruleId: 'js-tree-right-view-and-deepest-leaves-depths',
      title: 'Think in depths, not in right pointers',
      why: buildProgressAwareWhy(snapshot, 'The right view holds the rightmost node of every depth, which sits in a left subtree when the right side is shorter; the deepest leaves are the nodes of the last depth, not every leaf.'),
      actions: [
        'Go through the tree depth by depth, keeping each depth in left-to-right order: the last node of each depth goes into rightView, and the nodes of the last depth make up the sum.',
        'Do not follow right pointers only: a root whose right child is a leaf can still show a node of its left subtree one depth lower.',
        'Decide whether a depth is already recorded by its index or the array length, not by whether the stored value is truthy, so a value of 0 counts.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-tree-right-view-and-deepest-leaves-default',
    questionId: 'js-tree-right-view-and-deepest-leaves',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-tree-right-view-and-deepest-leaves-default',
      title: 'Settle the tree contract first',
      why: buildProgressAwareWhy(snapshot, 'Every check builds plain { value, left, right } nodes: an empty tree is null, and a node with a value that is not an integer, or with a child that is not null or a node, is bad input.'),
      actions: [
        'Return [] and 0 for null, and a new array from rightView on every call.',
        'Throw a `TypeError` for a root that is not null or a node, and for any node in the tree with a non-integer value or a missing, undefined or non-node child, before answering.',
        'Never write to the nodes; the checks freeze them.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-combination-targets-search',
    questionId: 'js-combination-targets',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['adds up to the target', 'at most once', 'same combination twice', 'ascending order', '3,658', 'exhaustive search', 'closest cost', 'equally close', '10 toppings', 'costs built']),
    buildHint: (snapshot) => ({
      ruleId: 'js-combination-targets-search',
      title: 'Choose copies of values, and settle ties by cost',
      why: buildProgressAwareWhy(snapshot, 'A combination is defined by how many copies of each value it takes, not by which positions; a dessert is one base plus zero, one or two of each topping, compared by distance to the target and then by cost.'),
      actions: [
        'Sort a copy of the candidates, move past the chosen position for the next step, and at one step never try the same value twice.',
        'Stop trying values as soon as one is larger than the amount still needed.',
        'For desserts, try every base with every mix of zero, one or two of each topping, and on equal distance keep the lower cost.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-combination-targets-default',
    questionId: 'js-combination-targets',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-combination-targets-default',
      title: 'Settle the contract before searching',
      why: buildProgressAwareWhy(snapshot, 'Every test expects [[]] for a target of 0, [] when nothing adds up, untouched input arrays and a TypeError for bad input before any work.'),
      actions: [
        'Return new arrays from combinationSumUnique and keep the caller arrays unchanged, even when they are frozen.',
        'Require exactly one base: baseCosts must not be empty, toppingCosts may be.',
        'Throw a `TypeError` for an array that is not made of positive integers, or a target that is not a non-negative integer.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-keypad-words-and-letter-case-listing',
    questionId: 'js-keypad-words-and-letter-case',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['digits can spell', 'four letters', 'eight digits', 'generated digit strings', 'lower or upper case', 'digits as they are', 'case the letters start', 'sixteen letters', 'case rules', 'empty digit string']),
    buildHint: (snapshot) => ({
      ruleId: 'js-keypad-words-and-letter-case-listing',
      title: 'Extend every string by one character at a time',
      why: buildProgressAwareWhy(snapshot, 'The words for some digits are the words for all but the last digit, each followed by every letter of the last key; the case variants of a text grow the same way, with two forms for a letter and one for a digit.'),
      actions: [
        'Write the keypad out as a table: 7 is pqrs, 8 is tuv and 9 is wxyz.',
        'For a letter, add both its lower-case and its upper-case form to every string so far; a digit adds one form only.',
        'Handle the empty input on its own: keypadWords returns [] and letterCasePermutations returns [\'\'].',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-keypad-words-and-letter-case-default',
    questionId: 'js-keypad-words-and-letter-case',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-keypad-words-and-letter-case-default',
      title: 'Settle the contract before listing',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a new array of strings in any order, each string once, and a TypeError for input that is not a string of the allowed characters.'),
      actions: [
        'Return a new array on every call, never one kept from an earlier call.',
        'Accept only the digits 2 to 9 in keypadWords, and only ASCII letters and digits in letterCasePermutations.',
        'Throw a `TypeError` for anything that is not a string, before any work.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-tree-path-between-nodes-meeting-point',
    questionId: 'js-tree-path-between-nodes',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['lowest common ancestor of two nodes', 'own ancestor', 'path from a to b', 'straight path', 'identity', 'not in the tree', '200,000', 'at most 30 times', 'known by construction']),
    buildHint: (snapshot) => ({
      ruleId: 'js-tree-path-between-nodes-meeting-point',
      title: 'Find where the two routes from the root part ways',
      why: buildProgressAwareWhy(snapshot, 'The routes from the root to a and to b agree down to the lowest common ancestor and split after it; the path between a and b goes up from a to that node and down to b, and a node that is not in the tree has no route at all.'),
      actions: [
        'Know for certain whether a and b are in the tree before answering; return null and [] when either is missing, even if the other one was found.',
        'Compare nodes with ===, never by value; the checks repeat values on purpose.',
        'Join the half from a up to the ancestor with the half from the ancestor down to b so the ancestor appears exactly once.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-tree-path-between-nodes-default',
    questionId: 'js-tree-path-between-nodes',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-tree-path-between-nodes-default',
      title: 'Settle the tree contract first',
      why: buildProgressAwareWhy(snapshot, 'Every check builds plain { value, left, right } nodes and passes a and b as node objects; the answers are nodes of the tree, never copies or values.'),
      actions: [
        'Return a node or null from lowestCommonAncestor, and a new array of nodes from pathBetween.',
        'Throw a `TypeError` for a root that is not null or a node, for a node with a missing, undefined or non-node child anywhere in the tree, and for an a or b that is not an object, before answering.',
        'Never write to the nodes and keep nothing from an earlier call: the checks freeze some trees and change others between calls.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-sum-tree-values-path-to-root',
    questionId: 'js-sum-tree-values',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['leaf value and the sum', 'into a leaf', 'frees their ids', 'gives a leaf children', 'non-empty string as an id', 'independent', '10,000', '800 levels deep', 'generated changes']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sum-tree-values-path-to-root',
      title: 'A change moves only the sums on its path to the root',
      why: buildProgressAwareWhy(snapshot, 'Every inner node is worth the sum of its children, so a change at one node shifts that node and each of its ancestors by the same amount and leaves the rest of the tree alone.'),
      actions: [
        'Keep a Map from id to a node that knows its parent, its children and its sum; never key ids in a plain object.',
        'In setLeaf and addChildren, work out the difference between the new and the old value and add it to the node and every ancestor; addChildren drops the old leaf value.',
        'When a node becomes a leaf, delete every id below it from the Map so the ids can be used again.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-sum-tree-values-default',
    questionId: 'js-sum-tree-values',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-sum-tree-values-default',
      title: 'Settle the spec and error contract first',
      why: buildProgressAwareWhy(snapshot, 'Every check builds trees from specs: a leaf { id, value } with an integer value, or an inner node { id, children } with a non-empty array of specs; a call that throws must change nothing.'),
      actions: [
        'Throw a `TypeError` for a malformed spec, id or value, and a `RangeError` for an unknown id, a repeated id or addChildren on a node that has children.',
        'Check a whole new subtree before adding any of its ids, and check the value before setLeaf removes anything.',
        'Copy what you need from the specs; never write to them or keep them.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-graph-reachability-and-odd-cycle-search',
    questionId: 'js-graph-reachability-and-odd-cycle',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['chained dependency', 'referral to source only', 'self-dependency', 'exact strings', 'detects an odd cycle', 'every cycle is even', 'connected part', '40,000 logs', 'at most 30 times', 'exhaustive model']),
    buildHint: (snapshot) => ({
      ruleId: 'js-graph-reachability-and-odd-cycle-search',
      title: 'Search with memory; give every node a side',
      why: buildProgressAwareWhy(snapshot, 'dependsOn is reachability along logs from referral to source, which needs a record of reached URLs to survive cycles; an undirected graph has an odd cycle exactly when its nodes cannot be split into two sides with every edge crossing between them.'),
      actions: [
        'Build a Map from each referral to its sources, start from the sources of `from`, and stop when a followed link reaches `to`; a URL depends on itself only through such a link.',
        'Never follow logs backwards and never key URLs in a plain object.',
        'For hasOddCycle, add each edge in both directions, start from every node that has no side yet, and report an edge whose ends share a side, including [u, u].',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-graph-reachability-and-odd-cycle-default',
    questionId: 'js-graph-reachability-and-odd-cycle',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-graph-reachability-and-odd-cycle-default',
      title: 'Settle the input contract first',
      why: buildProgressAwareWhy(snapshot, 'Every check passes plain arrays: logs of { referral, source } objects with non-empty string URLs, and edges as pairs of integers from 0 to nodeCount - 1; both functions return a boolean.'),
      actions: [
        'Throw a `TypeError` for logs or edges that are not arrays, for empty slots, for a log without string URLs, for a bad URL argument, for a bad nodeCount and for an edge that is not two in-range integers.',
        'Check every log and every edge before answering, even when the answer is already known.',
        'Never sort, mark or otherwise change the arrays and objects you are given, and keep nothing from an earlier call: the checks freeze some inputs and add to others between calls.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-islands-as-land-is-added-merges',
    questionId: 'js-islands-as-land-is-added',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['after each added cell', 'merges every island', 'several sides', 'shared sides', 'non-square', 'already land', '100,000 additions', 'cell-by-cell model']),
    buildHint: (snapshot) => ({
      ruleId: 'js-islands-as-land-is-added-merges',
      title: 'Count new islands and merges, not cells',
      why: buildProgressAwareWhy(snapshot, 'The count changes in two ways only: a new land cell adds one island, and each merge of two different islands removes one. A repeated cell changes nothing, and two sides of the same island are one merge, not two.'),
      actions: [
        'Number each cell row * cols + col and keep, for every land cell, a pointer towards the cell that represents its island.',
        'For each neighbour that shares a side, lies inside the grid and is land, find both representatives; merge and subtract one only when they differ.',
        'Skip a position that is already land, and never rescan the grid: 100,000 additions must stay fast.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-islands-as-land-is-added-default',
    questionId: 'js-islands-as-land-is-added',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-islands-as-land-is-added-default',
      title: 'Settle the contract before counting',
      why: buildProgressAwareWhy(snapshot, 'Every check expects a new array with one count per position, computed from an all-water grid on every call, and a TypeError for bad dimensions or positions.'),
      actions: [
        'Return [] for an empty positions list, but only after checking rows and cols.',
        'Never write to positions or its pairs; they may be frozen.',
        'Throw a `TypeError` when rows or cols is not a positive integer, positions is not an array, or any position is not two integers inside the grid.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-spreadsheet-evaluation-order',
    questionId: 'js-spreadsheet-evaluation',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['evaluates to', 'later cells', 'left to right', 'letter case', 'several expressions share', 'outside the sheet', 'cycle of references', '300-row', 'step-by-step model']),
    buildHint: (snapshot) => ({
      ruleId: 'js-spreadsheet-evaluation-order',
      title: 'Evaluate references first, remember results, mark the path',
      why: buildProgressAwareWhy(snapshot, 'An expression can only be added up once the cells it names have values, so evaluate those first and store each finished value; a cell met again while it is still being worked out means the references loop back.'),
      actions: [
        'Split each expression into signed terms and add them from left to right; a term is a reference or a number.',
        'Keep three states per cell: not started, in progress and done. Return a done value at once and throw a `ReferenceError` on a cell in progress.',
        'A reference to row 0 or past the last row or column is a `ReferenceError` too; the column letter may be either case.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-spreadsheet-evaluation-default',
    questionId: 'js-spreadsheet-evaluation',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-spreadsheet-evaluation-default',
      title: 'Settle the contract before evaluating',
      why: buildProgressAwareWhy(snapshot, 'Every check expects a new grid of numbers with the sheet left as it was, and a specific error type for each kind of problem.'),
      actions: [
        'Check that sheet is an array of equal-length row arrays holding finite numbers or strings before evaluating anything; throw a `TypeError` otherwise.',
        'Throw a `SyntaxError` for an expression that is not terms joined by + or -, such as `a1+`, `-3`, `2.` or `1e3`.',
        'Build new row arrays for the result; never write to the sheet or its rows.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-roman-numerals-and-number-words-places',
    questionId: 'js-roman-numerals-and-number-words',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['as Roman numerals', 'back as numbers', 'every number from 1 to 3999', 'standard form', 'below one hundred in words', 'hundreds to the rest', 'thousands, millions', 'last group', 'up to the billions']),
    buildHint: (snapshot) => ({
      ruleId: 'js-roman-numerals-and-number-words-places',
      title: 'Write each place on its own; spell each group of three',
      why: buildProgressAwareWhy(snapshot, 'A standard Roman numeral is its thousands, hundreds, tens and ones written side by side, and an English number is its groups of three digits, each spelled and followed by its scale word.'),
      actions: [
        'toRoman: walk the values 1000, 900, 500, 400 down to 1 and take each one while it fits; fromRoman: subtract a symbol smaller than the next, then accept the text only when toRoman of the total gives the same text.',
        'toEnglishWords: spell each group from 1 to 999 as hundreds, then and, then the rest; follow each non-zero group with thousand, million or billion, and add and before a last group below one hundred.',
        'Hyphenate tens and ones, keep the words lowercase and separate them with single spaces.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-roman-numerals-and-number-words-default',
    questionId: 'js-roman-numerals-and-number-words',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-roman-numerals-and-number-words-default',
      title: 'Settle the ranges and the TypeError rules first',
      why: buildProgressAwareWhy(snapshot, 'Every test passes plain numbers or strings: toRoman takes 1 to 3999, toEnglishWords takes 0 to 999,999,999,999, and fromRoman takes only standard uppercase numerals.'),
      actions: [
        'Throw a `TypeError` for a number that is not an integer in its range: decimals, NaN, Infinity, numeric strings, null and booleans included.',
        'Throw a `TypeError` from fromRoman for the empty string, lowercase letters, spaces, other characters and forms such as IIII or IC.',
        'Return zero for 0 and write lowercase words with no commas.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-string-to-integer-and-nested-decode-scan',
    questionId: 'js-string-to-integer-and-nested-decode',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['integer at the start', 'no digit', 'space characters', '32-bit', 'generated texts', 'repeated groups', 'nested groups', 'zero counts', 'generated nested', 'large texts', 'malformed']),
    buildHint: (snapshot) => ({
      ruleId: 'js-string-to-integer-and-nested-decode-scan',
      title: 'Read in order; keep one frame per open group',
      why: buildProgressAwareWhy(snapshot, 'parseInteger is a fixed sequence of spaces, one sign and digits; decodeNested needs, for every group still open, the text before it and its count, so a closing bracket can repeat the inner text and append it.'),
      actions: [
        'parseInteger: skip only the space character, take at most one sign, stop at the first non-digit and clamp as soon as the value passes 2147483647.',
        'decodeNested: on an opening bracket save the text so far and the count; on a closing bracket repeat the inner text count times and append it to the saved text.',
        'Throw a `TypeError` for a count without an opening bracket, an opening bracket without a count, a closing bracket without an open group, or a group still open at the end.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-string-to-integer-and-nested-decode-default',
    questionId: 'js-string-to-integer-and-nested-decode',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-string-to-integer-and-nested-decode-default',
      title: 'Settle the contract before parsing',
      why: buildProgressAwareWhy(snapshot, 'Every test passes a string and expects a number from parseInteger and a string from decodeNested; a value that is not a string throws a TypeError.'),
      actions: [
        'Return 0 when no digit follows the spaces and the sign; never return NaN.',
        'Clamp parseInteger to the range from -2147483648 to 2147483647.',
        'Throw a `TypeError` for a non-string, String objects included, before any work.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-common-substring-and-minimum-window-reuse',
    questionId: 'js-common-substring-and-minimum-window',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['longest common substring', 'nothing is shared', 'starts first in a', 'generated pairs', '2,000-character', 'smallest window', 'repeated required', 'no window exists', 'leftmost', 'generated texts', '100,000-character', 'case-sensitive']),
    buildHint: (snapshot) => ({
      ruleId: 'js-common-substring-and-minimum-window-reuse',
      title: 'Extend matches; slide the window without going back',
      why: buildProgressAwareWhy(snapshot, 'A common substring ending at a[i - 1] and b[j - 1] extends the one ending one character earlier in both, and the shortest window for each right edge is found by moving the left edge forward only.'),
      actions: [
        'longestCommonSubstring: run[j] = previous[j - 1] + 1 on a match and 0 otherwise; record a run only when it is strictly longer, so ties keep the earliest start in a.',
        'minimumWindow: count each required character with its repeats, track how many are still missing, and while none is missing shrink from the left, recording strictly shorter windows.',
        'Return an empty string when nothing is shared, no window exists or required is empty.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-common-substring-and-minimum-window-default',
    questionId: 'js-common-substring-and-minimum-window',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-common-substring-and-minimum-window-default',
      title: 'Settle the contract before searching',
      why: buildProgressAwareWhy(snapshot, 'Every test passes strings and expects a string back: a substring of the first argument, or an empty string when there is none.'),
      actions: [
        'Return an empty string, never null or undefined, when there is no answer.',
        'Compare characters exactly: case matters and spaces count.',
        'Throw a `TypeError` when either argument is not a string, before any shortcut for empty input.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-k-diff-pairs-and-longest-run-values',
    questionId: 'js-k-diff-pairs-and-longest-run',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['differ by k', 'pair of values once', 'k of 0', 'longest run', 'repeated value once', 'safe integer range', 'unchanged', '100,000 values', 'exhaustive count', 'built by a generator']),
    buildHint: (snapshot) => ({
      ruleId: 'js-k-diff-pairs-and-longest-run-values',
      title: 'Ask which values exist, not where they are',
      why: buildProgressAwareWhy(snapshot, 'Both answers depend only on the set of distinct values: a pair is found from its smaller value, and a run is measured from its first value, so neither repeats nor positions should change the count.'),
      actions: [
        'Put the distinct values in a Set; for k > 0, count each value whose partner value + k is also present, and for k = 0 count the values that appear at least twice.',
        'Measure a run only from a value whose predecessor is missing, then walk upwards while the next value is present.',
        'If you sort, sort a copy with (a, b) => a - b, never the input itself.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-k-diff-pairs-and-longest-run-default',
    questionId: 'js-k-diff-pairs-and-longest-run',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-k-diff-pairs-and-longest-run-default',
      title: 'Settle the contract first',
      why: buildProgressAwareWhy(snapshot, 'Every test passes plain arrays of safe integers and expects a number back, 0 for an empty array, and a TypeError for anything else.'),
      actions: [
        'Return 0 from both functions for an empty array, once the arguments are checked.',
        'Throw a `TypeError` for a non-array, an element that is not a safe integer (empty slots included) or a k that is not a non-negative safe integer, before any work.',
        'Never write to the input array.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-primes-and-multiplication-steps',
    questionId: 'js-primes-and-multiplication',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['primes up to n in ascending order', 'n itself', 'new array on every call', '148,933 primes', 'trial division', 'any sign', 'either number is zero', 'large integers exactly', 'RangeError', 'without the * operator', 'eight-digit', 'built-in product']),
    buildHint: (snapshot) => ({
      ruleId: 'js-primes-and-multiplication-steps',
      title: 'Do the work per multiple and per bit, not per number',
      why: buildProgressAwareWhy(snapshot, 'Primes come out fastest when each prime marks its multiples in a table; an exact product without * comes from adding doubled copies of a for the 1 bits of b, with the overflow checked before each addition.'),
      actions: [
        'primesUpTo: keep a Uint8Array of marks; each unmarked number from 2 to n is prime, so record it and mark its multiples from its square up to n.',
        'multiply: work on absolute values, halve b with Math.floor(b / 2) and double a with a + a, adding a when b is odd; never use >> or & on numbers above 32 bits.',
        'Before each addition, throw a RangeError if the sum would pass Number.MAX_SAFE_INTEGER, and put the sign back at the end.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-primes-and-multiplication-default',
    questionId: 'js-primes-and-multiplication',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-primes-and-multiplication-default',
      title: 'Settle the contract first',
      why: buildProgressAwareWhy(snapshot, 'Every test passes plain numbers and expects a new array of primes or an exact product, with a TypeError for bad arguments.'),
      actions: [
        'Return [] from primesUpTo for n below 2, and a new array on every call.',
        'Throw a `TypeError` when n is not an integer from 0 to 2,000,000, or when a or b is not a safe integer, before any other work.',
        'Keep the * operator and Math.imul out of multiply, comments and strings aside.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-deque-and-end-picking-game-ends',
    questionId: 'js-deque-and-end-picking-game',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['both ends, in order', 'empty deque', 'any value', 'thousands of adds and removes', 'never shares storage', 'million operations', 'array model', 'play their best', 'tie to the first player', '799 and 800', 'exhaustive game search', 'row unchanged']),
    buildHint: (snapshot) => ({
      ruleId: 'js-deque-and-end-picking-game-ends',
      title: 'Make both ends cheap, then score each slice of the row',
      why: buildProgressAwareWhy(snapshot, 'A deque needs constant-time access to both ends without moving the values in between; the game is decided by the best margin the player to move can reach on each slice of the row.'),
      actions: [
        'Store the deque in a circular buffer with a head index and a count (or a doubly linked list); decide emptiness from the count, and copy in order when you grow.',
        'For the game, margin(i, j) is the larger of values[i] - margin(i + 1, j) and values[j] - margin(i, j - 1), with 0 for an empty slice; compute each slice once.',
        'Return margin(0, n - 1) >= 0, so a tie counts for the first player.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-deque-and-end-picking-game-default',
    questionId: 'js-deque-and-end-picking-game',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-deque-and-end-picking-game-default',
      title: 'Settle the contract first',
      why: buildProgressAwareWhy(snapshot, 'Every test builds a new Deque or calls canFirstPlayerWin with a plain array, and expects undefined from an empty deque and a TypeError for bad input.'),
      actions: [
        'Return the new size from pushFront and pushBack, and undefined from pops and peeks on an empty deque.',
        'Throw a `TypeError` when the starting values or the row is not an array, or a number in the row is not an integer from -1,000,000,000 to 1,000,000,000.',
        'Copy the starting values, return a new array from toArray, and never change the row.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-card-transaction-validation-rules',
    questionId: 'js-card-transaction-validation',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['length, prefix and checksum', 'only the format', 'expiry month', 'stated order', 'two decimals', 'merchant lock', 'daily limits', 'whole cents', 'known by construction', '200,000']),
    buildHint: (snapshot) => ({
      ruleId: 'js-card-transaction-validation-rules',
      title: 'Collect every reason in order, and count money in cents',
      why: buildProgressAwareWhy(snapshot, 'Each failing check compares a whole list of reasons: every rule runs in the stated order, a rule is skipped only when an earlier failure makes it meaningless, and money is compared in whole cents.'),
      actions: [
        'Push each failed code onto one array in the stated order instead of returning at the first failure.',
        'Skip length, prefix and checksum for a number that is not all digits, the expiry comparison for an unreadable expiry, and both limits for an invalid or over-precise amount.',
        'Convert amounts and limits with Math.round(value * 100) before comparing, and only count history entries dated the same day as the transaction.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-card-transaction-validation-default',
    questionId: 'js-card-transaction-validation',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-card-transaction-validation-default',
      title: 'Start with the shape of the result',
      why: buildProgressAwareWhy(snapshot, 'Both functions return a new array of reason codes, [] for a valid card or transaction, and throw a TypeError only for arguments they cannot read.'),
      actions: [
        'Return [] for the valid card and transaction at the top of the tests before adding any rule.',
        'Throw a `TypeError` when a card or transaction is not an object, history is not an array, or a date is not a real YYYY-MM-DD day.',
        'Report a wrong field value, such as a number with spaces, as a reason code rather than an exception.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-file-records-api-sync-flow',
    questionId: 'js-file-records-api-sync',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['quoted fields', 'CRLF', 'SyntaxError', 'CSV writer', '20,000 records', 'retries 429', 'gives up', 'at most three', 'skips records', '2,000 records']),
    buildHint: (snapshot) => ({
      ruleId: 'js-file-records-api-sync-flow',
      title: 'Read quotes before line breaks; give each record its own retry loop',
      why: buildProgressAwareWhy(snapshot, 'A comma or a line break only ends a field when no quote is open, so the parser must track quotes as it reads. The sync is one retry loop per record, run for at most three records at a time.'),
      actions: [
        'Read the text one character at a time: inside quotes, a doubled quote is one quote and a single quote closes the field; outside, a comma ends the field and \\n or \\r\\n ends the record.',
        'For each record, send and on 429, 5xx or a rejected send wait 100, 200, then 400 ms with setTimeout before the next attempt, up to four attempts; any other status fails at once.',
        'Run three workers that each take the next record in input order, write each result at the record\'s own index, and add an id to synced as soon as it succeeds.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-file-records-api-sync-default',
    questionId: 'js-file-records-api-sync',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-file-records-api-sync-default',
      title: 'Get the plain cases and the result shape first',
      why: buildProgressAwareWhy(snapshot, 'The checks parse simple CSV before quoted fields, and they read every sync result as exactly { id, outcome, attempts, status } in input order, on a fake clock they move themselves.'),
      actions: [
        'Turn the header line into column names and every later line into an object of strings.',
        'Make syncRecords async so bad arguments reject with a `TypeError` before any send.',
        'Use setTimeout for the waits; the checks advance the fake clock and read the send log at each step.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-includes-and-array-callbacks-rules',
    questionId: 'js-includes-and-array-callbacks',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['at or after a position', 'whole index', 'into strings', 'regular expression search', 'thisArg', 'holes kept', 'initial value', 'read the length once', 'no elements', 'built-in methods']),
    buildHint: (snapshot) => ({
      ruleId: 'js-includes-and-array-callbacks-rules',
      title: 'Write down the built-in contract, then loop over it',
      why: buildProgressAwareWhy(snapshot, 'Each failing check compares your function with a rule of the built-in: how includes converts its arguments and decides on a regular expression, and how forEach, map and reduce treat holes, the length and an omitted initial value.'),
      actions: [
        'includes: Symbol.match decides whether search is a regular expression; convert position with Number, use 0 for NaN, drop the fraction toward zero and clamp it to the text.',
        'Read the length once before the loop and call the callback only for indexes that pass i in array; map writes into new Array(length).',
        'reduce: an initial value is given when a third argument was passed at all, which arguments.length or a rest parameter shows.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-includes-and-array-callbacks-default',
    questionId: 'js-includes-and-array-callbacks',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-includes-and-array-callbacks-default',
      title: 'Start with the plain cases of each function',
      why: buildProgressAwareWhy(snapshot, 'The first checks call includes with two strings and the array functions with small arrays and simple callbacks, before conversions, holes and errors come in.'),
      actions: [
        'includes: compare the search with the text at each start, one character at a time.',
        'forEach, map and reduce: loop over the indexes and call callback(value, index, array); reduce calls callback(accumulator, value, index, array).',
        'Throw a `TypeError` for a non-array or a callback that is not a function, and do not call the built-in methods these functions replace.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-debug-storage-read-returns-nothing-read',
    questionId: 'js-debug-storage-read-returns-nothing',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['earlier visit', 'until a name is saved', 'empty name', 'reach the caller']),
    buildHint: (snapshot) => ({
      ruleId: 'js-debug-storage-read-returns-nothing-read',
      title: 'Compare the read with the write, line by line',
      why: buildProgressAwareWhy(snapshot, 'saveName and readName must agree on the method family and on the exact key, and readName must not hide what goes wrong.'),
      actions: [
        'Compare the key readName uses with NAME_KEY character by character; keys are case-sensitive.',
        'Return what the storage gives back as it is, so an empty string stays an empty string.',
        'Ask what the catch block turns into null, and whether the caller should see that error instead.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-debug-storage-read-returns-nothing-default',
    questionId: 'js-debug-storage-read-returns-nothing',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-debug-storage-read-returns-nothing-default',
      title: 'Find out why the read never sees the value',
      why: buildProgressAwareWhy(snapshot, 'Every check reads through readName, so while it returns null nothing can pass; the catch block hides the reason.'),
      actions: [
        'Remove the catch for a moment and run the checks to see the error it was hiding.',
        'Check every storage call against the Web Storage methods: getItem, setItem, removeItem, clear and key.',
        'Keep the name under the userName key that saveName writes.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-calculator-operations',
    questionId: 'react-calculator',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['left to right', 'replaces the waiting', 'result once', 'forgets the waiting', 'dividing by zero', 'while error shows', '+, −, × and ÷']),
    buildHint: (snapshot) => ({
      ruleId: 'react-calculator-operations',
      title: 'Let each operator wait for its second number',
      why: buildProgressAwareWhy(
        snapshot,
        'These checks press operators, `=` and `C` one after another and read `.display` after each key.',
      ),
      actions: [
        'Keep the waiting number and operator, and whether a second number has been typed since the operator.',
        'An operator after a second number works out the waiting operation and shows the result; before one, it only replaces the waiting operator, and `=` does nothing.',
        '`=`, `C` and `Error` end the calculation: a digit then starts a new one, and while `Error` shows, operators and `=` change nothing.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-calculator-display',
    questionId: 'react-calculator',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['lone 0', 'decimal point', 'tenth digit', 'among the 9 digits', 'rounds a result', 'drops zeros', 'more than 9 digits', 'past 9 digits', 'exactly 9 digits']),
    buildHint: (snapshot) => ({
      ruleId: 'react-calculator-display',
      title: 'Count digits, not characters',
      why: buildProgressAwareWhy(snapshot, 'These checks read `.display` while long numbers are typed and after results that need rounding.'),
      actions: [
        'Count only the characters `0` to `9` against `MAX_DIGITS`: the point and a minus sign take none, and the `0` of `0.` takes one.',
        'Start a number begun with `.` as `0.`, and ignore a second point in the same number.',
        'Round a result to the decimal places left after its whole part, drop the zeros at the end, and show `ERROR` when the whole part needs more than 9 digits.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-calculator-default',
    questionId: 'react-calculator',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-calculator-default',
      title: 'Drive the display from state',
      why: buildProgressAwareWhy(snapshot, 'Every check presses keys by their text and reads the text of `.display`.'),
      actions: [
        'Keep the display text in state and render it as the only text of `.display`.',
        'Give every key button an `onClick` that updates that state.',
        'A digit replaces a lone `0` and is added to the end of any other number being typed.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-dashboard-with-filters-filters',
    questionId: 'react-dashboard-with-filters',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['contains the search', 'status select', 'site select', 'offline only keeps', 'apply together', 'the count reads']),
    buildHint: (snapshot) => ({
      ruleId: 'react-dashboard-with-filters-filters',
      title: 'Join every filter with "and"',
      why: buildProgressAwareWhy(snapshot, 'These checks set the controls one by one and together, and read the card names in order and the count.'),
      actions: [
        'Keep each control\'s value in state and filter `CAMERAS` itself, so the given order stays.',
        'Compare names with the trimmed, lower-cased search; let `all` pass any status or site; let Offline only add one more condition.',
        'Show `Showing N of 10 cameras`, where N is the number of cards shown.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-dashboard-with-filters-empty',
    questionId: 'react-dashboard-with-filters',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['empty state', 'clear filters resets']),
    buildHint: (snapshot) => ({
      ruleId: 'react-dashboard-with-filters-empty',
      title: 'Show the empty state, and let it reset every control',
      why: buildProgressAwareWhy(snapshot, 'This check makes the filters match nothing, presses Clear filters, and reads the controls\' values afterwards.'),
      actions: [
        'Render `EmptyState` in place of the cards when no camera matches, and no `.empty` otherwise.',
        'Clear filters sets the search, both selects and the checkbox back to their starting values.',
        'The controls must be controlled (`value` and `checked` from state), or the box keeps the old text after a reset.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-dashboard-with-filters-layout',
    questionId: 'react-dashboard-with-filters',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['720 px', '1400 px']),
    buildHint: (snapshot) => ({
      ruleId: 'react-dashboard-with-filters-layout',
      title: 'Switch the grid at 720 px',
      why: buildProgressAwareWhy(snapshot, 'These checks set the preview to 720 px and 719 px wide and count the columns the cards sit in.'),
      actions: [
        'Make `.camera-grid` a CSS grid with one column.',
        'Add a media query for widths of 720 px and more that switches it to three equal columns.',
        'Check the boundary: 720 px is three columns, 719 px is one.',
      ],
      confidence: 0.76,
    }),
  },
  {
    ruleId: 'react-dashboard-with-filters-default',
    questionId: 'react-dashboard-with-filters',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-dashboard-with-filters-default',
      title: 'Render the cameras from filtered state',
      why: buildProgressAwareWhy(snapshot, 'Every check reads the `.camera-card` elements, their `.camera-name` texts and `.result-count`.'),
      actions: [
        'Render a `CameraCard` for each camera that passes the filters, inside `.camera-grid`.',
        'Make the search, the two selects and the checkbox controlled.',
        'Derive the list on every render instead of storing it.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-pattern-matching-prefixes',
    questionId: 'js-pattern-matching',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['? and * wildcards', 'empty run', '. and starred', 'zero or more', 'wildcardMatch agrees', 'regexLikeMatch agrees', 'star-heavy']),
    buildHint: (snapshot) => ({
      ruleId: 'js-pattern-matching-prefixes',
      title: 'Answer each pair of prefixes once',
      why: buildProgressAwareWhy(snapshot, 'Whether the first i characters of the text match the first j of the pattern depends only on shorter prefixes: a plain character or a one-character wildcard steps back on both, and a star either matches nothing or one more character.'),
      actions: [
        'wildcardMatch: for a * use match[i][j - 1] or match[i - 1][j]; for ? or an equal character use match[i - 1][j - 1]; the empty text matches a prefix of stars.',
        'regexLikeMatch: for x* use match[i][j - 2], or match[i - 1][j] when x is a dot or equals the current character; everything else steps back on both.',
        'Keep a table or a memo keyed by both positions; plain recursion explodes on patterns full of stars.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-pattern-matching-default',
    questionId: 'js-pattern-matching',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-pattern-matching-default',
      title: 'Settle the contract before matching',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a boolean for a match of the whole text, and a TypeError for an argument that is not a string or for a regexLikeMatch star with nothing to repeat.'),
      actions: [
        'Match the whole text, not a prefix; treat ?, * and . in the text as plain characters and compare case-sensitively.',
        'Throw a `TypeError` before any work for a non-string argument, and in regexLikeMatch for a leading star or two stars in a row.',
        'Use no regular expressions: no literals, no RegExp, and none of match, matchAll or search.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-quicksort-ranks-and-k-smallest-order',
    questionId: 'js-quicksort-ranks-and-k-smallest',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['ascending order', 'built-in sort', '50,000', 'sorted lists', 'smaller than each', 'brute-force count']),
    buildHint: (snapshot) => ({
      ruleId: 'js-quicksort-ranks-and-k-smallest-order',
      title: 'Ask where each value lands in sorted order',
      why: buildProgressAwareWhy(snapshot, 'Sorting puts every value at its place, the first place of a value is the number of smaller elements, and the k smallest values are the first k places.'),
      actions: [
        'Partition a copy into smaller, equal and larger values around a middle pivot, and sort only the smaller and larger parts again.',
        'Never call sort or toSorted inside quickSort; countSmaller and kSmallest may sort any way they like.',
        'Count smaller elements from the first place of each value in sorted order, and keep repeats in kSmallest.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-quicksort-ranks-and-k-smallest-default',
    questionId: 'js-quicksort-ranks-and-k-smallest',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-quicksort-ranks-and-k-smallest-default',
      title: 'Settle the contract before sorting',
      why: buildProgressAwareWhy(snapshot, 'Every test expects a new array, an unchanged input and a TypeError for bad input before any work.'),
      actions: [
        'Copy the input before rearranging anything, and return a new array even for an empty or one-element input.',
        'Accept only real arrays of finite numbers, with no empty slots.',
        'Throw a `TypeError` when k is not an integer from 0 to the length, after checking values too.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-matrix-diagonals-and-most-ones-walks',
    questionId: 'js-matrix-diagonals-and-most-ones',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['alternating directions', 'single rows', '100,000 cells', 'most 1s', 'tied rows', 'full rows', '100,000 by 100,000', 'generated matrices']),
    buildHint: (snapshot) => ({
      ruleId: 'js-matrix-diagonals-and-most-ones-walks',
      title: 'Walk diagonals by row + column; walk the 1s as a staircase',
      why: buildProgressAwareWhy(snapshot, 'Cells on one diagonal share row + column, and the direction alternates starting upwards; in a matrix whose rows are 0s then 1s, one pointer that only moves left or down finds the row with the most 1s without reading every cell.'),
      actions: [
        'For d from 0 to rows + cols - 2, take the rows from max(0, d - cols + 1) to min(d, rows - 1), bottom-up when d is even and top-down when d is odd.',
        'Start at the top-right cell: step left over 1s and record the row each time; on a 0 move down. A tied row never steps left, so the first one stays.',
        'Return -1 when no step left ever happens, and never read every cell: the largest matrix has 10,000,000,000.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-matrix-diagonals-and-most-ones-default',
    questionId: 'js-matrix-diagonals-and-most-ones',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-matrix-diagonals-and-most-ones-default',
      title: 'Settle the shapes and the contract first',
      why: buildProgressAwareWhy(snapshot, 'Every check expects a new array from diagonalOrder, a row index or -1 from rowWithMostOnes, an untouched matrix, and a TypeError for a matrix that is not an array of equal-length rows.'),
      actions: [
        'Return [] from diagonalOrder for an empty matrix, and build a new array even for a single row.',
        'Never write to the matrix or its rows; they may be frozen.',
        'Throw a `TypeError` when matrix or any row is not an array or the rows differ in length, checking every row first; diagonalOrder also rejects cells that are not finite numbers.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-landing-and-meeting-times-order',
    questionId: 'js-landing-and-meeting-times',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['stopped before the first one lands', 'moment a shot is ready', 'between two shots', 'lone plane', '100,000 planes', 'every shooting order', 'all objects can meet', 'one object', 'own maximum speed', '100,000 objects', 'built by a generator', 'arrays unchanged']),
    buildHint: (snapshot) => ({
      ruleId: 'js-landing-and-meeting-times-order',
      title: 'Rank by time, then test a time',
      why: buildProgressAwareWhy(snapshot, 'Planes are best shot in the order they land, so the answer is the first plane that lands at or before its turn; objects can meet by a time exactly when their reach intervals at that time overlap, which gets easier as the time grows.'),
      actions: [
        'Sort a new array of landing times; the plane in position i is shot at second i, and the first one with landing time <= i ends the count.',
        'For the meeting, test a time t by checking that the largest positions[i] - maxSpeeds[i] * t is at most the smallest positions[i] + maxSpeeds[i] * t.',
        'Binary search t between 0 and half the spread of the positions until the range is far below 0.000001.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-landing-and-meeting-times-default',
    questionId: 'js-landing-and-meeting-times',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-landing-and-meeting-times-default',
      title: 'Settle the contract first',
      why: buildProgressAwareWhy(snapshot, 'Every test passes two arrays of the same length and expects a count or a time within 0.000001, with a TypeError for bad input.'),
      actions: [
        'Return 0 for empty arrays from both functions.',
        'Throw a `TypeError` unless both arguments are arrays of the same length holding integers in the stated ranges, before any work.',
        'Never sort or write to the caller\'s arrays.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-keypad-steps-and-square-points-grid',
    questionId: 'js-keypad-steps-and-square-points',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['not diagonal neighbours', 'diagonal move', 'same key again', '200,000 digits', 'moves of known length', 'axis-aligned square', 'square at any angle', 'no four points', 'four distinct points', '1,000 points', 'every four points', 'points unchanged']),
    buildHint: (snapshot) => ({
      ruleId: 'js-keypad-steps-and-square-points-grid',
      title: 'Measure moves on the grid; find corners from two points',
      why: buildProgressAwareWhy(snapshot, 'With diagonal moves, one step can close a row and a column difference together; a square is fixed by any diagonal, so two points imply the other two corners.'),
      actions: [
        'Give digit d the row Math.floor((d - 1) / 3) and the column (d - 1) % 3, and add the larger of the two differences for each pair of neighbouring digits.',
        'Remove repeated points, then for each pair taken as opposite corners compute the midpoint plus or minus half the diagonal turned a quarter turn.',
        'Look the two corners up in a Set of the points, skipping corners that are not whole numbers or fall outside the range.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-keypad-steps-and-square-points-default',
    questionId: 'js-keypad-steps-and-square-points',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-keypad-steps-and-square-points-default',
      title: 'Settle the contract first',
      why: buildProgressAwareWhy(snapshot, 'Every test passes a code string or a list of [x, y] pairs and expects a number or a boolean, with a TypeError for bad input.'),
      actions: [
        'Return 0 steps for an empty or one-digit code, and false for fewer than four distinct points.',
        'Throw a `TypeError` for a code that is not a string of the digits 1 to 9, or points that are not [x, y] pairs of integers from -1,000,000 to 1,000,000, before any work.',
        'Never write to the points or to the pairs inside them.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-matrix-class-operations',
    questionId: 'js-matrix-class',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['reads its cells', 'quarter turn clockwise', 'transposes', 'same size', 'inner sizes', '100 by 100', 'known results']),
    buildHint: (snapshot) => ({
      ruleId: 'js-matrix-class-operations',
      title: 'Work out where each cell goes, then build new rows',
      why: buildProgressAwareWhy(snapshot, 'A clockwise quarter turn makes each column, read from the bottom up, into a row; a transpose reads the columns top down; a product pairs rows of this matrix with columns of the other, so the inner sizes must agree.'),
      actions: [
        'For rotate, row c of the result is column c of this matrix from the last row to the first; the result has columnCount rows.',
        'For multiply, check columnCount against the other matrix\'s rowCount, then sum row[k] * other[k][c] over k for every result cell.',
        'Return new Matrix(...) from every operation instead of changing the current one.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-matrix-class-default',
    questionId: 'js-matrix-class',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-matrix-class-default',
      title: 'Copy on the way in and on the way out',
      why: buildProgressAwareWhy(snapshot, 'Every check expects a matrix that no caller can change: the constructor copies each row, toArray copies each row again, and each operation returns a new Matrix.'),
      actions: [
        'Keep rows.map((row) => [...row]) in a private field, and make rowCount and columnCount getters.',
        'Throw a `TypeError` for bad rows, a non-integer position or an operand that is not a Matrix, and a `RangeError` for a position outside the matrix or sizes that do not fit.',
        'Never write to the arrays passed in; they may be frozen.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-valid-sudoku-units',
    questionId: 'js-valid-sudoku',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['without a repeated digit', 'row repeats', 'column repeats', 'box repeats', 'empty cells', 'shares its digit', 'empty list', 'generated boards']),
    buildHint: (snapshot) => ({
      ruleId: 'js-valid-sudoku-units',
      title: 'Treat the board as 27 lists of nine cells',
      why: buildProgressAwareWhy(snapshot, 'Every row, every column and every 3 × 3 box must hold each digit at most once; empty cells do not count, and a valid board does not have to be solvable.'),
      actions: [
        'The box of a cell is Math.floor(row / 3) * 3 + Math.floor(col / 3); adding the two block numbers, or using row % 3, gives the wrong box.',
        'For conflictingCells, flag every cell of a repeated digit in a row, column or box, then read the flags row by row so each cell appears once and in order.',
        'Skip \'.\' everywhere, and build a new array of new pairs on every call.',
      ],
      confidence: 0.86,
    }),
  },
  {
    ruleId: 'js-valid-sudoku-default',
    questionId: 'js-valid-sudoku',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-valid-sudoku-default',
      title: 'Settle the board contract first',
      why: buildProgressAwareWhy(snapshot, 'Every check expects a board of 9 rows of 9 one-character strings, a boolean or a new sorted list back, an untouched board, and a TypeError for anything else.'),
      actions: [
        'Accept only the strings \'1\' to \'9\' and \'.\'; numbers, \'0\', blanks and empty slots throw a `TypeError`.',
        'Check every row and cell before answering, even when an earlier row already repeats a digit.',
        'Never write to the board or its rows; they may be frozen.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-article-translations-editor-saving',
    questionId: 'react-article-translations-editor',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['saving', 'title over 80', 'refused save', 'without a title']),
    buildHint: (snapshot) => ({
      ruleId: 'react-article-translations-editor-saving',
      title: 'Validate the trimmed draft, then save it or nothing',
      why: buildProgressAwareWhy(snapshot, 'These checks save with empty, too long and spaced-out fields, then read the messages, the list and the count.'),
      actions: [
        'Trim both fields first, then check: a required title of at most 80 characters, and a required body.',
        'With any error, show every message and save nothing, not even the field that passed.',
        'Without one, store the trimmed values under the selected language and show `Saved the <Language> translation.`',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-article-translations-editor-selection',
    questionId: 'react-article-translations-editor',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['selecting', 'missing language', 'marks each language']),
    buildHint: (snapshot) => ({
      ruleId: 'react-article-translations-editor-selection',
      title: 'Load the selected language from what is saved',
      why: buildProgressAwareWhy(snapshot, 'These checks click languages and read `aria-current`, the heading, the fields and the missing note.'),
      actions: [
        'A language is translated only when its saved title and body are both non-empty; Italian starts without a body.',
        'Selecting a language loads its saved title and body, or empty fields, and clears the errors and the saved message.',
        'Show the missing note only while the selected language is not translated.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-article-translations-editor-default',
    questionId: 'react-article-translations-editor',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-article-translations-editor-default',
      title: 'Keep the saved translations and a draft in state',
      why: buildProgressAwareWhy(snapshot, 'Every check reads the language buttons, `.progress` and the editor fields.'),
      actions: [
        'Keep the saved translations in state, keyed by language code.',
        'Keep the selected language and the two field values as a draft.',
        'Derive each status and the count from the saved translations on every render.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-form-and-table-form',
    questionId: 'react-form-and-table',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['submitting with', "name's length", 'whole numbers of nights', 'valid submit']),
    buildHint: (snapshot) => ({
      ruleId: 'react-form-and-table-form',
      title: 'Check the whole form on submit',
      why: buildProgressAwareWhy(snapshot, 'These checks submit empty, malformed and boundary values, then read every message and the fields.'),
      actions: [
        'Trim the text, then check each rule: a name of 2 to 40 characters, an email with no spaces, one @ and a dot after it, nights in digits from 1 to 30, and a room.',
        'Show the message of every invalid field after each submit; with any message, add nothing and keep the typed values.',
        'After a valid submit, add the booking, clear the messages and empty all four fields.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-form-and-table-table',
    questionId: 'react-form-and-table',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['sorts', 'sorted', 'remove deletes', 'no bookings']),
    buildHint: (snapshot) => ({
      ruleId: 'react-form-and-table-table',
      title: 'Show a sorted copy, and remove by id',
      why: buildProgressAwareWhy(snapshot, 'These checks sort, add and remove rows, and read the cells in order and `aria-sort`.'),
      actions: [
        'Keep the bookings in the order they were made, and render a sorted copy when a sort is on.',
        'Compare names ignoring case and nights as numbers; a second click flips the direction, the other button starts ascending.',
        'Remove by the booking\'s id, not by the row\'s position, and never hand out an id twice.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-form-and-table-default',
    questionId: 'react-form-and-table',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-form-and-table-default',
      title: 'Render the bookings from state',
      why: buildProgressAwareWhy(snapshot, 'Every check reads the `tr.booking-row` rows and their cells.'),
      actions: [
        'Keep the bookings in state, starting from `INITIAL_BOOKINGS`.',
        'Render a row per booking with its four cells and a Remove button named after the guest.',
        'Make the form controlled so it can be checked and emptied.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-weekly-calendar-lanes',
    questionId: 'react-weekly-calendar',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['overlap', 'by its start and end minute', 'starts as another ends']),
    buildHint: (snapshot) => ({
      ruleId: 'react-weekly-calendar-lanes',
      title: 'Turn minutes into boxes, and overlaps into lanes',
      why: buildProgressAwareWhy(snapshot, "These checks measure each event's box from the top-left corner of its day's `.day-body`, to within a pixel."),
      actions: [
        'Top is (start − 08:00) minutes and height is (end − start) minutes, at one pixel per minute.',
        'Sort a day\'s events by start; give each the leftmost lane whose last event has ended, and start a new group once nothing in the current one is still running.',
        'Every event of a group is 140 px divided by the group\'s lanes wide, and its left edge is its lane times that width.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-weekly-calendar-loading',
    questionId: 'react-weekly-calendar',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['week', 'loading', 'answer']),
    buildHint: (snapshot) => ({
      ruleId: 'react-weekly-calendar-loading',
      title: 'Load each week in an effect, and drop late answers',
      why: buildProgressAwareWhy(snapshot, 'These checks move between weeks, read the loading text and the columns, and wait for the slow next week.'),
      actions: [
        'Keep the shown Monday in state; fetch its events in an effect keyed on it, and show `Loading events…` with no events until they arrive.',
        'In the effect\'s cleanup, mark the request stale, so a late answer for another week is ignored.',
        'Today on the week already shown must change nothing, or the calendar waits for an answer that never comes.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-weekly-calendar-default',
    questionId: 'react-weekly-calendar',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-weekly-calendar-default',
      title: 'Render seven columns for the shown week',
      why: buildProgressAwareWhy(snapshot, 'Every check reads `.week-label`, the seven `.day-column`s and their headers.'),
      actions: [
        'Start from `startOfWeek(TODAY)` and render a `.day-column` per day with `data-date`, a `.day-header` from `dayLabel` and a `.day-body`.',
        'Mark `TODAY`\'s column with `aria-current="date"`.',
        'Show the week\'s title with `weekLabel`.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-group-equivalence-classes-rules',
    questionId: 'js-group-equivalence-classes',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['within the call limit', 'orders groups', 'one group per item', 'if statement', 'falsy', 'unchanged', 'known by construction']),
    buildHint: (snapshot) => ({
      ruleId: 'js-group-equivalence-classes-rules',
      title: 'One call per existing group, groups in order of first appearance',
      why: buildProgressAwareWhy(snapshot, 'The failing checks count the calls to areEquivalent, compare the order of groups and members, and place every value, falsy ones included.'),
      actions: [
        'Count your calls: placing an item may call areEquivalent at most once for each group that already exists.',
        'Append members and new groups at the end, build a new result and a new array for every group, even for an empty input or when all items end up in one, and never sort the input or the result.',
        'Use the result of areEquivalent as an if condition rather than a list of falsy values, so undefined, NaN and BigInt(0) mean not equivalent, and let the test place every item, falsy and repeated values included.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-group-equivalence-classes-default',
    questionId: 'js-group-equivalence-classes',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-group-equivalence-classes-default',
      title: 'Start with the shape of the result',
      why: buildProgressAwareWhy(snapshot, 'groupEquivalent returns a new array of groups, each a new array of the original items, and throws a TypeError for arguments it cannot use.'),
      actions: [
        'Return [] for an empty array and one group for a single item, before any comparison.',
        'Throw a TypeError when items is not an array or areEquivalent is not a function, even for an empty array.',
        'Put each item into the group of an item it is equivalent to, or into a new group.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-flow-steps-in-order-rules',
    questionId: 'js-flow-steps-in-order',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['in order', 'unchanged', 'every run from undefined', 'however long', 'ignores every call', 'several positions', 'two runs', 'had when execute', 'never calls next', '50,000']),
    buildHint: (snapshot) => ({
      ruleId: 'js-flow-steps-in-order-rules',
      title: "Start each step from the previous step's next, and keep each run to itself",
      why: buildProgressAwareWhy(snapshot, 'The failing checks follow one run step by step: when each step starts, which call to next counts, and whether two runs of one flow stay apart.'),
      actions: [
        "Start a step only from the previous step's next, hand on exactly the value it got, 0, '' and false included, and ignore every call to a step's next after its first, even one that comes after later steps have started, so the callback runs once.",
        'Keep the step index and the value in variables of the run, not on this, so every run starts from undefined, and copy the steps when execute starts.',
        'Start the next step from a microtask, not a timer, so thousands of steps that call next at once neither nest on the stack nor wait 4 ms each.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-flow-steps-in-order-default',
    questionId: 'js-flow-steps-in-order',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-flow-steps-in-order-default',
      title: 'Start with step and execute',
      why: buildProgressAwareWhy(snapshot, 'step stores a function and returns the flow; execute runs the stored steps one by one and hands the last value to its callback.'),
      actions: [
        'Push fn onto a list in step and return this.',
        'In execute, call the first step with a next function and undefined, and call callback once the last step calls next.',
        'Throw a TypeError for a step or a callback that is not a function.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-stock-price-stream-rules',
    questionId: 'js-stock-price-stream',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['greatest time', 'correction', 'finite time', 'first seen', 'non-empty string', 'highest and lowest', 'corrected price', 'price of 0', 'changes nothing', 'generated stream']),
    buildHint: (snapshot) => ({
      ruleId: 'js-stock-price-stream-rules',
      title: 'Order by quote time, and let a correction replace the old price everywhere',
      why: buildProgressAwareWhy(snapshot, 'The failing checks send updates out of order and correct prices that were already counted, then read latest, high, low and symbols.'),
      actions: [
        'Keep each exact time and each price as given, never rounded, and let latest follow the greatest time, not the update received last, even when every time is negative.',
        'Compute high and low from the current prices, so a corrected price stops counting, also after the same update came twice, while the same price at another time still counts. Keep that cheap when correction after correction lowers the highest price.',
        'Check every argument before storing anything, with typeof rather than Number, so null, true or [] is no time; accept any finite time, negative and fractional ones included, and return 0 as a price, not null.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-stock-price-stream-default',
    questionId: 'js-stock-price-stream',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-stock-price-stream-default',
      title: 'Start with one symbol',
      why: buildProgressAwareWhy(snapshot, 'update stores a price for a symbol and time; latest, high and low answer for one symbol, and null for a symbol never seen.'),
      actions: [
        'Store each symbol\'s prices by time in a Map, with the symbol exactly as given: a plain object turns __proto__ into its prototype and lists 10 before MSFT. Return null for a symbol you have not stored.',
        'Return a new array from symbols(), in the order the symbols first appeared.',
        'Throw a TypeError for an empty or non-string symbol, a price that is not a finite number of 0 or more, or a time that is not finite.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-flag-suspicious-transactions-parsing',
    questionId: 'js-flag-suspicious-transactions',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['malformed', 'Windows line endings', 'TypeError']),
    buildHint: (snapshot) => ({
      ruleId: 'js-flag-suspicious-transactions-parsing',
      title: 'Read every line before applying a rule',
      why: buildProgressAwareWhy(snapshot, 'The failing checks feed blank lines, Windows line endings, spaces around fields and lines that are not transactions.'),
      actions: [
        'Split the log into lines without trimming it first, Windows line endings included, skip blank lines, lines of only spaces or tabs among them, and number the lines from 1 with the blank ones counted.',
        'Trim each field, and match minute and amount against digit patterns: Number(\'\') is 0, Number(\'0x1F\') is 31 and Number(\'1e3\') is 1000; the minute takes digits only, leading zeros included, and the amount no sign.',
        'Put each line that does not parse into malformed as { line, text }, with the text as written, and keep it out of both rules, even when only its minute, its amount or its location is wrong.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-flag-suspicious-transactions-rules',
    questionId: 'js-flag-suspicious-transactions',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['over the limit', '1000 by default', 'two places', 'exactly 60', 'same location', 'case included', 'not in time order', 'both reasons', 'repeated line', 'known by construction']),
    buildHint: (snapshot) => ({
      ruleId: 'js-flag-suspicious-transactions-rules',
      title: 'Compare one person\'s transactions, and flag both sides of a conflict',
      why: buildProgressAwareWhy(snapshot, 'The failing checks put transactions right at the limits, out of time order, and in the same or different places.'),
      actions: [
        'Compare the amount itself with the limit, not a value rounded to cents, and flag it only when it is over, so an amount equal to the limit is not flagged; a negative limit is valid too.',
        'Group by the name as written, in a Map so that constructor or __proto__ is an ordinary name, then flag both transactions of a pair in different locations, compared as written too, at most 60 minutes apart, whichever comes first.',
        'Build the result in one walk over the input order, so each line appears once with all of its reasons.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-flag-suspicious-transactions-default',
    questionId: 'js-flag-suspicious-transactions',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-flag-suspicious-transactions-default',
      title: 'Start with one line',
      why: buildProgressAwareWhy(snapshot, 'Each line is name,minute,amount,location, and the result is { flagged, malformed }.'),
      actions: [
        'Parse one line into { line, name, minute, amount, location }, and flag it with reasons [\'amount\'] when the amount is over the limit.',
        'Then add the location rule: the same name in a different location within 60 minutes.',
        'Throw a TypeError when the log is not a string or the limit is not a finite number.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-next-word-predictor-words',
    questionId: 'js-next-word-predictor',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['without case', 'any script', 'no letters or digits', 'no sentence has two words']),
    buildHint: (snapshot) => ({
      ruleId: 'js-next-word-predictor-words',
      title: 'Turn each sentence into clean words first',
      why: buildProgressAwareWhy(snapshot, 'The failing checks mix cases, punctuation, words in other scripts, unusual whitespace and tokens that hold no word.'),
      actions: [
        'Split on any run of whitespace, a no-break space included, lowercase each token, and strip every character that is not a letter or digit of any script from its edges only, symbols such as $ and < included and a whole run such as (( at once, invisible characters such as a zero-width space included, while e-mail and 3.14 keep their inner punctuation, so don\'t keeps its apostrophe; at the end keep combining marks, so été keeps its accents even when they are separate characters.',
        'Walk a token by code point, not by UTF-16 unit, so a letter outside the Basic Multilingual Plane such as 𩸽 stays whole.',
        'Drop tokens that end up empty, such as a dash, !!!, + or ©.',
        'Normalize the word passed to predict the same way before looking it up.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-next-word-predictor-counts',
    questionId: 'js-next-word-predictor',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['most often followed', 'first came after', 'never saw', 'constructor', 'first word of the next', 'own training', 'generated corpus', '100,000 queries']),
    buildHint: (snapshot) => ({
      ruleId: 'js-next-word-predictor-counts',
      title: 'Count followers per word, inside each sentence',
      why: buildProgressAwareWhy(snapshot, 'The failing checks look at ties, sentence boundaries, unknown words, the word constructor, a large vocabulary and changes made after the build.'),
      actions: [
        'Count pairs of neighbouring words within one sentence only, never across two sentences.',
        'Keep each word\'s followers in a Map, which remembers the order they first appeared, and on a tie keep the earlier one.',
        'Do all the counting when the predictor is built, in Maps, so each query is one lookup, constructor is an ordinary word, trained or not, and later changes to the array do not matter.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-next-word-predictor-default',
    questionId: 'js-next-word-predictor',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-next-word-predictor-default',
      title: 'Start with one sentence',
      why: buildProgressAwareWhy(snapshot, 'buildPredictor counts which word follows which, and predict returns the most frequent follower or null.'),
      actions: [
        'For one sentence, count each word\'s followers, and return the most frequent one from predict.',
        'Return null for a word that has no follower.',
        'Throw a TypeError when sentences is not an array of strings, or when predict gets a word that is not a string.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'js-randomized-set-positions',
    questionId: 'js-randomized-set',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['one per position', 'stated order', 'last position']),
    buildHint: (snapshot) => ({
      ruleId: 'js-randomized-set-positions',
      title: 'Keep the values packed in an array, and fill gaps from the end',
      why: buildProgressAwareWhy(snapshot, 'The failing checks read every position after inserts and removals.'),
      actions: [
        'Push new values at the end, and store each value\'s position in a Map.',
        'On remove, move the last value into the removed value\'s position, update the moved value\'s entry, then pop.',
        'Delete the removed value\'s entry after updating the moved one, so removing the last value does not write it back.',
      ],
      confidence: 0.84,
    }),
  },
  {
    ruleId: 'js-randomized-set-contract',
    questionId: 'js-randomized-set',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['changed the set', 'way a Set does', 'RangeError', 'once per pick', 'equal share', 'mixed operations', 'no random source', '100,000 times']),
    buildHint: (snapshot) => ({
      ruleId: 'js-randomized-set-contract',
      title: 'Let a Map decide membership, and pick with Math.floor',
      why: buildProgressAwareWhy(snapshot, 'The failing checks look at return values, how values compare, empty sets and how picks are made.'),
      actions: [
        'Return false from insert for a value already there, and from remove for a value that is not.',
        'Keep positions in a Map, so 1 and \'1\' are different values, NaN finds itself, and null and undefined are values like any other.',
        'In getRandom, throw a RangeError on an empty set before calling the random source, call it once even when one value is left, then read position Math.floor(random() * size) straight from the array, without copying it.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-randomized-set-default',
    questionId: 'js-randomized-set',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-randomized-set-default',
      title: 'Start with insert and size',
      why: buildProgressAwareWhy(snapshot, 'insert and remove return whether the set changed, and getRandom reads a position chosen by the random source.'),
      actions: [
        'Store the random source, or Math.random when none is given, and call it on every pick. Throw a TypeError when it is not a function, 0, \'\', false and NaN included.',
        'Keep the values in an array and their positions in a Map, and make insert and size work first.',
        'Then add remove and getRandom, each without a loop, indexOf or lastIndexOf, so 100,000 removals from either end stay fast, for strings as well as numbers.',
      ],
      confidence: 0.72,
    }),
  },
  {
    ruleId: 'react-game-of-life-board-updates',
    questionId: 'react-game-of-life-board',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['app starts', 'random numbers', 'Next applies', 'Clicking a cell', 'Next steps from', 'Randomize draws', 'Randomize drew', 'does not change']),
    buildHint: (snapshot) => ({
      ruleId: 'react-game-of-life-board-updates',
      title: 'Give React a new board on every change, and draw only when asked',
      why: buildProgressAwareWhy(snapshot, 'These checks start from different random numbers, click Next twice, toggle cells before and after a step, and click Randomize twice, reading data-alive on every cell and the .generation text.'),
      actions: [
        'Draw the first board in a useState initializer, () => randomBoard(ROWS, COLS), so later renders do not call randomBoard.',
        'Update from the current board with setBoard((current) => ...), and return a new array: a board changed in place does not re-render.',
        'Next adds 1 to the generation on every click, even when the board does not change, a cell click leaves it as it is at any generation, and Randomize draws once with randomBoard(ROWS, COLS), rows first so the board stays 6 by 8, and sets it back to 0; keep that board in the same state Next and clicks read, not in a ref only they update.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-game-of-life-board-cells',
    questionId: 'react-game-of-life-board',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['look different', 'named by its row', 'still says']),
    buildHint: (snapshot) => ({
      ruleId: 'react-game-of-life-board-cells',
      title: 'Mark, style and name every cell',
      why: buildProgressAwareWhy(snapshot, 'One check compares live cells with dead ones, the label check reads aria-label and aria-pressed and clicks a cell by its name, and another compares aria-pressed with data-alive on every cell after a click, Next and Randomize.'),
      actions: [
        'Give every .cell data-alive and aria-pressed, both "true" or "false", taken from the board on every render rather than kept in state inside the cell.',
        'Add a rule for .cell[data-alive="true"] to App.css, such as a dark background, so a cell looks alive whenever its data-alive says so, not only on the first board.',
        'Name each cell Row R, column C, counting both from 1.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-game-of-life-board-default',
    questionId: 'react-game-of-life-board',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-game-of-life-board-default',
      title: 'Render the board from state, row by row',
      why: buildProgressAwareWhy(snapshot, 'Every check waits for the 48 .cell buttons of a 6 by 8 board and reads data-alive on them.'),
      actions: [
        'Keep the board in state, drawn once with randomBoard(ROWS, COLS), and the generation next to it.',
        'Render one .row per board row inside .board, and one button.cell per cell.',
        'Show the generation as Generation N in .generation.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-watchlist-change-request-search',
    questionId: 'react-watchlist-change-request',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['search box filters', 'not in sectors']),
    buildHint: (snapshot) => ({
      ruleId: 'react-watchlist-change-request-search',
      title: 'Filter the full list during render, by symbol or name only',
      why: buildProgressAwareWhy(snapshot, 'The search checks type ms, HARBOR with spaces around it, valley row, a word that matches nothing, and sector words such as health.'),
      actions: [
        'Keep the search text in state, controlled with value and onChange.',
        'Trim and lowercase it once, keeping the spaces inside it, and keep an instrument when its lowercased symbol or its lowercased name contains it, not the two joined with or without a space, and not with their spaces removed. Leave the sector out.',
        'When no instrument is left, render No instruments match your search. in a p.empty.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-watchlist-change-request-watch',
    questionId: 'react-watchlist-change-request',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['nothing watched', 'Watch marks', 'stay watched']),
    buildHint: (snapshot) => ({
      ruleId: 'react-watchlist-change-request-watch',
      title: 'Keep the watched symbols in App and pass each row what it needs',
      why: buildProgressAwareWhy(snapshot, 'These checks click Watch QFS and the other Watch buttons by name, also while the search hides rows, and read aria-pressed, data-watched and .watch-count.'),
      actions: [
        'Store symbols, not row positions, so a watch survives any search.',
        'Pass each InstrumentRow watched and onToggle, and render aria-pressed on the button and data-watched on the row from watched.',
        'Show Watching N and the ordered list from all watched symbols, the hidden ones included.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-watchlist-change-request-change-request',
    questionId: 'react-watchlist-change-request',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['order they were watched', 'Clear empties', 'Clear also', 'next load', 'Every change is saved', 'cannot be read', 'not a list', 'counts once']),
    buildHint: (snapshot) => ({
      ruleId: 'react-watchlist-change-request-change-request',
      title: 'Keep the watched symbols in watch order, and save them in an effect',
      why: buildProgressAwareWhy(snapshot, 'These checks watch, unwatch and rewatch, press Clear, also while the search hides watched rows, start from a saved value, and read localStorage under watchlist.'),
      actions: [
        'Append a new watch to the end of the array and remove an unwatch, so a rewatch goes last; render the array as the ol.watched-list.',
        'A button labelled Clear sets the one watched state to an empty array, hidden rows included, and is disabled while it is empty.',
        'Read the saved value once inside try, use it only when it is an array, keep only its known symbols, matched exactly and each once, in their saved order, so the next save drops the rest, and save JSON.stringify(watched), unsorted, in an effect that depends on watched.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-watchlist-change-request-default',
    questionId: 'react-watchlist-change-request',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-watchlist-change-request-default',
      title: 'Start with the search, then the Watch buttons',
      why: buildProgressAwareWhy(snapshot, 'Every check reads the .instrument rows in order; most also type into .search or click a Watch button.'),
      actions: [
        'Make .search controlled and filter the rows by symbol or name.',
        'Keep the watched symbols in App and pass watched and onToggle to each InstrumentRow.',
        'Then take the change request: the ordered list, Clear, and saving in localStorage.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-currency-conversion-rates-rules',
    questionId: 'js-currency-conversion-rates',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['fewest conversions', 'listed', 'tied paths', 'codes exactly', 'itself', 'cycles', 'amount of 0', 'any string', 'does not change', 'when it was built', '1,000 currencies']),
    buildHint: (snapshot) => ({
      ruleId: 'js-currency-conversion-rates-rules',
      title: 'Fewest conversions first, ties to the rate listed first',
      why: buildProgressAwareWhy(snapshot, 'The failing checks compare short and long paths, repeat a pair of currencies, run through cycles, and change the input after the graph is built.'),
      actions: [
        'Visit currencies in order of the number of conversions from the source, and stop the first time you reach the target. A path you find first is not always the shortest.',
        'Keep every rate between two currencies, in the order of the list, so the one listed first wins in either direction, and compare tied paths from the source, conversion by conversion, however long they are. Remember which currencies you reached, so a cycle cannot keep you searching.',
        'Return the amount for a currency to itself before any other check, keep 0 as 0, use the codes exactly as given and never join two of them into one key, and copy what you need from the list in the constructor.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-currency-conversion-rates-default',
    questionId: 'js-currency-conversion-rates',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-currency-conversion-rates-default',
      title: 'Start with one direct rate',
      why: buildProgressAwareWhy(snapshot, 'Each rate joins two currencies, and you can use it in either direction: forwards with the rate, backwards with 1 / rate.'),
      actions: [
        'In the constructor, record for each currency which currencies it converts to directly, and at what rate, in both directions. A Map takes any string as a key; a plain object does not.',
        'In convert, start from the source currency and multiply the rates along the way until you reach the target.',
        'Return null when the target cannot be reached, or when a currency appears in no rate.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-kv-store-transactions-rules',
    questionId: 'js-kv-store-transactions',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['delete returns', 'falsy', 'newest first', 'restores', 'inner rollback', 'inner commit', 'three transactions', 'return nothing', 'outermost commit', 'return false', 'same key', 'hides a key', 'any string', 'two stores']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kv-store-transactions-rules',
      title: 'A commit belongs to the transaction below; a delete must hide what is below',
      why: buildProgressAwareWhy(snapshot, 'The failing checks nest transactions, commit an inner one and roll back the outer one, and delete keys that still have values further down.'),
      actions: [
        'An inner commit hands its changes to the transaction directly below it, at any depth, and the outer transaction then owns them: rolling it back must undo them as well.',
        'Inside a transaction, record a delete rather than forgetting the key, so a value from below cannot show through, and read every open transaction, newest first, for get and for what delete returns; at the outermost commit, a recorded delete removes the key.',
        'Ask whether a key is present, not whether its value is truthy, return false from commit and rollback when nothing is open, and return nothing from set and begin.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-kv-store-transactions-default',
    questionId: 'js-kv-store-transactions',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-kv-store-transactions-default',
      title: 'Get set, get and delete right first',
      why: buildProgressAwareWhy(snapshot, 'Before any transaction, the store is a plain key-value map. Transactions then add a record of changes on top of it.'),
      actions: [
        'Keep the data in a Map: any string is a key, and a plain object already has constructor and __proto__.',
        'Make delete return whether the key had a value, and get return undefined for a missing key.',
        'Then give each transaction its own record of the keys it changed, kept in a stack.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-memoize-async-callback-rules',
    questionId: 'js-memoize-async-callback',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['calls fn once', 'answers later calls', 'never runs a callback', 'gives an error', 'keys calls', 'same promise', 'rejects every', 'own cache', 'undefined as the error', 'own key']),
    buildHint: (snapshot) => ({
      ruleId: 'js-memoize-async-callback-rules',
      title: 'One run per key, successes cached, callbacks always later',
      why: buildProgressAwareWhy(snapshot, 'The failing checks call the memoized function several times while fn is still running, finish fn by hand, and read when and in which order each callback runs.'),
      actions: [
        'Remember a run that has started, not only its result, so callers that arrive during the run wait for it instead of starting another one.',
        'Ask whether a key is cached, not whether its value is truthy, so null and undefined results stay cached too; treat an error of null or undefined as success, and on a failure forget only that key.',
        'Make every callback run after the call that registered it has returned, cached or not, error or not. Keep the cache inside each memoized function.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-memoize-async-callback-default',
    questionId: 'js-memoize-async-callback',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-memoize-async-callback-default',
      title: 'Start with the key and one run',
      why: buildProgressAwareWhy(snapshot, 'The last argument of a part 1 call is the callback; everything before it makes up the key.'),
      actions: [
        'Split the callback off the arguments and key the call by JSON.stringify of the rest.',
        'Call fn with the arguments and a callback of your own, and pass its outcome on.',
        'Return both functions on the default object, as the starter does.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-schema-form-submit-render',
    questionId: 'react-schema-form-submit',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['labelled control', 'from its default']),
    buildHint: (snapshot) => ({
      ruleId: 'react-schema-form-submit-render',
      title: 'One labelled control per field, with the id field-<name>',
      why: buildProgressAwareWhy(snapshot, 'These checks read the labels in order, the type of each control, the select options, the defaults and aria-required.'),
      actions: [
        'Map the schema to div.field elements in order, each with a label whose htmlFor is the control id field-<name>.',
        'Pick the element by type: an input of that type, a textarea, a checkbox input, or a select that starts with Choose one.',
        'Start from defaultValue, as a string for inputs and a boolean for checkboxes, and put aria-required="true" on required controls.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-schema-form-submit-validation',
    questionId: 'react-schema-form-submit',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['empty required', 'email needs', 'number must', 'focus moves', 'before the first submit']),
    buildHint: (snapshot) => ({
      ruleId: 'react-schema-form-submit-validation',
      title: 'Check trimmed values, show messages after the first submit, focus the first problem',
      why: buildProgressAwareWhy(snapshot, 'These checks submit the form with problems, read each p.error by its id and the control\'s aria attributes, then fix fields one by one.'),
      actions: [
        'Trim before checking. Required comes first, then the email shape or the number bounds, with min and max allowed.',
        'Recompute the messages from the current values on every render after the first submit, so they change as the user types.',
        'On a submit with problems, focus the first invalid control in schema order and return without calling onSubmit.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-schema-form-submit-submit',
    questionId: 'react-schema-form-submit',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['once per submit', 'new schema']),
    buildHint: (snapshot) => ({
      ruleId: 'react-schema-form-submit-submit',
      title: 'Send typed values, and start over on a new schema',
      why: buildProgressAwareWhy(snapshot, 'These checks read the JSON App shows after each submit, and switch the schema with .schema-switch.'),
      actions: [
        'Build the payload at submit time: Number for number fields, a boolean for checkboxes, trimmed text, and no key for an empty optional field.',
        'Call onSubmit exactly once per valid submit.',
        'Keep the schema your state was built from; when the prop differs, reset the values, the messages and the submitted flag.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-schema-form-submit-default',
    questionId: 'react-schema-form-submit',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-schema-form-submit-default',
      title: 'Start by rendering the fields',
      why: buildProgressAwareWhy(snapshot, 'Every check first waits for one div.field per schema entry.'),
      actions: [
        'Keep the values in one state object keyed by field name, built from the schema.',
        'Render each field as a labelled control with the id field-<name>.',
        'Handle the form\'s submit event and prevent the default.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-cursor-list-infinite-scroll-first-page',
    questionId: 'react-cursor-list-infinite-scroll',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['start_cursor', 'no people yet', 'could not load']),
    buildHint: (snapshot) => ({
      ruleId: 'react-cursor-list-infinite-scroll-first-page',
      title: 'Request START_CURSOR once on mount, and cover loading, empty and failed',
      why: buildProgressAwareWhy(snapshot, 'These checks read the request log, Loading…, the people in order, the empty line, and the error with its Retry.'),
      actions: [
        'Keep the next cursor in state, starting at START_CURSOR, and request it once from an effect.',
        'Show p.loading while a request runs, p.empty when the first page is empty and has no next page, and p.error with button.retry when a request fails.',
        'On a failure, keep the people you have and let Retry request the same cursor again.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-cursor-list-infinite-scroll-load-more',
    questionId: 'react-cursor-list-infinite-scroll',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['load more asks', 'reached the end', 'on two pages']),
    buildHint: (snapshot) => ({
      ruleId: 'react-cursor-list-infinite-scroll-load-more',
      title: 'Load more requests nextCursor, appends without duplicates, then ends',
      why: buildProgressAwareWhy(snapshot, 'These checks click Load more, read the request log and the order of the people, and look for the end line.'),
      actions: [
        'Disable Load more while a request runs, and append the new page after the people already shown.',
        'Skip any id already anywhere on the list, not only on the last page, so an overlapping person stays where they first appeared.',
        'When nextCursor is null, remove Load more and show p.end.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-cursor-list-infinite-scroll-observer',
    questionId: 'react-cursor-list-infinite-scroll',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['scroll, wheel or resize', 'one sentinel', 'reports twice', 'list goes away']),
    buildHint: (snapshot) => ({
      ruleId: 'react-cursor-list-infinite-scroll-observer',
      title: 'One observer on a sentinel, a ref guard, and a disconnect',
      why: buildProgressAwareWhy(snapshot, 'These checks press the panel buttons that make the observer report, and read the requests, the observed count and the listener count.'),
      actions: [
        'Render a sentinel after the list and observe it in an effect; load only when an entry is intersecting, and add no scroll listener.',
        'Guard every load with one ref, not state, shared by Load more and the observer, so two reports in a row or a report during Load more start no second request.',
        'Return observer.disconnect() from the effect, and read the latest cursor from a ref inside the callback.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-cursor-list-infinite-scroll-default',
    questionId: 'react-cursor-list-infinite-scroll',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-cursor-list-infinite-scroll-default',
      title: 'Start with the first page',
      why: buildProgressAwareWhy(snapshot, 'Almost every check first waits for the five people of the first page.'),
      actions: [
        'Call api.fetchItems(START_CURSOR) once when the list mounts.',
        'Render each person as an li.item inside ul.items, with the title as its text.',
        'Keep nextCursor from the response for the next request.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-endpoint-slider-comments-votes-slider',
    questionId: 'react-endpoint-slider-comments-votes',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['loading photos', 'previous and next', 'no photos yet', 'could not load photos']),
    buildHint: (snapshot) => ({
      ruleId: 'react-endpoint-slider-comments-votes-slider',
      title: 'Load the photos, cover every state, and check the response status',
      why: buildProgressAwareWhy(snapshot, 'These checks read the loading, empty and error lines, Photo n of N, the alt text and the buttons, press the arrow keys and count the photo list requests.'),
      actions: [
        'Fix getJson: fetch resolves for an error status too, so throw when response.ok is false.',
        'Keep a load status and an attempt counter; Retry sets loading and bumps the counter, so one effect sends one request.',
        'Disable Previous on the first photo and Next on the last, and handle ArrowLeft and ArrowRight in onKeyDown on the focusable slider.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-endpoint-slider-comments-votes-comments',
    questionId: 'react-endpoint-slider-comments-votes',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['comments of a photo', 'arrive after', 'posting ignores']),
    buildHint: (snapshot) => ({
      ruleId: 'react-endpoint-slider-comments-votes-comments',
      title: 'Keep comments by photo id and post them at once',
      why: buildProgressAwareWhy(snapshot, 'These checks go back and forth between photos, read the comments and the request log, and post through the form.'),
      actions: [
        'Store comments in an object keyed by photo id, and remember which ids you already requested.',
        'Write each answer under the id it was requested for, never under the photo shown when it arrives.',
        'On submit, ignore blank text, add a pending comment with a temporary id, then swap it for the saved one or remove it and show Could not post.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-endpoint-slider-comments-votes-votes',
    questionId: 'react-endpoint-slider-comments-votes',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['like and dislike', 'restores saved', 'sort by score']),
    buildHint: (snapshot) => ({
      ruleId: 'react-endpoint-slider-comments-votes-votes',
      title: 'Toggle likes, save them, and rank comments with a tie rule',
      why: buildProgressAwareWhy(snapshot, 'These checks read aria-pressed, the photo-reactions entry in localStorage and the order and scores of the comments.'),
      actions: [
        'Keep likes as a map from photo id to like or dislike; clicking the active one deletes the key; save the whole map after each change and read it on mount.',
        'Store each comment vote as 1 or -1, not as a count, so a second click changes nothing.',
        'Sort by server score plus your vote, highest first, and by posting order for equal scores.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-endpoint-slider-comments-votes-autoplay',
    questionId: 'react-endpoint-slider-comments-votes',
    priority: 85,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['autoplay moves', 'no timer running']),
    buildHint: (snapshot) => ({
      ruleId: 'react-endpoint-slider-comments-votes-autoplay',
      title: 'Schedule autoplay in an effect and clear it in the cleanup',
      why: buildProgressAwareWhy(snapshot, 'These checks press Play and Pause, focus the comment box, wait, and unmount the preview to count timers still running.'),
      actions: [
        'Start one timeout in an effect that depends on the play state, the photo and whether the comment box has focus.',
        'Clear it in the effect cleanup, which also runs on unmount.',
        'Stop playing when the last photo is reached.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'react-endpoint-slider-comments-votes-default',
    questionId: 'react-endpoint-slider-comments-votes',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-endpoint-slider-comments-votes-default',
      title: 'Start with the first photo',
      why: buildProgressAwareWhy(snapshot, 'Almost every check first waits for Photo 1 of 6.'),
      actions: [
        'Load the list with getJson in an effect and keep it in state with a loading status.',
        'Render the photo at the current index with its caption as alt text, and Photo n of N.',
        'Add Previous and Next buttons that change the index.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-live-delivery-tracking-sse-timeline',
    questionId: 'react-live-delivery-tracking-sse',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['newest marked current', 'older seq']),
    buildHint: (snapshot) => ({
      ruleId: 'react-live-delivery-tracking-sse-timeline',
      title: 'Apply status and location events only when they move forward',
      why: buildProgressAwareWhy(snapshot, 'These checks read the steps in order with aria-current, the courier text, the ETA and the marker, also in the Out of order scenario.'),
      actions: [
        'Listen with addEventListener for status and location, and parse event.data as JSON.',
        'Add a step only when the status comes later in the fixed order than the furthest one so far, and mark only the newest step with aria-current="step".',
        'Apply a location only when its seq is newer than the newest one shown, so seq 2 arriving after seq 4 changes nothing.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-live-delivery-tracking-sse-connection',
    questionId: 'react-live-delivery-tracking-sse',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['reconnecting…', 'closes the stream on delivered', 'tracking unavailable', 'switching scenario', 'stops its timers']),
    buildHint: (snapshot) => ({
      ruleId: 'react-live-delivery-tracking-sse-connection',
      title: 'Let readyState decide, apply ids once, and close the stream',
      why: buildProgressAwareWhy(snapshot, 'These checks drop and refuse the stream, read the connection text and the step count, and count the open streams.'),
      actions: [
        'In onerror, read readyState from the stream or from event.target: show Reconnecting… when it is CONNECTING and Tracking unavailable. with Retry when it is CLOSED; onopen shows Live.',
        'Keep a set of applied event ids for the stream, so the events sent again after a reconnect change nothing.',
        'Close the stream on delivered and in the effect cleanup, and let Retry bump a counter the effect depends on.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-live-delivery-tracking-sse-stale',
    questionId: 'react-live-delivery-tracking-sse',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['out of date']),
    buildHint: (snapshot) => ({
      ruleId: 'react-live-delivery-tracking-sse-stale',
      title: 'Re-arm one timeout on every applied location',
      why: buildProgressAwareWhy(snapshot, 'This check waits through a stall in the Stall scenario and reads the warning and its removal.'),
      actions: [
        'On each applied location, and only then, clear the warning, record the time, and restart a STALE_MS timeout that shows the warning; a status leaves it alone.',
        'Show the time the last location arrived in the warning, not the time the warning appears.',
        'On delivered, clear the timeout and hide the warning; clear the timeout in the effect cleanup too.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'react-live-delivery-tracking-sse-default',
    questionId: 'react-live-delivery-tracking-sse',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-live-delivery-tracking-sse-default',
      title: 'Start by opening the stream',
      why: buildProgressAwareWhy(snapshot, 'Almost every check first waits for Live or for the first courier position.'),
      actions: [
        'Open the stream with openOrderStream(orderId) in an effect, and close it in the cleanup.',
        'Set Live in onopen.',
        'Add a listener for status events that appends a step.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-order-book-flash-and-stream-book',
    questionId: 'react-order-book-flash-and-stream',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['opens with one row per price', 'new price adds', 'already in the book']),
    buildHint: (snapshot) => ({
      ruleId: 'react-order-book-flash-and-stream-book',
      title: 'Group the orders into price levels during render',
      why: buildProgressAwareWhy(snapshot, 'These checks read the tr.level rows in order, add orders at new and existing prices, and read the form after an add.'),
      actions: [
        'Group the orders by side and price, add up their sizes, and sort each side highest price first; render the sells, then the buys.',
        'Turn a typed price into integer cents with Math.round, so 0.29 becomes 29 and not 28.999999999999996.',
        'After a valid add, clear the price and size inputs and keep the side.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-order-book-flash-and-stream-form',
    questionId: 'react-order-book-flash-and-stream',
    priority: 105,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['invalid field', 'is refused']),
    buildHint: (snapshot) => ({
      ruleId: 'react-order-book-flash-and-stream-form',
      title: 'Check every field at once, against the book as it is now',
      why: buildProgressAwareWhy(snapshot, 'These checks submit an empty form, prices such as 0, 1.234, abc and -1, sizes such as 2.5 and 0, and prices on the wrong side of the spread.'),
      actions: [
        'Collect one message per field and show each in its own p.side-error, p.price-error or p.size-error; add nothing while any is set.',
        'Accept a price of digits with at most two decimals above 0, and a size of digits above 0.',
        'Compare a buy with the lowest sell and a sell with the highest buy of the current levels, and only when a side is chosen.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-order-book-flash-and-stream-flash',
    questionId: 'react-order-book-flash-and-stream',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['flashes for FLASH_MS', 'second change', 'own times']),
    buildHint: (snapshot) => ({
      ruleId: 'react-order-book-flash-and-stream-flash',
      title: 'Let each row start and clear its own flash timer',
      why: buildProgressAwareWhy(snapshot, 'These checks wait for the flash class to appear on the changed row only, to last about FLASH_MS, to restart on a second change, and to end per row.'),
      actions: [
        'Give each level a marker that changes when an order is added at it, such as the highest order number among its orders, and 0 for orders that should not flash.',
        'In the row, run an effect on that marker: set flash, start a FLASH_MS timer, and return a cleanup that clears it.',
        'Avoid one shared timer for all rows: it ends every flash at the same time.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-order-book-flash-and-stream-renders',
    questionId: 'react-order-book-flash-and-stream',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['renders again only', 'Load 1,000']),
    buildHint: (snapshot) => ({
      ruleId: 'react-order-book-flash-and-stream-renders',
      title: 'Skip the rows whose level did not change',
      why: buildProgressAwareWhy(snapshot, 'These checks read data-renders on rows the add did not touch, also after Load 1,000 orders, and expect 1.'),
      actions: [
        'Wrap BookRow in React.memo and key each row by side and price, not by index.',
        'Pass the row plain values, such as the price, size and change marker, not a level object made during render.',
        'Keep useRenderCount and data-renders in BookRow.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-order-book-flash-and-stream-cleanup',
    questionId: 'react-order-book-flash-and-stream',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Closing the page']),
    buildHint: (snapshot) => ({
      ruleId: 'react-order-book-flash-and-stream-cleanup',
      title: 'Stop every timer and the stream when the page closes',
      why: buildProgressAwareWhy(snapshot, 'This check adds an order, closes the page while the row flashes and the stream still sends, and counts the timers left.'),
      actions: [
        'Return a cleanup from the effect that starts a flash timer, and clear the timer there.',
        'Return the function subscribeTrades gives back from the effect that subscribes.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'react-order-book-flash-and-stream-stream',
    questionId: 'react-order-book-flash-and-stream',
    priority: 85,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Streamed trades', 'moved trade']),
    buildHint: (snapshot) => ({
      ruleId: 'react-order-book-flash-and-stream-stream',
      title: 'Keep each trade once, with its column stored on it',
      why: buildProgressAwareWhy(snapshot, 'These checks wait for stream messages, read each column newest first, move T2 and T3, and wait for the messages that update them.'),
      actions: [
        'Keep one list of trades in arrival order; a new id is added with its side as its column, and a known id gets the new price and size where it is.',
        'Keep the stored column when a message updates a trade, so a move is never undone; a move flips the column of one id.',
        'Render each column as a filter of that list, newest first, with a button named Move <id> to sells or Move <id> to buys.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-order-book-flash-and-stream-default',
    questionId: 'react-order-book-flash-and-stream',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-order-book-flash-and-stream-default',
      title: 'Start with the book, then the form',
      why: buildProgressAwareWhy(snapshot, 'Most checks read the tr.level rows of the seed book first, then add orders through the form.'),
      actions: [
        'Keep the orders in state and render one tr.level per side and price, sells first, highest price first on each side.',
        'Then validate and add orders, then flash and memoize the rows, then the trade stream.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-star-catalogue-four-levels-level-1',
    questionId: 'react-star-catalogue-four-levels',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Level 1:']),
    buildHint: (snapshot) => ({
      ruleId: 'react-star-catalogue-four-levels-level-1',
      title: "Render the local stars from one list in state",
      why: buildProgressAwareWhy(snapshot, "Level 1 reads the five tr.star rows in order and the count."),
      actions: [
        "Keep the stars in state, starting from LOCAL_STARS, and map them to tr.star rows with data-id.",
        "Show the magnitude through formatMagnitude, so 0 reads 0.0."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-star-catalogue-four-levels-level-2',
    questionId: 'react-star-catalogue-four-levels',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Level 2:']),
    buildHint: (snapshot) => ({
      ruleId: 'react-star-catalogue-four-levels-level-2',
      title: "Validate every field before adding",
      why: buildProgressAwareWhy(snapshot, "Level 2 submits an empty form, magnitudes such as 7.1, -2.1, 1.25 and bright, a blank name and names already in the table."),
      actions: [
        "Collect one message per failing field and add nothing while any is set.",
        "Compare names in lower case after trimming, and accept a magnitude of an optional minus, digits and one decimal from -2 to 7.",
        "After a valid add, clear every field."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-star-catalogue-four-levels-level-3',
    questionId: 'react-star-catalogue-four-levels',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Level 3:']),
    buildHint: (snapshot) => ({
      ruleId: 'react-star-catalogue-four-levels-level-3',
      title: "Wait for the ids, then load the stars, then merge",
      why: buildProgressAwareWhy(snapshot, "Level 3 loads the targets, makes the ids request or a star request fail, and loads twice."),
      actions: [
        "Await fetchTargetIds, then the stars for every id; change the table only after both succeed.",
        "Add only the stars whose ids are not in the table, and keep the target ids to mark every target row.",
        "Show the loading text and disable the button while it runs; show the error text when anything fails."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-star-catalogue-four-levels-level-4',
    questionId: 'react-star-catalogue-four-levels',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Level 4:']),
    buildHint: (snapshot) => ({
      ruleId: 'react-star-catalogue-four-levels-level-4',
      title: "Keep one open row with its own draft",
      why: buildProgressAwareWhy(snapshot, "Level 4 opens rows with Edit, saves with Save or Enter, cancels with Cancel or Escape, and opens a second row."),
      actions: [
        "Store the id of the open row in App, so opening another closes the first.",
        "Copy the magnitude into a draft when the row opens; Save checks it with the form rule, Cancel drops it.",
        "Merge loaded stars by id only, so an edited star keeps its value."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-star-catalogue-four-levels-default',
    questionId: 'react-star-catalogue-four-levels',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-star-catalogue-four-levels-default',
      title: 'Finish the levels in order',
      why: buildProgressAwareWhy(snapshot, 'Every check starts from the five local rows; each level builds on the one before.'),
      actions: [
        'Render LOCAL_STARS as tr.star rows first.',
        'Then the form, then the targets load, then inline editing.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-inventory-table-four-levels-level-1',
    questionId: 'react-inventory-table-four-levels',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Level 1:']),
    buildHint: (snapshot) => ({
      ruleId: 'react-inventory-table-four-levels-level-1',
      title: "Render the local items from one list in state",
      why: buildProgressAwareWhy(snapshot, "Level 1 reads the three tr.item rows in order, the count and the total."),
      actions: [
        "Keep the items in state, starting from LOCAL_ITEMS, and map them to tr.item rows with data-id.",
        "Derive the count and the sum of the quantities from the same list."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-inventory-table-four-levels-level-2',
    questionId: 'react-inventory-table-four-levels',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Level 2:']),
    buildHint: (snapshot) => ({
      ruleId: 'react-inventory-table-four-levels-level-2',
      title: "Replace the table with the server's list",
      why: buildProgressAwareWhy(snapshot, "Level 2 loads, makes the load fail, tries again and loads twice."),
      actions: [
        "Await fetchItems and replace the list with its answer only when it succeeds.",
        "Show the loading text and disable the button while it runs; show the error text when it fails, and empty the status otherwise."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-inventory-table-four-levels-level-3',
    questionId: 'react-inventory-table-four-levels',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Level 3:']),
    buildHint: (snapshot) => ({
      ruleId: 'react-inventory-table-four-levels-level-3',
      title: "Send every change to the server first",
      why: buildProgressAwareWhy(snapshot, "Level 3 creates, updates and deletes items, makes each request fail once, and reloads to see what the server kept."),
      actions: [
        "Validate before sending: a name, and a quantity of digits from 0 to 9999.",
        "Await createItem, updateItem or deleteItem, then change the list from the answer; on failure change nothing and keep the form and the open row.",
        "Show Saving… and disable Load, Add, Save and Delete while a change runs."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-inventory-table-four-levels-level-4',
    questionId: 'react-inventory-table-four-levels',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Level 4:']),
    buildHint: (snapshot) => ({
      ruleId: 'react-inventory-table-four-levels-level-4',
      title: "Join the suppliers by id",
      why: buildProgressAwareWhy(snapshot, "Level 4 loads the suppliers with the items, makes the suppliers request fail, and filters by supplier."),
      actions: [
        "Load the items and the suppliers together, and store either only when both have succeeded.",
        "Look up each supplier by id, with Unknown supplier for an id the answer lacks.",
        "Filter the rows you show, not the list, so the count and total cover every item."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-inventory-table-four-levels-default',
    questionId: 'react-inventory-table-four-levels',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-inventory-table-four-levels-default',
      title: 'Finish the levels in order',
      why: buildProgressAwareWhy(snapshot, 'Every check starts from the three local rows; each level builds on the one before.'),
      actions: [
        'Render LOCAL_ITEMS as tr.item rows first.',
        'Then the load, then create, update and delete, then the suppliers.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-nested-list-iterator-rules',
    questionId: 'js-nested-list-iterator',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['empty lists', 'hasNext however often', 'next alone', 'RangeError', '1,000 levels', 'unchanged', 'frozen', 'two iterators', 'read inside a list', '0 and negative', 'not an array']),
    buildHint: (snapshot) => ({
      ruleId: 'js-nested-list-iterator-rules',
      title: 'Let hasNext find the next integer without taking it',
      why: buildProgressAwareWhy(snapshot, 'The failing checks call hasNext several times in a row, call next without hasNext, put empty lists at the very end, read past the end, reuse or freeze the input, or watch for lists read too early.'),
      actions: [
        'Make hasNext move past finished and empty lists until an integer is next, then stop in front of it without taking it; use a loop for the empty lists, not one recursive call per list. If you keep a value ahead, mark it with a flag, not its truthiness, so 0 counts.',
        'Have next call hasNext itself, and throw a RangeError, never return undefined, when no integer is left.',
        'Keep your own positions or stack per instance and only read the input: no shift, splice or pop on the caller\'s lists, and no copy or flatten of the whole input in the constructor.',
      ],
      confidence: 0.82,
    }),
  },
  {
    ruleId: 'js-nested-list-iterator-default',
    questionId: 'js-nested-list-iterator',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-nested-list-iterator-default',
      title: 'Walk the lists depth-first, one integer at a time',
      why: buildProgressAwareWhy(snapshot, 'next returns the integers in the order they are written, left to right through every level; hasNext says whether one is left.'),
      actions: [
        'Remember where you are in each list on the way down to the current integer, so you can come back up when an inner list ends.',
        'Treat an element as a list when Array.isArray says so, and as an integer otherwise.',
        'Throw a TypeError from the constructor when the input is not an array.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-looping-image-carousel-moves',
    questionId: 'react-looping-image-carousel',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['opens on the first image', 'Next and Previous move one image', 'shows the last', 'A dot shows its image']),
    buildHint: (snapshot) => ({
      ruleId: 'react-looping-image-carousel-moves',
      title: "Send every move through one function that wraps",
      why: buildProgressAwareWhy(snapshot, "These checks click Previous, Next and the dots, and read the label, the alt of the one img and aria-current."),
      actions: [
        "Keep one index in state and compute the next one as ((next % count) + count) % count, so -1 becomes the last image.",
        "Show the label as the index plus 1, and give only the shown dot aria-current=\"true\"."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-looping-image-carousel-autoplay',
    questionId: 'react-looping-image-carousel',
    priority: 105,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Autoplay shows', 'Autoplay on the last', 'full autoplay interval']),
    buildHint: (snapshot) => ({
      ruleId: 'react-looping-image-carousel-autoplay',
      title: "Let one effect own the autoplay timer",
      why: buildProgressAwareWhy(snapshot, "These checks wait about 1.1 seconds to see nothing moved, then up to one more second for the move, also after a click."),
      actions: [
        "Start the timer in an effect with intervalMs, and clear it in the cleanup.",
        "Make a move by hand restart it, for example by listing the index among the dependencies.",
        "Move with a functional update, so the timer never reads an old index."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-looping-image-carousel-pause',
    questionId: 'react-looping-image-carousel',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['pauses autoplay', 'stays paused', 'live region']),
    buildHint: (snapshot) => ({
      ruleId: 'react-looping-image-carousel-pause',
      title: "Pause for the pointer and for focus separately",
      why: buildProgressAwareWhy(snapshot, "These checks hover the carousel, focus it and a button inside it, move focus out to the select, and read aria-live on the label."),
      actions: [
        "Keep one flag for the pointer and one for focus, and run autoplay only when both are clear.",
        "On blur, check relatedTarget: focus moving to a control inside the carousel has not left it.",
        "Set aria-live to off while autoplay runs and to polite otherwise."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-looping-image-carousel-keys',
    questionId: 'react-looping-image-carousel',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['arrow keys']),
    buildHint: (snapshot) => ({
      ruleId: 'react-looping-image-carousel-keys',
      title: "Handle the arrow keys on the focusable carousel",
      why: buildProgressAwareWhy(snapshot, "These checks focus .carousel and press the arrow keys on it, then press them on the select outside."),
      actions: [
        "Give the carousel element tabIndex={0} and an onKeyDown for ArrowRight and ArrowLeft that moves like Next and Previous.",
        "Do not listen on window: keys pressed elsewhere must not move it."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-looping-image-carousel-edges',
    questionId: 'react-looping-image-carousel',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['With one image the carousel', 'With no images', 'no timer', 'Closing the page']),
    buildHint: (snapshot) => ({
      ruleId: 'react-looping-image-carousel-edges',
      title: "Handle one image, no images and the unmount",
      why: buildProgressAwareWhy(snapshot, "These checks switch to the one-image and empty sets, count the timers left running, and close the page."),
      actions: [
        "Return the empty text before reading images[index] when there are no images.",
        "With one image render no buttons, and do not start autoplay.",
        "Clear the timer in the effect cleanup, so an unmount leaves nothing running."
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-looping-image-carousel-default',
    questionId: 'react-looping-image-carousel',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-looping-image-carousel-default',
      title: 'Start with the image and the label',
      why: buildProgressAwareWhy(snapshot, 'Most checks first wait for .carousel-status to read Image 1 of 4.'),
      actions: [
        'Render the first image as the only img in .carousel, with Image 1 of 4 in .carousel-status.',
        'Then Previous, Next and the dots, then autoplay, then pausing and the keys.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-ai-assistant-three-changes-two-orders',
    questionId: 'react-ai-assistant-three-changes',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['the way the server answered', 'each with its own reason']),
    buildHint: (snapshot) => ({
      ruleId: 'react-ai-assistant-three-changes-two-orders',
      title: 'Follow two orders at once',
      why: buildProgressAwareWhy(snapshot, 'These checks mark an order while an earlier one still waits for the server, which refuses 1044 and 1046. The second check also marks 1044 again, after its refusal.'),
      actions: [
        'In the preview, mark 1044 and then 1045 within a second, and watch both rows until both answers are in.',
        'Find the lines that run when an answer arrives, and list every row that each of them can change.',
        'Write a test that marks two orders and has the server refuse the first one.'
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-ai-assistant-three-changes-page',
    questionId: 'react-ai-assistant-three-changes',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['stays where the server put it']),
    buildHint: (snapshot) => ({
      ruleId: 'react-ai-assistant-three-changes-page',
      title: 'Compare the page with the request',
      why: buildProgressAwareWhy(snapshot, 'This check reads which order is in which row when the page opens, marks orders 1043 and 1044, and reads the rows again after the server accepts one and refuses the other.'),
      actions: [
        'Read the comments in src/api.ts: they say what the order of the list means.',
        'Open the three diffs again and name the part of the request each one answers.'
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-ai-assistant-three-changes-default',
    questionId: 'react-ai-assistant-three-changes',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-ai-assistant-three-changes-default',
      title: 'Start from your three verdicts',
      why: buildProgressAwareWhy(snapshot, 'The checks start from the page as the assistant left it, so they fail until your verdicts are in the code.'),
      actions: [
        'Open your notes on the three changes and make the code match them, one change at a time.',
        'Try each change in the preview with two orders, not one.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-feature-flag-component-by-value',
    questionId: 'react-feature-flag-component',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ["until a flag's own answer is in"]),
    buildHint: (snapshot) => ({
      ruleId: 'react-feature-flag-component-by-value',
      title: 'Give each state its own output',
      why: buildProgressAwareWhy(snapshot, 'This check reads Passengers and Payment while they wait, and again after their answers, which come at different times.'),
      actions: [
        'Name every state a Flag can be in, from the first render on, and what the page should show in each.',
        'seat-picker answers after 0.4 seconds and split-payment after 1.6. When the seat buttons appear, Payment should still show its placeholder.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feature-flag-component-one-request',
    questionId: 'react-feature-flag-component',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['one request per flag']),
    buildHint: (snapshot) => ({
      ruleId: 'react-feature-flag-component-one-request',
      title: 'Find out who asks, and when',
      why: buildProgressAwareWhy(snapshot, 'This check counts the lines of the request list while the page loads, while the summary opens during a request, and after it opens again.'),
      actions: [
        'Run the preview and read the request list: each flag should be there once.',
        'Three passengers appear in the same moment. What can the second one know about the request of the first?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feature-flag-component-failed-request',
    questionId: 'react-feature-flag-component',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['after a failed request']),
    buildHint: (snapshot) => ({
      ruleId: 'react-feature-flag-component-failed-request',
      title: 'Follow bike-spaces from the failure to the second answer',
      why: buildProgressAwareWhy(snapshot, 'This check waits for the failed request, opens the trip summary, closes it before the second answer comes, and then reads Bikes.'),
      actions: [
        'After the failure, open the summary and watch the request list: it should grow by one line, not by none and not by several.',
        'Close the summary while that line says waiting, and see whether Bikes still gets the answer.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feature-flag-component-override-everywhere',
    questionId: 'react-feature-flag-component',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['in every place of its own flag']),
    buildHint: (snapshot) => ({
      ruleId: 'react-feature-flag-component-override-everywhere',
      title: 'Follow one override across the page',
      why: buildProgressAwareWhy(snapshot, 'This check overrides two flags while the summary is open, opens the summary again, and then goes back to Server value.'),
      actions: [
        'With the summary open, set seat-picker to Off. Four places should change in the same moment, and Payment should not.',
        'Go back to Server value and compare the request list before and after.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feature-flag-component-override-early',
    questionId: 'react-feature-flag-component',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['before the answer or after a failure']),
    buildHint: (snapshot) => ({
      ruleId: 'react-feature-flag-component-override-early',
      title: 'Set an override while the page is still loading',
      why: buildProgressAwareWhy(snapshot, 'This check sets split-payment to On before its answer is in, waits for that answer, and goes back to Server value. It also overrides bike-spaces after its request failed.'),
      actions: [
        'Set split-payment to On right after the preview starts, and watch Payment when the request list says off.',
        'List every line in your code that can change what a Flag shows, and what each one does while an override is set.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feature-flag-component-default',
    questionId: 'react-feature-flag-component',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-feature-flag-component-default',
      title: 'Start with one flag in one place',
      why: buildProgressAwareWhy(snapshot, 'The checks begin by waiting for a flag to show its answer, so they all fail until a Flag follows the server.'),
      actions: [
        'Make Payment follow split-payment: the placeholder first, then the right version.',
        'Then look at seat-picker, which three passengers use at the same time, and read the request list.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-retry-exponential-backoff-attempts',
    questionId: 'js-retry-exponential-backoff',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['starts the first attempt', 'counts any error', 'doubles the wait', 'stops after maxAttempts']),
    buildHint: (snapshot) => ({
      ruleId: 'js-retry-exponential-backoff-attempts',
      title: 'Compare the moments at which attempts start',
      why: buildProgressAwareWhy(snapshot, 'These checks note when each attempt starts and when the promise settles, on a clock that only the test moves.'),
      actions: [
        'Take an operation that always fails, baseDelay 100 and maxDelay 1000. Write down the start times you expect and compare them with the list in the failed check.',
        'Go through a call with maxAttempts 1 and count the attempts and the waits.',
        'Try an operation that throws before it returns a promise, one that returns 0, and one that fails with an AbortError although nobody aborted.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-retry-exponential-backoff-decisions',
    questionId: 'js-retry-exponential-backoff',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['shouldRetry returns false', 'gives the operation the number']),
    buildHint: (snapshot) => ({
      ruleId: 'js-retry-exponential-backoff-decisions',
      title: 'Check what the two functions of the caller receive',
      why: buildProgressAwareWhy(snapshot, 'The caller passes in two functions, operation and shouldRetry. These checks read their arguments and what happens after shouldRetry returns false.'),
      actions: [
        'Log what operation and shouldRetry receive during three failed attempts, once with an operation that rejects and once with one that throws. Compare it with the task.',
        'Look at which error the promise rejects with after shouldRetry returned false, and at what time.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-retry-exponential-backoff-cancel',
    questionId: 'js-retry-exponential-backoff',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['already aborted', 'abort during a wait', 'abort during an attempt', 'error of its own', 'ask shouldRetry any more']),
    buildHint: (snapshot) => ({
      ruleId: 'js-retry-exponential-backoff-cancel',
      title: 'Follow one abort through your code',
      why: buildProgressAwareWhy(snapshot, 'These checks abort before the call, in a wait and while an attempt runs. They read when the promise rejects, with what, and which functions of the caller are still called.'),
      actions: [
        'Find out which line of your code runs at the moment of the abort, and how long it takes until the promise rejects.',
        'Let an attempt go on after the abort, once with a late result and once with a late error, and see what your code does with each.',
        'Check what the promise rejects with when the attempt fails because of the abort.',
        'If the message of a failed check is only the reason of the abort, such as "page closed", a promise was rejected and nothing handled it. Look for a promise or an async function that nobody waits for.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-retry-exponential-backoff-leftovers',
    questionId: 'js-retry-exponential-backoff',
    priority: 85,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['leaves no timer', 'leaves no listener']),
    buildHint: (snapshot) => ({
      ruleId: 'js-retry-exponential-backoff-leftovers',
      title: 'Look for what is left when the call is over',
      why: buildProgressAwareWhy(snapshot, 'These checks end calls in different ways. Then they count the timers that still run out and the listeners that are still on the signal.'),
      actions: [
        'List every way in which your promise can settle. For each one, note what happens to the timer and to the listeners you added.',
        'Read the message of the failed check: it names each ending, and the number says how many timers or listeners were left after it.',
        'Let the running attempt fail after the abort and see whether your code starts a timer then.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-retry-exponential-backoff-apart',
    questionId: 'js-retry-exponential-backoff',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['at the same time apart']),
    buildHint: (snapshot) => ({
      ruleId: 'js-retry-exponential-backoff-apart',
      title: 'Look for something that two calls share',
      why: buildProgressAwareWhy(snapshot, 'This check runs three calls at once. Two of them use one signal and are cancelled. The third has to go on as if it were alone.'),
      actions: [
        'Note where each value of a call is kept or changed, and which of these places a second call would use too.',
        'Start two calls with the same signal, one a little after the other, and check that both reject at the moment of the abort.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-retry-exponential-backoff-default',
    questionId: 'js-retry-exponential-backoff',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-retry-exponential-backoff-default',
      title: 'Begin without the signal',
      why: buildProgressAwareWhy(snapshot, 'The attempts and the waits can be written and tested before anything is cancelled.'),
      actions: [
        'Get a call without a signal to work first: the first attempt, the waits, and the two reasons to give up.',
        'Then go through the call step by step and ask at each step what has to happen if the signal aborts right there.',
        'At the end, note what each step has started or added, and when it has to go away again.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-four-pull-requests-review-orders',
    questionId: 'react-four-pull-requests-review',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['each show the right order']),
    buildHint: (snapshot) => ({
      ruleId: 'react-four-pull-requests-review-orders',
      title: 'Read the list again after every step',
      why: buildProgressAwareWhy(snapshot, 'This check changes the order several times and borrows two tools on the way. After each step it reads the rows again.'),
      actions: [
        'Do the same in the preview, and compare every row with the expected behavior on the page.',
        'Name the place where the list is kept, and find every line that can change it.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-four-pull-requests-review-labels',
    questionId: 'react-four-pull-requests-review',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['on the shelf and no others', 'ticking the box']),
    buildHint: (snapshot) => ({
      ruleId: 'react-four-pull-requests-review-labels',
      title: 'Look at one row of each label',
      why: buildProgressAwareWhy(snapshot, 'These checks count the buttons that work, borrow tools and click in other rows. They also read the list with the box ticked and without it.'),
      actions: [
        'In the preview, find one row of each of the four labels. Look at the whole row, first without the box and then with it.',
        'Search the code for status, and list every place that decides something from it.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-four-pull-requests-review-default',
    questionId: 'react-four-pull-requests-review',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-four-pull-requests-review-default',
      title: 'Start from your four verdicts',
      why: buildProgressAwareWhy(snapshot, 'The checks read the page with all four pull requests merged, so they fail until the code matches the expected behavior on the page.'),
      actions: [
        'Take one pull request that you blocked, and write down the case that goes wrong before you change a line.',
        'Try that case in the preview, repair it, and run the checks again.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-feed-card-grid-wide',
    questionId: 'react-feed-card-grid',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['three columns, two rows']),
    buildHint: (snapshot) => ({
      ruleId: 'react-feed-card-grid-wide',
      title: 'Measure the cards on a wide page',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 1280 px wide with texts that are longer than the given ones. It counts the columns and rows, and compares where the cards in a row start and end.'),
      actions: [
        'Make the preview as wide as you can, and count the columns and the rows.',
        'Make one text in the given data five times as long. See whether the cards beside it follow, and whether the text stays in its card.',
        'Inspect the element with the class card: is it as high as its row, or is only something around it?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feed-card-grid-phone',
    questionId: 'react-feed-card-grid',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['On a phone']),
    buildHint: (snapshot) => ({
      ruleId: 'react-feed-card-grid-phone',
      title: 'Look at the page as a phone shows it',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 375 px wide, counts the columns, and looks for anything that is wider than the page.'),
      actions: [
        'Make the preview as narrow as you can, and count the columns.',
        'If the page scrolls sideways, find the first element that sticks out, and which of your widths it follows.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feed-card-grid-waiting',
    questionId: 'react-feed-card-grid',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['one request at the start']),
    buildHint: (snapshot) => ({
      ruleId: 'react-feed-card-grid-waiting',
      title: 'Follow the first request',
      why: buildProgressAwareWhy(snapshot, 'This check reads the page before the first answer, right after the failure, and again a second later. It looks for the messages and for cards, counts the requests, and checks that a screen reader announces the failure.'),
      actions: [
        'Run the preview again and write down what the page shows from the start until the failure.',
        'Look at the line that counts the requests, right after the failure and some seconds later.',
        'Inspect the elements around the message after the failure: what tells a screen reader that its text is new?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feed-card-grid-cards',
    questionId: 'react-feed-card-grid',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['each with its whole text, its id and its time']),
    buildHint: (snapshot) => ({
      ruleId: 'react-feed-card-grid-cards',
      title: 'Read one card after the other',
      why: buildProgressAwareWhy(snapshot, 'This check reads six cards in order: the text, the id, the shown time and the dateTime of the time element. The server sends other sightings here, two of them with very long texts.'),
      actions: [
        'Bring the cards on the screen and compare the first one with the example under Expected behavior.',
        'Find two sightings from the same day. Does the later one come first?',
        'Inspect a time element in the browser, and compare its text and its dateTime with createdAt.',
        'Make one text in the given data five times as long. Can you read all of it without scrolling inside the card?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feed-card-grid-try-again',
    questionId: 'react-feed-card-grid',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['sends one more request']),
    buildHint: (snapshot) => ({
      ruleId: 'react-feed-card-grid-try-again',
      title: 'Follow one click on Try again',
      why: buildProgressAwareWhy(snapshot, 'This check lets two requests fail. It clicks Try again after each failure, reads the page while the next request runs, and reads it again when the cards are there.'),
      actions: [
        'Click Try again and look at the page before the answer comes: which messages are there, which are not, and what tells a screen reader about the new one?',
        'Set failures to 2 in src/api.ts and click Try again after each failure. Does the second one look like the first one?',
        'Compare the messages and the number of requests before a click, right after it and when the cards are there.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-feed-card-grid-default',
    questionId: 'react-feed-card-grid',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-feed-card-grid-default',
      title: 'Start with the local cards',
      why: buildProgressAwareWhy(snapshot, 'The checks look for elements with the classes card and card-text. The two layout checks can already pass with the local sightings; the other three need the server.'),
      actions: [
        'Finish step 1 first: six cards in the preview, then the layout.',
        'Then go on to step 2, and run the preview again to see the first request fail.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-festival-ledger-four-levels-level-1',
    questionId: 'js-festival-ledger-four-levels',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['level 1: ']),
    buildHint: (snapshot) => ({
      ruleId: 'js-festival-ledger-four-levels-level-1',
      title: 'Start with level 1: the later levels are built on it',
      why: buildProgressAwareWhy(snapshot, 'A test of level 1 fails. These tests open wristbands, move money, make calls that must be refused, and look at the balance after each step.'),
      actions: [
        'Ask for the balance before and after a refused call, and use the same id again afterwards.',
        'Compare the exact value each call returns with the page: true, false, null or a number.',
        'Try an amount equal to the balance, one above it, the id constructor, and two ledgers next to each other.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-festival-ledger-four-levels-level-2',
    questionId: 'js-festival-ledger-four-levels',
    priority: 95,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['level 2: ']),
    buildHint: (snapshot) => ({
      ruleId: 'js-festival-ledger-four-levels-level-2',
      title: 'Level 2: compare the ranking with one you work out by hand',
      why: buildProgressAwareWhy(snapshot, 'A test of level 2 fails. Three things can be wrong: the numbers, the order, or which wristbands are in the list.'),
      actions: [
        'Write down the activity of each wristband after every call, refused calls included, and compare it with the numbers you return.',
        'Rank activities with a different number of digits, such as 90 and 105.',
        'Open three wristbands in an order that is not alphabetical, give them equal activity, and ask for two.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-festival-ledger-four-levels-level-3',
    questionId: 'js-festival-ledger-four-levels',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['level 3: ']),
    buildHint: (snapshot) => ({
      ruleId: 'js-festival-ledger-four-levels-level-3',
      title: 'Level 3: follow one gift from the offer to its end',
      why: buildProgressAwareWhy(snapshot, 'A test of level 3 fails. Take one gift and write down the balance and the activity of both wristbands before the offer, after it, after accept, and 60,000 ms after the offer.'),
      actions: [
        'Leave a gift alone and ask for the balance of the sender 59,999 ms and 60,000 ms after the offer. Make spend or offer the first call at that time as well.',
        'Accept the same gift twice, and let a third wristband try it.',
        'Look at mostActive while the gift waits, after it was accepted, and after another gift is over.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-festival-ledger-four-levels-level-4',
    questionId: 'js-festival-ledger-four-levels',
    priority: 85,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['level 4: ']),
    buildHint: (snapshot) => ({
      ruleId: 'js-festival-ledger-four-levels-level-4',
      title: 'Level 4: look at waiting gifts and at the past',
      why: buildProgressAwareWhy(snapshot, 'A test of level 4 fails. These tests combine wristbands while gifts wait, use the closed id again, and ask for balances at earlier times.'),
      actions: [
        'Combine two wristbands while one gift from the closed one and one gift to it are waiting. Then accept one of them, let the other one end, and check every balance.',
        'Ask balanceAt for the millisecond before and the exact time of each event: open, offer, accept, the end of a gift, combine.',
        'Call balance at several times, write the answers down, and ask balanceAt for the same times later. The two lists must be equal.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-festival-ledger-four-levels-default',
    questionId: 'js-festival-ledger-four-levels',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-festival-ledger-four-levels-default',
      title: 'Go level by level and make level 1 pass first',
      why: buildProgressAwareWhy(snapshot, 'Every test name starts with its level, and the tests of a level call no method of a later one.'),
      actions: [
        'Read all four levels first, then decide what level 1 stores for each wristband.',
        'Write open, add, spend and balance, run the tests, and look only at the names that start with Level 1.',
        'Go on to the next level when all tests of the level before it pass.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-promisify-kind',
    questionId: 'js-promisify',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['true or left out', 'arguments alone', 'follows the promise']),
    buildHint: (snapshot) => ({
      ruleId: 'js-promisify-kind',
      title: 'Check which kind of function your code sees',
      why: buildProgressAwareWhy(snapshot, 'These checks pass the option in every allowed way. For a plain function they read what it receives and what becomes of its result.'),
      actions: [
        'Call promisify without options, with an empty object and with takesCallback true. Log which kind your code sees each time.',
        'Promisify a plain function that logs everything it receives, and compare this with the arguments of the call.',
        'Try a plain function that returns 0, one that returns nothing, and an async function that throws.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-promisify-callback',
    questionId: 'js-promisify',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['to its callback', 'every argument', 'first one is falsy', 'gets as its error']),
    buildHint: (snapshot) => ({
      ruleId: 'js-promisify-callback',
      title: 'Compare what goes in with what comes out',
      why: buildProgressAwareWhy(snapshot, 'These checks record what fn receives. Then they call the callback with different values and read how the promise settles.'),
      actions: [
        'Log what fn receives for a call without arguments, with one argument, and with six arguments that include undefined.',
        'Call the callback without arguments, with null and 0, and with a string as the error. Write down what should happen in each case and compare it with what your promise does.',
        'Let fn return a number before it calls the callback, and see which of the two values the promise resolves with.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-promisify-outcome',
    questionId: 'js-promisify',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['an error that fn throws', 'first outcome']),
    buildHint: (snapshot) => ({
      ruleId: 'js-promisify-outcome',
      title: 'Follow a throw from fn to the caller',
      why: buildProgressAwareWhy(snapshot, 'In these checks fn throws before it has called the callback or after it, or it calls the callback twice.'),
      actions: [
        'Let fn throw in its first line, once for each kind of function. Find out whether your call throws, the promise rejects, or the promise stays pending.',
        'Let fn call the callback and throw in the next line. Find the line of your code that decides how the promise settles, and check whether a later line can change it.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-promisify-calls',
    questionId: 'js-promisify',
    priority: 85,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['its own result', 'once per call']),
    buildHint: (snapshot) => ({
      ruleId: 'js-promisify-calls',
      title: 'Look at when fn runs and what calls share',
      why: buildProgressAwareWhy(snapshot, 'One check counts the runs of fn before a call, when the call returns and after a second call. The other starts three calls and finishes them in another order.'),
      actions: [
        'Log a line inside fn and one right after the call, and check which comes first.',
        'Note where your code keeps the promise and the functions that settle it, and which of these places a second call would use too.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-promisify-this',
    questionId: 'js-promisify',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['the this of the call']),
    buildHint: (snapshot) => ({
      ruleId: 'js-promisify-this',
      title: 'Compare this in both functions',
      why: buildProgressAwareWhy(snapshot, 'This check stores one promisified function on two objects and calls it on each of them.'),
      actions: [
        'Store your new function on an object, call it there, and log this inside the new function and inside fn.',
        'Where the two differ, look at what stands between them. Do this for both kinds of function.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-promisify-input',
    questionId: 'js-promisify',
    priority: 75,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['is not a function']),
    buildHint: (snapshot) => ({
      ruleId: 'js-promisify-input',
      title: 'Look at the moment of the exception',
      why: buildProgressAwareWhy(snapshot, 'This check passes values that are not functions to promisify and never calls what it returns.'),
      actions: [
        'Write a line that contains only the call of promisify with a string, and see what this line does.',
        'Try undefined, a number and an empty object too, and look at the type of the error.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-promisify-default',
    questionId: 'js-promisify',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-promisify-default',
      title: 'Begin with one argument and a callback',
      why: buildProgressAwareWhy(snapshot, 'The callback half works on its own, so you can write and test it before the plain functions.'),
      actions: [
        'Get a function with one argument and a callback to work first, with one result and one error.',
        'Go on with other numbers of arguments, then with plain functions.',
        'At the end, go through the task line by line and ask what your code does when fn throws.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-wide',
    questionId: 'react-landing-page-design-spec',
    priority: 130,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['as the design says on a wide page']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-wide',
      title: 'Measure the wide layout',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 1680 px wide with other texts, and the text of one card is very long. It measures where the hero, the strip, the cards and the numbers start, how wide they are, how high the three cards are, and where they end.'),
      actions: [
        'Make the preview at least 1440 px wide; the dark bar says how wide it is. Then compare the edges of your content with those of the header.',
        'Look at the hero. Do the picture and the text stand beside each other, or does one of them start below the other?',
        'Inspect the hero, a card and a number in the browser, and compare their widths and the spaces between them with the design.',
        'Make one card text in `src/content.ts` twenty times as long, so that it is longer than your screen is high. Look at the cards beside it and at the end of the long text.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-1440',
    questionId: 'react-landing-page-design-spec',
    priority: 128,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A page exactly 1440 px wide']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-1440',
      title: 'Look at the page at exactly 1440 px',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out exactly 1440 px wide, the first width with the wide layout. It measures where the hero, the cards and the numbers start and how wide they are.'),
      actions: [
        'Make the preview exactly 1440 px wide; the dark bar says how wide it is. Is the picture on the left and the text beside it, and are there three columns?',
        'Make the preview slowly wider and narrower. At which width does your layout change?',
        'Compare the left edges of the picture and the text with the two numbers that the page gives for 1440 px.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-phone',
    questionId: 'react-landing-page-design-spec',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['On a phone']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-phone',
      title: 'Look at the page as a phone shows it',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 375 px wide, with a very long text in one card. It reads the order of the parts and the spaces that the design names for a phone, and it looks for anything that is wider than the page.'),
      actions: [
        'Make the preview 375 px wide, and read the page from top to bottom. Is the order the one of the design?',
        'Measure the space in the hero and the space between two cards. The design has other numbers for a phone than for a wide page.',
        'If the page scrolls sideways, find the first element that sticks out on the right.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-320',
    questionId: 'react-landing-page-design-spec',
    priority: 118,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['On a page 320 px wide']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-320',
      title: 'Make the phone narrower',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 320 px wide. It looks for anything that is wider than the page, and then it measures the hero, a card and a number.'),
      actions: [
        'Make the preview 320 px wide. If the page scrolls sideways, find the first element that sticks out on the right.',
        'Measure the space on the left and on the right of a card at 375 px and at 320 px. The design has one number for both.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-1000',
    questionId: 'react-landing-page-design-spec',
    priority: 116,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Between the two layouts']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-1000',
      title: 'Look at a page between a phone and a wide screen',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 1000 px wide. The columns are your choice there, so it looks only at the two sides: no part of the hero, no card and no number may come closer than 20 px to the edge of the page.'),
      actions: [
        'Make the preview 1000 px wide and compare the content with the header. Do both start and end at the same place?',
        'Make the preview slowly narrower, from 1200 px down to 376 px. At which width does the space on the sides change?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-strip',
    questionId: 'react-landing-page-design-spec',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['The partner strip']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-strip',
      title: 'Look at the strip second by second',
      why: buildProgressAwareWhy(snapshot, 'This check uses three partners on a page 2000 px wide. It stops the strip, measures the names at 0 seconds and shortly before the first and the second round end, and looks whether the strip still moves after many rounds. Then it goes back to second 5, starts the strip and stops it again.'),
      actions: [
        'Take three partners out of `src/content.ts`, pause the strip, and show it at second 0, 14.5 and 15 with the field in the dark bar. Second 0 and second 15 should look the same, and at 14.5 the strip should be full up to its right edge.',
        'Watch the strip for two rounds, which take 30 seconds with three partners. Do the names always move to the left, and is there no scroll bar below them?',
        'Read the word after `Strip` in the dark bar before and after a click on the button. It should change between `moving` and `paused`, and the names should stay where they are.',
        'Inspect the names in the browser. How many times would a screen reader read each one?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-strip-seven',
    questionId: 'react-landing-page-design-spec',
    priority: 105,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['With seven partners']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-strip-seven',
      title: 'Add one partner',
      why: buildProgressAwareWhy(snapshot, 'This check uses seven partners on a page 1000 px wide. It stops the strip, and measures the names at 0 seconds and shortly before the first round ends.'),
      actions: [
        'Add one partner in `src/content.ts`, pause the strip, and show it at second 0, 34.5 and 35 with the field in the dark bar. Second 35 should look like second 0, and at 34.5 the strip should be full up to its right edge.',
        'Do the same with three partners and with six. After how many seconds does each strip look as it did at the start?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-numbers',
    questionId: 'react-landing-page-design-spec',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['The numbers wait']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-numbers',
      title: 'Scroll away in the middle of the count',
      why: buildProgressAwareWhy(snapshot, 'This check reads the numbers before they are on the screen, about one second after they come on it, when the count has to be over, and after scrolling away and back. At the end it starts the page again while the numbers are on the screen. It uses other values than your page.'),
      actions: [
        'Tick `Less motion` in the dark bar and remove the tick, which starts the page again. Wait three seconds at the top, and then scroll down to the numbers. Do they start at `0`?',
        'Scroll away while they count, wait three seconds and come back. Are they complete, and do they stand still?',
        'Watch the commas, the unit and the decimals while the numbers change, and not only at the end.',
        'Scroll down to the numbers, tick `Less motion` there and remove the tick. The page starts again with the numbers on the screen. Do they count?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-less-motion',
    questionId: 'react-landing-page-design-spec',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['With less motion the strip']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-less-motion',
      title: 'Read the page with less motion',
      why: buildProgressAwareWhy(snapshot, 'This check starts the page with less motion and with other numbers. It reads the numbers before they are on the screen, looks at the strip, clicks `Play partners`, and reads the numbers again after a scroll down to them.'),
      actions: [
        'Tick `Less motion` in the dark bar, and look for the numbers in the inspector before you scroll to them. What do they say?',
        'Scroll down to them. Do they stand still, or do they start to count?',
        'Read the word after `Strip` in the dark bar, and see whether the button still starts the strip.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-film',
    questionId: 'react-landing-page-design-spec',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['The film opens']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-film',
      title: 'Open the film twice',
      why: buildProgressAwareWhy(snapshot, 'This check opens the film, clicks the sound button several times, and closes the film with the sound on, first with `Close` and then with Escape. After each of them it opens the film again and reads what the player was told.'),
      actions: [
        'Open the film. Does it move, and does the line under it say that the sound is off?',
        'Compare the text of the button with that line after every click.',
        'Turn the sound on, close the film and open it again, once with `Close` and once with Escape. What does the line say now?',
        'Inspect the dialog while the film is open. How does a screen reader learn that it must not read the page behind it?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-film-close',
    questionId: 'react-landing-page-design-spec',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Escape and Close']),
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-film-close',
      title: 'Use the film with the keyboard only',
      why: buildProgressAwareWhy(snapshot, 'This check opens the film and presses Escape at once. Then it opens the film again and clicks `Close`. After each of them it looks for a player on the page and reads where the focus is.'),
      actions: [
        'Reach `Watch the film` with the Tab key, open it with Enter and press Escape at once. Press Enter once more: does the film open again?',
        'Do the same with `Close` instead of Escape. Each of the two ways can fail on its own.',
        'Search the page in the browser for `film-player` before you open the film and after you close it.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-landing-page-design-spec-default',
    questionId: 'react-landing-page-design-spec',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-landing-page-design-spec-default',
      title: 'Start with what does not move',
      why: buildProgressAwareWhy(snapshot, 'The checks find the parts of the page by their class names, such as `hero-text` and `card`. The layout checks need no motion and no film.'),
      actions: [
        'Put every text from `src/content.ts` on the page first, with the class names of the design.',
        'Then do the phone layout and the wide layout, and run the checks for the first time.',
        'Add the strip, the counting and the film one after another.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-floor-plan-editor-cells',
    questionId: 'react-floor-plan-editor',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Draws every open cell of both plans']),
    buildHint: (snapshot) => ({
      ruleId: 'react-floor-plan-editor-cells',
      title: 'Compare the plan on the page with src/plans.ts',
      why: buildProgressAwareWhy(snapshot, 'This check shows the March plan on a wide page. It counts the buttons, reads the names of seven open cells from the first to the last, looks for a button in the place of a wall, and compares the places of some cells, first without devices and then with a row full of them. After that it shows the June plan and compares places again.'),
      actions: [
        'Inspect the first and the last cell of the third row in the browser. Compare their names with the row and the column you see.',
        'Count the buttons in the fourth row, and compare it with the same row in src/plans.ts.',
        'Make the preview as wide as you can. Does the first open cell of the first row stand above the third cell of the third row, also when you fill the third row with devices?',
        'Compare one name character by character with the example on the page.',
        'Click `Show the June plan`. Count the buttons in the fourth row, and look whether the cells still stand under each other.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-floor-plan-editor-place',
    questionId: 'react-floor-plan-editor',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Places the chosen device']),
    buildHint: (snapshot) => ({
      ruleId: 'react-floor-plan-editor-place',
      title: 'Follow one cell through several clicks',
      why: buildProgressAwareWhy(snapshot, 'This check places devices of every type and direction, and removes some of them while another device is chosen. It reads the lists, the names and the marks in between.'),
      actions: [
        'Place a lamp, then choose another type and another direction. Do the lists show your choice, and do the mark and the name of the lamp still say the same?',
        'Click the mark of a device while another type is chosen. What does the cell show after the first click, and what after the second one?',
        'Place devices in the first and the last column of several rows. Does each click change one cell and no other?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-floor-plan-editor-counts',
    questionId: 'react-floor-plan-editor',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Counts the devices in total']),
    buildHint: (snapshot) => ({
      ruleId: 'react-floor-plan-editor-counts',
      title: 'Read the summary after each click',
      why: buildProgressAwareWhy(snapshot, 'This check reads the summary before the first click, and again after devices are placed, chosen and removed.'),
      actions: [
        'Place two speakers and remove one. After each click, compare the numbers with what you see on the plan.',
        'Compare the words, the commas and the order with the form on the page.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-floor-plan-editor-save-load',
    questionId: 'react-floor-plan-editor',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Loads the saved layout in place']),
    buildHint: (snapshot) => ({
      ruleId: 'react-floor-plan-editor-save-load',
      title: 'Compare the plan at the save with the plan after the load',
      why: buildProgressAwareWhy(snapshot, 'This check loads before the first save. Then it saves three layouts one after another, the last one empty, changes the devices after each save, and loads. After the first load of a saved layout it places a device without a new choice, and before the second one it reopens the editor.'),
      actions: [
        'Run the preview again, place one device and click Load layout before you save anything. Then save a plan without devices, place one, and load.',
        'Save devices of every type and every direction, and read the stored text under the editor. Does it say everything that you see on the plan, and can each part of it mean only one thing?',
        'After a save, place and remove a few devices, click Reopen the editor and then Load layout. Compare every cell with the plan at the time of the save.',
        'Choose a device and a direction, load a layout, and click an empty cell. Is the new device the one you chose?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-floor-plan-editor-other-plan',
    questionId: 'react-floor-plan-editor',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Leaves out the devices whose cells']),
    buildHint: (snapshot) => ({
      ruleId: 'react-floor-plan-editor-other-plan',
      title: 'Follow one device through a change of the plan',
      why: buildProgressAwareWhy(snapshot, 'This check places devices on cells that are walls in June, goes to the June plan and back, saves in June and loads in March. At the end it removes a device on the June plan while two others are left out. After each step it reads the walls, the devices and the summary.'),
      actions: [
        'Place a device in row 2, column 8. Go to the June plan and back, and compare the plan and the summary at each step.',
        'Follow this device through your code: where is it while the June plan has a wall in its place?',
        'On the June plan, place a device in row 4, column 5 and save. Go to the March plan, change something, and load. Which walls, which devices and which numbers do you expect?',
        'Remove a device on the June plan while others are left out. Is it the device you clicked, and are the others back on the March plan?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-floor-plan-editor-phone',
    questionId: 'react-floor-plan-editor',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['On a page 320 px wide']),
    buildHint: (snapshot) => ({
      ruleId: 'react-floor-plan-editor-phone',
      title: 'Look at the plan as a phone shows it',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 320 px wide, first without devices, then with one, and then with a whole row of them. It measures every column and every row, and at the end some cells of the June plan.'),
      actions: [
        'Make the preview as narrow as you can, and fill the third row with devices. Does the page scroll sideways, or a part of it?',
        'Look at the first open cell of the first row. Does it stand above the third column of the third row?',
        'Inspect a cell in the last column, and read its width and its height.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-floor-plan-editor-default',
    questionId: 'react-floor-plan-editor',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-floor-plan-editor-default',
      title: 'Start with the empty plan',
      why: buildProgressAwareWhy(snapshot, 'Every check looks for the open cells first. It finds a cell by the start of its aria-label, such as Row 1, column 3.'),
      actions: [
        'Draw the March plan first, with a name for every open cell and with the walls in their places.',
        'Then follow the requirements from top to bottom, and run the checks after each of them.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-shuffle-and-deal-cards-deal',
    questionId: 'react-shuffle-and-deal-cards',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Builds each deck suit by suit']),
    buildHint: (snapshot) => ({
      ruleId: 'react-shuffle-and-deal-cards-deal',
      title: 'Compare the first hands with the given lists',
      why: buildProgressAwareWhy(snapshot, 'This check deals three hands at table 1 and two at table 3, without a shuffle. After each deal it reads the names under the hand, the text of every card and the next card.'),
      actions: [
        'Run the preview again and deal twice at table 1. Which card does the second hand start with, and does each card on the table stand in the same place in the line of names?',
        'Deal at table 3. src/App.tsx says which suits and ranks its deck has. Which card has to come first, and how many cards does the deck have?',
        'Look at an ace, a 10 and a king. Does each of them show its whole rank and the symbol of its suit?',
        'Compare the line with the next card with the examples on the page, before the first deal and after it.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-shuffle-and-deal-cards-look',
    questionId: 'react-shuffle-and-deal-cards',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['On a page 320 px wide']),
    buildHint: (snapshot) => ({
      ruleId: 'react-shuffle-and-deal-cards-look',
      title: 'Look at the cards on a narrow page',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 320 px wide and deals three hands at table 1 and one at table 2. Then it measures every card, reads its text colour, and looks whether something scrolls sideways.'),
      actions: [
        'Make the preview as narrow as you can and deal at table 2. Can you scroll the page or the hand sideways?',
        'Inspect the first and the last card of a hand. How wide and how high is each of them with its border?',
        'Deal three times at table 1. The last two of the five cards are hearts. Which cards are red on your page?',
        'Read the computed color of the card element itself, and not of the rank or the symbol inside it.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-shuffle-and-deal-cards-shuffle',
    questionId: 'react-shuffle-and-deal-cards',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Shuffle clears the hand']),
    buildHint: (snapshot) => ({
      ruleId: 'react-shuffle-and-deal-cards-shuffle',
      title: 'Follow the cards through several shuffles',
      why: buildProgressAwareWhy(snapshot, 'This check shuffles table 1 three times. After the first shuffle it deals seven hands and looks for cards that still follow each other as in a new deck. At table 2 it deals the whole deck as one hand after each of eleven shuffles, looks for every card, and reads the counts under the hand.'),
      actions: [
        'Deal once at table 1 and shuffle. What do the hand, the names and the next card say now?',
        'After a shuffle, deal on at table 1 until the deck ends. Is there a part of the deck where the cards still follow each other as in a new one?',
        'Shuffle and deal at table 2 about ten times. Is each of the eight cards there once every time? Do the counts of different hands, first cards and last cards go up?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-shuffle-and-deal-cards-hand-size',
    questionId: 'react-shuffle-and-deal-cards',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A new hand size counts']),
    buildHint: (snapshot) => ({
      ruleId: 'react-shuffle-and-deal-cards-hand-size',
      title: 'Change the hand size between two deals',
      why: buildProgressAwareWhy(snapshot, 'This check deals two cards at table 3, then four, then one. It reads the hand and the next card after every new size and after every deal.'),
      actions: [
        'Choose 2 cards per hand, deal, and choose 4. Has anything on the table changed before you deal again?',
        'Now deal. The line said which card comes next. Does the hand start with it?',
        'Deal hands of 2, 4 and 1 cards. After each deal, compare the next card on the page with the number of cards dealt so far.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-shuffle-and-deal-cards-tables',
    questionId: 'react-shuffle-and-deal-cards',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['What happens at one table']),
    buildHint: (snapshot) => ({
      ruleId: 'react-shuffle-and-deal-cards-tables',
      title: 'Watch the tables that you do not touch',
      why: buildProgressAwareWhy(snapshot, 'This check shuffles table 2 and deals at table 3, which was never shuffled. Then it shuffles tables 1 and 2 and deals on. At the end it changes the hand size of table 3 and looks at the hand of table 1.'),
      actions: [
        'Run the preview again, shuffle table 2 and deal at table 3. Which three cards do you expect there?',
        'Shuffle table 1, deal there, and change the hand size of table 3 a few times. Does the hand of table 1 stay the same?',
        'Look at what src/App.tsx gives to tables 2 and 3, and follow it through your code.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-shuffle-and-deal-cards-end',
    questionId: 'react-shuffle-and-deal-cards',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['When the deck runs out']),
    buildHint: (snapshot) => ({
      ruleId: 'react-shuffle-and-deal-cards-end',
      title: 'Deal past the last card',
      why: buildProgressAwareWhy(snapshot, 'This check deals twelve hands at table 1. It shuffles table 2 and deals its whole deck twice. Then it shuffles table 3 and deals there until its eight cards have come round several times.'),
      actions: [
        'Deal eleven times at table 1 and compare the hand with the example on the page. Deal once more: which card has to come first?',
        'Shuffle table 2 and deal twice. Every hand there ends with the last card of the deck. Is the second hand the same as the first one, and what is the next card after each deal?',
        'Shuffle table 3 and deal twelve times. Does the number of different hands stop at 8?',
        'Shuffle table 3, deal once, choose 8 cards per hand and deal again. Is each of the eight cards there once?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-shuffle-and-deal-cards-default',
    questionId: 'react-shuffle-and-deal-cards',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-shuffle-and-deal-cards-default',
      title: 'Start with one hand at table 1',
      why: buildProgressAwareWhy(snapshot, 'Every check deals or shuffles first. Then it finds the cards by the class card and reads the names in the line under the hand.'),
      actions: [
        'Build the deck and deal one hand at table 1 first, so that five cards and their names are on the page.',
        'Then follow the requirements from top to bottom, and run the checks after each of them.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-fill-list-from-two-sources-order',
    questionId: 'js-fill-list-from-two-sources',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['followed stations first', 'exactly count']),
    buildHint: (snapshot) => ({
      ruleId: 'js-fill-list-from-two-sources-order',
      title: 'Compare the row with the two lists',
      why: buildProgressAwareWhy(snapshot, 'These checks compare the ids in the row, one after the other, with the ids that should be there.'),
      actions: [
        'Take the numbers of the failing line and write the expected row on paper. Then log your row and find the first place where the two differ.',
        'Log the row once after the followed stations and once at the end.',
        'Try a user who follows no station, one who follows exactly enough, and one who follows too many.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-fill-list-from-two-sources-double-entries',
    questionId: 'js-fill-list-from-two-sources',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['both lists', 'one list holds it twice', 'first entry of an id']),
    buildHint: (snapshot) => ({
      ruleId: 'js-fill-list-from-two-sources-double-entries',
      title: 'Follow a double entry through your code',
      why: buildProgressAwareWhy(snapshot, 'In these checks a station appears twice: once in each list, or twice in the same list, with one name or with two.'),
      actions: [
        'Find the line that decides whether a station goes into the row. Log what it compares, for the first entry and for the second one.',
        'Try a station that only the popular list holds twice, then one that only the followed list holds twice.',
        'Give the two entries different names and see which name ends up in the row.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-fill-list-from-two-sources-requests',
    questionId: 'js-fill-list-from-two-sources',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['each request once', 'without another request', 'leaves a place free']),
    buildHint: (snapshot) => ({
      ruleId: 'js-fill-list-from-two-sources-requests',
      title: 'Write down which requests your code sends',
      why: buildProgressAwareWhy(snapshot, 'These checks note every request and its argument, or they read a row whose followed list holds a station twice.'),
      actions: [
        'Log the name and the argument of every request. Do this for a row that the followed stations fill and for one that they do not fill.',
        'Go to the line that decides about the next request, and log the numbers that it compares.',
        'Do the same with a followed list that holds one station twice.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-fill-list-from-two-sources-too-few',
    questionId: 'js-fill-list-from-two-sources',
    priority: 85,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['too few different', 'wanted and found']),
    buildHint: (snapshot) => ({
      ruleId: 'js-fill-list-from-two-sources-too-few',
      title: 'Look at the error as the start page sees it',
      why: buildProgressAwareWhy(snapshot, 'These checks ask for more stations than there are. They read how the promise settles, the class of the error, its name and its two numbers.'),
      actions: [
        'Ask for five stations when there are two. Log whether the promise resolves or rejects, and with what.',
        'Log the name of the error, and test it with instanceof, once with Error and once with your class.',
        'Count the different stations of a failing case by hand, and compare this number with the two numbers in your error.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-fill-list-from-two-sources-failed-request',
    questionId: 'js-fill-list-from-two-sources',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['failed request']),
    buildHint: (snapshot) => ({
      ruleId: 'js-fill-list-from-two-sources-failed-request',
      title: 'Let one request fail at a time',
      why: buildProgressAwareWhy(snapshot, 'In this check one of the three requests rejects. The check counts how often that request was sent and looks at the value that reaches the caller.'),
      actions: [
        'Make each of the three requests reject in turn, and log what the caller gets.',
        'Go through your code and look for every place where a rejection is caught, replaced or lost.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-fill-list-from-two-sources-arrays',
    questionId: 'js-fill-list-from-two-sources',
    priority: 75,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['changes neither']),
    buildHint: (snapshot) => ({
      ruleId: 'js-fill-list-from-two-sources-arrays',
      title: 'Compare the lists before and after the call',
      why: buildProgressAwareWhy(snapshot, 'This check fills a row. Then it compares the two lists that the api returned, and every station in them, with what they were before.'),
      actions: [
        'Log both lists before the call and after it, and note what is different.',
        'Look up each array method that your code calls on one of these lists, and check whether it returns something new or changes the array itself.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-fill-list-from-two-sources-default',
    questionId: 'js-fill-list-from-two-sources',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-fill-list-from-two-sources-default',
      title: 'Begin with a row that both lists fill',
      why: buildProgressAwareWhy(snapshot, 'The order of the row does not need the other rules, so you can write and test it first.'),
      actions: [
        'Get a row right for a user who follows two stations and needs two more.',
        'Go on with long lists and with double entries. Then write the error class.',
        'At the end, read the task line by line and ask for each line which request your code sends and when.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'css-center-div-unknown-size-tall',
    questionId: 'css-center-div-unknown-size',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['taller than its board']),
    buildHint: (snapshot) => ({
      ruleId: 'css-center-div-unknown-size-tall',
      title: 'Look at both ends of the message that does not fit',
      why: buildProgressAwareWhy(snapshot, 'These checks read board 3 in a narrow window and in a wide one, before and after scrolling. The message has to start at the top edge of the board and stand in the middle across, and its last line has to be reachable. In the narrow window, board 2 is made as low as board 3. It has to scroll too, and its message has to start at the top edge.'),
      actions: [
        'Compare the top of the message with the top edge of board 3. When the message starts above the board, nobody can scroll to its first line.',
        'Ask what your rules do when the message leaves no free space: does half of the missing space go above the board?',
        'Scroll to the end. The board has to scroll, not the message, and the last line has to be inside the board.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-center-div-unknown-size-size',
    questionId: 'css-center-div-unknown-size',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['as large as its text needs']),
    buildHint: (snapshot) => ({
      ruleId: 'css-center-div-unknown-size-size',
      title: 'Let the text decide how large the message is',
      why: buildProgressAwareWhy(snapshot, 'These checks read the size of the messages in a window 1024 pixels wide and in one 375 pixels wide: the short one stays small, and the long ones stop at 80% of their board. In the wide window, message 1 also gets a shorter and a longer text.'),
      actions: [
        'Look at the dark box of message 1. It has to end shortly after its text, on every side. Then change this text in the inspector of the browser. Does the box change with it?',
        'A limit is not a size. The 80% counts for a long text only, and a short text never gets there.',
        'Check what your 80% is taken from. Board 3 is narrower than the others, so its message is narrower too.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-center-div-unknown-size-middle',
    questionId: 'css-center-div-unknown-size',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['in the middle']),
    buildHint: (snapshot) => ({
      ruleId: 'css-center-div-unknown-size-middle',
      title: 'Find the rule that knows one text or one window',
      why: buildProgressAwareWhy(snapshot, 'These checks compare the space on all four sides of messages 1 and 2, in a wide window, in a narrow one and on a low board. In the wide window, message 1 also gets a shorter and a longer text.'),
      actions: [
        'Find out which direction is wrong, across or down, and which of your rules is responsible for it.',
        'When only one window, one board or one text is right, look for a number that you measured, or for a rule that names one board.',
        'Change the text of message 1 in the inspector of the browser. Is the box still in the middle when it is smaller or larger?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'css-center-div-unknown-size-default',
    questionId: 'css-center-div-unknown-size',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'css-center-div-unknown-size-default',
      title: 'Start with the short message on board 1',
      why: buildProgressAwareWhy(snapshot, 'Without your rules, every message is as wide as its board and stands at the top. A box that fills its board leaves no space to share on its sides.'),
      actions: [
        'Get message 1 as small as its text first, and then into the middle, across and down.',
        'Use no number for the size of a message or of a board, and no rule that names one board.',
        'Then make the window narrow for message 2, and scroll board 3 from its first line to its last one.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-chat-rooms-join',
    questionId: 'react-chat-rooms',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Joins with a name']),
    buildHint: (snapshot) => ({
      ruleId: 'react-chat-rooms-join',
      title: 'Compare two rooms with what the server knows',
      why: buildProgressAwareWhy(snapshot, 'This check tries a name of spaces, and then joins with spaces around a name. It reads the buttons, the heading, the people and the messages of the first room, and after a click those of Tool shed.'),
      actions: [
        'Join as Cleo, with a space before and after the name. Compare the line with the people with the example on the page, character by character.',
        'Open Tool shed. Compare its people and its messages with src/garden.ts: who is in the room, in which order, and who has written?',
        'Inspect the buttons in the browser. What does aria-current say on each of them, before and after a click?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-chat-rooms-change',
    questionId: 'react-chat-rooms',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Shows the room that was opened last']),
    buildHint: (snapshot) => ({
      ruleId: 'react-chat-rooms-change',
      title: 'Open a room and leave it before it has loaded',
      why: buildProgressAwareWhy(snapshot, 'This check opens Compost while the first room is loading, and Watering while Compost is loading. Then it clicks Watering once more, sends a message there, opens Tool shed for a moment, and goes back to Compost. After each step it reads the heading, the people and the messages, also while a room is still loading.'),
      actions: [
        'Click Compost, and Watering right after it. Watch the heading, the people and the messages until the line under the chat says 0.',
        'Do the same the other way round: first Watering, then Compost. What does the page show when the people are in and the messages are not?',
        'Take the last answer that comes in. Which room is it about, and which room is open at that moment?',
        'Click the button of the open room. What does the page show when all answers are in?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-chat-rooms-send',
    questionId: 'react-chat-rooms',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Sends with Enter and with Send']),
    buildHint: (snapshot) => ({
      ruleId: 'react-chat-rooms-send',
      title: 'Send two messages in a row in the slow room',
      why: buildProgressAwareWhy(snapshot, 'This check sends with the button and with Enter, tries a text of spaces with both, and sends a second message before the answer to the first one. It reads the field after each step and counts the messages. At the end it opens Watering again and reads it while it is loading and after that.'),
      actions: [
        'In Compost, send two messages right after each other and type a third text. What does the field hold after each answer?',
        'Count the messages when the line under the chat says 0. Is each of the two there once, and in the right order?',
        'Open another room and come back. Does the page say that the room is loading until its people and its messages are both in? Are the messages the same as before?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-chat-rooms-on-its-way',
    questionId: 'react-chat-rooms',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Keeps a message in the room']),
    buildHint: (snapshot) => ({
      ruleId: 'react-chat-rooms-on-its-way',
      title: 'Follow one message while you change the room',
      why: buildProgressAwareWhy(snapshot, 'This check joins as Nora. It sends a message in Watering, opens another room and comes back before the answer. Then it sends one in Compost, scrolls up in another room before the answer, reads that room again after it, and goes back. At the end it opens Compost once more and sends at once, if the page allows it.'),
      actions: [
        'Send a message in Compost, click Watering right after it, and scroll up there. Does anything change in Watering until the line under the chat says 0? Then open Compost.',
        'Send a message in Watering, and click Tool shed and Watering as fast as you can. How often does the message stand there?',
        'Open Compost and send a message before its list is there, if your page allows it. How often does this message stand in the list when all answers are in?',
        'Look at your state at the moment of the answer. Which room do the messages in it belong to, and have they come in yet?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-chat-rooms-newest',
    questionId: 'react-chat-rooms',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Shows the newest message after']),
    buildHint: (snapshot) => ({
      ruleId: 'react-chat-rooms-newest',
      title: 'Watch the list while you open, scroll, type and send',
      why: buildProgressAwareWhy(snapshot, 'This check opens two rooms with twelve messages each in a window of 900 by 480 pixels. It scrolls to the first message, opens the second room, scrolls up again, types and sends. After each step it looks which message is in view.'),
      actions: [
        'Make the preview so low that the messages of a room do not fit. Does the list scroll, or the page? Can you reach the first message?',
        'Scroll to the top and type a letter. Then send the text. When does the list move, and can you read the whole new message?',
        'Scroll to the top and open another room. Where does its list start?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-chat-rooms-phone',
    questionId: 'react-chat-rooms',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['On a phone 320 px wide']),
    buildHint: (snapshot) => ({
      ruleId: 'react-chat-rooms-phone',
      title: 'Look at the chat as a phone shows it',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 320 pixels wide and 560 pixels high. It measures the buttons of the rooms and tries to scroll them sideways, opens Watering and Seed swap, measures the line with the people and the message with a file name in both, and scrolls the list to its end.'),
      actions: [
        'Make the preview as narrow as you can. Does the page scroll sideways, or the list, or the buttons of the rooms?',
        'Open Watering. It has the most people and a message with a file name. Can you read both from the first letter to the last one?',
        'Scroll the list to its end. Can you see the four rooms, the heading, the last message and the field at the same time?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-chat-rooms-default',
    questionId: 'react-chat-rooms',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-chat-rooms-default',
      title: 'Start with the name and the list of the rooms',
      why: buildProgressAwareWhy(snapshot, 'Every check joins first and then looks for the buttons of the rooms. It finds the fields and buttons by their labels, and the messages by the class message.'),
      actions: [
        'Read src/chatApi.ts. Then make the form work, and show the four rooms in its place.',
        'After that, follow the requirements from top to bottom, and run the checks after each of them.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-bottom-sheet-opens',
    questionId: 'react-bottom-sheet',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Each button opens its own sheet']),
    buildHint: (snapshot) => ({
      ruleId: 'react-bottom-sheet-opens',
      title: 'Open both sheets, one after the other',
      why: buildProgressAwareWhy(snapshot, 'This check opens the trail sheet in a window 840 px high and looks at its upper edge, its width, its name, the backdrop and the focus. Then it changes the height, switches to the weather sheet and back without closing one, and measures again.'),
      actions: [
        'Open `Weather`, which has little content. Is its upper edge on the line `1,500 m`, and does the sheet reach the bottom of the window?',
        'Open `Trail` and change its height. Go back to the button `Weather` with Shift and Tab and press Enter, then do the same with `Trail`. At which height does it come back?',
        'Inspect the sheet in the accessibility panel of the browser. Which role and which name does it have?',
        'Look at `document.activeElement` in the console right after a sheet has opened.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-bottom-sheet-follows',
    questionId: 'react-bottom-sheet',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['the upper edge keeps its distance']),
    buildHint: (snapshot) => ({
      ruleId: 'react-bottom-sheet-follows',
      title: 'Compare the orange bar with the path of the pointer',
      why: buildProgressAwareWhy(snapshot, 'This check moves the pointer from half to the top of the window, down to `1,100 m` and up again. Then it drags from full, once down and back, and once by a few pixels, held below the middle of the handle. After each of them it reads the orange bar.'),
      actions: [
        'Press the handle, move the mouse fast to the top of the window and hold it there. Where is the upper edge of the sheet?',
        'Go on to `1,100 m` without letting go. Is the handle under the pointer again?',
        'Move the pointer by a few pixels right after the press. Does the sheet move by the same few pixels, or does it jump?',
        'Do the same from full, and hold the handle near its lower edge.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-bottom-sheet-click',
    questionId: 'react-bottom-sheet',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A click or Enter on the handle']),
    buildHint: (snapshot) => ({
      ruleId: 'react-bottom-sheet-click',
      title: 'Write down every event that the handle gets',
      why: buildProgressAwareWhy(snapshot, 'This check changes the height with clicks, with a press that moves by two pixels, and with Enter. Then it drags the sheet to full twice, lets go once over the handle and once above the sheet, and uses the handle again after each drag. At the end it brings the weather sheet to full. It also measures the width of the trail sheet, at half and at full.'),
      actions: [
        'Log every pointer event and every click on the handle, with its position. Compare a press that moves by one or two pixels with a drag.',
        'Drag the sheet to full and let go over the handle. Does it stay at full?',
        'Drag again, let go above the sheet, and then press Enter. Does the first press count?',
        'Read the name of the handle after each step, and compare the height of `Weather` at full with that of `Trail`.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-bottom-sheet-closes',
    questionId: 'react-bottom-sheet',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Close, Escape and a press outside']),
    buildHint: (snapshot) => ({
      ruleId: 'react-bottom-sheet-closes',
      title: 'Watch the number behind Sheets closed',
      why: buildProgressAwareWhy(snapshot, 'This check closes the sheets with `Close`, with Escape and with a press outside, and reads `Sheets closed` and the focus after each. It also presses Escape while no sheet is open, and makes presses that begin in the sheet.'),
      actions: [
        'Press Escape before the first sheet is open and again after one was closed. Does the number stay the same?',
        'Click a line of the content, then press Escape. Does the sheet still close?',
        'Press on a line of the content, move the mouse to the map above the sheet and let go there. Do the same with the handle.',
        'After each closing, press Tab. Does the focus go on from the button that opened the sheet?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-bottom-sheet-release',
    questionId: 'react-bottom-sheet',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['When the pointer lets go']),
    buildHint: (snapshot) => ({
      ruleId: 'react-bottom-sheet-release',
      title: 'Let go over different lines of the map',
      why: buildProgressAwareWhy(snapshot, 'This check starts drags at half and at full, one of them up and back down, and lets go over the lines `1,800 m`, `1,600 m`, `1,300 m`, `1,200 m` and `1,100 m`, and a little above and below `1,700 m`. It measures the upper edge after each one, and reads `Sheets closed` and the focus when the sheet has closed.'),
      actions: [
        'Let go over each of these lines, once from half and once from full. Write down which of the three positions is nearest, and compare it with the sheet.',
        'Drag from full straight down to `1,100 m`. Is the sheet gone, and did `Sheets closed` go up by one?',
        'Does the sheet reach the right position for a moment and then leave it? Look at the events that come after the release.',
        'After a drag that closes the sheet, press Tab. Does the focus go on from the button that opened it?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-bottom-sheet-content',
    questionId: 'react-bottom-sheet',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['The content scrolls to its last line']),
    buildHint: (snapshot) => ({
      ruleId: 'react-bottom-sheet-content',
      title: 'Use the trail sheet at both heights',
      why: buildProgressAwareWhy(snapshot, 'This check clicks `Show in feet`, scrolls the trail to `Shore of Heron Lake` at half and at full, and presses on the content and on the title and moves the pointer up and down.'),
      actions: [
        'Scroll to the last line at half. Can you read `Shore of Heron Lake`, and are the handle and `Close` still there?',
        'Go to `Show in feet` with the Tab key and press Enter. Which element has the focus afterwards?',
        'Drag the sheet once by its handle. Then press on the content and move the mouse, and do the same with the title. Does the orange bar get longer?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-bottom-sheet-default',
    questionId: 'react-bottom-sheet',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-bottom-sheet-default',
      title: 'Start with a sheet that stands still',
      why: buildProgressAwareWhy(snapshot, 'Every check opens a sheet first and looks for the element with the class `sheet`, so all of them fail until it is there.'),
      actions: [
        'Draw the backdrop, the sheet with its handle, the title, `Close` and the content, and place them with the styles at the end of src/App.css.',
        'Make it stand at half, and let `Close` and the handle work with a click. Add the drag after that.',
        'Open both sheets at two heights of the preview, and compare the upper edge with the lines on the map.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-seat-picker-plan',
    questionId: 'react-seat-picker',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Draws every seat as a button']),
    buildHint: (snapshot) => ({
      ruleId: 'react-seat-picker-plan',
      title: 'Compare the plan with src/hall.ts on a narrow page',
      why: buildProgressAwareWhy(snapshot, 'This check lays the page out 320 px wide, with one booking in the storage. It counts the buttons with the class seat, reads the name of every seat in the order of the HTML, which is also the order of the Tab key, and measures every row and the seats at both of its ends, also after it has tried to scroll the plan sideways.'),
      actions: [
        'Count the seats of the first, the third and the last row, and compare them with src/hall.ts.',
        'Inspect the first and the last seat of row C. Compare their names character by character with the example on the page.',
        'Make the preview as narrow as you can. Does a row break into two lines? Does the page or the plan scroll sideways?',
        'Inspect a seat in row C on this narrow page, and read its width and its height.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-seat-picker-choose',
    questionId: 'react-seat-picker',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Chooses a free seat']),
    buildHint: (snapshot) => ({
      ruleId: 'react-seat-picker-choose',
      title: 'Follow one seat through several clicks',
      why: buildProgressAwareWhy(snapshot, 'This check enters a name first. Then it chooses seats and gives them back, first with the number 1 and then with the number 3, and clicks one more seat each time the number is reached. It never clicks Book, so at the end nothing may be booked.'),
      actions: [
        'Enter a name, leave the number at 1, click a seat, and then click another one. Which seats are chosen, what does the line under the plan say, and what stands in the list of bookings?',
        'Choose three seats for the number 3, and give back the one that you clicked second. Do the other two stay chosen?',
        'Inspect a free seat, once before the first click and once when the number is reached. Compare its aria-pressed and its disabled with the requirements.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-seat-picker-number',
    questionId: 'react-seat-picker',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Keeps the choice when the number grows']),
    buildHint: (snapshot) => ({
      ruleId: 'react-seat-picker-number',
      title: 'Write down your clicks, then change the number',
      why: buildProgressAwareWhy(snapshot, 'This check chooses seats in an order that is not the order of the hall. It makes the number larger, smaller and larger again, and reads the chosen seats after each change.'),
      actions: [
        'Choose four seats for the number 4, the last row first, and write down the order. Then choose the number 2. Which two seats should be left, and which two are?',
        'Now choose the number 5. Is a seat chosen that you have not clicked since?',
        'Give back the seat that you clicked first, choose it again, and make the number too small by one. Which seat should be given back now?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-seat-picker-book',
    questionId: 'react-seat-picker',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Books only with a name']),
    buildHint: (snapshot) => ({
      ruleId: 'react-seat-picker-book',
      title: 'Try the bookings that must be refused, then two good ones',
      why: buildProgressAwareWhy(snapshot, 'This check clicks Book with an empty form, with a name and no seat, with too few seats, and with a name of spaces, once while seats are missing and once when all of them are chosen. It also makes two bookings, and reads the list, the taken seats, the form and the message after each of them. An old message that is only hidden with a style still counts as a message.'),
      actions: [
        'Try each of these forms. Compare the message with the requirements, and look whether the click has changed the form or the list.',
        'Click seat 10 and seat 9 of row C and then a seat of row A, and book them. Compare the new line in the list with the order of the hall.',
        'After a booking, compare the name, the number, the seats, the line under the plan and the message with a page that was opened a moment ago.',
        'Click a taken seat. Does anything on the page change?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-seat-picker-save',
    questionId: 'react-seat-picker',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Starts with the stored bookings']),
    buildHint: (snapshot) => ({
      ruleId: 'react-seat-picker-save',
      title: 'Read the stored text under the picker',
      why: buildProgressAwareWhy(snapshot, 'This check starts with two stored bookings. It chooses two seats, looks for them in the stored text, and opens the page again without booking them. Then it makes two bookings and opens the page once more. One of them has a name that is already in the list.'),
      actions: [
        'Make a booking and read the stored text. Does it have the form that the page shows, and is the booking of this moment in it?',
        'Click Open the page again. Compare the list and the taken seats with those before the click.',
        'Choose a seat, do not book it, and open the page again. Is anything left of the choice?',
        'Make two bookings for the same name. How many lines does the list have, before and after you open the page again?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-seat-picker-unusable-text',
    questionId: 'react-seat-picker',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Starts without bookings']),
    buildHint: (snapshot) => ({
      ruleId: 'react-seat-picker-unusable-text',
      title: 'Open the page with a text that the picker did not write',
      why: buildProgressAwareWhy(snapshot, 'These checks open the page with {"B3":"Tomas","B4":"Tomas"} in the storage, with half of a stored text, and with "closed" in its quotes. Each time they make a booking after that. They also compare the stored text with the example on the page.'),
      actions: [
        'Make a booking, click Cut the stored text in half, and then Open the page again. What does the page show, and what does the console say?',
        'Then make another booking. Does the stored text have the form that the page shows? Open the page again: is the booking there?',
        'Follow the texts {"B3":"Tomas","B4":"Tomas"} and "closed" through your code, from the storage to the list and the plan. What does each step make of them?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-seat-picker-default',
    questionId: 'react-seat-picker',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-seat-picker-default',
      title: 'Start with the seats',
      why: buildProgressAwareWhy(snapshot, 'Every check looks for the seats, and it finds them by their names, such as Row B, seat 3.'),
      actions: [
        'Draw the rows of src/hall.ts first, with a button and a name for every seat.',
        'Then follow the requirements from top to bottom, and run the checks after each of them.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-vanilla-hover-menu-open',
    questionId: 'react-vanilla-hover-menu',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A panel opens after the pointer has rested']),
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-hover-menu-open',
      title: 'Read the line under the page while the pointer moves',
      why: buildProgressAwareWhy(snapshot, 'This check first moves the pointer four times over all three entries, with a short time on each, and reads the line under the page. Then it rests on Visit until the panel opens, and goes on to Learn.'),
      actions: [
        'Move the pointer quickly over the entries and out of the bar, and wait for a second. Do the numbers under the page change?',
        'Then move to and fro over the entries for two or three seconds. Write down what your script starts when the pointer comes to an entry, and what becomes of it when the pointer goes on.',
        'Rest on Visit until its panel is open, and go to Learn. Does the panel of Learn wait for 300 ms too, and is the panel of Visit gone when it opens?',
        'Inspect aria-expanded on all three entries after each step.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-vanilla-hover-menu-stay',
    questionId: 'react-vanilla-hover-menu',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['An open panel stays while the pointer goes to its links']),
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-hover-menu-stay',
      title: 'Go with the pointer from the entry to a link and back',
      why: buildProgressAwareWhy(snapshot, 'This check opens a panel, moves onto it and over its links, waits, and comes back to the entry. Then it leaves twice: from the entry, quickly over the next entry, to the empty part of the bar, and from the panel to the page.'),
      actions: [
        'Move slowly from Visit down to its links and stay there for a second. The panel has to be open, and the line under the page has to say Visit 1.',
        'Write down which of your listeners run on this way, in their order, and what each of them starts or ends.',
        'Look at the HTML in src/menu.ts. Which elements contain the panel, and on which element is the pointer when it is between the bar and the panel?',
        'Open Visit, move quickly over On show to the empty part of the green bar, and stay there. The panel has to stay for 300 ms and then close. Do the same from a panel to the page.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-vanilla-hover-menu-click',
    questionId: 'react-vanilla-hover-menu',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A click or a tap opens and closes a panel at once']),
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-hover-menu-click',
      title: 'Try the pointer and the click in every order',
      why: buildProgressAwareWhy(snapshot, 'This check clicks on the arrow, the text and the button, and once beside the links of an open panel. It clicks right after the pointer has come from another open panel, after the pointer has opened the panel, twice in a row, and as a finger does: right after the pointer has left.'),
      actions: [
        'Let the pointer open a panel, go to the next entry and click at once, on its arrow or its text. Is the new panel still open a second later?',
        'Move to an entry, click twice at once and leave the pointer there. Is the panel still closed a second later?',
        'Open a panel with a click, go down to its links and back, and click on the entry again. Then let the pointer open a panel and click twice. Before each click, say who has opened the panel, and compare that with what your script knows.',
        'Open a panel with a click, and click on the white space beside its links. What does your script hear about the focus, and does the panel stay? Then move away. When does it close?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-vanilla-hover-menu-keys',
    questionId: 'react-vanilla-hover-menu',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Enter opens a panel, Tab goes through its links']),
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-hover-menu-keys',
      title: 'Leave the mouse alone and use Tab, Enter and Escape',
      why: buildProgressAwareWhy(snapshot, 'This check puts the focus on Visit, waits and presses Escape while nothing is open. With Enter, Tab and Escape it opens and closes the panel, also by leaving its last link. Then the focus leaves the entry On show, and at the end Escape closes a panel that the pointer has opened.'),
      actions: [
        'Press Tab until Visit has the focus, wait for a second and press Escape. No panel may open, and no error may appear.',
        'Press Enter once and Tab four times, then Enter and Shift+Tab. After each key, look at which panel is open and where the focus is.',
        'Put the focus on Stop the menu, rest the pointer on Learn and press Escape. Which of your listeners hears the key?',
        'After Escape, press Enter without anything in between. The same panel has to open again.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-vanilla-hover-menu-place',
    questionId: 'react-vanilla-hover-menu',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A panel stands 8 px below the bar', 'a panel is as wide as the bar too']),
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-hover-menu-place',
      title: 'Compare the panel with the bar, and the page before with the page after',
      why: buildProgressAwareWhy(snapshot, 'These two checks lay the page out 800 px and 440 px wide and open the panels. They measure the place and the width of a panel, the places of the entries and of the cards, and look at which element is on top in the middle of the panel.'),
      actions: [
        'Inspect the panel of Learn. Does it start at the left edge of the bar, and is it as wide as the bar when you change the width of the preview?',
        'Watch the cards while a panel opens. Do they move, or does a part of them cover the panel?',
        'Inspect a panel that is closed. Does it have a size?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-vanilla-hover-menu-stop',
    questionId: 'react-vanilla-hover-menu',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['After the returned function has run']),
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-hover-menu-stop',
      title: 'Press Stop the menu and try everything again',
      why: buildProgressAwareWhy(snapshot, 'This check opens Visit with a click, moves to Learn and stops the menu before the 300 ms are over. Then it presses Escape, moves the focus to Visit and away again, rests on On show and clicks on two entries. It reads the line under the page, and looks whether a panel that was open has closed.'),
      actions: [
        'Put the focus on Stop the menu, move the pointer to Learn and press Enter at once. Do the numbers under the page change a second later?',
        'After stopping, rest on every entry, click on every entry, go through them with Tab, and press Escape. No panel may open or close, and Escape may not move the focus.',
        'Go through your script and count the places where it starts to listen. Then find what the returned function does about each of them.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-vanilla-hover-menu-default',
    questionId: 'react-vanilla-hover-menu',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-vanilla-hover-menu-default',
      title: 'Start with one panel that opens',
      why: buildProgressAwareWhy(snapshot, 'Every check needs a panel that opens, by the pointer, by a click or by Enter.'),
      actions: [
        'Let a click open and close a panel first, with aria-expanded on the entries and hidden on the panels.',
        'Then add the pointer, the keyboard, the place of the panels and the returned function, and run the checks after each of them.',
        'Read the line under the page after each step. It counts every panel that opens.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-highest-average-per-name-averages',
    questionId: 'js-highest-average-per-name',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, [
        'highest average of any team',
        'every round of a team',
        'weak last round',
        'anywhere in the list',
      ]),
    buildHint: (snapshot) => ({
      ruleId: 'js-highest-average-per-name-averages',
      title: 'Compare your averages with averages on paper',
      why: buildProgressAwareWhy(snapshot, 'These checks use short lists with whole averages above zero, so fractions and signs do not matter in them.'),
      actions: [
        'Take the list of a failing line and write down the sum, the number of rounds and the average of every team. Log the same numbers from your code and find the first one that differs.',
        'Log how many rounds your code counts for each team. Look at rounds with zero points, at equal points, and at rounds that do not stand next to each other.',
        'Log the best average every time it changes, and check which rounds of that team your code has read by then.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-highest-average-per-name-zero-and-below',
    questionId: 'js-highest-average-per-name',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['every average is below zero', 'best average is zero', 'null for an empty list']),
    buildHint: (snapshot) => ({
      ruleId: 'js-highest-average-per-name-zero-and-below',
      title: 'Try lists whose best average is zero or less',
      why: buildProgressAwareWhy(snapshot, 'In these checks the list is empty, or no team has an average above zero.'),
      actions: [
        'Take a list with the averages -5 and -9. Log your best value before the first comparison and after every one.',
        'Do the same with the averages 0 and -3, in both orders.',
        'Call your function with an empty list. Go through it line by line, and compare what comes back with the rule about the empty list.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-highest-average-per-name-fraction',
    questionId: 'js-highest-average-per-name',
    priority: 85,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['whole fraction']),
    buildHint: (snapshot) => ({
      ruleId: 'js-highest-average-per-name-fraction',
      title: 'Put the average and the result side by side',
      why: buildProgressAwareWhy(snapshot, 'The highest average has a fraction in every list of this check, on both sides of zero. In the last lists, the teams differ only in the fraction.'),
      actions: [
        'Log the average of every team as soon as your code has it, and then the number that you return. Do this for 7.5, -7.5 and 28 / 3.',
        'When the two numbers differ, look for the first step after which a digit is missing.',
        'When another team should have won, write down both numbers of every comparison.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-highest-average-per-name-half-points',
    questionId: 'js-highest-average-per-name',
    priority: 82,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['half points']),
    buildHint: (snapshot) => ({
      ruleId: 'js-highest-average-per-name-half-points',
      title: 'Follow one score from the list into the sum',
      why: buildProgressAwareWhy(snapshot, 'This check uses points such as 7.5 and -0.5. The averages in it are whole numbers.'),
      actions: [
        'Log every score of the list next to the number that your code adds for it.',
        'Do this for 12, 7.5 and -0.5, and compare each pair.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-highest-average-per-name-names',
    questionId: 'js-highest-average-per-name',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['any text as the name', 'not exactly equal']),
    buildHint: (snapshot) => ({
      ruleId: 'js-highest-average-per-name-names',
      title: 'Look at the names that your code keeps',
      why: buildProgressAwareWhy(snapshot, 'These checks use names such as constructor and __proto__, a name with a comma, and names that are almost the same.'),
      actions: [
        'Ask your store for the team constructor before anything has been stored, and log what you get.',
        'Store one round for the team __proto__ and log all names that your store has afterwards.',
        'Compare the names in your store with the names in the list, character by character.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-highest-average-per-name-many-rounds',
    questionId: 'js-highest-average-per-name',
    priority: 75,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['many rounds']),
    buildHint: (snapshot) => ({
      ruleId: 'js-highest-average-per-name-many-rounds',
      title: 'Print the average with all of its digits',
      why: buildProgressAwareWhy(snapshot, 'In this check one team has 9, 14, 49, 50, 2,500 or 10,000 rounds, and every digit of its average counts.'),
      actions: [
        'Log your result and compare it with the number in the failing line, digit by digit. The comment of that line gives the points and the rounds.',
        'Log the value after every step that leads to it, and find the first step with a digit that should not be there.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-highest-average-per-name-list',
    questionId: 'js-highest-average-per-name',
    priority: 70,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['as they are']),
    buildHint: (snapshot) => ({
      ruleId: 'js-highest-average-per-name-list',
      title: 'Compare the list before and after the call',
      why: buildProgressAwareWhy(snapshot, 'This check compares the list, its order and every pair in it with what they were before the call.'),
      actions: [
        'Log the list before the call and after it, and note what is different.',
        'Look up each array method that your code calls on the list or on a pair, and check whether it returns something new or changes the array itself.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-highest-average-per-name-long-list',
    questionId: 'js-highest-average-per-name',
    priority: 65,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['long list']),
    buildHint: (snapshot) => ({
      ruleId: 'js-highest-average-per-name-long-list',
      title: 'Count how often your code reads a round',
      why: buildProgressAwareWhy(snapshot, 'This check uses long lists, up to 100,000 rounds of 20,000 teams, and counts how often some of the names are read.'),
      actions: [
        'Count the reads of one round in a list of ten rounds: first with two teams, then with five teams.',
        'Look at every call inside a loop, and ask how many steps that call takes in a long list.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-highest-average-per-name-default',
    questionId: 'js-highest-average-per-name',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-highest-average-per-name-default',
      title: 'Begin with two teams and whole averages',
      why: buildProgressAwareWhy(snapshot, 'Without fractions and negative numbers, you only have to find the averages and compare them.'),
      actions: [
        'Write down a list with two teams and five rounds. Work out the sum, the number of rounds and the average of both teams on paper.',
        'Get this list right. Then add fractions, averages below zero and the empty list, one at a time.',
        'At the end, read the task line by line and try one short list for every line.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-counting-warm-ups-addresses',
    questionId: 'js-counting-warm-ups',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['appears in the most lines', 'two lines are equal', 'whole addresses', 'address in the path']),
    buildHint: (snapshot) => ({
      ruleId: 'js-counting-warm-ups-addresses',
      title: 'Compare your counts with the log',
      why: buildProgressAwareWhy(snapshot, 'These checks use short logs in which one address appears in more lines than any other. In some of them, another address or a path holds the same characters, or the same line comes twice.'),
      actions: [
        'Take the log of the failing check, write down the address of every line by hand, and count.',
        'Log the address that your code reads from each line, and the number that it has for every address at the end.',
        'Find the first number that differs from yours, and look at the lines that your code added to it.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-counting-warm-ups-ties',
    questionId: 'js-counting-warm-ups',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['share the highest number', 'puts tied addresses']),
    buildHint: (snapshot) => ({
      ruleId: 'js-counting-warm-ups-ties',
      title: 'Put the two lists under each other',
      why: buildProgressAwareWhy(snapshot, 'In these checks, two or three addresses appear in the same number of lines. The check compares the whole list, and the order counts too.'),
      actions: [
        'Write the list that your code returns under the list of the check, and find the first entry that differs.',
        'Ask three questions, one after the other: which addresses are in it, how often, and in which order?',
        'Read the rule about the order again, and apply it by hand to the addresses of the failing check.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-counting-warm-ups-pieces',
    questionId: 'js-counting-warm-ups',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['pieces as possible', 'before it is balanced', 'begins with B']),
    buildHint: (snapshot) => ({
      ruleId: 'js-counting-warm-ups-pieces',
      title: 'Cut the string by hand first',
      why: buildProgressAwareWhy(snapshot, 'These checks compare the number of pieces. Some strings begin with F and some with B, and some of them are one single piece.'),
      actions: [
        'Write the string of the failing check on paper, cut it, and count the letters in every piece.',
        'Log the position each time your code counts a piece, and compare these positions with your cuts.',
        'Swap every F and B in the string and run your code again. The number of pieces must stay the same.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-counting-warm-ups-pairs',
    questionId: 'js-counting-warm-ups',
    priority: 85,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['neighbours or not', 'the same height', 'heights as numbers', 'no pair is out of order']),
    buildHint: (snapshot) => ({
      ruleId: 'js-counting-warm-ups-pairs',
      title: 'List the pairs of a short line',
      why: buildProgressAwareWhy(snapshot, 'No line in these checks has more than five dancers. You can write down every pair and compare your list with the number that your code returns.'),
      actions: [
        'Write down all pairs of the failing line. Ask for each of them who stands in front, and who is taller.',
        'Log every number that your code adds, and find the pairs in your list that belong to it.',
        'Try two dancers of the same height, then heights with decimals, then one height below 100 and one above it.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-counting-warm-ups-lists',
    questionId: 'js-counting-warm-ups',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['leaves the list']),
    buildHint: (snapshot) => ({
      ruleId: 'js-counting-warm-ups-lists',
      title: 'Compare the list before and after the call',
      why: buildProgressAwareWhy(snapshot, 'These checks call your function with a list. Then they compare the list with what it was before the call.'),
      actions: [
        'Log the list before the call and after it, and note what is different.',
        'Look up each array method that your code calls on this list, and check whether it returns something new or changes the list itself.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-counting-warm-ups-long-line',
    questionId: 'js-counting-warm-ups',
    priority: 75,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['70,000 dancers']),
    buildHint: (snapshot) => ({
      ruleId: 'js-counting-warm-ups-long-line',
      title: 'Read the message of this check',
      why: buildProgressAwareWhy(snapshot, 'The check has two parts. With lines of 1,500 dancers it looks at your result and counts how often your code reads a height. With lines of up to 70,000 dancers it looks at the result again, and at the time. The message shows which part failed.'),
      actions: [
        'When the message names a number of reads, count by hand how often your code looks at the same dancer in a line of 10, and in a line of 20.',
        'When the message says that the run was stopped, measure your function with 1,000, 2,000 and 4,000 dancers, and see how the time grows.',
        'When the number is wrong, log the result on the way. Look for pairs that are missed or counted twice, and for a step that makes the result smaller.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-counting-warm-ups-empty',
    questionId: 'js-counting-warm-ups',
    priority: 70,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['empty log', 'empty string']),
    buildHint: (snapshot) => ({
      ruleId: 'js-counting-warm-ups-empty',
      title: 'Follow your code with nothing to count',
      why: buildProgressAwareWhy(snapshot, 'These checks call a function with an empty log or an empty string. The task says what each of them has to return.'),
      actions: [
        'Go through your function line by line with an empty input, and write down the value of every variable.',
        'Look for a line that expects at least one entry, and find out what it gives when there is none.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-counting-warm-ups-default',
    questionId: 'js-counting-warm-ups',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-counting-warm-ups-default',
      title: 'Write one function at a time',
      why: buildProgressAwareWhy(snapshot, 'The three functions do not need each other, and each group of checks belongs to one of them.'),
      actions: [
        'Begin with busiestAddresses and a log of three lines. Return the right address first, and think about ties afterwards.',
        'Go on with balancedPieces, and then with pairsOutOfOrder for a short line. Leave the lines of 70,000 dancers for the end.',
        'Solve the examples of the task on paper before you run the checks.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-one-dip',
    questionId: 'js-trapping-rain-water',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['one dip', 'one side of the dip']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-one-dip',
      title: 'Count one small dip by hand',
      why: buildProgressAwareWhy(snapshot, 'Every list in these checks has a single dip. In some of them, one side of the dip is higher than the other.'),
      actions: [
        'Draw the list of the failing line on squared paper. Count the squares with water, and write their number below each column.',
        'Log what your code adds for each column, and find the first number that differs from your drawing.',
        'Turn the list around and run it again. The result should stay the same.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-ends',
    questionId: 'js-trapping-rain-water',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['run off at both ends', 'fewer than three columns']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-ends',
      title: 'Look at the first and the last columns',
      why: buildProgressAwareWhy(snapshot, 'Some of these lists only rise or only fall, some fall towards both ends, and some have two columns, one column or none.'),
      actions: [
        'Run your code with 1, 3, 4, 7 and with 8, 5, 2, 1, and log what it adds for each column.',
        'Find the place in your code that says what stands outside the first and the last column, and compare it with the task.',
        'Log the result for an empty list, for one column and for two columns. It has to be the number 0 each time.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-height-0',
    questionId: 'js-trapping-rain-water',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['columns of height 0']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-height-0',
      title: 'Follow a height of 0 through your code',
      why: buildProgressAwareWhy(snapshot, 'In most of these lists, columns of height 0 stand in the middle of a dip. One list holds nothing but zeros.'),
      actions: [
        'Run 6, 1, 6 and then 6, 0, 6. Compare what your code does with the column in the middle.',
        'Look for a place where a height is used as a condition, and ask what happens there when the height is 0.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-same-height',
    questionId: 'js-trapping-rain-water',
    priority: 85,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['same height side by side']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-same-height',
      title: 'Look at neighbours with the same height',
      why: buildProgressAwareWhy(snapshot, 'In these lists, columns of the same height stand next to each other, on the floor of a dip or at its sides.'),
      actions: [
        'Run 4, 2, 4 and then 4, 4, 2, 4, 4. Both hold the same amount. Find the step where your code takes another way.',
        'Go through every line that compares two heights, and ask what it does when they are equal.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-wide-dip',
    questionId: 'js-trapping-rain-water',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['middle of a wide dip']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-wide-dip',
      title: 'Put a column into the middle of a dip',
      why: buildProgressAwareWhy(snapshot, 'In these lists, other columns stand inside a wide dip. Most of them are under water, and one is higher than both sides.'),
      actions: [
        'Run 6, 1, 1, 1, 6 and then 6, 1, 4, 1, 6. The second result should be lower by exactly 3.',
        'Log which two columns your code takes as the sides for the second column, and compare them with a drawing.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-several-dips',
    questionId: 'js-trapping-rain-water',
    priority: 75,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['several dips', 'longer landscapes']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-several-dips',
      title: 'Find the first dip that is counted wrong',
      why: buildProgressAwareWhy(snapshot, 'These lists have more than one dip, and the dips have different depths.'),
      actions: [
        'Cut the list of the failing line after its first dip and run only this part. Then add the next dip, and go on until the result is wrong.',
        'Log your running total after every column. Look for a place where it starts again, or where something from an earlier dip is still in use.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-list-changed',
    questionId: 'js-trapping-rain-water',
    priority: 70,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['leaves the list']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-list-changed',
      title: 'Compare the list before and after the call',
      why: buildProgressAwareWhy(snapshot, 'This check calls your function and then compares the list with a copy that it made before the call.'),
      actions: [
        'Log the list before the call and after it, and note what is different.',
        'Look up each array method that your code calls on the list, and check whether it returns something new or changes the array itself.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-call-stack',
    questionId: 'js-trapping-rain-water',
    priority: 65,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingErrorIncludes(snapshot, ['call stack', 'too much recursion', 'too many arguments']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-call-stack',
      title: 'Look for a call that gets too big',
      why: buildProgressAwareWhy(snapshot, 'The browser has room for only so many calls inside each other, and for only so many arguments in one call. With 200,000 columns, your code needs more than that.'),
      actions: [
        'Check whether a function calls itself again for every column.',
        'Look for three dots in front of a list inside the brackets of a call. They turn every height into an argument of its own.',
        'Run your code with 1,000 columns and with 200,000 columns, and note which line throws.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-reads',
    questionId: 'js-trapping-rain-water',
    priority: 62,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['read the whole list']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-reads',
      title: 'Count how often your code reads the list',
      why: buildProgressAwareWhy(snapshot, 'This check runs your code with lists of 2,000 columns and counts how often it reads a height. In each list, it stops after 200,000 reads.'),
      actions: [
        'Look for a loop or an array method that goes over the list and stands inside another one.',
        'Write down what your code looks up for one column, and how much of it is new for the next column.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-long-list',
    questionId: 'js-trapping-rain-water',
    priority: 60,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['200,000 columns']),
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-long-list',
      title: 'Try a very long list',
      why: buildProgressAwareWhy(snapshot, 'These lists have 200,000 columns, and the heights go up to 100,000. Each landscape holds billions of blocks of water.'),
      actions: [
        'When the check was stopped, look for work that is done again for every column or for every block. It is just as slow on a copy of the list.',
        'When only the total is wrong, look for a place that cannot hold large numbers, such as a bit operator or a typed array.',
        'Run your code with 2,000, 4,000 and 8,000 columns and note the times. Twice as many columns should take about twice as long.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-trapping-rain-water-default',
    questionId: 'js-trapping-rain-water',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-trapping-rain-water-default',
      title: 'Begin with a drawing',
      why: buildProgressAwareWhy(snapshot, 'The task has one exact rule about a single free place, and a drawing shows it best.'),
      actions: [
        'Draw the list 3, 1, 2, 4 on squared paper, and mark every square that holds water. There are three.',
        'Write a version that may be slow, and get the short lists right first.',
        'Then look for work that it does again and again, and think about how to do it only once.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-bigint-error',
    questionId: 'js-kth-largest-number-string',
    priority: 110,
    matches: (snapshot) => anyFailingErrorIncludes(snapshot, ['bigint']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-bigint-error',
      title: 'Find the step that throws, and look at the types there',
      why: buildProgressAwareWhy(snapshot, 'JavaScript does not turn a BigInt into a number on its own, and it does not calculate with the two together. BigInt() also throws when it gets something that is not a whole number, such as Infinity.'),
      actions: [
        'Log the values and their types, with typeof, before each step that uses them. In the console, the last line above the error shows what the failing step got.',
        'Ask what this step got and what it can take. When you hand a function to a method, look up what the method does with the value that comes back.',
      ],
      confidence: 0.85,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-which-bid',
    questionId: 'js-kth-largest-number-string',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['lowest bid that wins']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-which-bid',
      title: 'Hold the auction on paper first',
      why: buildProgressAwareWhy(snapshot, 'The bids in this check are short, all different and equally long. It only asks which bids win and which one of them comes back.'),
      actions: [
        'Take the bids 52, 38, 95 and 71 and two copies. Write down the two winners, and compare the lower one with your result.',
        'When the digits are right and the check still fails, compare the type of your result with the type of the bids in the list.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-changed-list',
    questionId: 'js-kth-largest-number-string',
    priority: 95,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['leaves the list']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-changed-list',
      title: 'Compare the list before and after the call',
      why: buildProgressAwareWhy(snapshot, 'This check calls your function and then compares the list of bids with what it was before.'),
      actions: [
        'Log the list before the call and after it, and note what is different.',
        'Look up each array method that your code calls on this list, and check whether it returns something new or changes the array itself.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-more-digits',
    questionId: 'js-kth-largest-number-string',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['more digits than others']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-more-digits',
      title: 'Put 9, 10, 95 and 100 in order',
      why: buildProgressAwareWhy(snapshot, 'In this check, the bids of one list have different numbers of digits.'),
      actions: [
        'Log the order in which your code puts 9, 10, 95 and 100, and find the first pair that is wrong.',
        'Follow this pair through your comparison. What does it look at first, and which type do the two values have there?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-last-digit',
    questionId: 'js-kth-largest-number-string',
    priority: 85,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['last digit only']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-last-digit',
      title: 'Log exactly what your code compares',
      why: buildProgressAwareWhy(snapshot, 'The bids in this check have 16 to 19 digits, and the bids of one list differ in the last digit only.'),
      actions: [
        'Log the two values right before your code compares them. Put them next to the strings from the list and read them digit by digit.',
        'Turn the list around and run it again. When the answer changes, your code takes two different bids for equal.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-long-bids',
    questionId: 'js-kth-largest-number-string',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['1,000 digits']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-long-bids',
      title: 'Find the length at which the order breaks',
      why: buildProgressAwareWhy(snapshot, 'This check uses bids with 600 to 1,000 digits. Most of its lists also hold a short bid.'),
      actions: [
        'Take a bid of nines and one that is a 1 with zeros, one digit longer. Make both longer and longer until the wrong one wins.',
        'Then take two bids of the same length that differ in one digit, and move this digit from the front to the back.',
        'Test the part of your code that compares two bids alone with these bids. What is it made for, and how long can its input be?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-equal-bids',
    questionId: 'js-kth-largest-number-string',
    priority: 75,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['equal bids']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-equal-bids',
      title: 'Count the bids after every step',
      why: buildProgressAwareWhy(snapshot, 'In this check, two or more bids of a list are equal, and each of them needs a copy of its own.'),
      actions: [
        'Log how many bids are left after each step of your code, and find the step where an equal bid goes missing.',
        'Try three equal bids and two copies.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-first-and-last',
    questionId: 'js-kth-largest-number-string',
    priority: 70,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['copy for every bid']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-first-and-last',
      title: 'Try the smallest and the largest number of copies',
      why: buildProgressAwareWhy(snapshot, 'This check asks for one copy, for as many copies as bids, and for a list with a single bid.'),
      actions: [
        'Go through your code with three bids and one copy, then with three bids and three copies. Write down which bids each step looks at.',
        'When there is a loop, count how often it runs in both cases. Does your code need a step that does not happen when the loop never runs?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-many-bids',
    questionId: 'js-kth-largest-number-string',
    priority: 65,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['hundreds of bids']),
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-many-bids',
      title: 'Look for the shortest list that goes wrong',
      why: buildProgressAwareWhy(snapshot, 'This check uses 211 different bids, once in rising, once in falling and once in mixed order.'),
      actions: [
        'Try 5, 10 and 20 bids of the same kind, and go on with the shortest list that gives a wrong answer.',
        'Write down the state of your code after every step for this list, and find the first step that goes wrong.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-kth-largest-number-string-default',
    questionId: 'js-kth-largest-number-string',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-kth-largest-number-string-default',
      title: 'Begin with short bids and two copies',
      why: buildProgressAwareWhy(snapshot, 'Which bid comes back is one question, and how two bids are compared is another one. Short bids of the same length let you answer the first one alone.'),
      actions: [
        'Get the first example of the page right. Its bids all have two digits.',
        'Go on with bids of different lengths, then with very long ones. Write down for each kind how you would compare two bids by hand.',
        'At the end, read the task line by line and ask for each line which step of your code takes care of it.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-modular-power-small-powers',
    questionId: 'js-modular-power',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['small powers']),
    buildHint: (snapshot) => ({
      ruleId: 'js-modular-power-small-powers',
      title: 'Check one small power by hand',
      why: buildProgressAwareWhy(snapshot, 'This check begins with the first example of the page. Then it uses seeds and times from 1 to 9 and counts from 2 to 20. The powers are small enough to write them down.'),
      actions: [
        'Take the numbers of the failing line. Write down the power and its remainder, and compare them with your result.',
        'Log every variable in each round, and find the first value that you did not expect.',
        'Try the times 1, 2, 3 and 4 with the same seed and the same count. Which of them are right?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-modular-power-speed',
    questionId: 'js-modular-power',
    priority: 95,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['within 50 milliseconds']),
    buildHint: (snapshot) => ({
      ruleId: 'js-modular-power-speed',
      title: 'Count the rounds',
      why: buildProgressAwareWhy(snapshot, 'This check calls your function with larger and larger times and stops at the first call that takes too long.'),
      actions: [
        'Count how often your loop runs, or your function calls itself, for a time of 10, 100 and 1,000. How does the number grow?',
        'Write 3 ** 8 on paper with as few products as you can. How many do you need?',
        'When a call fails with an error and not with a duration, look at how many calls are open at the same time, or how long the largest number gets.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-modular-power-digits',
    questionId: 'js-modular-power',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['large catalogues', 'MAX_SAFE_INTEGER', 'larger than the count']),
    buildHint: (snapshot) => ({
      ruleId: 'js-modular-power-digits',
      title: 'Look at the largest number on the way',
      why: buildProgressAwareWhy(snapshot, 'These checks use a large count or a large seed, and every digit of the result has to be right.'),
      actions: [
        'Log each value just before its remainder is taken. How many digits does the largest one have, and how many digits can its type hold exactly?',
        'Go through your code line by line. Which type does each value have, and in which line does the type change?',
        'Work out the last digit of the first large product on paper. Is it the last digit that your log shows?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-modular-power-large-times',
    questionId: 'js-modular-power',
    priority: 85,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['above 2 billion']),
    buildHint: (snapshot) => ({
      ruleId: 'js-modular-power-large-times',
      title: 'Follow one large time through your code',
      why: buildProgressAwareWhy(snapshot, 'This check uses times above 2 billion, with small and with large counts. It also stops at a call that takes too long, and then the message shows a duration.'),
      actions: [
        'Log the time in every round for 4,294,967,299. Which value does it have in the second round, and which one did you expect?',
        'Look up every operator that your code uses on the time. For which numbers does it work?',
        'When the message shows a duration, take care of the check for the 50 milliseconds first.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-modular-power-smallest-inputs',
    questionId: 'js-modular-power',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['time of 0', 'one star']),
    buildHint: (snapshot) => ({
      ruleId: 'js-modular-power-smallest-inputs',
      title: 'Go through the smallest inputs',
      why: buildProgressAwareWhy(snapshot, 'These checks use a time of 0 or a count of 1, and some calls use both.'),
      actions: [
        'Write down the result that you expect for a time of 0, for a count of 1, and for both together.',
        'Which lines of your function run in these three cases, and what does it return when the loop does not run at all?',
        'For every early return, ask whether it is right for each seed, each time and each count.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-modular-power-type',
    questionId: 'js-modular-power',
    priority: 75,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['type number']),
    buildHint: (snapshot) => ({
      ruleId: 'js-modular-power-type',
      title: 'Look at the type of every result',
      why: buildProgressAwareWhy(snapshot, 'This check reads typeof for the result of every call that the tests make: small and large counts, large times, a time of 0 and a count of 1.'),
      actions: [
        'Log typeof for the value in every return of the function, not only in the last one.',
        'Try the call of the failing line in the console, and look at how the console shows the result.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-modular-power-default',
    questionId: 'js-modular-power',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-modular-power-default',
      title: 'Begin with a small power',
      why: buildProgressAwareWhy(snapshot, 'Every check calls starNumber with three numbers and looks at what it returns. A small power shows whether the calculation itself is right.'),
      actions: [
        'Get starNumber(7, 3, 100) right first. The page shows how its result comes about.',
        'Then take care of a time of 0 and a count of 1.',
        'At the end, read the rules about the exact result, the type and the time limit again. Ask for each of them whether your code still holds for the largest values.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-login-form-fields',
    questionId: 'react-login-form',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Shows two labelled fields']),
    buildHint: (snapshot) => ({
      ruleId: 'react-login-form-fields',
      title: 'Look at the form before you send it',
      why: buildProgressAwareWhy(snapshot, 'This check looks whether both labels can be seen, and it reads the type, the name and the autocomplete value of both fields. Then it moves through the form without sending it. It types an email without an @ and leaves the field, and at the end it empties both fields again.'),
      actions: [
        'Click the word Email, and then the word Password. Does the cursor go into the field each time?',
        'Inspect both fields, and compare every attribute with the requirements, letter by letter.',
        'Open the preview again. Press Tab until you have been through the whole form, go back to the email, type maya and press Tab once more. Then empty the email again. Which messages are on the page now?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-login-form-checks',
    questionId: 'react-login-form',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Refuses only empty fields']),
    buildHint: (snapshot) => ({
      ruleId: 'react-login-form-checks',
      title: 'Send the form in several ways, and compare the fields each time',
      why: buildProgressAwareWhy(snapshot, 'This check sends the form with both fields empty, and once more without a change. Next come the email maya without a password, a password without an email, the emails maya and jonas.example.com with a password, and a good email without one. After that it sends four emails with an @: jonas@shop with a password of three spaces, and jonas@, @shop and jonas@@shop with a password of one character. It reads the description, the aria-invalid and the focus of the fields, and how many requests the service has got.'),
      actions: [
        'Go through these by hand, and click the button each time. Which messages are there, and which field has the focus?',
        'Inspect a field with a message. Which element does its aria-describedby lead to, and what does this element say?',
        'Correct one field and send the form again. Is its message gone, and has its aria-invalid changed?',
        'Read the number of requests under the form after each try. Which of them does the service have to answer?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-login-form-send',
    questionId: 'react-login-form',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Signs in with Enter and with a click']),
    buildHint: (snapshot) => ({
      ruleId: 'react-login-form-send',
      title: 'Sign in three times, each time in another way',
      why: buildProgressAwareWhy(snapshot, 'This check signs in as Maya with Enter in the password, as Jonas with Enter in the email, and as Maya once more with a click on the button. Each time it reads the greeting and the number of requests, and it looks for the red line about a page that loads again. At the end it clicks Sign in with empty fields and looks for this line once more.'),
      actions: [
        'Do the same by hand, with Sign out in between. Is there a way that does nothing?',
        'Look under the form after each try, also after one with empty fields. Is the red line there? What does a browser do on its own when a form is sent?',
        'Sign in as Jonas. Whose name does the page show, and where does your code get this name?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-login-form-once',
    questionId: 'react-login-form',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['sends no second one for another submit']),
    buildHint: (snapshot) => ({
      ruleId: 'react-login-form-once',
      title: 'Send the form again while the request runs',
      why: buildProgressAwareWhy(snapshot, 'This check makes the service slow and sends a wrong password with a click. While the request runs, it reads the button, presses Enter in the password and sends the form two more times, the last time about a second after the click. The service may get one request only, also in the moment after its answer.'),
      actions: [
        'Tick The service is slow, click Sign in, and then press Enter in the password again and again until the answer is there. How many requests does the page count?',
        'Look at the button while a request runs. What does it say, and can you click it?',
        'Follow the second submit through your code. Which line should end it?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-login-form-refused',
    questionId: 'react-login-form',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['After a refusal says']),
    buildHint: (snapshot) => ({
      ruleId: 'react-login-form-refused',
      title: 'Get a no from the service four times in a row',
      why: buildProgressAwareWhy(snapshot, 'This check is refused with a wrong password, with the right password and a space after it, with a space before it, and with an email that has no account. It reads the messages, both fields, the focus and the button after an answer, and it looks for the old message while the next request runs. At the end it clicks Sign in while the password is still empty.'),
      actions: [
        'Try two cups of sun, and then two cups of rain with a space at the end, and with one at the start. Which password does the service get each time?',
        'Compare both fields, the focus and every message on the page with the requirements after each answer.',
        'Watch the page while the second request runs. Is the message of the first one still there?',
        'After an answer, click Sign in without typing a password. Which messages are on the page now?',
        'Inspect the message and the elements around it. How does a screen reader learn that there is something new?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-login-form-down',
    questionId: 'react-login-form',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['When the service is down']),
    buildHint: (snapshot) => ({
      ruleId: 'react-login-form-down',
      title: 'Send the right password while the service is down',
      why: buildProgressAwareWhy(snapshot, 'This check gets a wrong password first. Then it takes the service down and sends the right password. After the message it brings the service back, and clicks Sign in once more without typing anything. Then it signs out and takes the service down again. This time it sends the email and the password of Jonas with Enter, and after the message it tries once more with an empty password.'),
      actions: [
        'Do the same with the second box under the form. What does the form say, and what is in both fields?',
        'When the message has come, press only Enter. Is the form sent again?',
        'Print the moment when your code moves the focus, and the moment when the button is enabled again. Which one comes first?',
        'Does the button say Signing in for ever? Open the console, and look for what became of the promise.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-login-form-default',
    questionId: 'react-login-form',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-login-form-default',
      title: 'Start with the two fields',
      why: buildProgressAwareWhy(snapshot, 'Every check fills in the email and the password, and it finds both fields by their name attribute.'),
      actions: [
        'Write the two fields with their labels and with every attribute that the requirements give.',
        'Then follow the requirements from top to bottom, and run the checks after each of them.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-search-tree-warm-ups-find',
    questionId: 'js-search-tree-warm-ups',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['node that holds the score', 'score is missing', 'finds 0, negative', 'follows a chain']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-search-tree-warm-ups-find',
      title: 'Follow the way of findNode through the tree',
      why: buildProgressAwareWhy(snapshot, 'These checks look for scores that are in the tree and for scores that are not. They compare the answer with the node in the tree, or with null.'),
      actions: [
        'Draw the tree of the failing line. Mark every node that your code looks at, and find the first step that you did not expect.',
        'Log the answer for the score at the root, for one at a leaf, for one that is missing, and for an empty tree.',
        'Put the score 0 into a tree, once at the root and once further down. Look for 0 and for a score below that node.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-search-tree-warm-ups-find-reads',
    questionId: 'js-search-tree-warm-ups',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) && includesAny(name, ['at most 30 nodes']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-search-tree-warm-ups-find-reads',
      title: 'Count the nodes that findNode reads',
      why: buildProgressAwareWhy(snapshot, 'This check uses a full tree with 1,023 nodes on 10 levels. It notes every node that your code looks at, and it stops when there are more than 30.'),
      actions: [
        'Count the nodes that your code reads, once for a score at the bottom of a tree and once for a score that is missing.',
        'Stop at one node and write down what its score tells you about the scores on each side.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-search-tree-warm-ups-rebuild',
    questionId: 'js-search-tree-warm-ups',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, [
            'back into its old place',
            'one node for one score',
            'several levels higher',
            'keeps 0, negative',
            'makes a chain',
            '200 generated trees',
          ]),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-search-tree-warm-ups-rebuild',
      title: 'Draw your tree next to the saved one',
      why: buildProgressAwareWhy(snapshot, 'These checks compare every node of your tree with the tree that was saved, and also every child that is missing.'),
      actions: [
        'Take the list of the failing line and draw the tree that it was saved from. Then draw the tree that your code returns, and find the first score that is in another place.',
        'Go through your code with the list of the first example. Write down how it finds the parent of 9 and the parent of 31.',
        'Try an empty list, a list with one score, one that only rises, one that only falls, and one with 0 in the middle.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-search-tree-warm-ups-saved-list',
    questionId: 'js-search-tree-warm-ups',
    priority: 85,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) && includesAny(name, ['leaves the saved list']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-search-tree-warm-ups-saved-list',
      title: 'Compare the list before and after the call',
      why: buildProgressAwareWhy(snapshot, 'This check rebuilds a tree and then compares the list with what it was before.'),
      actions: [
        'Log the list before the call and after it, and note what is different.',
        'Look up each array method that your code calls on the list, and check whether it returns something new or changes the list itself.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-search-tree-warm-ups-match',
    questionId: 'js-search-tree-warm-ups',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, [
            'index that equals its score',
            'no score equals its index',
            'first or the last place',
            'several match',
            '300 generated lists',
          ]),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-search-tree-warm-ups-match',
      title: 'Write down which entries can still match',
      why: buildProgressAwareWhy(snapshot, 'These checks compare the answer of matchingIndex with the indexes that match, or with -1 when no index does.'),
      actions: [
        'Take the list of the failing line. For every step, write down which entries your code still looks at, and why the others are out.',
        'Try an empty list and lists with one or two entries, where only the first or only the last score equals its index.',
        'A short list can also fail because of more than 100 reads. Then log in every step how many entries are left, and see whether the number still goes down.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-search-tree-warm-ups-match-reads',
    questionId: 'js-search-tree-warm-ups',
    priority: 75,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) && includesAny(name, ['at most 100 of 10,000']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-search-tree-warm-ups-match-reads',
      title: 'Count the entries that matchingIndex reads',
      why: buildProgressAwareWhy(snapshot, 'This check uses lists with 10,000 scores and stops when your code reads more than 100 entries.'),
      actions: [
        'Count the reads for a list with 10, 100 and 1,000 scores that has no match, and see how fast the number grows.',
        'Look up each array method that your code calls on the list. Many of them read every entry, and so does a copy.',
        'Take any entry whose score is below its index. Write down what you then know about the entries before it.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-search-tree-warm-ups-default',
    questionId: 'js-search-tree-warm-ups',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-search-tree-warm-ups-default',
      title: 'Write one function at a time',
      why: buildProgressAwareWhy(snapshot, 'The three functions do not need each other, so you can write and test them in any order.'),
      actions: [
        'Begin with findNode and the tree of the first example. Then try a score that is missing and an empty tree.',
        'Go on with matchingIndex and a list of five scores. Take a long list only when the short ones are right.',
        'For rebuildTree, draw the tree of the first example and mark for every node which part of the list lies on its left side.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-odd-and-even',
    questionId: 'js-longest-palindromic-substring',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['odd number', 'even number']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-odd-and-even',
      title: 'Log every piece that your code looks at',
      why: buildProgressAwareWhy(snapshot, 'One of these checks looks for pieces such as wbw, the other one for pieces such as wbbw.'),
      actions: [
        'Take the row of the failing line and write its longest piece on paper. Then check whether your code ever looks at this piece.',
        'Try the four short rows ww, wbw, wbbw and wbybw. Note which of them your code returns whole.',
        'When your answer is the right piece with one bead too many or too few, look at the two numbers that you hand to slice or substring.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-longest',
    questionId: 'js-longest-palindromic-substring',
    priority: 95,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['longest of several']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-longest',
      title: 'Watch how the best piece changes',
      why: buildProgressAwareWhy(snapshot, 'In these rows several pieces look the same from both ends. The longest one can come before a shorter one or after it, and two pieces can share beads.'),
      actions: [
        'Log every new best piece and the place where it starts.',
        'Look for a return, a break or a jump that leaves part of the row unread.',
        'Try the row bgrgrgk by hand and write down every piece in it that has three beads or more.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-equally-long',
    questionId: 'js-longest-palindromic-substring',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['equally long']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-equally-long',
      title: 'Find out which of two equal answers you keep',
      why: buildProgressAwareWhy(snapshot, 'In these rows several pieces have the same length. The one that starts first counts, and this holds for single beads too.'),
      actions: [
        'Log the best piece each time it changes, for the row owwkbbg. Two pieces in it have two beads.',
        'Read the comparison that decides whether a new piece replaces the old one, and say aloud what it does when both are equally long.',
        'Check in which order your code meets the pieces: from the start of the row, or from its end.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-ends-of-the-row',
    questionId: 'js-longest-palindromic-substring',
    priority: 85,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['first bead of the row', 'last bead of the row', 'whole row']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-ends-of-the-row',
      title: 'Follow your indexes to the ends of the row',
      why: buildProgressAwareWhy(snapshot, 'In these rows the longest piece touches the first bead, the last bead, or both.'),
      actions: [
        'Take the row bbgr and then its reverse rgbb. Log every index that your code uses, and compare the two runs.',
        'Check the smallest and the largest index that each loop reaches. Do they include the first and the last bead?',
        'Take the first row that fails and write down where its longest piece starts and ends. Then find the step in the log that should reach these two places.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-one-piece',
    questionId: 'js-longest-palindromic-substring',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['no bead out', 'other beads between them']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-one-piece',
      title: 'Look for your answer in the row',
      why: buildProgressAwareWhy(snapshot, 'In these rows some beads match although the beads between them do not. A piece has to stand in the row as it is, and all of its beads have to match.'),
      actions: [
        'Check with row.includes whether the text that you return stands in the row.',
        'Read your answer from its last bead to its first. If the two readings differ, find the step that accepted it.',
        'Write the row rgbwwybgr on paper and mark which beads your code compares with each other.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-short-rows',
    questionId: 'js-longest-palindromic-substring',
    priority: 75,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['only single beads', 'empty row', 'with one bead']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-short-rows',
      title: 'Go through your code with the smallest rows',
      why: buildProgressAwareWhy(snapshot, 'These checks use an empty row, a row with one bead, and rows in which no longer piece than a single bead fits.'),
      actions: [
        'Write down the best piece that your code begins with, and what it returns when nothing replaces it.',
        'Count how often each loop runs for a row with no bead and for a row with one bead.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-capital-letters',
    questionId: 'js-longest-palindromic-substring',
    priority: 70,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['capital letter']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-capital-letters',
      title: 'Compare the letters as they stand in the row',
      why: buildProgressAwareWhy(snapshot, 'In this check a capital letter stands across from the small one, or it is part of the answer.'),
      actions: [
        'Look for every place where your code changes a letter before it compares or returns it.',
        'Run your function with wBkkbo and with wbkkbo. Only one of the two rows has a piece with four beads.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-mixed-rows',
    questionId: 'js-longest-palindromic-substring',
    priority: 65,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['mixed rows']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-mixed-rows',
      title: 'Make the failing row shorter',
      why: buildProgressAwareWhy(snapshot, 'This check goes through a list of rows and stops at the first wrong answer. The message shows the row next to your answer.'),
      actions: [
        'Take beads off the start or the end of that row as long as the answer stays wrong. The shortest wrong row shows best what is missing.',
        'Go through this short row by hand, and compare each step with a log of your code.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-long-row',
    questionId: 'js-longest-palindromic-substring',
    priority: 60,
    // A long row with a wrong piece. A call that takes too long has another message and gets the next rule.
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingErrorIncludes(snapshot, ['"beads":']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-long-row',
      title: 'Read which piece your code found in the long row',
      why: buildProgressAwareWhy(snapshot, 'Your code answered in time, but with a wrong piece of a long row. The message shows where your piece starts and how many beads it has, and then the same for the right piece.'),
      actions: [
        'When your piece has too many beads, turn it around and compare the two texts. When they differ, look at how your code decides that a piece fits.',
        'When it has too few beads, check whether your code leaves out some places of a long row.',
        'When your code compares numbers instead of letters, such as a sum or a hash for every piece, remember that two different pieces can have the same number.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-speed',
    questionId: 'js-longest-palindromic-substring',
    priority: 55,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['fast enough', 'long row of']),
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-speed',
      title: 'Count the comparisons that your code makes',
      why: buildProgressAwareWhy(snapshot, 'These checks use rows of up to 3,000 beads: a row in one colour, two rows with two long halves and two other beads between them, a row of mixed colours, and a row whose two colours swap again and again.'),
      actions: [
        'Build a row like the one in the failing check with 12 beads and one with 24, and count the comparisons. For the mixed row and the one that swaps, take the first 12 and 24 beads. Up to four times as many comparisons is fine. Five times as many or more is too slow for 3,000 beads.',
        'Log which two places your code compares in a row of ten beads, and count how often the same two places come up.',
        'When no two places come up twice and it is still too slow, look at what else your code does for every piece. Cutting or joining a text for each of 4.5 million pieces costs more than comparing two beads.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-longest-palindromic-substring-default',
    questionId: 'js-longest-palindromic-substring',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-longest-palindromic-substring-default',
      title: 'Get a short row right first',
      why: buildProgressAwareWhy(snapshot, 'You do not need a fast solution to begin with. A slow one that is right helps you to check the next one.'),
      actions: [
        'Write a function that says whether a text looks the same from both ends, and try it with one, two and three beads.',
        'Use it to find the longest piece in rows of up to ten beads. Then add the rule for equally long pieces and the empty row.',
        'Go on with the long rows when all other checks pass.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-pair-search',
    questionId: 'js-number-warm-ups',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['positions of two numbers', 'starts at position 0', 'with a target of 0', 'returns null when no two numbers fit']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-pair-search',
      title: 'Follow one search on paper',
      why: buildProgressAwareWhy(snapshot, 'These checks call findPair with short lists. At most one pair fits, and the check compares its two positions, or null when no pair fits.'),
      actions: [
        'Take the list of the failing line, write the position above every number, starting with 0, and find the pair yourself. Then log what your function returns.',
        'Look at every condition in findPair. What does it do when the position, the number or the target is 0, and when a number is negative?',
        'Try an empty list and a list with one number.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-pair-choice',
    questionId: 'js-number-warm-ups',
    priority: 98,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['two different positions', 'smallest second position', 'smallest first position']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-pair-choice',
      title: 'Write down all pairs that fit',
      why: buildProgressAwareWhy(snapshot, 'In these lists a number is half of the target, or several pairs fit. The page says what counts as a pair and which pair wins.'),
      actions: [
        'Write down every pair that fits in the failing list, with both positions. Order the pairs by the second position, then by the first. Is the top one your result?',
        'Log the pairs in the order in which your code finds them. Which one does it find first?',
        'Take the list 7, 4, 3 and the target 8. Which numbers can the 4 find when you search for its partner?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-groups-order',
    questionId: 'js-number-warm-ups',
    priority: 96,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['order in both groups', 'only one group']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-groups-order',
      title: 'Read each group from left to right',
      why: buildProgressAwareWhy(snapshot, 'These checks compare the result of negativesFirst with the expected array, number by number.'),
      actions: [
        'Take the failing line. Read only the negative numbers in the points and in your result. Then do the same with all others.',
        'When your code moves a number, look at the number that stood in that place before. Where does it go?',
        'Try an empty array, one without negative numbers, and one with only negative numbers.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-groups-zero',
    questionId: 'js-number-warm-ups',
    priority: 94,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['leaves a 0', 'treats -0']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-groups-zero',
      title: 'Test your condition with 0 and with -0',
      why: buildProgressAwareWhy(snapshot, 'These arrays hold a 0 or a -0. The checks look at its group, at its place in this group, and whether a -0 is still a -0.'),
      actions: [
        'Try the condition that chooses the group with -1, -0, 0 and 1, one after the other.',
        'Count the numbers in your result. Is one of them missing?',
        'Use Object.is(value, -0) to tell a -0 from a 0. For === and for String, the two are the same.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-arrays',
    questionId: 'js-number-warm-ups',
    priority: 92,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['does not change', 'a new array on every call']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-arrays',
      title: 'Compare the array before and after the call',
      why: buildProgressAwareWhy(snapshot, 'These checks look at the array that they passed to your function, or they call negativesFirst twice and compare the arrays that come back.'),
      actions: [
        'Log the array before the call and after it, and note what is different.',
        'Look up each array method that your code calls, and check whether it returns something new or changes the array itself.',
        'Compare your result with points, using ===. Do this also for points in which no number has to move.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-next-number',
    questionId: 'js-number-warm-ups',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['finds a larger number', 'smallest of all larger numbers', 'digits that occur more than once', 'zeros among the digits', 'there is no larger number', 'every number below 1000']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-next-number',
      title: 'Write down all orders of the digits',
      why: buildProgressAwareWhy(snapshot, 'These checks compare nextLarger with the right answer for short numbers. Some have equal digits or zeros, and some have no larger number.'),
      actions: [
        'Write down all numbers that have the digits of the failing number, in ascending order. The right answer stands directly behind the number itself.',
        'Compare the number with the right answer, digit by digit. How many digits at the left end stay the same?',
        'Log the digits after each step of your code, and find the first step that leads away from the right answer.',
        'Call nextLarger with 5, 64 and 5555. What comes back, and is it null?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-log-answers',
    questionId: 'js-number-warm-ups',
    priority: 88,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['multiplies the last k', 'as often as it is asked', 'two logs apart']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-log-answers',
      title: 'Write down the factors next to every call',
      why: buildProgressAwareWhy(snapshot, 'These checks record a few factors and ask for several values of k. They ask the same question twice, ask again after more factors, and use two logs side by side.'),
      actions: [
        'Record 2, 5, 1 and 3, and ask with k from 1 to 4. Work out the four answers on paper and compare.',
        'Log everything that your log stores, before and after a call of productOfLast.',
        'Create two logs and record a factor in the first one. What does the second one know?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-log-zeros',
    questionId: 'js-number-warm-ups',
    priority: 86,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['as long as a 0', 'ignores a 0', 'several zeros']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-log-zeros',
      title: 'Record a 0 and look at what the log stores',
      why: buildProgressAwareWhy(snapshot, 'In these checks the log holds one 0 or several. Some values of k reach back to a 0, others reach only the factors after it.'),
      actions: [
        'Record 4, 0, 3 and 2, and ask with k from 1 to 4. For which k is the 0 among the last k factors?',
        'Log everything that your log stores after the 0. Is a 0 or a NaN in it, and does a later answer use it?',
        'Do the same with two zeros and a few factors between them.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-log-exact',
    questionId: 'js-number-warm-ups',
    priority: 84,
    matches: (snapshot) =>
      snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['MAX_SAFE_INTEGER', 'in a long game']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-log-exact',
      title: 'Find the largest number in your log',
      why: buildProgressAwareWhy(snapshot, 'These checks compare exact products. One uses large factors, the other a game with 1,000 turns and many zeros.'),
      actions: [
        'Log the largest number that your log ever stores. The answers stay within Number.MAX_SAFE_INTEGER. Do the stored numbers stay within it too?',
        'Look for a step that rounds: a logarithm, or a division with a remainder.',
        'Play the long game with a second log that multiplies the last k factors in a loop, and stop at the first answer that differs.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-pair-speed',
    questionId: 'js-number-warm-ups',
    priority: 82,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['findPair answers within']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-pair-speed',
      title: 'Count how often findPair looks at a number',
      why: buildProgressAwareWhy(snapshot, 'These checks call findPair with longer and longer lists. In the first check, all numbers are different, and only the last two fit. In the second one, two numbers fill the list, and the first pair comes late. In the third one, every number has a partner, and the pair stands in the middle. In the last one, no two numbers fit. Each check also looks at the result, so a fast but wrong answer fails too.'),
      actions: [
        'Count how often your code looks at a number of the list, first for 1,000 numbers and then for 2,000. Is it twice as often, or four times?',
        'Look for a loop inside a loop. Methods such as indexOf, includes and splice are loops too, and so is every copy of an array.',
        'Ask yourself what you would have to remember about the numbers that you have already seen.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-log-speed',
    questionId: 'js-number-warm-ups',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['less than a second']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-log-speed',
      title: 'Count the steps of one answer',
      why: buildProgressAwareWhy(snapshot, 'These checks record 150,000 factors and ask 150,000 questions. In one game, a question follows every factor, and many questions reach far back. In the other one, three of four factors are a 0, and all questions come at the end. The answers are checked too, so a fast but wrong product fails as well.'),
      actions: [
        'Count the steps of one call of productOfLast, with k = 10 and with k = 10,000. Do the same with 10 zeros and with 10,000 zeros in the log.',
        'Count the steps of record too. Does it change values that were stored earlier?',
        'Ask yourself what record could store, so that an answer needs only a few of the stored values.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-next-speed',
    questionId: 'js-number-warm-ups',
    priority: 78,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['nextLarger answers within']),
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-next-speed',
      title: 'Count what nextLarger tries before it finds the answer',
      why: buildProgressAwareWhy(snapshot, 'This check uses numbers with up to 15 digits. The next larger number can be trillions of steps away, and the digits can have billions of orders.'),
      actions: [
        'Count how many numbers or orders your code tries for 1999, for 199,999 and for 19,999,999.',
        'Write a few long numbers above their next larger numbers. Which digits change, and which ones stay?',
        'When the answer is wrong and not slow, look for a step that cuts a large number down, such as | 0 or >> 0.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-number-warm-ups-default',
    questionId: 'js-number-warm-ups',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-number-warm-ups-default',
      title: 'Write one part, run the tests, then write the next',
      why: buildProgressAwareWhy(snapshot, 'The four parts do not need each other, and the name of each group of tests tells you which part it calls.'),
      actions: [
        'Begin with findPair and a short list in which one pair fits.',
        'Go on with negativesFirst, then with nextLarger and FactorLog.',
        'Read the rules of a part once more before you go on to the next one. Leave the long inputs for the end.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-cards',
    questionId: 'react-rest-and-graphql-list',
    priority: 130,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['one GET request loads Alder Bay']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-cards',
      title: 'Compare the four cards of Alder Bay with their data',
      why: buildProgressAwareWhy(snapshot, 'This check opens the page with REST and reads the name, the town, the price and the rating on all four cards. It also reads the list of requests, which may have one line only.'),
      actions: [
        'Find the four cabins in src/cabins.ts, and compare every text on their cards with the requirements, character by character.',
        'Look at the prices of Otter Lodge and Heron House. How many digits stand after the point?',
        'Nobody has rated Birch Hut. What does its card say?',
        'Count the lines under Requests right after the page has opened.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-query',
    questionId: 'react-rest-and-graphql-list',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['one POST request with the town in its variables']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-query',
      title: 'Read what the server says about the GraphQL request',
      why: buildProgressAwareWhy(snapshot, 'This check chooses GraphQL for Alder Bay. It reads the new line under Requests, with its method, its path, its town and its status, and then the same four cards as with REST.'),
      actions: [
        'Choose GraphQL and read the last line under Requests. When the server refuses a request, the reason stands there.',
        'When this line names no town, the server has not read one from the request. Compare the request with the comment at the top of src/server.ts.',
        'Follow one cabin of the answer through your code, and compare it with the types in the same comment. Which of its fields are objects?',
        'Compare the card of Birch Hut with REST. How does each endpoint say that nobody has rated a cabin?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-town-names',
    questionId: 'react-rest-and-graphql-list',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['show their own cabins on both endpoints']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-town-names',
      title: 'Follow two unusual names to the server',
      why: buildProgressAwareWhy(snapshot, 'This check chooses Moss & Fell and The "Old" Camp #4 on both endpoints, and waits for the cabins of these towns.'),
      actions: [
        'Choose Moss & Fell with REST. Under Requests stands the town as the server has read it. Is it the whole name?',
        'Print the URL that your code builds for each of the two towns. What do an & and a # mean in a URL?',
        'Choose The "Old" Camp #4 with GraphQL, and read what the server says. Then print the body that your code sends.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-order',
    questionId: 'react-rest-and-graphql-list',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Lowest price sorts by price']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-order',
      title: 'Change the order there and back',
      why: buildProgressAwareWhy(snapshot, 'This check chooses Lowest price, Recommended and Lowest price again. Then it chooses Gull Island, The "Old" Camp #4 and Moss & Fell, and Recommended after each of them. At the end it does the same for Alder Bay with GraphQL. It reads the cards after each step and counts the requests.'),
      actions: [
        'Choose Lowest price and then Recommended. Do the cards of Alder Bay stand as in src/cabins.ts again?',
        'Two cabins in Alder Bay cost the same, and so do both cabins in The "Old" Camp #4. Which one comes first, and what do the requirements say about it?',
        'Is the cheapest cabin really the first one, and the most expensive one the last? In Moss & Fell, the two prices differ only in the cents.',
        'Leave the order at Lowest price and choose Gull Island. In which order do its cabins come in?',
        'Choose GraphQL, Alder Bay and Lowest price. Do the cards stand in the same order as with REST?',
        'Change only the order. Is there a new line under Requests?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-saved',
    questionId: 'react-rest-and-graphql-list',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A saved cabin stays saved']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-saved',
      title: 'Save a cabin and watch it move',
      why: buildProgressAwareWhy(snapshot, 'This check saves Otter Lodge with REST and Birch Hut with GraphQL. Each time it changes the order, and then it looks at the Save buttons of this cabin and of others.'),
      actions: [
        'Save Otter Lodge and choose Lowest price. Which card has the green button now?',
        'When no button is green, the cards are new. Is there also a new line under Requests?',
        'When the button of another cabin is green, think about where the mark lives: in your list or in the card? How does React know which card belongs to which cabin?',
        'When it works with REST and not with GraphQL, print one cabin from each of your loaders and compare the two, field by field.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-rest-messages',
    questionId: 'react-rest-and-graphql-list',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['REST: a town without cabins says so']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-rest-messages',
      title: 'Compare an empty town with a failed one',
      why: buildProgressAwareWhy(snapshot, 'With REST, this check chooses Stone Ferry, Winter Pass, Cedar Point, and then Alder Bay again. It reads the message after each answer and counts the cards. At the end it counts the requests.'),
      actions: [
        'Choose Stone Ferry, Winter Pass and Cedar Point, and read their lines under Requests. Does the page make a difference between a failure and a town without cabins?',
        'Look at the page after Stone Ferry. Does it still show a card of the town before?',
        'Choose Alder Bay after a failure. Is the message gone?',
        'Does each choice add exactly one line under Requests, also when the request fails?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-graphql-messages',
    questionId: 'react-rest-and-graphql-list',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['GraphQL: a town without cabins says so']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-graphql-messages',
      title: 'Print three GraphQL answers that have failed',
      why: buildProgressAwareWhy(snapshot, 'With GraphQL, this check chooses Gull Island, Stone Ferry and Cedar Point, with the empty towns Pine Gap and Winter Pass in between, and Alder Bay at the end. It reads the message after each answer and counts the cards. After the last answer it counts the requests.'),
      actions: [
        'Choose the three towns with GraphQL and read their lines under Requests. Which status does each of them have?',
        'Print the status and the whole answer of each of them, before your code takes anything out of it. What does your loader make of every part?',
        'Choose Alder Bay after a failure. Is the message gone?',
        'Does each choice add exactly one line under Requests, also when the request fails?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-loading-after-a-message',
    questionId: 'react-rest-and-graphql-list',
    priority: 65,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['takes the place of a failure']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-loading-after-a-message',
      title: 'Leave a failure for a slow town',
      why: buildProgressAwareWhy(snapshot, 'This check waits for the failure of Stone Ferry and chooses Long Lake, which takes 1.5 seconds. It reads the message while the page still waits. Then it does the same after Winter Pass, a town without cabins, and waits for the two cards of Long Lake. At the end it waits for the failure of Gull Island on GraphQL, chooses Pine Gap, and comes back to Gull Island at once.'),
      actions: [
        'Choose Stone Ferry, wait for the message, and choose Long Lake. What does the page say before the cards come?',
        'Do the same after Winter Pass.',
        'Choose GraphQL and Gull Island, and wait for the failure. Then choose Pine Gap and Gull Island again. Is the old failure there at once?',
        'Print everything your component remembers right after such a change. Does a part of it still belong to the town before?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-last-choice',
    questionId: 'react-rest-and-graphql-list',
    priority: 60,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['only the answer to the last choice']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-last-choice',
      title: 'Choose a slow town and leave it at once',
      why: buildProgressAwareWhy(snapshot, 'This check leaves slow requests behind: Long Lake on both endpoints, and Gull Island on GraphQL. When all of them have ended, it reads the page again. It also chooses Alder Bay, High Moor and Long Lake one after the other, and reads the page while only the slow request still runs. Then it leaves Long Lake and comes back to it, so two requests for the same town are on their way. After that it changes only the endpoint, and changes it back at once. The cards on the page have to go each time. At the end it leaves Gull Island on GraphQL and comes back to it, where both requests fail.'),
      actions: [
        'Choose Long Lake and then Gull Island at once, and wait two seconds. Do the cards change again?',
        'Choose GraphQL for Gull Island, and go back to REST at once. Does a message come up later?',
        'Choose High Moor and then Long Lake at once. Does the page say Loading cabins until the cards of Long Lake are there?',
        'Choose Long Lake, wait a second, choose Winter Pass, and choose Long Lake again. Do the cards come before the last request has ended?',
        'Stay in one town, change only the endpoint, and change it back at once. Does the page say Loading cabins both times, without a card?',
        'Choose Gull Island on GraphQL, wait half a second, choose Pine Gap, and choose Gull Island again. Does the message about the failure wait for the last request?',
        'Which part of your code runs when an old answer comes in, and what could tell it that the answer is old?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-no-answer',
    questionId: 'react-rest-and-graphql-list',
    priority: 50,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['a request that gets no answer']),
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-no-answer',
      title: 'Follow a request that never gets an answer',
      why: buildProgressAwareWhy(snapshot, 'This check chooses High Moor, first with REST and then with GraphQL. No answer comes in, so the promise of request rejects. After each of them it chooses a town without cabins, and at the end it counts the requests.'),
      actions: [
        'Choose High Moor with REST, and then with GraphQL. What does the page say when the request has ended, and what does the console say?',
        'Follow the rejected promise from request through your loader to the effect. Where does your code take it up, and what does it do then?',
        'When your code stops a request, its promise rejects too. Can your code tell the two apart?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-rest-and-graphql-list-default',
    questionId: 'react-rest-and-graphql-list',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-rest-and-graphql-list-default',
      title: 'Start with REST and one town',
      why: buildProgressAwareWhy(snapshot, 'Every check opens the page with REST and Alder Bay, and waits for the first request and its four cards.'),
      actions: [
        'Write the type and the REST loader, call it when the page opens, and show the names on the cards. Then add the other texts of a card.',
        'Write the GraphQL loader when the cards are right with REST. Then follow the requirements from top to bottom, and run the checks after each of them.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'css-style-given-page-width',
    questionId: 'css-style-given-page',
    priority: 120,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Condition 1:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-width',
      title: 'Compare both sides of the page in a wide window',
      why: buildProgressAwareWhy(snapshot, 'This check opens the page in a window that is 1280 pixels wide. It measures the three .inner boxes, compares the space on the left with the space on the right, and looks where the header and the footer end.'),
      actions: [
        'Is your preview narrower than 960px? Then write a smaller limit for a moment, such as 400px, and look at the left side and the right side.',
        'Do Second Spin, the headings and the address start on one vertical line? If one of them does not, which box around it has no limit?',
        'Look at the green background. When it ends before the edge of the window, the limit is on the wrong box.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-one-line',
    questionId: 'css-style-given-page',
    priority: 110,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Condition 2:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-one-line',
      title: 'Look at both ends of the header and of the footer',
      why: buildProgressAwareWhy(snapshot, 'This check opens the page in a window that is 400 pixels wide. It measures how high the header and the footer are, where the name, the links and the address stand in them, and how wide the links are. Then it makes the name and the address shorter and measures again.'),
      actions: [
        'Make the preview narrow. Is something wider than the window?',
        'Is one of the two green boxes higher than 64px? Then there is a second line in it, or extra space around the line.',
        'The name, the links and the address are boxes that are 40px high. Compare the space above these boxes with the space below them.',
        'Change Second Spin to Spin in the inspector of the browser. The links must stay where they are.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-scroll',
    questionId: 'css-style-given-page',
    priority: 100,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Condition 3:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-scroll',
      title: 'Scroll slowly from the start to the end',
      why: buildProgressAwareWhy(snapshot, 'This check looks at a window that is 375 pixels wide and 600 pixels high. Nothing may be wider than this window, .inner has to stand in the middle, the first heading has to be 24 pixels below the header, and the labels have to be in the upper right corners of their cards. Then it scrolls down, step by step. The links must be free for a click, and the header has to stay at the top edge, as wide as the window and in front of everything else. After that, it writes short texts into the page and scrolls until the first label and then the first link are behind the header. At last it goes to the end of the page.'),
      actions: [
        'Does the header stay until the end, or does it leave at some point? Which box is around it, and how high is this box?',
        'Watch the header while the cards move past it. Which of the two is in front, and why? Look at the labels and at the links of the cards too.',
        'Go back to the start. Compare the space above the first heading with the space on the given page.',
        'Can you still click Fix a bike, and does Table 1 still stand in the corner of its card?',
        'The check cannot scroll the window when a box inside the page scrolls, or when your CSS makes scrolling smooth.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-three-cards',
    questionId: 'css-style-given-page',
    priority: 90,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Condition 4:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-three-cards',
      title: 'Look at a window that is exactly 720px wide',
      why: buildProgressAwareWhy(snapshot, 'This check opens the page in a window that is 720 pixels wide. The three cards have to start at the same height and be equally wide, with 24 pixels between them, and fill the width of .inner.'),
      actions: [
        'Does your rule for three cards already count at 720px, or only from 721px on?',
        'Which card is the widest? When it is the one with the longest text, the text decides the width.',
        'Add three widths and two gaps. The sum has to be the width of .inner, which is 680px here.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-cards-fit',
    questionId: 'css-style-given-page',
    priority: 85,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Conditions 1 and 4:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-cards-fit',
      title: 'Look at a window that is a little narrower than 1000px',
      why: buildProgressAwareWhy(snapshot, 'This check opens the page in a window that is 970 pixels wide. With 20 pixels free on each side, 930 pixels are left for .inner. The first and the last card have to be 294 pixels wide each, and nothing may be wider than the window.'),
      actions: [
        'Make the browser window about 970px wide. Can you scroll sideways?',
        'Which of your rules sets the width of .inner in this window? Add the free space on both sides to this width.',
        'Is there a query for the width in your CSS? Look at the page right above and right below its limit.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-card-links',
    questionId: 'css-style-given-page',
    priority: 80,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Condition 5:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-card-links',
      title: 'Change a text, and compare the links again',
      why: buildProgressAwareWhy(snapshot, 'This check opens the page in a window that is 720 pixels wide and compares the three links. Then it puts a short text into the second card and a much longer one into the first card, and compares the links again after each change. Each link has to stay below its text, the whole text has to be visible, and the heading When we open has to stay below the cards.'),
      actions: [
        'Copy five more sentences into the first card, in the inspector of the browser. Which links move, and which ones stay?',
        'Look at the card with the shortest text. Is it as high as the other two?',
        'Does the heading When we open move down when the first card gets higher?',
        'Look for a number in your CSS that you got from the texts of today.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-one-column',
    questionId: 'css-style-given-page',
    priority: 70,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Condition 6:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-one-column',
      title: 'Look at a window that is a little narrower than 720px',
      why: buildProgressAwareWhy(snapshot, 'This check opens the page in a window that is 718 pixels wide. Each card has to be as wide as .inner, with 16 pixels between one card and the next.'),
      actions: [
        'Make the preview narrower step by step. At which width do the cards change, and do all three change together?',
        'Compare the right edge of the cards with the end of the link Rules in the header. Both are the right end of .inner.',
        'Condition 4 and condition 6 do not have the same number for the space between the cards.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-focus',
    questionId: 'css-style-given-page',
    priority: 60,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Condition 7:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-focus',
      title: 'Go through the whole page with the Tab key',
      why: buildProgressAwareWhy(snapshot, 'In a window that is 375 pixels wide, this check gives the focus to each of the eight links, one after the other. It reads the style, the width, the color and the distance of the outline, and it looks whether the link before has lost its outline. It also reads the overflow of .inner and .links, because a box with overflow can cut the outline off.'),
      actions: [
        'Click into the green header and press Tab eight times. Does each of the eight links get the outline, and does the link before it lose it?',
        'Compare your rule with condition 7, number by number.',
        'Is the outline complete on all four sides, also around the first and the last link in the header?',
        'Is your rule written with & inside another rule? The check cannot see it there, so write it on its own.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-jumps',
    questionId: 'css-style-given-page',
    priority: 50,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['Condition 8:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-jumps',
      title: 'Click a link in the header, and look for the heading',
      why: buildProgressAwareWhy(snapshot, 'This check clicks the three links in the header, in a window that is 375 pixels wide and 400 pixels high. After each click, it compares the heading of the part with the lower edge of the header. It also measures the space above the three headings, because this space has to stay as it is, before and after a click.'),
      actions: [
        'Click Dates in the preview. What is the first line that you can read, and where is the heading?',
        'Click Rules too, in a low window. In a high one, the page ends before this heading can reach the header.',
        'Find the element with the id dates in the HTML. Where is its upper edge after the click?',
        'Does the page move immediately? The check looks right after the click.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-wide',
    questionId: 'css-style-given-page',
    priority: 45,
    matches: (snapshot) => snapshot.passCount > 0 && anyFailingTestNameIncludes(snapshot, ['All together:']),
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-wide',
      title: 'Look at the finished page in a wide window',
      why: buildProgressAwareWhy(snapshot, 'This check opens the page in a window that is 1100 pixels wide. It measures once more what the other checks have measured in other windows: both ends of the header and of the footer, the three cards and their links, the header while the page scrolls, a jump, a click on the links of the cards, and the outline.'),
      actions: [
        'Is your preview too narrow for this? Zoom out in the browser, until the cards stop getting wider.',
        'Do Rules and Contact end above and below the right edge of the third card? If one of them stops earlier, look for a given rule that limits the text beside it.',
        'Do the three cards fill the width of .inner, or does one of your rules set a limit for a card?',
        'Click Tables, and then Fix a bike. Does the second click work too, or does a box lie over the link?',
        'Which of your rules stand inside a query, although they have to count in every window? A missing } at the end of a query also takes in the rules below it.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'css-style-given-page-default',
    questionId: 'css-style-given-page',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'css-style-given-page-default',
      title: 'Start with the width, and take one condition after the other',
      why: buildProgressAwareWhy(snapshot, 'Without your rules, the page is as wide as the window, the links in the header stand below the name, and the cards stand one below the other without space between them.'),
      actions: [
        'Begin with condition 1, and then go on with the header, the footer and the cards.',
        'Run the checks after each condition. The first line under a red check says what it measured and what it expected.',
        'Leave the given rules as they are, and write your own ones below them.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-pairs',
    questionId: 'js-sort-by-frequency',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['one pair for each different item', 'pair with the highest count first']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-pairs',
      title: 'Count one short array on paper',
      why: buildProgressAwareWhy(snapshot, 'These checks call countItems with short arrays of strings and compare the whole result: which pairs it has, both parts of every pair, and the order of the pairs.'),
      actions: [
        'Take the array of the failing line and make a mark for every time an item occurs. Put the item with the most marks first, and compare your list with the result of your code.',
        'Try an array in which all items are equal, and one in which an item occurs 12 times and another one 9 times.',
        'Log what your code has stored before it reads the first item. Nothing may be counted yet at this point.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-groups',
    questionId: 'js-sort-by-frequency',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['equal ones side by side', 'begins with the most common item']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-groups',
      title: 'Compare the length of the result with the length of the array',
      why: buildProgressAwareWhy(snapshot, 'These checks call mostCommonFirst with short arrays of strings. The result holds the same items as the array, each one as often as before, but in another order.'),
      actions: [
        'Log the length of the array and the length of your result. When they differ, find out which item is missing or comes too often.',
        'Look at one entry of your result. Is it a single item, or is it a group, a pair or a longer text?',
        'Write the items of the failing line in the right order by hand, and look for the first place where your result is different.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-ties',
    questionId: 'js-sort-by-frequency',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['earlier item first', 'does not mix two items']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-ties',
      title: 'Look at two items with the same count',
      why: buildProgressAwareWhy(snapshot, 'In these checks, several items occur equally often. Then the order of their first entries decides, and all entries of an item still stand together.'),
      actions: [
        'Write the position above every entry in the array of the failing line. The first position is 0. Mark the first entry of every item.',
        'Log what your code does with two items that have the same count. Which one does it put first, and what does it look at?',
        'Swap the two items everywhere in the array and run your code again. They have to change places in the result too.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-types',
    questionId: 'js-sort-by-frequency',
    priority: 85,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['the number 7 and the string 7']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-types',
      title: 'Log the type of every item in your result',
      why: buildProgressAwareWhy(snapshot, 'This check has numbers, booleans and strings that look the same, such as 7 and the string 7. They are different items, and each of them comes back as what it was.'),
      actions: [
        'Log typeof for every item in your result, and compare it with the given array.',
        'Look at the place where your code stores a count. What does it use to find this count again? Is 7 still a number there?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-left-out',
    questionId: 'js-sort-by-frequency',
    priority: 82,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['keeps every item']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-left-out',
      title: 'Look for items that get lost or change',
      why: buildProgressAwareWhy(snapshot, 'This check uses 0, false, null, undefined, an empty string, and also the two words null and undefined as strings. All of them are items, and no two of them are the same.'),
      actions: [
        'Compare the number of pairs in your result with the number of different items in the array. Which one is missing, and which one comes back as something else?',
        'Look at every condition in your code, and ask what it does with 0, with null and with an empty string.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-undefined',
    questionId: 'js-sort-by-frequency',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['puts undefined first']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-undefined',
      title: 'Find out where undefined ends up',
      why: buildProgressAwareWhy(snapshot, 'In this check, undefined occurs most often, or it was typed in first and all counts are equal. It has to come first then, like any other item.'),
      actions: [
        'Log your data after every step, and find the first step after which undefined is missing or stands at the end.',
        'Read on MDN what the array method that changes your order does with undefined.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-nan',
    questionId: 'js-sort-by-frequency',
    priority: 78,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['every NaN as the same item']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-nan',
      title: 'Ask your code whether two NaN are the same',
      why: buildProgressAwareWhy(snapshot, 'This check has NaN several times in one array, next to null and next to strings. Every NaN belongs to the same item, and null is another one.'),
      actions: [
        'Find the line where your code compares two items or looks an item up. Try this line alone, first with NaN and NaN, and then with NaN and null.',
        'Log the count that your code has for NaN after every entry of the array in the failing line.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-strings',
    questionId: 'js-sort-by-frequency',
    priority: 76,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['any string as an item', 'not exactly equal']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-strings',
      title: 'Look at the strings that your code keeps',
      why: buildProgressAwareWhy(snapshot, 'These checks use strings such as constructor, __proto__, 10 and size: M, and strings that are almost the same, such as glove and Glove.'),
      actions: [
        'Look up the count of constructor before you count anything. What do you get?',
        'Count one __proto__, one 10 and one 2, and log everything that your code has stored, in the order in which it comes.',
        'Look for a step that changes a string, joins it with other text or cuts it.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-empty',
    questionId: 'js-sort-by-frequency',
    priority: 72,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['for an empty array']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-empty',
      title: 'Go through your code with an empty array',
      why: buildProgressAwareWhy(snapshot, 'An empty array has no most common item and no highest count. Both functions still return an array for it, an empty one.'),
      actions: [
        'Call both functions with [] and go through them line by line. Note the value of every variable.',
        'Look at the steps that need at least one item, such as reading the first pair or the highest count.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-given-array',
    questionId: 'js-sort-by-frequency',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['does not change the given array']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-given-array',
      title: 'Compare the array before and after the call',
      why: buildProgressAwareWhy(snapshot, 'This check copies the array, calls your function and compares the array with the copy. It begins with 2 items and goes up to 50,000.'),
      actions: [
        'Log a copy of the array before the call and the array itself after it, and note what is different.',
        'Go through all methods that your code calls on items. Which of them change the array that they are called on?',
        'Look for a condition on the length. The array has to stay the same at any length.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-new-array',
    questionId: 'js-sort-by-frequency',
    priority: 68,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['a new array on every call', 'counts again when an item']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-new-array',
      title: 'Call each function twice',
      why: buildProgressAwareWhy(snapshot, 'These checks call each function more than once, also after an item was added or corrected. Every call returns a new array, and the result fits the items that are in the array at this moment.'),
      actions: [
        'Look for a path through your code that returns items itself, for example for a short array or when nothing has to move.',
        'Look for data that your code keeps outside of the function. The second call then finds what the first one has left there.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-long-mixed-array',
    questionId: 'js-sort-by-frequency',
    priority: 60,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['70 different items']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-long-mixed-array',
      title: 'Find the first pair that is different',
      why: buildProgressAwareWhy(snapshot, 'This check puts 70 different items of all types into one array. Ten of them occur once, ten of them twice, and so on up to seven times.'),
      actions: [
        'Compare the two lists in the message and find the first place where they differ. The message shows only the first 20 entries, so log your result when they are all the same.',
        'Which item stands at that place, and what is its type? Make a short array with this item and the ones next to it, and run your code with it.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-speed',
    questionId: 'js-sort-by-frequency',
    priority: 50,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['stays fast with 50,000 items']),
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-speed',
      title: 'Count how many items your code reads',
      why: buildProgressAwareWhy(snapshot, 'These checks use arrays with 2,000 to 50,000 items. Either all of them are different, or half of them or nine out of ten are equal and the others different, or half of them occur once and the others twice.'),
      actions: [
        'Read the message first. `took … ms` means too slow. `firstWrongPair` means fast enough, but the pair at this position is wrong. Both messages name the array. `Maximum call stack size exceeded` means that a function calls itself too often, or that one call gets too many arguments.',
        'When it is too slow, count how many items your code reads for an array with 10 different items, and then for one with 20. Four times as many is too much for a long array.',
        'Look at every method that you call inside a loop or inside a callback. How many items does this one call read?',
        'Look for copies. When an array is copied for every item, all of its items are read again each time.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-sort-by-frequency-default',
    questionId: 'js-sort-by-frequency',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-sort-by-frequency-default',
      title: 'Write countItems first',
      why: buildProgressAwareWhy(snapshot, 'Begin with an array of three or four strings, and try the other rules after that.'),
      actions: [
        'Take an array such as scarf, glove, glove, and write both results on paper.',
        'Get the counts right first, then the order, and then the items with equal counts. Run the tests after every step.',
        'At the end, read the rules one by one and try one short array for each of them.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-inputs',
    questionId: 'js-count-subarrays-substrings',
    priority: 102,
    matches: (snapshot) =>
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          includesAny(errorLine, ['changed an array of']) ||
          (includesAny(name, ['does not change']) && includesAny(errorLine, ['deeply equal'])),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-inputs',
      title: 'Compare the array before and after the call',
      why: buildProgressAwareWhy(snapshot, 'The tests look at the array that they passed to your function, also when it is long. It has to hold the same numbers in the same order as before.'),
      actions: [
        'Log the array before the call and after it, and note what is different.',
        'Look up each array method that your code calls, and check whether it returns something new or changes the array itself.',
        'Does your code treat a long array in another way than a short one? The message names the length.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-call-stack',
    questionId: 'js-count-subarrays-substrings',
    priority: 101,
    matches: (snapshot) => anyFailingErrorIncludes(snapshot, ['call stack', 'too much recursion']),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-call-stack',
      title: 'Look for calls inside calls',
      why: buildProgressAwareWhy(snapshot, 'The message "Maximum call stack size exceeded", or in Firefox "too much recursion", means that too many calls were open at the same time. A browser allows only some thousand of them.'),
      actions: [
        'Does one of your functions call itself? Log its arguments, and check that it stops at some point.',
        'When it calls itself once for every entry, it cannot work for a long input. Write these steps as a loop.',
        'A call such as Math.max(...list) hands over every entry as an argument of its own. For a very long list, that is too much as well.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-groups',
    questionId: 'js-count-subarrays-substrings',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['groups with a round zoom', 'a single lens as a group', 'the one lens that has a round zoom', 'no single lens has a round zoom', 'leaves no lens out', 'groups by their place', 'when no group has a round zoom']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-groups',
      title: 'Write down every group of a short row',
      why: buildProgressAwareWhy(snapshot, 'These checks call groupsWithRoundZoom with short rows. A group is one or more lenses side by side, and every place counts.'),
      actions: [
        'Open the failing test and take one of its rows. Write down all groups that start at the first lens, then all that start at the second, and so on. Multiply each group, and mark the ones with a round zoom.',
        'Log every group that your code counts, with its first and its last position. Which one is missing, and which one should not be there?',
        'Take the row 15, 1, 1, 6. What does your code know about the 15 when it comes to the 6?',
        'Try an empty row, a row with the lens 20, and a row with the lens 9.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-plain-glass',
    questionId: 'js-count-subarrays-substrings',
    priority: 99,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['plain glass at one end', 'a row that is turned around']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-plain-glass',
      title: 'Write down the groups with and without the 1',
      why: buildProgressAwareWhy(snapshot, 'These rows hold plain glass, or they come once from the left and once from the right. A 1 changes no zoom, but a group with it is another group.'),
      actions: [
        'Take the row 1, 4, 5, 1. Write down all groups with a round zoom, and compare their number with your result.',
        'Do the same with 2, 5, 9 and then with 9, 5, 2. Which group does your code find in one row and not in the other?',
        'What does your code do at a 1? Log everything that it still remembers from the lenses before.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-large-zooms',
    questionId: 'js-count-subarrays-substrings',
    priority: 96,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['zoom is very large', 'rows of 400 lenses', 'short rows of lenses']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-large-zooms',
      title: 'Find the largest number in your code',
      why: buildProgressAwareWhy(snapshot, 'These checks use groups with a very large zoom, rows of 400 lenses, and 500 short rows in no special order.'),
      actions: [
        'Log the largest number that your code stores for 20 lenses with the number 7. Is it still exact? Number.isSafeInteger(value) tells you.',
        'What do you have to know about a zoom to say whether it is a multiple of 10? Does your code need more than that?',
        'Does your code stop after a fixed number of lenses? A group can be as long as the whole row.',
        'When only the short rows fail, take the first row of the message and write down its groups.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-parts',
    questionId: 'js-count-subarrays-substrings',
    priority: 94,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['no room comes more than twice', 'an empty walk']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-parts',
      title: 'Write down the parts by their length',
      why: buildProgressAwareWhy(snapshot, 'These checks use walks in which no room comes more than twice, a walk with one letter, and an empty walk. In all of them, every part counts.'),
      actions: [
        'Take the walk bee. Write down all parts with one letter, then with two, then with three. Compare their number with your result.',
        'Log every part that your code counts. Which one is missing?',
        'What does your code return for an empty text and for a single letter?',
        'Call partsWithoutThirdVisit twice with the same walk. Do you get the same number both times?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-letters',
    questionId: 'js-count-subarrays-substrings',
    priority: 92,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['a small and a capital letter', 'all 52 rooms']),
      ) &&
      // A mistake with a third visit can fail these checks too. Then the rule about third visits fits better.
      !anyFailingTestNameIncludes(snapshot, ['parts with a third visit', 'parts by their place', 'several times in a row', 'first room comes three times', 'several rooms come three times']),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-letters',
      title: 'Give every room its own value',
      why: buildProgressAwareWhy(snapshot, 'These walks mix small and capital letters, up to a walk with all 52 rooms. A small letter and its capital are two rooms.'),
      actions: [
        'Call partsWithoutThirdVisit with aAAab. No room comes more than twice in it, so how many of the 15 parts count?',
        'Look for a step that changes a letter or turns it into a number. Log this number for a, z, A and Z. Is each one different, and does your code have a place for it?',
        'Try walks with 26, 27, 32, 33 and 52 different rooms, each walk three times in a row. From which number of rooms on is your result wrong?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-third-visits',
    questionId: 'js-count-subarrays-substrings',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['parts with a third visit', 'parts by their place', 'several times in a row', 'first room comes three times', 'several rooms come three times', '500 short walks']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-third-visits',
      title: 'Check the part that your code looks at',
      why: buildProgressAwareWhy(snapshot, 'In most of these walks, a room comes three times or more. It can come several times in a row, it can be the first room of the walk, or several rooms can do it.'),
      actions: [
        'Open the failing test and take one of its walks. Write the positions under the letters, starting with 0. Log the first and the last position of the part after every letter. Is there ever a room three times between them?',
        'What does your code do when a visit is at position 0?',
        'Go through deeded by hand. What does your code do at the last letter, and what does it still remember about the letters that it left out?',
        'Log every part that your code counts for hmmm. The letter m is a part three times, because it stands at three places.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-limits',
    questionId: 'js-count-subarrays-substrings',
    priority: 89,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['exactly twice as many photos', 'a little more than twice as many']),
      ) &&
      // When one of these fails too, the mistake is not at the limit. Then the rule about both sides fits better.
      !anyFailingTestNameIncludes(snapshot, ['the first helper too much', 'the second helper too much', 'cuts by their place', 'boxes in their order']),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-limits',
      title: 'Look at two sides close to the limit',
      why: buildProgressAwareWhy(snapshot, 'In these checks, one helper gets exactly twice as many photos as the other, or only a little more. Exactly twice as many is still fair.'),
      actions: [
        'Take the boxes 10 and 20, and then 10 and 21. Log every comparison of your code with the numbers in it. Which of the two cuts does it count?',
        'Do the same with 14 and 7, and then with 15 and 7. Now the first helper has more.',
        'Does your code round a number, or does it use a number such as 0.33? With a million photos, a small difference is enough for a wrong answer.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-cuts',
    questionId: 'js-count-subarrays-substrings',
    priority: 88,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['counts the fair cuts', 'exactly twice as many photos', 'a little more than twice as many', 'the first helper too much', 'the second helper too much', 'boxes in their order']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-cuts',
      title: 'Write down both sides for every cut',
      why: buildProgressAwareWhy(snapshot, 'These checks call fairCuts with short rows. The fair cuts can be anywhere in the row, and either helper can be the one with too many photos.'),
      actions: [
        'Open the failing test and take one of its rows. Write down the photos on both sides for every cut between two boxes, and mark the fair cuts.',
        'Log every cut that your code looks at, with both sides. Is one missing, and are the boxes still in their order?',
        'Take the boxes 20, 15, 6 and then 6, 15, 20. Each row has one fair cut. What does your code return?',
        'What does your code do after a cut that is not fair?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-no-place-to-cut',
    questionId: 'js-count-subarrays-substrings',
    priority: 87,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['no place to cut']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-no-place-to-cut',
      title: 'Try a row without a place to cut',
      why: buildProgressAwareWhy(snapshot, 'A cut is always between two boxes. With a single box or without any box there is no such place, so the result is 0.'),
      actions: [
        'Call fairCuts with an empty list, with [8] and with [0]. Log what your code returns, or the error that it throws.',
        'Log the place of every cut that your code counts for [0, 0]. Is there a box on both sides of it?',
        'Which value does your code read from an empty list, and what does it do with it?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-empty-boxes',
    questionId: 'js-count-subarrays-substrings',
    priority: 86,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['next to an empty box', 'all boxes are empty']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-empty-boxes',
      title: 'Look at rows with empty boxes',
      why: buildProgressAwareWhy(snapshot, 'In these checks, some boxes are empty or all of them are. An empty box keeps its place in the row.'),
      actions: [
        'Take the boxes 9, 0, 8. Write down both cuts with the photos on both sides, and compare their number with your result.',
        'Take two empty boxes. Both helpers get 0 photos, and the rules call this cut fair. Log every number that your code works out for it. Is one of them NaN?',
        'Does your code ask whether a number of photos is there, for example with if (first)? What happens there when the number is 0?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-billions',
    questionId: 'js-count-subarrays-substrings',
    priority: 84,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['billions of photos', 'short rows of boxes']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-billions',
      title: 'Log the total and both sides',
      why: buildProgressAwareWhy(snapshot, 'One of these checks uses 4,500 boxes with 1,000,000 photos each, so there are 4.5 billion photos. The other one uses 500 short rows in no special order.'),
      actions: [
        'Log the total and both sides of the first cut that your code counts. Is one of these numbers negative, or not a whole number?',
        'Look for an operator that cuts a number down to 32 bits, such as | 0, << 1 or >> 1.',
        'Does your code allow a small difference, or does it use a rounded number such as 0.3333333? In one of these rows, a cut misses the limit by only two photos.',
        'Log the first and the last cut that your code counts for 9 boxes with the number 1. How many boxes does each helper get there?',
        'When only the short rows fail, take the first row of the message and write down both sides for every cut.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-long-numbers',
    questionId: 'js-count-subarrays-substrings',
    priority: 83,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          includesAny(name, ['gives the right number within half a second']) && includesAny(errorLine, ['deeply equal']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-long-numbers',
      title: 'The result is wrong only for a long input',
      why: buildProgressAwareWhy(snapshot, 'Your code was fast enough here, but the number is not right. The message names the length and both numbers. Long rows make large numbers: there can be billions of groups, and 100 billion photos.'),
      actions: [
        'Compare the two numbers in the message. Do they differ by 1, or by more than 4 billion?',
        'When the check calls partsWithoutThirdVisit, try short walks of the same kind: mmmm, or a few rooms again and again, such as abcabcabc.',
        'Look for something that keeps only 32 bits of a number, such as | 0, << 1, >>> 0 or a Uint32Array.',
        'Does your code use a rounded number such as 0.3333333333, or does it allow a small difference? In the longest row of boxes, one cut misses the limit by only two photos.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-lens-speed',
    questionId: 'js-count-subarrays-substrings',
    priority: 82,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['groupsWithRoundZoom gives the right number within']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-lens-speed',
      title: 'Count how often your code looks at a lens',
      why: buildProgressAwareWhy(snapshot, 'These checks use longer and longer rows, up to 100,000 lenses. In the first one, no lens has a round zoom on its own. In the second one, most groups have a round zoom. In the third one, nearly every lens is plain glass, and in the last one, nearly every lens has the number 2. The message names the length.'),
      actions: [
        'Count the steps of your code for 1,000 lenses and for 2,000. Are there twice as many, or four times as many?',
        'Look for a loop inside a loop. Methods such as slice, reduce and filter are loops too. Which lenses do they look at again?',
        'Write down all groups with a round zoom that end at one lens, and then all that end at the next one. What do the two lists have in common?',
        'Look for a loop that goes back or ahead until it finds a certain lens. How far does it go when there is no such lens?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-walk-speed',
    questionId: 'js-count-subarrays-substrings',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['partsWithoutThirdVisit gives the right number within']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-walk-speed',
      title: 'Count how often your code looks at a letter',
      why: buildProgressAwareWhy(snapshot, 'These two checks use longer and longer walks, up to 35,000 letters. In one of them, the same 52 rooms come again and again. In the other one, all letters are the same.'),
      actions: [
        'Count the steps of your code for 1,000 letters and for 2,000. Are there twice as many, or four times as many?',
        'A part that has a room three times does not get better when it gets longer. Does your code still look at longer ones?',
        'Look at every slice, every split and every filter in a loop. How many letters does each of them read?',
        'Does your code keep a list for each room? How long does this list get when all letters are the same, and how often does your code go through it?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-box-speed',
    questionId: 'js-count-subarrays-substrings',
    priority: 78,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['fairCuts gives the right number within']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-box-speed',
      title: 'Count how often your code adds a box',
      why: buildProgressAwareWhy(snapshot, 'These checks use longer and longer rows, up to 100,000 boxes. In the first one, nearly every box holds 1,000,000 photos. In the second one, nearly every box is empty. In the third one, boxes with one photo and with two photos take turns.'),
      actions: [
        'Count the additions of your code for 1,000 boxes and for 2,000. Are there twice as many, or four times as many?',
        'Write down both sides for two cuts that are one box apart. What changes from one to the other?',
        'Methods such as slice, reduce and shift can go through all boxes in one call.',
        'Look for a loop that goes back over empty boxes. How far does it go when nearly every box is empty?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-count-subarrays-substrings-default',
    questionId: 'js-count-subarrays-substrings',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-count-subarrays-substrings-default',
      title: 'Write one function, run the tests, then write the next',
      why: buildProgressAwareWhy(snapshot, 'The three functions do not need each other, and the name of each group of tests tells you which one it calls.'),
      actions: [
        'Begin with fairCuts and a list of two boxes, such as 10 and 20.',
        'Go on with partsWithoutThirdVisit and a walk of three letters, then with groupsWithRoundZoom and a row without plain glass.',
        'Read the rules of a function once more before you go on to the next one. Leave the long inputs for the end.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-lamps',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['without a lit neighbour', 'at the left end and at the right end', 'stand side by side', 'only every second lamp is lit', 'without a lit lamp']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-lamps',
      title: 'Look at one line lamp by lamp',
      why: buildProgressAwareWhy(snapshot, 'These checks call singleLamps with short lines. The message shows the line and the number that your code returned.'),
      actions: [
        'Copy the failing line and mark every lit lamp without a lit neighbour. Which other lamp does your code count, or which one does it miss?',
        'Log for every lamp what your code takes for its left and for its right neighbour, also for the first and for the last lamp.',
        'Try the numbers 1, 9, 21 and 14. Their lines are 1, 1001, 10101 and 1110. Then try the number 0.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-long-lines',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 98,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['at any place in a line', 'lamps in a row are lit', 'lines with 32 to 53 lamps']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-long-lines',
      title: 'Compare the two ends of a long line',
      why: buildProgressAwareWhy(snapshot, 'These lines have up to 53 lamps. From 2,147,483,648 on, a number has 32 or more binary digits. The message shows the first line that fails.'),
      actions: [
        'Call singleLamps with 2 ** 20, 2 ** 31, 2 ** 32 and 2 ** 40. Each of these lines has one lit lamp.',
        'Log the number after the first step of your code. Does it still hold the lamps at the left end?',
        'Look up every operator that your code uses on the number. How many binary digits does it work with?',
        'When your code cuts a line into parts, look at the lamps on both sides of each cut.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-digits',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 96,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['magnets of every digit', 'fewest magnets that has enough', 'farthest to the left', 'no digit has enough']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-digits',
      title: 'Write the magnets under each digit',
      why: buildProgressAwareWhy(snapshot, 'These checks call digitToTakeDown with short numbers and strings. The message shows the number, the magnets that the job needs, and the digit that your code returned.'),
      actions: [
        'Write the magnets of each digit under the failing number. Which digits have enough for the job? Which of them has the fewest?',
        'Call digitToTakeDown with a single digit and let the job need 1 to 14 magnets. What is the largest number that still gives the digit? It should be the number on the page.',
        'Log which digit your code prefers after each step. What happens when the next digit has the same number of magnets?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-all-digits',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 94,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['a 0 in the number 0', 'digit of a very large number', 'digit of a long string', 'single 0 at any place']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-all-digits',
      title: 'Log the digits that your code sees',
      why: buildProgressAwareWhy(snapshot, 'These numbers are a single 0, have zeros at the front, or have many digits. The digit that the crew takes down can be a 0.'),
      actions: [
        "Log each digit that your code looks at for 0, for '0', for '007' and for the failing number. Is one missing or changed?",
        'Does your code change the type of the number? Log the value before and after this step.',
        'Look at every condition in your code. What does it do when the digit or the number is 0?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-cables',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 92,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['up to 12 wires', 'split down to single wires', 'one tool is enough', 'both tools are needed', 'up to 1,000 wires']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-cables',
      title: 'Split the cable that is left',
      why: buildProgressAwareWhy(snapshot, 'These checks use small cables. The message shows the size and the wires that your code takes out. If it names a time instead, your code prepares too much before its first answer, or it works too long for each one.'),
      actions: [
        'Subtract your result from the size and split this cable by hand. Does it end in single wires?',
        'Is there a larger cable, not above the size, that also ends in single wires?',
        'Call wiresToRemove with 1, 11, 16 and 22. No wire has to come out of these cables.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-large-cables',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['large cables with up to 9 wires', 'when billions of wires']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-large-cables',
      title: 'Count the steps, then check the result',
      why: buildProgressAwareWhy(snapshot, 'These checks use cables with up to 5,000,000,000,000,000 wires. When the message names a time, your code does too much work. When it shows a number, the result is wrong for a large cable. A value may be rounded on the way.'),
      actions: [
        'Count how often the innermost line of your code runs for the sizes 1,000, 1,000,000 and 1,000,000,000. What does that mean for the largest cable?',
        'Write down all sizes up to 100 from which no wire has to come out. Does your code return 0 for each of them?',
        'When only the number is wrong, subtract it from the size. Can the cable that is left be split down to single wires? Is there a larger one, not above the size?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-steps',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 88,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['adds, subtracts and multiplies', 'steps one after the other', 'digit of the number in a step', 'steps with a 0']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-steps',
      title: 'Follow the counter through one list',
      why: buildProgressAwareWhy(snapshot, 'These checks call counterShows with short lists. The message shows the start, the steps and the number that your code returned.'),
      actions: [
        'Take the failing list and write down the counter after every step. Log the same values in your code. Where do they differ for the first time?',
        'Log the sign and the number that your code reads from each step, also for a number with two digits.',
        "Try a list with the single step 'x0', and a list with more steps behind it.",
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-wheels',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 86,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['last two digits of a counter', 'goes on with 99 below 0', 'when the list is empty', '120 mixed lists']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-wheels',
      title: 'Compare the counter with the wheels',
      why: buildProgressAwareWhy(snapshot, 'These checks use counters above 99 and below 0. The result has to be the number that the two wheels show.'),
      actions: [
        'Write down what the wheels show for the counters 3, 100, 148, -1, -7, -100 and -250. Call counterShows with each of them and an empty list, and compare.',
        'Log the counter that your code has just before it returns the result. Which sign does it have?',
        'Which values can your last line return? Look for one below 0 and for one above 99.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-list',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 84,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['leaves the list of steps', 'same list is used']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-list',
      title: 'Use the same list twice',
      why: buildProgressAwareWhy(snapshot, 'These checks look at the array that they passed to your function, and use one array for several calls.'),
      actions: [
        'Log the array before the call and after it, and note what is different.',
        'Look up each array method that your code calls on the steps. Does it return something new, or does it change the array itself?',
        'Call your function with the same array twice, first with the start 7 and then with 20. Does anything from the first call reach the second one?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-long-lists',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 82,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['lists of 7 to 60 steps', 'lists of about 200 steps']),
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-long-lists',
      title: 'Watch the counter grow',
      why: buildProgressAwareWhy(snapshot, 'These lists are long. The message shows the start, the steps that come again and again, and the length of the list.'),
      actions: [
        "Call counterShows with the start 1 and with lists of 5, 10, 30 and 200 steps that are all 'x99', and log the counter after the last step.",
        'Pass each of these values to Number.isSafeInteger. Which of them are still exact?',
        '99 to the power of 10 ends with 01. What does your code return for the list of 10 steps?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-digit-and-bit-warm-ups-default',
    questionId: 'js-digit-and-bit-warm-ups',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-digit-and-bit-warm-ups-default',
      title: 'Take the four functions one at a time',
      why: buildProgressAwareWhy(snapshot, 'The tests take all four functions from the default export of the starter and check each of them on its own.'),
      actions: [
        'Start with the examples on the page. Call one function with an example and compare the result.',
        'Finish one function before you begin the next. A function that still throws fails only its own checks.',
        'Check that the default export is still the object with all four functions.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-order',
    questionId: 'js-priority-queue-class',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, [
            'in the order that compare gives',
            'in which six items arrive',
            'orders objects by any rule',
            'only at the sign',
          ]),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-order',
      title: 'Follow a short list through the queue',
      why: buildProgressAwareWhy(snapshot, 'These checks push a few items, pop all of them and compare the order. The other two parts are easier to check when the queue works.'),
      actions: [
        'Take a list that fails, and remove items as long as it still fails. Many mistakes need at least four items, and some need six.',
        'Write down what your queue should store after every push and every pop of that list, and compare it with a log. Where do the two differ for the first time?',
        'Find every place where your code compares two items. Does it call compare there, and what does it do with 0, with -0.5 and with 3?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-empty-peek-size',
    questionId: 'js-priority-queue-class',
    priority: 98,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, [
            'while the queue is empty',
            'next item with peek',
            'has a size that counts',
          ]),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-empty-peek-size',
      title: 'Try a queue with no item and with one item',
      why: buildProgressAwareWhy(snapshot, 'These checks read size, peek and pop while the queue has no item, one item or a few items.'),
      actions: [
        'Push one item, pop it, and pop once more. Log size and everything that the queue stores after each of the three calls.',
        'Call peek twice in a row and read size before and after. What has changed?',
        'Read size without brackets, as the checks do. Is it a number?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-items',
    questionId: 'js-priority-queue-class',
    priority: 96,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, [
            'can be filled again',
            'one of several equal items',
            'an empty text, false, null and arrays',
            'the pushed objects themselves',
            'keeps two queues apart',
          ]),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-items',
      title: 'Check which items you treat differently',
      why: buildProgressAwareWhy(snapshot, 'These checks use equal items, the same object several times, 0, an empty text, false, null, arrays, frozen objects, or two queues at the same time.'),
      actions: [
        'Look for conditions that test an item itself, such as if (item). Which items does this condition take for "no item"?',
        'Push the same object twice, and then push an array. Log size after every push. Does it grow by one each time? What happens when you pop an object and push it again?',
        'Does your code copy an item, freeze it, or write something on it, such as its position?',
        'Make two queues, push an item into the first one and log both. What do the two share?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-long-mix',
    questionId: 'js-priority-queue-class',
    priority: 94,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) && includesAny(name, ['in a long mix of pushes and pops']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-long-mix',
      title: 'Find a shorter case that fails',
      why: buildProgressAwareWhy(snapshot, 'This check takes turns between push and pop and compares every answer with a plain list. The error names the step.'),
      actions: [
        'Write a loop that pushes and pops small numbers in turns. After every step, sort a copy of the items that should be in the queue. Is its first item the one that peek returns?',
        'Use fewer items until the mistake is short enough to follow on paper.',
        'Look at every method and ask: what does it expect of the stored items, and does the method that ran before leave them that way?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-calls-of-compare',
    questionId: 'js-priority-queue-class',
    priority: 92,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) && includesAny(name, ['calls compare at most']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-calls-of-compare',
      title: 'Count the calls of compare',
      why: buildProgressAwareWhy(snapshot, 'This check calls push, peek and pop 2,000 times each and counts how often compare is called. The items are mixed, or they rise, or they fall, or all of them are equal, or they come from both ends in turns.'),
      actions: [
        'Count the calls for 1,000 and for 2,000 items, first with all pushes before the pops and then in turns. If the second number is four times as large, your code compares too much.',
        'Which of your methods looks at every waiting item? How often does it run when pushes and pops take turns?',
        'Think about a queue that is in order when one more item arrives. With how many of the waiting items do you have to compare it?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-boat-order',
    questionId: 'js-priority-queue-class',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['the boat that is back first', 'go out again and again']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-boat-order',
      title: 'Write down when every boat is back',
      why: buildProgressAwareWhy(snapshot, 'These checks call tripStarts with one, two or three boats and compare the start minutes of all visitors.'),
      actions: [
        'Take the failing list. For every visitor, write down when each boat is back, which boat they take, and when their trip ends. Then log the same in your code.',
        'Who is the first visitor with a wrong minute? Which boat did your code give them, and which one was back first?',
        'Is there a null where a 0 belongs? Then look for ||, and for conditions such as if (start).',
        'Try one long trip and then a few short ones. Does the next visitor take the boat that left first, or the one that is back first?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-closing-time',
    questionId: 'js-priority-queue-class',
    priority: 88,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['ends after closing time', 'when somebody gets no boat', 'for a long line of visitors']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-closing-time',
      title: 'Look at the visitor who gets no boat',
      why: buildProgressAwareWhy(snapshot, 'In these checks, some trips end exactly at closing time, and others would end later.'),
      actions: [
        'Which two numbers do you compare, and what happens when they are equal? Read the rule about closing time again.',
        'Log your boats before and after a visitor who gets no boat. Is anything different?',
        'Do the visitors behind them still have their turn? Count the entries of your result.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-no-boats',
    questionId: 'js-priority-queue-class',
    priority: 86,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) && includesAny(name, ['without boats, without visitors']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-no-boats',
      title: 'Try it without boats and without visitors',
      why: buildProgressAwareWhy(snapshot, 'This check uses empty lists, more boats than visitors, and boats that are back after closing time.'),
      actions: [
        'Call tripStarts without boats and log the first value that your code reads. What is this value plus 30, and is that larger than closing?',
        'What does your code do with a boat that is back only after closing time?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-crew-pay',
    questionId: 'js-priority-queue-class',
    priority: 84,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['by the same rate', 'does not round the rate']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-crew-pay',
      title: 'Work out the pay of one crew',
      why: buildProgressAwareWhy(snapshot, 'In these checks there is only one possible crew: everybody on the list.'),
      actions: [
        'Is your result null? Then your code never looks at this crew. Is it a number? Then the mistake is in the pay.',
        'Take the people of the failing check. Which rate does each of them need at least? Which rate fits all of them?',
        'Multiply this rate by the skill points of each person. Does everybody get at least their lowest fee, and do these numbers add up to your result?',
        'Search your code for Math.round, Math.ceil, Math.floor and toFixed. Where does a fraction get lost?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-crew-choice',
    questionId: 'js-priority-queue-class',
    priority: 82,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, [
            'the crew with the lowest total',
            'a crew of one and a crew of everybody',
            'equal rates, equal skills',
            'for a crew of every size',
          ]),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-crew-choice',
      title: 'Compare your crew with all others',
      why: buildProgressAwareWhy(snapshot, 'These checks have up to twelve people, and the error lists them with the total that is expected.'),
      actions: [
        'Let your code log the crew that it chose. Then work out the totals of a few other crews by hand. Which one is cheaper, and what makes it cheaper?',
        'Write a second function that tries every crew of the short list. Compare the two results for many small random lists.',
        'Ask two questions about the best crew: who decides its rate, and why are the others in it?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-crew-null-or-0',
    questionId: 'js-priority-queue-class',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['when there are not enough people', 'when a whole crew works for nothing']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-crew-null-or-0',
      title: 'Do not mix up null and 0',
      why: buildProgressAwareWhy(snapshot, 'These checks have too few people for the crew, or people whose lowest fee is 0.'),
      actions: [
        'What does your function return when it never finds a complete crew?',
        'What does it return when the best total is 0? Look at every || and at every condition that uses the total.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-crew-large-numbers',
    questionId: 'js-priority-queue-class',
    priority: 79,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) && includesAny(name, ['works with 2,000 skill points']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-crew-large-numbers',
      title: 'Look for a limit in your code',
      why: buildProgressAwareWhy(snapshot, 'This check has people with 2,000 skill points, and a crew that costs more than 4 billion coins.'),
      actions: [
        'Which number stands for "no total yet" in your code? Can a real total be larger than this number?',
        'Does your code have a list with one place for every number of skill points? Is there a place for 2,000 too?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-input-unchanged',
    questionId: 'js-priority-queue-class',
    priority: 78,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['changes neither of the two lists', 'changes neither the list nor the people']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-input-unchanged',
      title: 'Compare the list before and after the call',
      why: buildProgressAwareWhy(snapshot, 'The code that calls your function still needs its list. These checks call your function with short and with long lists, and then compare them with a copy.'),
      actions: [
        'Log the lists before and after the call. Has the order changed, a number, or a property of a person?',
        'Which methods in your code change the array on which they are called? On which array do you call them?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-trips-too-slow',
    questionId: 'js-priority-queue-class',
    priority: 76,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['tripStarts gives the right minutes in time']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-trips-too-slow',
      title: 'Count the steps for one visitor',
      why: buildProgressAwareWhy(snapshot, 'These checks use up to 200,000 boats and 50,000 visitors. The boats are back at mixed times, or all at the same minute, or one of them is back long before the others, or all of them are back too late. The check with mixed times has a second part, in which every boat is back at a minute of its own.'),
      actions: [
        'Does the error name a time, or does it show wrong minutes? With wrong minutes, make the same lists with 10 boats and 5 visitors, and follow them on paper.',
        'What does your code do for one visitor? Does it look at many boats or many minutes, or does it move a large part of a list?',
        'Take a list like the one in the check that fails, with 20,000 boats and 5,000 visitors, and measure the time. Then take twice as many of both. If that takes about four times as long, and not twice as long, find the loop or the array method that causes it.',
        'Does the error say "Maximum call stack size exceeded"? Then one call gets too many arguments, or a function calls itself for every visitor.',
        'If your queue also fails the check that counts the calls of compare, start there.',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-crew-too-slow',
    questionId: 'js-priority-queue-class',
    priority: 74,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      snapshot.failedTests.some(
        ({ name, errorLine }) =>
          !includesAny(errorLine, ['not implemented']) &&
          includesAny(name, ['cheapestCrew gives the right total in time']),
      ),
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-crew-too-slow',
      title: 'Find the work that is done again',
      why: buildProgressAwareWhy(snapshot, 'In this check, the list gets longer and longer, up to 70,000 people. The crew of a long list is three quarters of them, or only 10 people. The people ask for more than 50,000 different rates.'),
      actions: [
        'Does the error name a time or a wrong total? With a wrong total, look for a place that rounds a number, or for crews that your code leaves out.',
        'If it is a time, look at the number of people. Below 30, your code tries too many crews. With some thousands, it sorts or searches the same people again and again.',
        'When one more person can join, what changes in your crew, and what stays as it was?',
      ],
      confidence: 0.8,
    }),
  },
  {
    ruleId: 'js-priority-queue-class-default',
    questionId: 'js-priority-queue-class',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'js-priority-queue-class-default',
      title: 'Write one part after the other',
      why: buildProgressAwareWhy(snapshot, 'The three parts can be written and checked one after the other. The two functions do not have to use the class.'),
      actions: [
        'Start with PriorityQueue: the constructor, size, push, pop and peek. Run the checks before you go on.',
        'When the queue works, write tripStarts, and then cheapestCrew. A function that still throws "Not implemented" fails all of its checks.',
        'Read the first check that fails, and call the same code with the same small input in the console.',
        'Keep the default export with PriorityQueue, tripStarts and cheapestCrew.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-sortable-api-table-rows',
    questionId: 'react-sortable-api-table',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['March and April show Loading ponds']),
    buildHint: (snapshot) => ({
      ruleId: 'react-sortable-api-table-rows',
      title: 'Compare the first table with the answer of the server',
      why: buildProgressAwareWhy(snapshot, 'This check waits a moment for Loading ponds. As long as this text is there, there may be no table, no error and no text about an empty list. After that it reads the four headings and every cell of March, and it looks for a heading that is marked too early. Then it presses Frogs, chooses April and reads the new table in the same way. At the end it chooses March again, which has to send a new request.'),
      actions: [
        'Open the preview again. What is on the page before the first answer is in? With which values does your state start, and what does the page show for them?',
        'Put your table beside the list marchPonds in src/counts.ts, and go through it cell by cell. Look at London Road and old quarry first.',
        'Choose April. What does the second column show for Station Road?',
        'Inspect a heading. Which element is it, which attributes does it have, and what is inside?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-sortable-api-table-error',
    questionId: 'react-sortable-api-table',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['May and June show the error']),
    buildHint: (snapshot) => ({
      ruleId: 'react-sortable-api-table-error',
      title: 'Let the server fail once, and then twice',
      why: buildProgressAwareWhy(snapshot, 'This check chooses May, waits for the error and presses Try again. Right after the press it looks for Loading ponds, and then it waits for the table. The error and its button have to be gone both times. June fails two times, so the check presses the button twice there. At the end of each month it counts the requests.'),
      actions: [
        'Choose May. What does the page show when the list Requests says 503? What was in the body of this answer?',
        'Choose June, and press Try again twice. What changes right after each press, and what after each answer?',
        'Count the lines in the list Requests. Is there one for the first try, and one for every press?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-sortable-api-table-empty',
    questionId: 'react-sortable-api-table',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['July shows the text for an empty list']),
    buildHint: (snapshot) => ({
      ruleId: 'react-sortable-api-table-empty',
      title: 'Choose July, and read the page twice',
      why: buildProgressAwareWhy(snapshot, 'This check chooses July and reads the page while the request runs, and once more when the answer is in. The status is 200, and the list has no ponds. A moment later it counts the requests.'),
      actions: [
        'What does the page say before the answer is in, and what does it say after it?',
        'Is there anything beside this text, such as a table without rows, a button or a number?',
        'Watch the list Requests for some seconds. Do more lines come in?',
        'Compare the text with the one in the requirements, letter by letter.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-sortable-api-table-texts',
    questionId: 'react-sortable-api-table',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Pond sorts by the alphabet']),
    buildHint: (snapshot) => ({
      ruleId: 'react-sortable-api-table-texts',
      title: 'Press Pond three times, and read the names',
      why: buildProgressAwareWhy(snapshot, 'This check sorts March by the name of the pond and reads all eight rows. A second press turns the order round, and a third one turns it back. Two of the names start with a small letter, and one starts with an È.'),
      actions: [
        'Press Pond once. Where do bus depot, old quarry and Ève\'s Meadow stand? Where would you look for them in a printed list of names?',
        'Try \'b\' < \'M\' and \'È\' < \'L\' in the console of your browser. Is this the order that the page asks for?',
        'Press Pond a second and a third time. What does your code know about the last press?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-sortable-api-table-numbers',
    questionId: 'react-sortable-api-table',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Depth and Frogs sort by the size']),
    buildHint: (snapshot) => ({
      ruleId: 'react-sortable-api-table-numbers',
      title: 'Press Depth (cm) and Frogs, and read the numbers',
      why: buildProgressAwareWhy(snapshot, 'This check sorts March by the depth and April by the frogs, both of them in both directions, and it reads every row. The numbers have one, two or three digits.'),
      actions: [
        'Press Depth (cm) in March. Does 110 stand before 45 or after it?',
        'Press it again. Read the column from the bottom to the top. Is it the one from before?',
        'Which two values does your comparison get for this column, and of which type are they at this moment?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-sortable-api-table-missing',
    questionId: 'react-sortable-api-table',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Rows without a value stand last']),
    buildHint: (snapshot) => ({
      ruleId: 'react-sortable-api-table-missing',
      title: 'Follow the rows that show a dash',
      why: buildProgressAwareWhy(snapshot, 'This check presses Frogs twice in March, where old quarry has no number and London Road has 0. In April it presses Counted by twice, where the column shows a dash for Station Road and London Road.'),
      actions: [
        'Press Frogs twice. Where does old quarry stand after the first press, and where after the second one?',
        'Where does London Road stand, and does its cell show the 0?',
        'Choose April and press Counted by twice. Are all six ponds there, and are the two dashes at the bottom both times?',
        'Follow null and 0 through your comparison, line by line. Where do they take the same way?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-sortable-api-table-equal',
    questionId: 'react-sortable-api-table',
    priority: 60,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Equal values stand in the order of the answer']),
    buildHint: (snapshot) => ({
      ruleId: 'react-sortable-api-table-equal',
      title: 'Write down the order of the answer, and find the equal rows in it',
      why: buildProgressAwareWhy(snapshot, 'This check presses Pond, and then Counted by twice. In March this column holds one name in three spellings, and two more names that stand twice. In April the check presses Frogs and Counted by, and looks at the two ponds with a dash in this column. Then it presses Depth (cm) twice, where three ponds are 115 cm deep and two are 130 cm deep.'),
      actions: [
        'Choose another month and then March again. Write down the three ponds that Aloïs has counted, in all spellings, from the top to the bottom. Press Counted by. Do they stand in this order? And after the second press?',
        'Do it again, but press Pond first. Does this change anything for these three rows?',
        'What does your comparison return for Aloïs and alois?',
        'Which list does your code sort at the second press, and in which order does it stand at this moment?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-sortable-api-table-mark',
    questionId: 'react-sortable-api-table',
    priority: 50,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['aria-sort marks the sorted column']),
    buildHint: (snapshot) => ({
      ruleId: 'react-sortable-api-table-mark',
      title: 'Inspect the four headings after every press',
      why: buildProgressAwareWhy(snapshot, 'This check chooses April. It presses Frogs, Counted by and Pond, each of them twice, and then Depth (cm), Pond, and Depth (cm) two more times. After every press it reads aria-sort of this heading and counts the headings with an aria-sort other than none. After the first press, and whenever the largest value comes first, it also reads the text of the button. When Depth (cm) sorts from the smallest value on, it also looks at the first and the last row. At the end it counts the requests.'),
      actions: [
        'Do the same by hand, and inspect the headings after every press. Which elements have aria-sort, and what does it say?',
        'Compare the mark with the rows. Where is the smallest value?',
        'Go back to a column that you have sorted before. Which value comes first?',
        'Watch the list Requests while you press the headings. Does a new line come in?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-sortable-api-table-default',
    questionId: 'react-sortable-api-table',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-sortable-api-table-default',
      title: 'Start with March, in the order of the answer',
      why: buildProgressAwareWhy(snapshot, 'The checks choose the five months and press the headings. They read the page while a request runs, after the answer, and after every press. Most of them first wait for the rows, so they fail until the table is there.'),
      actions: [
        'Read the comment at the top of src/server.ts. What does the answer hold, and how do you see that something went wrong?',
        'Which things can the page show at this place, and what decides between them?',
        'Look at the list Requests under your table. Has your request arrived, and what came back?',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-load',
    questionId: 'react-finish-the-piano-guide',
    priority: 130,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Asks for the pianos and the reports at the same time']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-load',
      title: 'Watch the first second of the page',
      why: buildProgressAwareWhy(snapshot, 'This check looks at the list of requests while the page still says Loading the pianos. Then it waits for the six cards, and reads their marks and their order.'),
      actions: [
        'Click Open the page again and watch the list of requests. Do both new lines come at once, or one after the other?',
        'Is there a moment in which the cards are there and the marks of Market Arcade and Old Post Office are off?',
        'Compare the order of the cards in All pianos with src/pianos.ts.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-out-of-tune',
    questionId: 'react-finish-the-piano-guide',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A click turns a mark on at once']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-out-of-tune',
      title: 'Click the mark of Tram Stop 9 and wait',
      why: buildProgressAwareWhy(snapshot, 'This check clicks the mark of Tram Stop 9, which is off. It reads the marks and the list of requests right after the click, and once more when the answer has arrived.'),
      actions: [
        'Do the same by hand. Does the mark change at once, or only when the new line under the guide says ok?',
        'Read the new line. Does it start with PUT, and does it end with the id of Tram Stop 9?',
        'Are there more new lines when the answer has arrived? Which part of your code sends them?',
        'Are the other two marks still on after the click, and after the answer?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-tuned',
    questionId: 'react-finish-the-piano-guide',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A click turns a mark off at once']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-tuned',
      title: 'Click the mark of Market Arcade and wait',
      why: buildProgressAwareWhy(snapshot, 'This check clicks the mark of Market Arcade, which is on. It reads the marks and the list of requests right after the click, and once more when the answer has arrived.'),
      actions: [
        'Do the same by hand, and then with the mark of Old Post Office. Does only one of the two work?',
        'Read the new line under the guide. Does it start with DELETE, and is it the only new one?',
        'Print the id at the start of reportTuned. Which lines of the function run for Market Arcade?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-views',
    questionId: 'react-finish-the-piano-guide',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Both views and the number in the header agree']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-views',
      title: 'Count the cards and compare them with the header',
      why: buildProgressAwareWhy(snapshot, 'This check goes back and forth between the two views. It turns some marks off and one on, and each time it compares the cards, the marks and the number. At the end no mark is on.'),
      actions: [
        'Open the page again and choose Out of tune. How many cards are there, and what does the header say?',
        'When the two differ, print the ids that the server sends, and compare them with the cards in this view.',
        'Click a mark in the view Out of tune. Does its card go away at once?',
        'Turn off one mark after the other in this view. What does the page show when the last card is gone?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-order',
    questionId: 'react-finish-the-piano-guide',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['keeps the order of the guide']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-order',
      title: 'Report the first piano of the guide last',
      why: buildProgressAwareWhy(snapshot, 'This check clicks the mark of Tram Stop 9, and then the one of Ferry Hall. After that it reads the four cards of the view Out of tune from first to last.'),
      actions: [
        'Do the same by hand. Which card stands at the top of Out of tune, and which one at the top of All pianos?',
        'Which list does your code go through to make this view, and in which order does this list come from the server?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-undo',
    questionId: 'react-finish-the-piano-guide',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A change that the server does not save is undone']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-undo',
      title: 'Click two marks while the server saves nothing',
      why: buildProgressAwareWhy(snapshot, 'This check sets What is down to Reports and clicks the mark of Ferry Hall, and then the one of Market Arcade. After each answer it reads the mark, the message, the number and the requests. Then it sets What is down to Nothing and clicks both marks once more. At the end the reports are down again, and it clicks both marks a last time.'),
      actions: [
        'Do the same by hand with What is down. When a mark stays as it was clicked, print the answer that your function gets, and compare it with the type at the top of src/server.ts.',
        'Compare both messages with the requirements, word by word. One says out of tune, and the other says tuned.',
        'Click a mark while an old message is on the page. When does the message go away?',
        'Is there a new line under the guide when a mark goes back?',
        'Set What is down to Nothing. Do the two marks work again?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-message',
    questionId: 'react-finish-the-piano-guide',
    priority: 75,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['is still there five seconds later']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-message',
      title: 'Let one change fail, and then do nothing',
      why: buildProgressAwareWhy(snapshot, 'This check sets What is down to Reports and clicks the mark of Ferry Hall. When the message is there, it waits for five seconds without a click, and reads the message again.'),
      actions: [
        'Do the same by hand. Does the message go away, and after how many seconds?',
        'Which lines of your code empty the message, and what makes these lines run?',
        'Read in the requirements how long the message stays. Does time end it, or something else?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-together',
    questionId: 'react-finish-the-piano-guide',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['When several changes run at the same time']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-together',
      title: 'Click other marks before the first answer arrives',
      why: buildProgressAwareWhy(snapshot, 'This check clicks all six marks one right after the other, and three of the changes fail. It reads the marks when the first three answers have arrived. When all of them have arrived, it reads the marks and the message. At the end it clicks Old Post Office and then Market Arcade, and the server saves both changes.'),
      actions: [
        'Set What is down to Reports and click Library Steps. Set it back to Nothing, and click Ferry Hall before the first answer arrives. Which marks change when the two answers arrive?',
        'Print the list of ids before and after each answer. Is a piano missing in it that was clicked in the meantime?',
        'Write down the marks right before and right after each answer. Which of them has it changed, and which piano was it about?',
        'Do you use the list of ids in the answer? Read in src/server.ts from which moment this list is. What has the visitor clicked since then?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-once',
    questionId: 'react-finish-the-piano-guide',
    priority: 60,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['While a change of a piano runs']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-once',
      title: 'Click two marks, and then click both again',
      why: buildProgressAwareWhy(snapshot, 'This check clicks Rose Yard, and Old Post Office in the view Out of tune. While their requests run, a change of Ferry Hall fails, so there is a message. Then it clicks the first two marks again, and nothing on the page may change, but Ferry Hall has to work. When all answers have arrived, the message must still be there, and the first two marks have to work, too. At the end it clicks Market Arcade twice.'),
      actions: [
        'Click the mark of Rose Yard twice within a second. How many new lines are under the guide, and is the mark on? Do the same with Market Arcade.',
        'Print a line at the start of reportOutOfTune and of reportTuned. Which one does the second click call?',
        'Click Rose Yard, then Ferry Hall, wait until the request of Ferry Hall is done, and click Rose Yard again. Does your code still know that the change of Rose Yard is running?',
        'What does the second click do before your code stops it? Look at the message, too.',
        'Click Old Post Office in the view Out of tune, go to All pianos, and click it again. Who remembers that its change is running?',
        'Wait until the answer has arrived, and click once more. Does the mark change now?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-again',
    questionId: 'react-finish-the-piano-guide',
    priority: 50,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['When the pianos or the reports do not load']),
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-again',
      title: 'Open the page while one part is down',
      why: buildProgressAwareWhy(snapshot, 'This check reports Ferry Hall as out of tune, sets What is down to Pianos and opens the page again. It clicks Try again while Reports is chosen there, and once more while Pianos is chosen. The last time nothing is down, and the guide has to open with three marks on when both answers have arrived. Each time it has to send two requests.'),
      actions: [
        'Do the same by hand, once with Pianos and once with Reports under What is down. What does the page say each time, and does it show a card?',
        'When the page never stops saying Loading the pianos, print both answers at the end of loadGuide.',
        'Set What is down to Pianos and open the page again. Does the message stay when the second answer arrives?',
        'Click Try again. What does the page say before the new answers arrive?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-finish-the-piano-guide-default',
    questionId: 'react-finish-the-piano-guide',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-finish-the-piano-guide-default',
      title: 'Start with loadGuide',
      why: buildProgressAwareWhy(snapshot, 'Every check opens the page and waits for the guide. Without loadGuide and pianosToShow there is no card to click.'),
      actions: [
        'Read the first part of src/server.ts and write loadGuide. When both requests are under the guide and Loading the pianos is gone, it works.',
        'Write pianosToShow next, so that you see the cards. Then write the other functions one by one, and run the checks after each of them.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-every-tab',
    questionId: 'react-logout-all-tabs',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['brings every tab to the login screen']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-every-tab',
      title: 'Open a third tab, and then log out in the second one',
      why: buildProgressAwareWhy(snapshot, 'This check opens a third tab. All three tabs have to show the boats then. After a click on Log out in Tab 2, all three have to show the login screen, and neither the name nor a boat may be anywhere in the tabs, also not in a part that nobody can see.'),
      actions: [
        'Do the same by hand, and read the list under the tabs. What does the site itself do when a tab is opened, and what does your code make of it?',
        'Which tabs still show the boats after the click? Is it the tab with the click, or one of the others?',
        'Search the page in the developer tools for Edda and for Osprey after the logout. Where do you still find them?',
        'Do you keep something outside the component? All tabs on this page share it.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-again',
    questionId: 'react-logout-all-tabs',
    priority: 119,
    // Only the second logout goes wrong. When a login or a login screen is wrong too, the reason lies elsewhere.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['the next logout reaches the other tabs again']) &&
      !anyFailingTestNameIncludes(snapshot, ['A login changes only the tab with the click', 'A tab on the login screen stays as it is']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-again',
      title: 'Log out for the second time',
      why: buildProgressAwareWhy(snapshot, 'This check logs out in Tab 1, logs in again in both tabs, and logs out in Tab 1 once more. Both tabs have to show the login screen after it, and Tab 2 the message as well.'),
      actions: [
        'Do the same by hand. Compare the lines in the list after the first logout with the lines after the second one. What is different?',
        'Does the other tab still listen after the first logout? Look for every line that can end this.',
        'If you use the storage: what is in it before the second click, and what after it?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-one-sender',
    questionId: 'react-logout-all-tabs',
    priority: 118,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Only the tab with the click sends a signal']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-one-sender',
      title: 'Count who sends, and how often the server is asked',
      why: buildProgressAwareWhy(snapshot, 'This check opens a third tab, clears the list and clicks Log out in Tab 1. Then it reads the list. The one line of the server comes first, Tab 1 has sent a signal, and the other two have sent and written nothing. After that, it logs in and out in Tab 2 and compares the two signals. No id and no number in them may come from a place that starts again in every real tab.'),
      actions: [
        'Clear the list, click Log out once, and read every line. Which of them should not be there, and which one comes first?',
        'Is there no line from Tab 1? Then the others have heard of the logout in another way. Would this way exist between two real tabs?',
        'Compare the line of a logout in Tab 1 with the line of a logout in Tab 2. What is different, and would it be different between two real tabs?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-visits',
    questionId: 'react-logout-all-tabs',
    priority: 121,
    // Every check that opens a tab fails when a new visit counts as a logout. The check of the message opens none.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A new entry in the count of visits is not a logout']) &&
      !anyFailingTestNameIncludes(snapshot, ['The other tabs say that the member logged out']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-visits',
      title: 'Open a tab and watch the ones beside it',
      why: buildProgressAwareWhy(snapshot, 'This check opens a third tab, and all three have to show the boats then. It logs out in Tab 1 and looks for lines about visits in the list. Then it opens Tab 4. The login screens of the first two tabs have to look the same as before.'),
      actions: [
        'Click Open a new tab while Edda Linn is logged in. Which of the other tabs change?',
        'Read the function open in src/App.tsx. What do the other tabs hear when it runs, and what does your code make of it?',
        'Clear the list and log out. Does a line speak of visits, or of the whole storage?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-login',
    questionId: 'react-logout-all-tabs',
    priority: 116,
    // When a new tab is wrong too, the message is missing everywhere, and the login is not to blame.
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A login changes only the tab with the click']) &&
      !anyFailingTestNameIncludes(snapshot, ['A tab opened after the logout']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-login',
      title: 'Log in again in one tab only',
      why: buildProgressAwareWhy(snapshot, 'This check logs out in Tab 1, logs in again there and opens Tab 3. Tab 1 and Tab 3 have to show the boats. Tab 2 has to stay on the login screen, and it keeps its message.'),
      actions: [
        'Do the same by hand. Which tabs change, and what does the list under the tabs say about it?',
        'Does your code send something at a login? What does another tab do when it hears this?',
        'Does Tab 2 change only when Tab 3 is opened? What does the site itself do at this moment, and what does your code make of it?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-message',
    questionId: 'react-logout-all-tabs',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['The other tabs say that the member logged out']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-message',
      title: 'Read the login screens of both tabs',
      why: buildProgressAwareWhy(snapshot, 'This check logs out in Tab 1 and reads both login screens a few seconds later. Only Tab 2 has the message. Then it logs in again in Tab 2 and in Tab 1, and it logs out in Tab 2. Now only Tab 1 has the message.'),
      actions: [
        'Do the same by hand, and compare the text with the requirements, also the full stop at its end.',
        'Does the tab with the click show the message? Who has sent a signal, and who can hear it?',
        'Follow the message in Tab 2 through the login and the second logout. Which line takes it away? Does it also go away when you do nothing?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-new-tab',
    questionId: 'react-logout-all-tabs',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A tab opened after the logout']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-new-tab',
      title: 'Open a tab after the logout',
      why: buildProgressAwareWhy(snapshot, 'This check logs out in Tab 1 and opens Tab 3, which has to show the login screen without the message. Then it logs in there, opens Tab 4 and logs out in Tab 4. Tab 3 has to follow, this time with the message.'),
      actions: [
        'What does a new tab ask when it starts, and what is the answer after a logout?',
        'Does the new tab show the message? Where could it have found something from the time before it was opened?',
        'Tab 3 starts on the login screen and gets a member later. What is different in such a tab?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-login-screen',
    questionId: 'react-logout-all-tabs',
    priority: 95,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A tab on the login screen stays as it is']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-login-screen',
      title: 'Compare the login screens before and after a logout',
      why: buildProgressAwareWhy(snapshot, 'This check opens a third tab and logs out in Tab 1. Tab 3 has the message now, and Tab 1 does not. It opens Tab 4, which starts without the message, and it logs in and out again in Tab 2. The login screens of the other three tabs have to look the same as before.'),
      actions: [
        'Do the same by hand. Which of the login screens changes at the second logout?',
        'What does your code do when it hears of a logout and the tab has no member?',
        'Print the member at the place that hears of the logout. Is it the current one, or one from an earlier render?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-closed-tab',
    questionId: 'react-logout-all-tabs',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['A closed tab leaves no channel']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-closed-tab',
      title: 'Close a tab and read the last line of the list',
      why: buildProgressAwareWhy(snapshot, 'This check opens two more tabs and closes Tab 2. It logs out in Tab 1, and the others have to follow. It closes Tab 4, which shows the login screen now. In the last two tabs it logs in again before it closes them. After each closed tab the list has to say 0 open channels and 0 storage listeners, and at the end no timer may run.'),
      actions: [
        'Close a tab by hand. Which of the two numbers is not 0?',
        'Is the number higher when you log in and out a few times before you close the tab? How often does your code open something?',
        'Follow everything that your code opens or adds. Where does it end, and does this line run when React takes the component away?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-timed-out',
    questionId: 'react-logout-all-tabs',
    priority: 85,
    // A reload takes the page away from under the check, so the check never ends by itself.
    matches: (snapshot) => anyFailingErrorIncludes(snapshot, ['timed out']),
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-timed-out',
      title: 'Find out why a check has timed out',
      why: buildProgressAwareWhy(snapshot, 'A check runs inside the page and gives up after ten seconds. When the code reloads the page, the check is gone with it, and nobody can say what was wrong.'),
      actions: [
        'Click Log out by hand. Does the page start again, with everybody logged in?',
        'Look for a line that reloads the page or goes to another address. No tab may do this here.',
        'Is there no such line? Then look for a loop that never ends.',
      ],
      confidence: 0.75,
    }),
  },
  {
    ruleId: 'react-logout-all-tabs-default',
    questionId: 'react-logout-all-tabs',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-logout-all-tabs-default',
      title: 'Let one tab send, and look for its line in the list',
      why: buildProgressAwareWhy(snapshot, 'Every check clicks Log out in one tab and then looks at the others. With the starter, the others hear nothing.'),
      actions: [
        'Read the comment at the top of src/browser.ts. What can a tab use to reach the others, and who hears it?',
        'Let the tab with the click send something first, and look for its line in the list under the tabs. After that, let the others listen.',
        'Write down what the tab with the click has to do, and what a tab that hears of the logout has to do. Are the two lists the same?',
        'Do you keep something outside the component? All tabs on this page share it.',
      ],
      confidence: 0.7,
    }),
  },
  {
    ruleId: 'react-points-into-formation-draw',
    questionId: 'react-points-into-formation',
    priority: 120,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['starts in its own cell of the sky']),
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-draw',
      title: 'Compare two drones with their cells',
      why: buildProgressAwareWhy(snapshot, 'Before the first click, this check reads the letter and the data-cell of all eight drones. It also measures where each of them is drawn and how large it is, in a window as narrow as a phone.'),
      actions: [
        'Drone A starts at 1,9, in the bottom left corner of the sky. Drone G starts at 10,2, near the top on the right. Where do they stand on your page?',
        'Measure how far drone A is from the left edge of the sky. How far should column 1 be?',
        'Make the preview narrower and wider. Do the drones stay in their cells?',
        'Which of the two numbers in data-cell belongs to the way from left to right?',
        'Is there anything beside the letter in the text of a drone?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-points-into-formation-steps',
    questionId: 'react-points-into-formation',
    priority: 110,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Every tick moves all drones one step']),
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-steps',
      title: 'Follow one drone through the flight log',
      why: buildProgressAwareWhy(snapshot, 'This check clicks Start and makes sure that no drone has moved with the click. After the first tick, the first line has to be in the flight log. Then the check waits for the heart, compares the first six lines with the rule for a step, and looks for the marks "too fast" and "too slow". At the end it measures where drone B is drawn, in a wide window.'),
      actions: [
        'Click Start and follow drone C through the log: (8,7), (7,6), (6,5), (6,4). Which line of your log is the first one that is different?',
        'The column of drone F is right from the start, and only its row is wrong. What do its two numbers do in the log?',
        'Does the log stop after its first line? Then ask yourself which cells your code works with at the second tick.',
        'How long does it take from the click to the first line, and from one line to the next?',
        'Keep this tab in front while the checks run. A browser slows down the timers of a hidden tab, and then the steps come too slowly.',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-points-into-formation-status',
    questionId: 'react-points-into-formation',
    priority: 100,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['The status line counts the drones']),
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-status',
      title: 'Read the status line after every step',
      why: buildProgressAwareWhy(snapshot, 'This check reads the status line before the first click, during a pause, after each of the six steps to the heart, and right after a click on Next shape. Two more quick clicks lead back to the heart, and the line has to say so. With one more click, the drones fly to the smile, and the check reads the line after each of these five steps. It also asks whether a screen reader notices when the line changes. For that, the element that it listens to has to stay the same from step to step.'),
      actions: [
        'Which drone is in its place before anybody has clicked? Does your number count it?',
        'The flight log keeps the text of the status line for every step. Count the drones in place by hand for two of its lines.',
        'Compare the words with the requirements, character by character, also the ones for the last arrival.',
        'Click Next shape after the heart. How many drones are in their places in the smile before the first one moves?',
        'After the heart, click Next shape three times as fast as you can. What does the line say then?',
        'What tells a screen reader that this line has changed? May it interrupt another sentence for it? Is it still the same when all drones are in place?',
        'Mark the line in the element view of the browser and wait for the next step. Is the marked element still on the page?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-points-into-formation-stop',
    questionId: 'react-points-into-formation',
    priority: 90,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['stops by itself when the last drone']),
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-stop',
      title: 'Wait a little after the last arrival',
      why: buildProgressAwareWhy(snapshot, 'This check waits for the heart, and then a little longer than one tick. The drones have to stay where they are, the first button has to be disabled, and no timer may be left. It clicks Next shape and looks at the same things after the smile. At the end it clicks Next shape three times in a quick row, which leads back to the smile. This flight has nothing to do, and it has to be over too.'),
      actions: [
        'Write a line to the console with every tick, and wait after the last arrival. Do new lines come in?',
        'What in your code notices the last arrival? Does the timer hear of it?',
        'Look at the first button before the start and after the last arrival. When can it be clicked?',
        'After the heart, click Next shape three times as fast as you can. What do the status line and the first button say?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-points-into-formation-pause',
    questionId: 'react-points-into-formation',
    priority: 80,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['Pause holds the drones']),
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-pause',
      title: 'Pause before the first step, and again after the second one',
      why: buildProgressAwareWhy(snapshot, 'This check clicks Start and Pause in a quick row and waits a little longer than one tick. The flight log has to be empty, and the first button has to say Resume. Then it clicks Resume and Pause twice, and the drones must not step with these clicks. After the second step it pauses once more, waits for about three ticks, and the drones have to stay where they are. At the end it clicks Resume and waits for the heart. No drone may jump.'),
      actions: [
        'Click Start and Pause as fast as you can. Does a line still come into the flight log?',
        'A tick is on its way when somebody clicks Pause. What happens to it? And what happens when some steps have come in already?',
        'Pause a flight, count to three, and click Resume. How long does it take until the next step?',
        'Compare the cells before Pause with the cells after Resume. Do the drones fly on from where they stood?',
        'Look for the mark "jump" in the flight log.',
        'Which button comes first on your page, and what does it say during a pause?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-points-into-formation-one-timer',
    questionId: 'react-points-into-formation',
    priority: 70,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['One timer runs in flight']),
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-one-timer',
      title: 'Count the timers after a few quick clicks',
      why: buildProgressAwareWhy(snapshot, 'This check looks for a timer before the first click. Then it clicks Start, Pause, Resume and Pause, waits a little longer than one tick, and looks again. After Resume, Next shape and Pause it does the same once more. No timer may be left at any of these moments. At the end it clicks Pause and Resume in a quick row, and then Next shape, all in flight. After that, the flight log must not have the mark "too fast".'),
      actions: [
        'Write a line to the console whenever your code starts a timer, and another one whenever it stops one. Click Start, Pause, Resume, Next shape and Pause. Is every timer stopped that was started?',
        'Click Pause and Resume as fast as you can in the middle of a flight. When does the first timer stop, and when does the next one start?',
        'Click Next shape in flight. What happens to the timer that is running at this moment?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-points-into-formation-next',
    questionId: 'react-points-into-formation',
    priority: 60,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['on from the shape they are in']),
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-next',
      title: 'Fly from the heart to the smile',
      why: buildProgressAwareWhy(snapshot, 'This check waits for the heart, clicks Next shape, and expects a new flight without another click. Then it compares the next five lines of the flight log with the way from the heart to the smile.'),
      actions: [
        'Drone A stands at 2,4 in the heart and belongs to 2,5 in the smile. Where is it after the first step of the new flight?',
        'Do the cells from the opening of the page come into the log once more?',
        'What does the first button say right after the click on Next shape?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-points-into-formation-next-any-time',
    questionId: 'react-points-into-formation',
    priority: 50,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['works before the start, in flight and while paused']),
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-next-any-time',
      title: 'Click Next shape before, during and between flights',
      why: buildProgressAwareWhy(snapshot, 'This check clicks Next shape before the start, then Pause, and then Next shape again, all before the first step. The flight log must show the way to the fish. After the third step, in the middle of the flight, it clicks Next shape once more. The drones have to turn to the heart from the cells where they are, without a jump, and without finishing the fish first. When they have arrived, the first button has to say Start.'),
      actions: [
        'Open the page and click only Next shape. Do the drones fly, and to which shape?',
        'Pause a flight and click Next shape. Do the drones fly, and what does the first button say?',
        'Click Next shape in the middle of a flight. Compare the last line of the flight log before the click with the first one after it.',
        'Which shape comes after the fish?',
        'Pause a flight, click Next shape, and wait for the end. What does the first button say then?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-points-into-formation-unmount',
    questionId: 'react-points-into-formation',
    priority: 45,
    matches: (snapshot) =>
      snapshot.passCount > 0 &&
      anyFailingTestNameIncludes(snapshot, ['removed from the page in flight']),
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-unmount',
      title: 'Remove the show while the drones fly',
      why: buildProgressAwareWhy(snapshot, 'This check waits for the first step, clicks Pause and Resume, and removes the show from the page. Then it looks for a timer that is left.'),
      actions: [
        'The drones fly when the show is removed, and nobody clicks a button. Which part of your code runs at this moment?',
        'List every place that stops your timer. Which of them needs a click, and which needs the last arrival?',
      ],
      confidence: 0.78,
    }),
  },
  {
    ruleId: 'react-points-into-formation-default',
    questionId: 'react-points-into-formation',
    priority: 40,
    matches: () => true,
    buildHint: (snapshot) => ({
      ruleId: 'react-points-into-formation-default',
      title: 'Go through the show one step at a time',
      why: buildProgressAwareWhy(snapshot, 'The later checks need the earlier parts: a drone that is not drawn cannot fly, and some checks wait for the end of a flight before they click Next shape.'),
      actions: [
        'Begin with the first check that fails, and leave the others for later.',
        'Play the show by hand, and compare the flight log with the example in the requirements after every tick.',
        'Look at the elements in the browser. Is there one element with the class drone for each letter, and does its data-cell change with every step?',
        'Read the part of the requirements that the failing check is named after once more, word by word.',
      ],
      confidence: 0.7,
    }),
  },
];

function buildSnapshot(input: {
  questionId?: string;
  errorLine: string;
  firstFailName?: string;
  category?: FailureCategory;
  passCount?: number;
  totalCount?: number;
  failCount?: number;
  failedTests?: Array<{ name: string; errorLine?: string }>;
  previousRun?: {
    passCount: number;
    totalCount: number;
    firstFailName?: string;
    signature?: string;
  };
}): FailureSnapshot {
  const totalCount = Number.isFinite(input.totalCount) ? Math.max(0, Math.floor(Number(input.totalCount))) : 0;
  const passCount = Number.isFinite(input.passCount) ? Math.max(0, Math.floor(Number(input.passCount))) : 0;
  const inferredFailCount = Math.max(0, totalCount - passCount);
  const failCount = Number.isFinite(input.failCount)
    ? Math.max(0, Math.floor(Number(input.failCount)))
    : inferredFailCount;
  const failedTestsRaw = Array.isArray(input.failedTests) ? input.failedTests : [];
  const failedTests = failedTestsRaw
    .map((item) => ({
      name: String(item?.name || '').trim(),
      errorLine: normalizeErrorLine(item?.errorLine || ''),
    }))
    .filter((item) => !!item.name || !!item.errorLine);

  if (failedTests.length === 0 && (input.firstFailName || input.errorLine)) {
    failedTests.push({
      name: String(input.firstFailName || '').trim(),
      errorLine: normalizeErrorLine(input.errorLine || ''),
    });
  }

  return {
    questionId: String(input.questionId || '').trim(),
    category: input.category || classifyFailureCategory(input.errorLine),
    errorLine: normalizeErrorLine(input.errorLine || ''),
    firstFailName: String(input.firstFailName || '').trim(),
    passCount,
    totalCount,
    failCount,
    failedTests,
    previousRun: input.previousRun,
  };
}

/** The rules of the task that fit the run, highest priority first. */
function matchingQuestionRules(snapshot: FailureSnapshot): QuestionHintRule[] {
  if (!snapshot.questionId) return [];
  return QUESTION_HINT_RULES
    .filter((rule) => rule.questionId === snapshot.questionId && rule.matches(snapshot))
    .sort((a, b) => b.priority - a.priority);
}

/** The rule fits because of what the errors say, not only because of which checks failed. */
function readsTheErrors(rule: QuestionHintRule, snapshot: FailureSnapshot): boolean {
  return !rule.matches({
    ...snapshot,
    category: 'unknown',
    errorLine: '',
    failedTests: snapshot.failedTests.map(({ name }) => ({ name, errorLine: '' })),
  });
}

/** The test got undefined where the code should have given it something. The wording differs from browser to browser. */
const GOT_UNDEFINED = /(?:expected|resolved with) undefined\b/i;
const NOTHING_TO_USE = /is not (?:a function|a constructor|iterable|an object)|(?:of|is|convert) undefined\b/i;

/**
 * The hint for a run that says nothing about the task yet: the code did not load, or half of the tests or more got
 * nothing back from it. They fail together then, and the hint of any one of them would explain a rule that nothing has
 * tried.
 */
function findCodeHint(snapshot: FailureSnapshot, code: CodeState): FailureHint | null {
  if (code.codeDidNotLoad) return HINT_BY_CATEGORY.get(snapshot.category) ?? null;
  const gotUndefined = snapshot.failedTests.filter((test) => GOT_UNDEFINED.test(test.errorLine)).length;
  const gotNothing = snapshot.failedTests
    .filter((test) => GOT_UNDEFINED.test(test.errorLine) || NOTHING_TO_USE.test(test.errorLine)).length;
  if (gotNothing < 2 || gotNothing < snapshot.totalCount / 2) return null;
  return gotUndefined === gotNothing ? HINT_BY_CATEGORY.get('missing-return') ?? null : NOTHING_BACK_HINT;
}

export function buildFailureHint(input: {
  questionId?: string;
  errorLine: string;
  firstFailName?: string;
  category?: FailureCategory;
  passCount?: number;
  totalCount?: number;
  failCount?: number;
  failedTests?: Array<{ name: string; errorLine?: string }>;
  previousRun?: {
    passCount: number;
    totalCount: number;
    firstFailName?: string;
    signature?: string;
  };
} & CodeState): FailureHint {
  const snapshot = buildSnapshot(input);
  const rules = matchingQuestionRules(snapshot);

  // The starter fails every check on purpose; the task's own first step is the hint for it.
  if (!input.codeIsStarter) {
    if (input.noDefaultExport && snapshot.category !== 'syntax-error') return NO_DEFAULT_EXPORT_HINT;
    const codeHint = findCodeHint(snapshot, input);
    if (codeHint) return rules.find((rule) => readsTheErrors(rule, snapshot))?.buildHint(snapshot) ?? codeHint;
  }

  if (rules.length) return rules[0].buildHint(snapshot);
  return HINT_BY_CATEGORY.get(snapshot.category) ?? FALLBACK_HINT;
}


/**
 * Snapshot-free view of a question's authored failure hints, highest priority
 * first and one entry per rule. The coding page prerenders these next to the
 * solution so readers and crawlers can see them without a failing run; the
 * editor keeps selecting the single matching hint after each run.
 */
export function listQuestionFailureHints(questionId: string | null | undefined): FailureHint[] {
  const id = String(questionId || '').trim();
  if (!id) return [];
  const snapshot = buildSnapshot({ questionId: id, errorLine: '' });
  const seen = new Set<string>();
  // A rule that matches an empty run is the question's generic fallback, not a
  // specific mistake, so it stays in the editor flow only.
  return QUESTION_HINT_RULES
    .filter((rule) => rule.questionId === id && !rule.matches(snapshot))
    .sort((a, b) => b.priority - a.priority)
    .map((rule) => rule.buildHint(snapshot))
    .filter((hint) => {
      if (seen.has(hint.ruleId)) return false;
      seen.add(hint.ruleId);
      return true;
    });
}
