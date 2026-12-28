import { buildFailureHint, listQuestionFailureHints } from './failure-explain-rules';

describe('failure-explain-rules', () => {
  it('prioritizes Angular template compilation guidance before framework assertions', () => {
    const hint = buildFailureHint({
      questionId: 'angular-tabs-switcher',
      category: 'syntax-error',
      errorLine: 'NG5002: Incomplete block "if"',
      firstFailName: 'Preview compilation',
      passCount: 0,
      totalCount: 3,
      failCount: 3,
      failedTests: [
        {
          name: 'Preview compilation',
          errorLine: 'NG5002: Incomplete block "if"',
        },
      ],
    });

    expect(hint.ruleId).toBe('angular-modern-template-compile');
    expect(hint.title.toLowerCase()).toContain('template compilation');
    expect(hint.actions.join(' ')).toContain('@for');
  });

  it('explains a template that prints a signal instead of calling it', () => {
    const hint = buildFailureHint({
      questionId: 'angular-counter-starter',
      category: 'assertion-mismatch',
      errorLine: '.value expected text "1" but found "[Signal: 1]"',
      firstFailName: 'Counter flow',
      passCount: 0,
      totalCount: 1,
      failCount: 1,
      failedTests: [{ name: 'Counter flow', errorLine: '.value expected text "1" but found "[Signal: 1]"' }],
    });

    expect(hint.ruleId).toBe('angular-signal-read-in-template');
    expect(hint.actions.join(' ')).toContain('count()');
  });

  it('explains a Vue nested checkbox parent that does not check its children', () => {
    const errorLine = 'checkbox "Child 1" expected checked but was unchecked';
    const hint = buildFailureHint({
      questionId: 'vue-nested-checkboxes',
      category: 'assertion-mismatch',
      errorLine,
      firstFailName: 'Checking the parent checks every child',
      passCount: 3,
      totalCount: 4,
      failCount: 1,
      failedTests: [{ name: 'Checking the parent checks every child', errorLine }],
    });

    expect(hint.ruleId).toBe('vue-nested-checkboxes-parent-setter');
    expect(hint.actions.join(' ')).toContain('v-model="allChecked"');
  });

  it('explains a late answer to an older query in each Debounced Search task, the way its framework ignores it', () => {
    const name = 'An older search that ends late does not replace the newer results';
    const errorLine = 'text "Alice Johnson" expected 0 matches but found 1';
    const cases: Array<[string, string]> = [
      ['react-debounced-search', 'isCurrent'],
      ['angular-debounced-search', 'switchMap'],
      ['vue-debounced-search', 'stale = true'],
    ];
    for (const [questionId, action] of cases) {
      const hint = buildFailureHint({
        questionId,
        category: 'assertion-mismatch',
        errorLine,
        firstFailName: name,
        passCount: 5,
        totalCount: 6,
        failCount: 1,
        failedTests: [{ name, errorLine }],
      });

      expect(hint.ruleId).withContext(questionId).toBe('debounced-search-late-answer');
      expect(hint.actions.join(' ')).withContext(questionId).toContain(action);
    }
  });

  it('explains the Angular pagination, star rating, chessboard and Reply toggle checks by their names', () => {
    const cases: Array<{ questionId: string; name: string; errorLine: string; ruleId: string; action: string }> = [
      {
        questionId: 'angular-pagination-table',
        name: 'Starts on Page 1 of 4 with the first 5 users and Previous disabled',
        errorLine: 'text "Page 1 of 4" expected 1 match but found 0',
        ruleId: 'angular-pagination-page-label',
        action: 'Page {{ currentPage() + 1 }} of {{ totalPages() }}',
      },
      {
        questionId: 'angular-star-rating',
        name: 'Arrow keys move the rating like a radio group',
        errorLine: '.star expected tabindex="0" but found ""',
        ruleId: 'angular-star-rating-radio-group',
        action: 'aria-checked',
      },
      {
        questionId: 'angular-chessboard-click-highlight',
        name: 'Board size applies on change and clamps to 2–20',
        errorLine: '#board-size expected value "20" but found "30"',
        ruleId: 'angular-chessboard-size-on-change',
        action: '(change)',
      },
      {
        questionId: 'angular-chessboard-click-highlight',
        name: 'Clicking a cell highlights only that cell',
        errorLine: '.cell--active expected 1 matches but found 0',
        ruleId: 'angular-chessboard-single-selection',
        action: 'cellKey(row, col)',
      },
      {
        questionId: 'angular-nested-comments',
        name: 'Reply opens one box, moves it to another comment, and a second click closes it',
        errorLine: 'textbox expected 1 match but found 2',
        ruleId: 'angular-nested-comments-reply-toggle',
        action: 'toggleReply(id)',
      },
    ];

    for (const { questionId, name, errorLine, ruleId, action } of cases) {
      const hint = buildFailureHint({
        questionId,
        category: 'assertion-mismatch',
        errorLine,
        firstFailName: name,
        passCount: 0,
        totalCount: 2,
        failCount: 1,
        failedTests: [{ name, errorLine }],
      });

      expect(hint.ruleId).withContext(name).toBe(ruleId);
      expect(hint.actions.join(' ')).withContext(name).toContain(action);
    }
  });

  it('explains the React and Vue star rating, Reply toggle and chessboard checks by their names', () => {
    const cases: Array<{ questionId: string; name: string; errorLine: string; ruleId: string; action: string }> = [
      {
        questionId: 'react-chessboard-click-highlight',
        name: 'Board size applies on change and clamps to 2–20',
        errorLine: '#board-size expected value "20" but found "30"',
        ruleId: 'react-chessboard-size-on-change',
        action: 'setSizeText(String(clamped))',
      },
      {
        questionId: 'react-chessboard-click-highlight',
        name: 'Clicking a cell highlights only that cell',
        errorLine: '.cell--active expected 1 matches but found 0',
        ruleId: 'react-chessboard-single-selection',
        action: 'toKey(row, col)',
      },
      {
        questionId: 'react-star-rating',
        name: 'Arrow keys move the rating like a radio group',
        errorLine: '.star expected tabindex="0" but found ""',
        ruleId: 'react-star-rating-radio-group',
        action: 'aria-checked={star === rating}',
      },
      {
        questionId: 'vue-star-rating',
        name: 'Clicking a star sets the rating',
        errorLine: '.hint did not contain "Current rating: 4"',
        ruleId: 'vue-star-rating-radio-group',
        action: ':aria-checked="star === rating"',
      },
      {
        questionId: 'react-nested-comments',
        name: 'Reply opens one box, moves it to another comment, and a second click closes it',
        errorLine: 'textbox expected 1 match but found 2',
        ruleId: 'react-nested-comments-reply-toggle',
        action: 'setActiveReplyId((active) => (active === id ? null : id))',
      },
      {
        questionId: 'vue-nested-comments',
        name: 'Reply opens one box, moves it to another comment, and a second click closes it',
        errorLine: 'textbox expected 1 match but found 2',
        ruleId: 'vue-nested-comments-reply-toggle',
        action: 'toggleReply(id)',
      },
      {
        questionId: 'vue-chessboard-click-highlight',
        name: 'Board size applies on change and clamps to 2–20',
        errorLine: '#board-size expected value "20" but found "30"',
        ruleId: 'vue-chessboard-size-on-change',
        action: '@change',
      },
      {
        questionId: 'vue-chessboard-click-highlight',
        name: 'Clicking a cell highlights only that cell',
        errorLine: '.cell--active expected 1 matches but found 0',
        ruleId: 'vue-chessboard-single-selection',
        action: 'cellKey(row, col)',
      },
    ];

    for (const { questionId, name, errorLine, ruleId, action } of cases) {
      const hint = buildFailureHint({
        questionId,
        category: 'assertion-mismatch',
        errorLine,
        firstFailName: name,
        passCount: 0,
        totalCount: 2,
        failCount: 1,
        failedTests: [{ name, errorLine }],
      });

      expect(hint.ruleId).withContext(name).toBe(ruleId);
      expect(hint.actions.join(' ')).withContext(name).toContain(action);
    }
  });

  it('explains the new checks of the JavaScript classics by their names', () => {
    const cases: Array<{ questionId: string; name: string; errorLine: string; ruleId: string; action: string }> = [
      {
        questionId: 'js-deep-equal',
        name: 'deepEqual › treats different types as unequal',
        errorLine: 'Expected true to be false',
        ruleId: 'js-deep-equal-kinds-and-keys',
        action: 'Object.prototype.toString.call(a)',
      },
      {
        questionId: 'js-throttle',
        name: 'throttle › drops calls made during the interval instead of running them later',
        errorLine: 'Expected ["first","dropped"] to deeply equal ["first"]',
        ruleId: 'js-throttle-leading-only',
        action: 'leading-only',
      },
      {
        questionId: 'js-debounce',
        name: 'debounce › uses the this value and all arguments of the last call',
        errorLine: 'Expected [["last","b"]] to deeply equal [["last","b",2]]',
        ruleId: 'js-debounce-args-this',
        action: 'whole `args` array',
      },
      {
        questionId: 'js-create-lru-cache',
        name: 'createLruCache › updating a key at capacity evicts nothing',
        errorLine: 'Expected ["b"] to deeply equal ["a","b"]',
        ruleId: 'js-lru-update-recency',
        action: 'map.size > maxSize',
      },
      {
        questionId: 'js-concurrency-map-limit',
        name: 'mapAsyncLimit › starts the next item as soon as a slot frees up',
        errorLine: 'Expected [0,1] to deeply equal [0,1,2]',
        ruleId: 'js-concurrency-pool-slots',
        action: '`failed` flag',
      },
      {
        questionId: 'js-implement-bind',
        name: 'myBind › gives the bound function its own prototype object',
        errorLine: 'Expected true to be false',
        ruleId: 'js-bind-own-prototype',
        action: 'Object.create(fn.prototype)',
      },
      {
        questionId: 'js-once',
        name: 'once › does not call again when the first call returned undefined',
        errorLine: 'Expected 2 to be 1',
        ruleId: 'js-once-called-flag',
        action: '`called` boolean',
      },
      {
        questionId: 'js-memoize-function',
        name: 'memoize › caches falsy results such as 0 and undefined',
        errorLine: 'Expected 4 to be 2',
        ruleId: 'js-memoize-cache-key',
        action: 'cache.has(key)',
      },
      {
        questionId: 'js-three-sum',
        name: 'threeSum › returns each triplet in non-decreasing order',
        errorLine: 'Expected [2,-1,-1] to deeply equal [-1,-1,2]',
        ruleId: 'js-three-sum-sorted-triplets',
        action: 'Sort a copy of the input first',
      },
      {
        questionId: 'js-merge-sorted-arrays',
        name: 'mergeSortedArrays › merges without sorting the combined array',
        errorLine: 'mergeSortedArrays must not call sort',
        ruleId: 'js-merge-without-sort',
        action: 'two front values',
      },
    ];

    for (const { questionId, name, errorLine, ruleId, action } of cases) {
      const hint = buildFailureHint({
        questionId,
        category: 'assertion-mismatch',
        errorLine,
        firstFailName: name,
        passCount: 3,
        totalCount: 4,
        failCount: 1,
        failedTests: [{ name, errorLine }],
      });

      expect(hint.ruleId).withContext(name).toBe(ruleId);
      expect(hint.actions.join(' ')).withContext(name).toContain(action);
    }
  });

  it('explains a dropdown that reopens after a pick on the Angular and Vue autocomplete questions', () => {
    for (const questionId of ['angular-autocomplete-search-starter', 'vue-autocomplete-search']) {
      const hint = buildFailureHint({
        questionId,
        errorLine: '.list expected 0 matches but found 1',
        firstFailName: 'Autocomplete selects option',
        passCount: 1,
        totalCount: 2,
        failCount: 1,
        failedTests: [
          { name: 'Autocomplete selects option', errorLine: '.list expected 0 matches but found 1' },
        ],
      });

      expect(hint.ruleId).toBe('autocomplete-dropdown-stays-closed');
    }
  });

  it('returns question-specific hint for sleep promise contract failures', () => {
    const hint = buildFailureHint({
      questionId: 'js-sleep',
      errorLine: 'Expected undefined to be "function"',
      firstFailName: 'returns a promise',
      passCount: 0,
      totalCount: 2,
      failCount: 2,
      failedTests: [
        { name: 'returns a promise', errorLine: 'Expected undefined to be "function"' },
        { name: 'resolves after at least the delay', errorLine: 'Expected false to be true' },
      ],
    });
    expect(hint.ruleId).toBe('js-sleep-return-promise');
    expect(hint.title.toLowerCase()).toContain('promise');
  });

  it('returns question-specific hint for capitalize words spacing case', () => {
    const hint = buildFailureHint({
      questionId: 'js-capitalize-words',
      errorLine: 'Expected "Welcome To Earth" to be "  Welcome   To  Earth  "',
      firstFailName: 'preserves multiple spaces',
      passCount: 2,
      totalCount: 4,
      failCount: 2,
      failedTests: [
        {
          name: 'preserves multiple spaces',
          errorLine: 'Expected "Welcome To Earth" to be "  Welcome   To  Earth  "',
        },
      ],
      previousRun: {
        passCount: 1,
        totalCount: 4,
        firstFailName: 'capitalizes each word in a simple sentence',
      },
    });
    expect(hint.ruleId).toBe('js-capitalize-words-spacing');
    expect(hint.why.toLowerCase()).toContain('good progress');
  });

  it('returns question-specific hint for next-batch prototype question', () => {
    const hint = buildFailureHint({
      questionId: 'js-object-create',
      errorLine: 'Expected [object Object] to be null',
      firstFailName: 'supports null prototype',
      passCount: 1,
      totalCount: 3,
      failCount: 2,
      failedTests: [
        { name: 'supports null prototype', errorLine: 'Expected [object Object] to be null' },
      ],
    });
    expect(hint.ruleId).toBe('js-object-create-prototype');
    expect(hint.title.toLowerCase()).toContain('prototype');
  });

  it('returns question-specific hint for reduce spec behavior', () => {
    const hint = buildFailureHint({
      questionId: 'js-array-prototype-reduce',
      errorLine: 'TypeError: Reduce of empty array with no initial value',
      firstFailName: 'empty array without initialValue throws TypeError',
      passCount: 4,
      totalCount: 6,
      failCount: 2,
      failedTests: [
        {
          name: 'empty array without initialValue throws TypeError',
          errorLine: 'TypeError: Reduce of empty array with no initial value',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-array-prototype-reduce-spec');
    expect(hint.title.toLowerCase()).toContain('reduce');
  });

  it('returns question-specific hint for promiseAll ordering/rejection behavior', () => {
    const hint = buildFailureHint({
      questionId: 'js-promise-all',
      errorLine: 'Expected [2,1] to equal [1,2]',
      firstFailName: 'resolves array of values in order when all succeed',
      passCount: 1,
      totalCount: 4,
      failCount: 3,
      failedTests: [
        {
          name: 'resolves array of values in order when all succeed',
          errorLine: 'Expected [2,1] to equal [1,2]',
        },
        { name: 'rejects when any promise rejects', errorLine: 'Expected promise to reject' },
      ],
    });
    expect(hint.ruleId).toBe('js-promise-all-order-and-rejection');
    expect(hint.title.toLowerCase()).toContain('promiseall');
  });

  it('explains holes when a for...of or spread flatten fails only the sparse-array test', () => {
    const hint = buildFailureHint({
      questionId: 'js-flatten-once',
      errorLine: 'Expected [1,undefined,2,undefined,3] to equal [1,2,3]',
      firstFailName: 'skips holes in a sparse array, as flat(1) does',
      passCount: 4,
      totalCount: 5,
      failCount: 1,
      failedTests: [
        { name: 'skips holes in a sparse array, as flat(1) does', errorLine: 'Expected [1,undefined,2,undefined,3] to equal [1,2,3]' },
      ],
    });
    expect(hint.ruleId).toBe('js-flatten-once-holes');
    expect(hint.actions.join(' ')).toContain('forEach');
  });

  it('returns debounce-specific hint when the wrapper calls synchronously', () => {
    const hint = buildFailureHint({
      questionId: 'js-debounce',
      errorLine: "Expected [ 'A' ] to equal []",
      firstFailName: 'does not call synchronously and runs after delay',
      passCount: 0,
      totalCount: 3,
      failCount: 3,
      failedTests: [
        {
          name: 'does not call synchronously and runs after delay',
          errorLine: "Expected [ 'A' ] to equal []",
        },
      ],
    });

    expect(hint.ruleId).toBe('js-debounce-trailing-delay');
    expect(hint.title.toLowerCase()).toContain('timer');
  });

  it('returns debounce-specific hint for latest-argument reset failures', () => {
    const hint = buildFailureHint({
      questionId: 'js-debounce',
      errorLine: "Expected [ 'A', 'B', 'C' ] to equal [ 'C' ]",
      firstFailName: 'rapid calls only run the latest argument after the final delay',
      passCount: 1,
      totalCount: 3,
      failCount: 2,
      failedTests: [
        {
          name: 'rapid calls only run the latest argument after the final delay',
          errorLine: "Expected [ 'A', 'B', 'C' ] to equal [ 'C' ]",
        },
      ],
    });

    expect(hint.ruleId).toBe('js-debounce-reset');
    expect(hint.title.toLowerCase()).toContain('latest call');
  });

  it('returns question-specific hint for instanceof prototype-chain edge cases', () => {
    const hint = buildFailureHint({
      questionId: 'js-implement-instanceof',
      errorLine: 'TypeError: Constructor must be a function',
      firstFailName: 'throws if Constructor is not a function',
      passCount: 3,
      totalCount: 6,
      failCount: 3,
      failedTests: [
        {
          name: 'throws if Constructor is not a function',
          errorLine: 'TypeError: Constructor must be a function',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-implement-instanceof-prototype-walk');
    expect(hint.title.toLowerCase()).toContain('prototype');
  });

  it('explains eager instanceof right-hand-side validation', () => {
    const hint = buildFailureHint({
      questionId: 'js-implement-instanceof',
      errorLine: 'Expected TypeError for a callable with a non-object prototype',
      firstFailName: 'throws when the callable has a non-object prototype',
      passCount: 6,
      totalCount: 8,
      failCount: 2,
      failedTests: [
        {
          name: 'validates the right-hand side before a primitive-left early return',
          errorLine: 'Expected function to throw TypeError',
        },
      ],
    });

    expect(hint.ruleId).toBe('js-implement-instanceof-prototype-walk');
    expect(hint.actions.join(' ')).toContain('object/function prototype');
  });

  it('explains new.target constructor detection for the scoped bind helper', () => {
    const hint = buildFailureHint({
      questionId: 'js-implement-bind',
      errorLine: 'Expected the bound target receiver to be used',
      firstFailName: 'does not mistake an inherited receiver for a constructor call',
      passCount: 4,
      totalCount: 6,
      failCount: 2,
      failedTests: [
        {
          name: 'does not mistake an inherited receiver for a constructor call',
          errorLine: 'Expected normal-call but received undefined',
        },
      ],
    });

    expect(hint.ruleId).toBe('js-implement-bind-constructor-semantics');
    expect(hint.actions.join(' ')).toContain('new.target');
  });

  it('returns question-specific hint for delegated hard options flow', () => {
    const hint = buildFailureHint({
      questionId: 'js-delegated-events-3',
      errorLine: 'Expected calls to be 1 but received 0',
      firstFailName: 'once removes after first successful match only',
      passCount: 2,
      totalCount: 8,
      failCount: 6,
      failedTests: [
        {
          name: 'once removes after first successful match only',
          errorLine: 'Expected calls to be 1 but received 0',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-delegated-events-3-boundary-and-ignore');
    expect(hint.title.toLowerCase()).toContain('delegate');
  });

  it('returns question-specific hint for queryAllSimple selector validation', () => {
    const hint = buildFailureHint({
      questionId: 'js-selector-polyfill-qsa-3',
      errorLine: 'TypeError: unsupported selector syntax',
      firstFailName: 'throws on unsupported selector syntax',
      passCount: 3,
      totalCount: 9,
      failCount: 6,
      failedTests: [
        {
          name: 'throws on unsupported selector syntax',
          errorLine: 'TypeError: unsupported selector syntax',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-selector-polyfill-qsa-3-validated-dfs-chain');
    expect(hint.title.toLowerCase()).toContain('queryallsimple');
  });

  it('returns question-specific hint for getByPath fallback semantics', () => {
    const hint = buildFailureHint({
      questionId: 'js-get-by-path-1',
      errorLine: 'Expected \"fb\" to be undefined',
      firstFailName: 'treats present-but-undefined as present (returns undefined)',
      passCount: 5,
      totalCount: 8,
      failCount: 3,
      failedTests: [
        {
          name: 'treats present-but-undefined as present (returns undefined)',
          errorLine: 'Expected \"fb\" to be undefined',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-get-by-path-1-fallback-semantics');
    expect(hint.title.toLowerCase()).toContain('fallback');
  });

  it('returns question-specific hint for querystring stringify ordering/filtering', () => {
    const hint = buildFailureHint({
      questionId: 'js-querystring-stringify-2',
      errorLine: 'Expected \"q=hello%20world&page=2\" to be \"page=2&q=hello%20world\"',
      firstFailName: 'stringifies basic params with stable key ordering',
      passCount: 2,
      totalCount: 8,
      failCount: 6,
      failedTests: [
        {
          name: 'stringifies basic params with stable key ordering',
          errorLine: 'Expected \"q=hello%20world&page=2\" to be \"page=2&q=hello%20world\"',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-querystring-stringify-2-order-and-filtering');
    expect(hint.title.toLowerCase()).toContain('stringifyquerystring');
  });

  it('returns question-specific hint for threeSum duplicate handling', () => {
    const hint = buildFailureHint({
      questionId: 'js-three-sum',
      errorLine: 'Expected [[-1,-1,2],[-1,0,1],[-1,0,1]] to equal [[-1,-1,2],[-1,0,1]]',
      firstFailName: 'finds unique triplets',
      passCount: 1,
      totalCount: 3,
      failCount: 2,
      failedTests: [
        {
          name: 'finds unique triplets',
          errorLine: 'Expected duplicate triplet output',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-three-sum-two-pointer-dedupe');
    expect(hint.title.toLowerCase()).toContain('threesum');
  });

  it('returns question-specific hint for valid anagram frequency mismatch', () => {
    const hint = buildFailureHint({
      questionId: 'js-valid-anagram',
      errorLine: 'Expected true to be false',
      firstFailName: 'fails when character frequencies differ',
      passCount: 2,
      totalCount: 5,
      failCount: 3,
      failedTests: [
        {
          name: 'fails when character frequencies differ',
          errorLine: 'Expected true to be false',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-valid-anagram-frequency-check');
    expect(hint.title.toLowerCase()).toContain('anagram');
  });

  it('returns question-specific hint for median odd/even and empty behavior', () => {
    const hint = buildFailureHint({
      questionId: 'js-median-of-array',
      errorLine: 'Expected NaN to be 2.5',
      firstFailName: 'even length',
      passCount: 1,
      totalCount: 5,
      failCount: 4,
      failedTests: [
        { name: 'even length', errorLine: 'Expected NaN to be 2.5' },
        { name: 'empty array returns NaN', errorLine: 'Expected false to be true' },
      ],
    });
    expect(hint.ruleId).toBe('js-median-of-array-sort-midpoint');
    expect(hint.title.toLowerCase()).toContain('median');
  });

  it('returns question-specific hint for maze path traversal guards', () => {
    const hint = buildFailureHint({
      questionId: 'js-maze-path',
      errorLine: 'Expected false to be true',
      firstFailName: 'finds path in grid',
      passCount: 2,
      totalCount: 4,
      failCount: 2,
      failedTests: [
        { name: 'finds path in grid', errorLine: 'Expected false to be true' },
      ],
    });
    expect(hint.ruleId).toBe('js-maze-path-bfs-reachability');
    expect(hint.title.toLowerCase()).toContain('maze');
  });

  it('returns question-specific hint for promiseAny aggregate rejection behavior', () => {
    const hint = buildFailureHint({
      questionId: 'js-promise-any',
      errorLine: 'AggregateError: All promises were rejected',
      firstFailName: 'rejects with AggregateError when all reject',
      passCount: 2,
      totalCount: 5,
      failCount: 3,
      failedTests: [
        {
          name: 'rejects with AggregateError when all reject',
          errorLine: 'AggregateError: All promises were rejected',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-promise-any-aggregate-rejection');
    expect(hint.title.toLowerCase()).toContain('promiseany');
    expect(hint.actions.join(' ')).toContain('sparse arrays');
  });

  it('returns Reflect.construct guidance for myNew class construction', () => {
    const hint = buildFailureHint({
      questionId: 'js-implement-new',
      errorLine: "Class constructor cannot be invoked without 'new'",
      firstFailName: 'constructs ES classes',
      passCount: 2,
      totalCount: 8,
      failCount: 6,
      failedTests: [
        {
          name: 'constructs ES classes',
          errorLine: "Class constructor cannot be invoked without 'new'",
        },
      ],
    });
    expect(hint.ruleId).toBe('js-implement-new-operator-rules');
    expect(hint.actions.join(' ')).toContain('Reflect.construct');
  });

  it('returns question-specific hint for safeJsonParse fallback contract', () => {
    const hint = buildFailureHint({
      questionId: 'js-safe-json-parse',
      errorLine: 'Expected {} to be null',
      firstFailName: 'uses null as default fallback when omitted',
      passCount: 3,
      totalCount: 5,
      failCount: 2,
      failedTests: [
        {
          name: 'uses null as default fallback when omitted',
          errorLine: 'Expected {} to be null',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-safe-json-parse-fallback-contract');
    expect(hint.title.toLowerCase()).toContain('safejsonparse');
  });

  it('returns question-specific hint for measure duration sync/async error behavior', () => {
    const hint = buildFailureHint({
      questionId: 'js-measure-duration',
      errorLine: 'Expected promise to reject with async boom',
      firstFailName: 'propagates async rejections',
      passCount: 1,
      totalCount: 4,
      failCount: 3,
      failedTests: [
        {
          name: 'propagates async rejections',
          errorLine: 'Expected promise to reject with async boom',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-measure-duration-sync-async-errors');
    expect(hint.title.toLowerCase()).toContain('measure');
  });

  it('returns question-specific hint for cleanup bag lifecycle behavior', () => {
    const hint = buildFailureHint({
      questionId: 'js-create-cleanup-bag',
      errorLine: 'Expected 2 to be 1',
      firstFailName: 'dispose is idempotent',
      passCount: 1,
      totalCount: 3,
      failCount: 2,
      failedTests: [
        { name: 'dispose is idempotent', errorLine: 'Expected 2 to be 1' },
      ],
    });
    expect(hint.ruleId).toBe('js-create-cleanup-bag-lifecycle');
    expect(hint.title.toLowerCase()).toContain('cleanup');
  });

  it('returns question-specific hint for timezone formatter contract', () => {
    const hint = buildFailureHint({
      questionId: 'js-format-date-timezone',
      errorLine: 'Expected 2020-01-01 to be 2019-12-31',
      firstFailName: 'formats date in different time zones',
      passCount: 1,
      totalCount: 3,
      failCount: 2,
      failedTests: [
        {
          name: 'formats date in different time zones',
          errorLine: 'Expected 2020-01-01 to be 2019-12-31',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-format-date-timezone-intl-contract');
    expect(hint.title.toLowerCase()).toContain('timezone');
  });

  it('returns question-specific hint for spy call tracking and this binding', () => {
    const hint = buildFailureHint({
      questionId: 'js-create-spy-function',
      errorLine: 'Expected undefined to be 12',
      firstFailName: 'preserves this binding when used as a method',
      passCount: 1,
      totalCount: 4,
      failCount: 3,
      failedTests: [
        {
          name: 'preserves this binding when used as a method',
          errorLine: 'Expected undefined to be 12',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-create-spy-function-recording-and-this');
    expect(hint.title.toLowerCase()).toContain('spy');
  });

  it('returns question-specific hint for deferred promise settle contract', () => {
    const hint = buildFailureHint({
      questionId: 'js-create-deferred-promise',
      errorLine: 'Expected "second" to be first',
      firstFailName: 'only the first settlement wins',
      passCount: 4,
      totalCount: 7,
      failCount: 2,
      failedTests: [
        { name: 'only the first settlement wins', errorLine: 'Expected "second" to be first' },
      ],
    });
    expect(hint.ruleId).toBe('js-create-deferred-promise-settle-contract');
    expect(hint.title).toContain('createDeferred()');
  });

  it('returns question-specific hint for LRU eviction and recency', () => {
    const hint = buildFailureHint({
      questionId: 'js-create-lru-cache',
      errorLine: 'Expected [a,c] to equal [b,c]',
      firstFailName: 'evicts least-recently-used on overflow',
      passCount: 2,
      totalCount: 4,
      failCount: 2,
      failedTests: [
        { name: 'evicts least-recently-used on overflow', errorLine: 'Expected [a,c] to equal [b,c]' },
      ],
    });
    expect(hint.ruleId).toBe('js-create-lru-cache-eviction-and-recency');
    expect(hint.title.toLowerCase()).toContain('lru');
  });

  it('returns question-specific hint for perf budget timing and validation', () => {
    const hint = buildFailureHint({
      questionId: 'js-run-with-perf-budget',
      errorLine: 'TypeError: fn must be a function',
      firstFailName: 'throws on invalid inputs',
      passCount: 1,
      totalCount: 4,
      failCount: 3,
      failedTests: [
        { name: 'throws on invalid inputs', errorLine: 'TypeError: fn must be a function' },
      ],
    });
    expect(hint.ruleId).toBe('js-run-with-perf-budget-timing-and-validation');
    expect(hint.title.toLowerCase()).toContain('perf');
  });

  it('returns question-specific hint for package exports resolution', () => {
    const hint = buildFailureHint({
      questionId: 'js-resolve-package-exports',
      errorLine: 'Unable to resolve package entry',
      firstFailName: 'resolves conditional exports with browser + kind',
      passCount: 1,
      totalCount: 4,
      failCount: 3,
      failedTests: [
        {
          name: 'resolves conditional exports with browser + kind',
          errorLine: 'Unable to resolve package entry',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-resolve-package-exports-conditional-resolution');
    expect(hint.title.toLowerCase()).toContain('package');
  });

  it('returns question-specific hint for href sanitizer security allowlist', () => {
    const hint = buildFailureHint({
      questionId: 'js-sanitize-href-url',
      errorLine: 'Expected null to be /settings',
      firstFailName: 'allows relative URLs and fragments',
      passCount: 2,
      totalCount: 5,
      failCount: 3,
      failedTests: [
        {
          name: 'allows relative URLs and fragments',
          errorLine: 'Expected null to be /settings',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-sanitize-href-url-allowlist-security');
    expect(hint.title.toLowerCase()).toContain('sanitizer');
    expect(hint.actions.join(' ')).toContain('percent-encoded ASCII controls');
  });

  it('returns deadline guidance for a pollUntil check that never settles', () => {
    const hint = buildFailureHint({
      questionId: 'js-poll-until',
      errorLine: 'Expected Timeout rejection',
      firstFailName: 'times out even when check never settles',
      passCount: 1,
      totalCount: 6,
      failCount: 5,
      failedTests: [
        {
          name: 'times out even when check never settles',
          errorLine: 'Promise remained pending',
        },
      ],
    });
    expect(hint.ruleId).toBe('js-poll-until-timeout-abort-loop');
    expect(hint.actions.join(' ')).toContain('separate retry and deadline timers');
  });

  it('returns shallowClone hint for invalid root guard failures', () => {
    const hint = buildFailureHint({
      questionId: 'js-shallow-clone',
      errorLine: 'Expected function to throw TypeError',
      firstFailName: 'throws TypeError for null and primitives',
      passCount: 8,
      totalCount: 13,
      failCount: 5,
      failedTests: [
        {
          name: 'throws TypeError for null and primitives',
          errorLine: 'Expected function to throw TypeError',
        },
      ],
    });

    expect(hint.ruleId).toBe('js-shallow-clone-invalid-root-guard');
    expect(hint.actions.join(' ')).toContain('value === null');
  });

  it('returns shallowClone hint for same top-level reference failures', () => {
    const hint = buildFailureHint({
      questionId: 'js-shallow-clone',
      errorLine: 'Expected objects not to be the same reference',
      firstFailName: 'returns a different object reference',
      passCount: 4,
      totalCount: 13,
      failCount: 3,
      failedTests: [
        {
          name: 'returns a different object reference',
          errorLine: 'Expected objects not to be the same reference',
        },
      ],
    });

    expect(hint.ruleId).toBe('js-shallow-clone-new-container');
    expect(hint.actions.join(' ')).toContain('Object.assign({}, value)');
  });

  it('returns shallowClone hint when nested references are deep-cloned', () => {
    const hint = buildFailureHint({
      questionId: 'js-shallow-clone',
      errorLine: 'Expected nested object references to be identical',
      firstFailName: 'preserves nested object references',
      passCount: 7,
      totalCount: 13,
      failCount: 2,
      failedTests: [
        {
          name: 'preserves nested object references',
          errorLine: 'Expected nested object references to be identical',
        },
      ],
    });

    expect(hint.ruleId).toBe('js-shallow-clone-nested-references');
    expect(hint.actions.join(' ')).toContain('Avoid recursion');
  });

  it('returns shallowClone hint for symbol and prototype property failures', () => {
    const hint = buildFailureHint({
      questionId: 'js-shallow-clone',
      errorLine: 'Expected inherited to be undefined',
      firstFailName: 'does not copy prototype properties',
      passCount: 10,
      totalCount: 13,
      failCount: 2,
      failedTests: [
        {
          name: 'does not copy prototype properties',
          errorLine: 'Expected inherited to be undefined',
        },
        {
          name: 'copies own enumerable symbol properties',
          errorLine: 'Expected undefined to be 123',
        },
      ],
    });

    expect(hint.ruleId).toBe('js-shallow-clone-own-enumerable-properties');
    expect(hint.actions.join(' ')).toContain('for...in');
  });

  it('returns shallowClone hint for sparse array custom-property failures', () => {
    const hint = buildFailureHint({
      questionId: 'js-shallow-clone',
      errorLine: 'Expected custom symbol value 9 but received undefined',
      firstFailName: 'preserves sparse array shape and custom enumerable properties',
      passCount: 13,
      totalCount: 14,
      failCount: 1,
      failedTests: [
        {
          name: 'preserves sparse array shape and custom enumerable properties',
          errorLine: 'Expected custom symbol value 9 but received undefined',
        },
      ],
    });

    expect(hint.ruleId).toBe('js-shallow-clone-own-enumerable-properties');
    expect(hint.actions.join(' ')).toContain('new Array(value.length)');
  });

  it('explains identity-guarded takeLatest controller cleanup', () => {
    const hint = buildFailureHint({
      questionId: 'js-take-latest',
      errorLine: 'Expected the newer signal to be aborted',
      firstFailName: 'a stale finally cannot clear the newer in-flight controller',
      passCount: 4,
      totalCount: 5,
      failCount: 1,
      failedTests: [
        {
          name: 'a stale finally cannot clear the newer in-flight controller',
          errorLine: 'Expected true but received false',
        },
      ],
    });

    expect(hint.ruleId).toBe('js-take-latest-abort-sequencing');
    expect(hint.actions.join(' ')).toContain('identical');
  });

  it('explains a cancellation rejected with a plain Error in each abort-aware task', () => {
    for (const [questionId, testName] of [
      ['js-take-latest', 'aborts the previous controller immediately'],
      ['js-fetch-json-timeout', 'aborts on timeout'],
      ['js-stream-to-text', 'rejects on abort'],
    ]) {
      const hint = buildFailureHint({
        questionId,
        errorLine: 'Expected Error: Timeout to match {"name":"AbortError"}',
        firstFailName: testName,
        passCount: 3,
        totalCount: 4,
        failCount: 1,
        failedTests: [{ name: testName, errorLine: 'Expected Error: Timeout to match {"name":"AbortError"}' }],
      });

      expect(hint.ruleId).withContext(questionId).toBe('abort-rejection-is-not-abort-error');
      expect(hint.actions.join(' ')).withContext(questionId).toContain("err.name = 'AbortError'");
    }
  });

  it('keeps the takeLatest sequencing hint when the rejection already is an AbortError', () => {
    const hint = buildFailureHint({
      questionId: 'js-take-latest',
      errorLine: 'Expected promise to reject, resolved with "first"',
      firstFailName: 'resolves only the latest call',
      passCount: 4,
      totalCount: 5,
      failCount: 1,
      failedTests: [{ name: 'resolves only the latest call', errorLine: 'Expected promise to reject, resolved with "first"' }],
    });

    expect(hint.ruleId).toBe('js-take-latest-abort-sequencing');
  });

  it('explains stream reader lock cleanup after decoder failure', () => {
    const hint = buildFailureHint({
      questionId: 'js-stream-to-text',
      errorLine: 'Expected releaseLock to be called once',
      firstFailName: 'releases the reader lock when decoder construction fails',
      passCount: 5,
      totalCount: 6,
      failCount: 1,
      failedTests: [
        {
          name: 'releases the reader lock when decoder construction fails',
          errorLine: 'Expected 1 but received 0',
        },
      ],
    });

    expect(hint.ruleId).toBe('js-stream-to-text-decoder-flow');
    expect(hint.actions.join(' ')).toContain('releaseLock');
  });

  it('returns css flexbox navbar hint for responsive layout failures', () => {
    const hint = buildFailureHint({
      questionId: 'css-flexbox-navbar',
      errorLine: 'Expected .links to use flex-wrap and CTA to remain visible at 480px; focus outline missing',
      firstFailName: 'navbar should wrap at max-width 480px',
      passCount: 2,
      totalCount: 5,
      failCount: 3,
      failedTests: [
        {
          name: 'navbar should wrap at max-width 480px',
          errorLine: 'Expected .links to use flex-wrap and CTA to remain visible at 480px',
        },
        {
          name: 'focus styles stay visible',
          errorLine: 'Expected :focus-visible styles for nav links and CTA',
        },
      ],
    });

    const text = `${hint.title} ${hint.why} ${hint.actions.join(' ')}`.toLowerCase();

    expect(hint.ruleId).toBe('css-flexbox-navbar-responsive-layout');
    expect(text).toContain('flexbox');
    expect(text).toContain('margin-left:auto');
    expect(text).toContain('max-width:480px');
    expect(text).toContain('focus');
  });

  it('returns css grid card gallery hint for exact track sizing failures', () => {
    const hint = buildFailureHint({
      questionId: 'css-grid-card-gallery',
      errorLine: 'Expected .gallery grid-template-columns to include repeat(2, minmax(0, 1fr)) and desktop repeat(4, minmax(0, 1fr))',
      firstFailName: 'gallery should use exact 2 columns before the desktop breakpoint',
      passCount: 3,
      totalCount: 8,
      failCount: 5,
      failedTests: [
        {
          name: 'gallery should use exact 2 columns before the desktop breakpoint',
          errorLine: 'Expected .gallery grid-template-columns to include repeat(2, minmax(0, 1fr))',
        },
        {
          name: 'cards should not overflow with long titles',
          errorLine: 'Expected no horizontal overflow for the gallery',
        },
      ],
    });

    const text = `${hint.title} ${hint.why} ${hint.actions.join(' ')}`.toLowerCase();

    expect(hint.ruleId).toBe('css-grid-card-gallery-track-sizing');
    expect(text).toContain('css grid');
    expect(text).toContain('repeat(2, minmax(0, 1fr))');
    expect(text).toContain('repeat(4, minmax(0, 1fr))');
    expect(text).toContain('auto-fit/minmax(220px, 1fr)');
  });

  describe('for a run that says nothing about the task yet', () => {
    const run = (questionId: string, errors: string[], passCount: number, names: string[] = []) => ({
      questionId,
      errorLine: errors[0],
      firstFailName: names[0] ?? 'check 1',
      passCount,
      totalCount: errors.length + passCount,
      failedTests: errors.map((errorLine, i) => ({ name: names[i] ?? `check ${i + 1}`, errorLine })),
    });
    const clampNames = ['within range', 'below lower', 'above upper', 'on bounds (inclusive)'];
    const clampRun = (error: string, failing = 4) => run('js-number-clamp', Array(failing).fill(error), 4 - failing, clampNames);

    it('says that `export default` is missing, also when the checks for an error pass without it', () => {
      expect(buildFailureHint({ ...clampRun('TypeError: clamp is not a function'), noDefaultExport: true }).ruleId)
        .toBe('no-default-export');
      const oneFails = run('js-shallow-clone', ['TypeError: shallowClone is not a function'], 13);
      expect(buildFailureHint({ ...oneFails, noDefaultExport: true }).ruleId).toBe('no-default-export');
    });

    it('explains a missing return, also when the checks for an error or for undefined pass without it', () => {
      expect(buildFailureHint(clampRun('Error: Expected undefined to be 3')).ruleId).toBe('missing-return');
      expect(buildFailureHint(run('js-three-sum', Array(5).fill('Error: Expected undefined to deeply equal [[1,2]]'), 3)).ruleId)
        .toBe('missing-return');
    });

    it('explains a result that the tests cannot call or read, in the words of each browser', () => {
      for (const errors of [
        ['TypeError: debounced is not a function', 'TypeError: debounced is not a function', 'Error: Expected undefined to be 1'],
        ['TypeError: LRUCache is not a constructor', 'TypeError: LRUCache is not a constructor'],
        ["TypeError: Cannot read properties of undefined (reading 'set')", "TypeError: Cannot read properties of undefined (reading 'get')"],
        ['TypeError: Cannot convert undefined or null to object', 'Error: Expected promise to reject, resolved with undefined'],
        ["TypeError: undefined is not an object (evaluating 'cache.set')", "TypeError: undefined is not an object (evaluating 'cache.get')"],
        ['TypeError: can\'t access property "set", cache is undefined', 'TypeError: can\'t access property "get", cache is undefined'],
      ]) {
        expect(buildFailureHint(run('js-create-lru-cache', errors, 1)).ruleId).withContext(errors[0]).toBe('nothing-back');
      }
    });

    it('leaves the task its own hint when only some checks got undefined', () => {
      expect(buildFailureHint(clampRun('Error: Expected undefined to be 3', 1)).ruleId).toBe('js-number-clamp-range');
      expect(buildFailureHint(clampRun('Error: Expected 4 to be 3')).ruleId).toBe('js-number-clamp-range');
    });

    it('explains code that did not load by its error, and not an error of the same kind that a test met', () => {
      const didNotLoad = { ...run('js-number-clamp', ["SyntaxError: Unexpected token '}'"], 0), codeDidNotLoad: true };
      expect(buildFailureHint(didNotLoad).ruleId).toBe('syntax-error');
      expect(buildFailureHint({ ...didNotLoad, noDefaultExport: true }).ruleId).toBe('syntax-error');
      expect(buildFailureHint({ ...didNotLoad, errorLine: 'ReferenceError: lower is not defined' }).ruleId).toBe('reference-error');
      const inTests = run('js-safe-json-parse', Array(3).fill(`SyntaxError: Unexpected token 'x', "x" is not valid JSON`), 0);
      expect(buildFailureHint(inTests).ruleId).toMatch(/^js-safe-json-parse/);
    });

    it('keeps a task hint that reads the error itself', () => {
      const errors = Array(3).fill("TypeError: Cannot read properties of undefined (reading 'length')");
      expect(buildFailureHint(run('js-debug-spoken-prefix-review', errors, 0)).ruleId).toBe('js-debug-spoken-prefix-review-table');
    });

    it('gives the untouched starter the first step of the task', () => {
      expect(buildFailureHint({ ...clampRun('Error: Expected undefined to be 3'), codeIsStarter: true }).ruleId)
        .toBe('js-number-clamp-range');
    });
  });

  it('tells a debounce that calls fn without arguments what is missing, though every check fails', () => {
    const names = [
      'does not call synchronously and runs after delay',
      'rapid calls only run the latest argument after the final delay',
      'preserves this context and arguments',
    ];
    const hint = buildFailureHint({
      questionId: 'js-debounce',
      errorLine: 'Error: Expected [undefined] to deeply equal ["A"]',
      firstFailName: names[0],
      passCount: 0,
      totalCount: 4,
      failedTests: names.map((name) => ({ name, errorLine: 'Error: Expected [undefined] to deeply equal ["A"]' })),
    });
    expect(hint.ruleId).toBe('js-debounce-args-lost');
  });

  it('maps undefined assertion mismatch to missing return hint', () => {
    const hint = buildFailureHint({
      errorLine: 'Expected undefined to be Hello World',
      firstFailName: 'capitalizes words',
    });
    expect(hint.ruleId).toBe('missing-return');
    expect(hint.actions.length).toBeGreaterThanOrEqual(2);
  });

  it('falls back to generic debugging hint', () => {
    const hint = buildFailureHint({
      errorLine: 'Completely unknown failure phrase',
      firstFailName: 'mystery test',
      category: 'unknown',
    });
    expect(hint.ruleId).toBe('generic-debug');
  });
});

describe('listQuestionFailureHints', () => {
  it('lists a question\'s authored hints statically, highest priority first, without run-progress prefixes', () => {
    const hints = listQuestionFailureHints('js-sleep');
    expect(hints.map((hint) => hint.ruleId)).toEqual(['js-sleep-return-promise', 'js-sleep-delay-timing']);
    for (const hint of hints) {
      expect(hint.title.trim()).not.toBe('');
      expect(hint.why).not.toMatch(/^(?:Good progress|Multiple tests are failing)/);
      expect(hint.actions.length).toBeGreaterThan(0);
    }
    const runtime = buildFailureHint({
      questionId: 'js-sleep',
      errorLine: 'Expected undefined to be "function"',
      firstFailName: 'returns a promise',
      passCount: 0,
      totalCount: 1,
      failCount: 1,
      failedTests: [{ name: 'returns a promise', errorLine: 'Expected undefined to be "function"' }],
    });
    expect(hints[0]).toEqual(runtime);
  });

  it('lists the shared Angular template and signal-read rules for every Angular coding question and nothing for unknown ids', () => {
    for (const questionId of ['angular-tabs-switcher', 'angular-counter-starter', 'angular-snake-game']) {
      expect(listQuestionFailureHints(questionId).map((hint) => hint.ruleId))
        .toEqual(['angular-modern-template-compile', 'angular-signal-read-in-template']);
    }
    expect(listQuestionFailureHints('question-without-authored-hints')).toEqual([]);
    expect(listQuestionFailureHints('')).toEqual([]);
    expect(listQuestionFailureHints(undefined)).toEqual([]);
  });
});
