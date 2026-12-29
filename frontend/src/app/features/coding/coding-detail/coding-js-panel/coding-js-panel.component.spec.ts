import { PLATFORM_ID } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { NEVER, of } from 'rxjs';
import { CodeStorageService } from '../../../../core/services/code-storage.service';
import { ExperimentService } from '../../../../core/services/experiment.service';
import { DecisionGraphService } from '../../../../core/services/decision-graph.service';
import type { ConsoleEntry, TestResult } from '../../console-logger/console-logger.component';
import { CodingJsPanelComponent } from './coding-js-panel.component';
import { computeJsQuestionContentVersion } from '../../../../core/utils/content-version.util';
import { joinFileBundle } from '../../../../core/utils/file-bundle.util';
import {
  clearSolutionDraft,
  clearTestsDraft,
  draftIndexKey,
  makeDraftKey,
  readSolutionDraft,
  readTestsDraft,
  writeSolutionDraft,
} from '../../../../core/utils/versioned-drafts.util';

class RunnerStub {
  lastArgs?: { userCode: string; testCode: string; timeoutMs?: number };
  runWithTests = jasmine.createSpy('runWithTests').and.callFake(async (args) => {
    this.lastArgs = args;
    return {
      entries: [{ level: 'log', message: 'first', timestamp: 1 }],
      results: [{ name: 'ok', passed: true }],
    } as { entries: ConsoleEntry[]; results: TestResult[] };
  });
}

class EmptyRunnerStub {
  runWithTests = jasmine.createSpy('runWithTests').and.resolveTo({
    entries: [],
    results: [],
  } as { entries: ConsoleEntry[]; results: TestResult[] });
}

class TimedOutRunnerStub {
  runWithTests = jasmine.createSpy('runWithTests').and.resolveTo({
    entries: [{
      level: 'error',
      message: 'Sandbox was force-stopped after 2000ms because execution blocked the worker.',
      timestamp: 1,
    }],
    results: [],
    timedOut: true,
    error: 'Sandbox was force-stopped after 2000ms because execution blocked the worker.',
  } as { entries: ConsoleEntry[]; results: TestResult[]; timedOut: boolean; error: string });
}

class CrashedRunnerStub {
  runWithTests = jasmine.createSpy('runWithTests').and.resolveTo({
    entries: [{ level: 'error', message: 'Worker crashed', timestamp: 1 }],
    results: [],
    error: 'Worker crashed',
  } as { entries: ConsoleEntry[]; results: TestResult[]; error: string });
}

describe('CodingJsPanelComponent', () => {
  let decisionGraphService: jasmine.SpyObj<DecisionGraphService>;

  beforeEach(() => {
    decisionGraphService = jasmine.createSpyObj<DecisionGraphService>('DecisionGraphService', ['load']);
    decisionGraphService.load.and.returnValue(of(null));

    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: ExperimentService, useValue: null },
        { provide: DecisionGraphService, useValue: decisionGraphService },
      ],
    });
  });

  it('runs tests with the latest editor buffers and updates state', async () => {
    const runner = new RunnerStub();
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    (component as any).loadRunner = async () => runner;
    component.question = { id: 'unique' } as any;
    component.disablePersistence = true;

    component.editorContent.set('old code');
    component.testCode.set('old tests');
    component.codeEditor = {
      getValue: () => "export default function unique(arr) { console.log('first'); }",
    } as any;
    component.testsEditor = {
      getValue: () => "test('ok', () => expect(1).toBe(1));",
    } as any;

    let lastConsole: ConsoleEntry[] = [];
    component.consoleEntriesChange.subscribe((entries) => {
      lastConsole = entries ?? [];
    });

    await component.runTests();

    expect(runner.runWithTests).toHaveBeenCalled();
    expect(runner.lastArgs?.userCode).toContain("console.log('first')");
    expect(component.editorContent()).toContain("console.log('first')");
    expect(component.testCode()).toContain("test('ok'");
    expect(component.consoleEntries().length).toBe(1);
    expect(component.testResults().length).toBe(1);
    expect(component.hasRunTests()).toBe(true);
    expect(lastConsole.length).toBe(1);
  });

  it('brings the runner in once the editor is ready, so a tab that stays open over a release can still run', async () => {
    const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
    const runner = { preload: jasmine.createSpy('preload'), runWithTests: jasmine.createSpy('runWithTests') };
    const loadRunner = spyOn(component as any, 'loadRunner').and.resolveTo(runner);
    expect(loadRunner).not.toHaveBeenCalled();

    component.onCodeEditorReady();
    await Promise.resolve();

    expect(runner.preload).toHaveBeenCalledTimes(1);
    expect(runner.runWithTests).not.toHaveBeenCalled();
  });

  it('lists the failed tests first, each group in run order, and counts them', () => {
    const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
    component.testResults.set([
      { name: 'a', passed: true },
      { name: 'b', passed: false, error: 'Expected 1 to be 2' },
      { name: 'c', passed: true },
      { name: 'd', passed: false, error: 'Timed out' },
    ]);

    expect(component.orderedResults().map((result) => result.name)).toEqual(['b', 'd', 'a', 'c']);
    expect(component.failedCount()).toBe(2);
  });

  it("grades a submission with the task's own tests and leaves the edited Test cases tab as it was", async () => {
    const runner = new RunnerStub();
    const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
    (component as any).loadRunner = async () => runner;
    component.question = {
      id: 'unique',
      tests: "test('drops duplicates', () => expect(unique([1, 1])).toEqual([1]));",
    } as any;
    component.disablePersistence = true;
    component.codeEditor = { getValue: () => 'export default function unique(arr) { return arr; }' } as any;
    // The visitor swapped the task's tests for one that cannot fail.
    const edited = "test('always passes', () => expect(1).toBe(1));";
    component.testCode.set(edited);
    component.testsEditor = { getValue: () => edited } as any;
    expect(component.testsEdited()).toBeTrue();

    await component.runTests({ suite: 'shipped' });
    expect(runner.lastArgs?.testCode).toContain('drops duplicates');
    expect(runner.lastArgs?.testCode).not.toContain('always passes');
    expect(component.lastRunSuite()).toBe('shipped');
    expect(component.testCode()).toBe(edited);

    // Run keeps practising against what the tab holds.
    await component.runTests();
    expect(runner.lastArgs?.testCode).toContain('always passes');
    expect(component.lastRunSuite()).toBe('editor');
  });

  it('hands the Run tests click to a listening host, and runs the tests itself without one', () => {
    const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
    const run = spyOn(component, 'runTests').and.resolveTo();

    component.onRunTestsClick();
    expect(run).toHaveBeenCalledTimes(1);

    const requested = jasmine.createSpy('requestRunTests');
    component.requestRunTests.subscribe(requested);
    component.onRunTestsClick();
    expect(requested).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledTimes(1);
  });

  describe('a multi-file task', () => {
    const money = { path: 'src/money.js', code: 'export const cents = (n) => Math.floor(n * 100);\n' };
    const cart = { path: 'src/cart.js', code: "import { cents } from './money.js';\n" };
    const create = () => {
      const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
      component.question = { id: 'bug-squash' } as any;
      component.disablePersistence = true;
      component.editorContent.set(joinFileBundle([money, cart]));
      (component as any)._hydrating = false;
      return component;
    };

    it('shows one file at a time and keeps an edit in that file', () => {
      const component = create();
      expect(component.editorCode()).toBe(money.code);

      component.selectBundleFile('src/cart.js');
      expect(component.editorCode()).toBe(cart.code);
      component.onCodeChange('export const total = 0;\n');
      expect(component.bundleFiles()).toEqual([money, { path: 'src/cart.js', code: 'export const total = 0;\n' }]);

      // A single-file task shows its whole code, as before.
      component.editorContent.set('export default 1;\n');
      expect(component.bundleFiles()).toBeNull();
      expect(component.editorCode()).toBe('export default 1;\n');
    });

    it('runs the files as modules, with the open file as the editor holds it and the tests as written', async () => {
      const runner = new RunnerStub();
      const component = create();
      (component as any).loadRunner = async () => runner;
      const tests = "import { cents } from './src/money.js';\ntest('cents', () => expect(cents(19.99)).toBe(1999));\n";
      component.testCode.set(tests);
      component.codeEditor = { getValue: () => 'export const cents = (n) => Math.round(n * 100);\n' } as any;
      component.testsEditor = { getValue: () => tests } as any;

      await component.runTests();

      const args = runner.runWithTests.calls.mostRecent().args[0];
      expect(args.userCode).toBe('');
      expect(args.testCode).toBe(tests);
      expect(args.files).toEqual([{ path: 'src/money.js', code: 'export const cents = (n) => Math.round(n * 100);\n' }, cart]);
      expect(component.bundleFiles()?.[0].code).toContain('Math.round');
    });
  });

  it("starts timed practice at the task's own minutes, the number its plan row shows", () => {
    const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
    const reset = () => (component as any).resetRunnerStateForQuestionChange();
    component.question = { id: 'js-debug-bug-squash-invoices', difficulty: 'hard' } as any;
    reset();
    expect(component.interviewDurationMin()).toBe(45);
    component.question = { id: 'js-flatten-once', difficulty: 'easy' } as any;
    reset();
    expect(component.interviewDurationMin()).toBe(15);
  });

  describe('in a rehearsal', () => {
    it('runs no tests once the review has locked the task', async () => {
      const runner = new RunnerStub();
      const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
      (component as any).loadRunner = async () => runner;
      component.question = { id: 'js-debounce' } as any;
      component.disablePersistence = true;
      component.locked = true;

      await component.runTests();

      expect(runner.runWithTests).not.toHaveBeenCalled();
      expect(component.hasRunTests()).toBeFalse();
    });

    it('opens the draft under a new storage key on the same task, but not on the first binding', () => {
      const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
      const init = spyOn(component, 'initFromQuestion').and.resolveTo();
      component.question = { id: 'js-debounce' } as any;
      const keyChange = (previous: string | null, current: string | null, first: boolean) =>
        ({ storageKeyOverride: { previousValue: previous, currentValue: current, firstChange: first, isFirstChange: () => first } }) as any;

      component.ngOnChanges(keyChange(undefined as any, null, true));
      expect(init).not.toHaveBeenCalled();

      component.ngOnChanges(keyChange(null, 'rehearsal:meta-full-loop-coding:1:js-debounce', false));
      expect(init).toHaveBeenCalledTimes(1);

      // A new task loads once, whatever key comes with it.
      component.ngOnChanges({ ...keyChange('rehearsal:meta-full-loop-coding:1:js-debounce', null, false), question: {} as any });
      expect(init).toHaveBeenCalledTimes(2);
    });
  });

  it('persists an intentionally cleared editor draft', fakeAsync(() => {
    const codeStoreStub = {
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
    };
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );

    component.disablePersistence = false;
    component.question = {
      id: 'empty-draft',
      contentVersion: 'v1',
      starterCode: 'const starter = true;',
      tests: '',
    } as any;
    component.editorContent.set('const value = 1;');
    (component as any)._hydrating = false;

    component.onCodeChange('');
    tick(200);

    expect(codeStoreStub.saveJsAsync).toHaveBeenCalledWith(
      'empty-draft@v1',
      '',
      'js',
      { allowEmpty: true },
    );
  }));

  it('runs tests with fallback textarea buffers after Monaco fails to load', async () => {
    const runner = new RunnerStub();
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    (component as any).loadRunner = async () => runner;
    component.disablePersistence = true;
    component.question = {
      id: 'fallback-js',
      starterCode: 'export default function fallback() {}',
      tests: "test('old', () => expect(false).toBe(true));",
    } as any;
    (component as any)._hydrating = false;
    component.editorContent.set('old code');
    component.testCode.set('old tests');

    component.onEditorLoadFailed();
    component.onCodeChange("export default function fallback() { return 'textarea'; }");
    component.onTestsChange("test('fallback', () => expect(true).toBe(true));");

    await component.runTests();

    expect(component.monacoLoadFailed()).toBeTrue();
    expect(component.useMonaco()).toBeFalse();
    expect(runner.runWithTests).toHaveBeenCalled();
    expect(runner.lastArgs?.userCode).toContain('textarea');
    expect(runner.lastArgs?.testCode).toContain('fallback');
  });

  describe('the hint after a red run', () => {
    const starterCode = 'export default function clamp(value, lower, upper) {\n  // TODO\n}\n';
    const bothFail = (error: string) => ({
      results: ['within range', 'below lower'].map((name) => ({ name, passed: false, error })),
    });
    const cases: Array<{ what: string; code: string; out: any; hint: string }> = [
      {
        what: 'the untouched starter', code: `${starterCode}\n`, hint: 'js-number-clamp-range',
        out: bothFail('Error: Expected undefined to be 3'),
      },
      {
        what: 'code without a return', code: 'export default function clamp() { 3; }', hint: 'missing-return',
        out: bothFail('Error: Expected undefined to be 3'),
      },
      {
        what: 'code without a default export', code: 'function clamp() { return 3; }', hint: 'no-default-export',
        out: bothFail('TypeError: clamp is not a function'),
      },
      {
        what: 'code that does not parse', code: 'export default function clamp( { return 3; }', hint: 'syntax-error',
        out: { results: [], error: "SyntaxError: Unexpected token '{'" },
      },
      {
        what: 'a wrong bound', code: 'export default function clamp() { return 4; }', hint: 'js-number-clamp-range',
        out: bothFail('Error: Expected 4 to be 3'),
      },
    ];
    for (const { what, code, out, hint } of cases) {
      it(`fits ${what}`, async () => {
        const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
        (component as any).loadRunner = async () => ({ runWithTests: async () => ({ entries: [], ...out }) });
        component.question = { id: 'js-number-clamp', starterCode, tests: '' } as any;
        component.disablePersistence = true;
        component.editorContent.set(code);
        component.testCode.set("import clamp from './clamp';\ntest('within range', () => expect(clamp(3, 0, 5)).toBe(3));");

        await component.runTests();

        expect(component.explainHint()?.ruleId).toBe(hint);
      });
    }
  });

  for (const phase of ['editor flush', 'runner load', 'runner result'] as const) {
    it(`discards a test run destroyed during ${phase} without publishing results or attempt insights`, async () => {
      const flush = deferred<void>();
      const loaded = deferred<any>();
      const result = deferred<{ entries: ConsoleEntry[]; results: TestResult[] }>();
      const runner = { runWithTests: jasmine.createSpy('runWithTests').and.returnValue(result.promise) };
      const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent({} as any));
      component.question = { id: 'resize-during-run' } as any;
      component.disablePersistence = true;
      component.editorContent.set('export default function value() { return 1; }');
      component.testCode.set("test('value', () => expect(value()).toBe(1));");
      spyOn(component as any, 'flushEditorBuffer').and.returnValue(
        phase === 'editor flush' ? flush.promise : Promise.resolve(),
      );
      spyOn(component as any, 'loadRunner').and.returnValue(
        phase === 'runner load' ? loaded.promise : Promise.resolve(runner),
      );
      const assist = spyOn(component as any, 'processAssistAfterRun');
      const solved = spyOn(component.solvedChange, 'emit');
      const results = spyOn(component.testResultsChange, 'emit');

      const pendingRun = component.runTests();
      await flushMicrotasks();
      expect(runner.runWithTests).toHaveBeenCalledTimes(phase === 'runner result' ? 1 : 0);
      component.ngOnDestroy();
      flush.resolve(undefined);
      loaded.resolve(runner);
      result.resolve({ entries: [], results: [{ name: 'value', passed: true }] });
      await pendingRun;

      expect(component.isRunningTests()).toBeFalse();
      expect(component.hasRunTests()).toBeFalse();
      expect(component.testResults()).toEqual([]);
      expect(assist).not.toHaveBeenCalled();
      expect(solved).not.toHaveBeenCalled();
      expect(results).not.toHaveBeenCalled();
      await component.runTests();
      expect(runner.runWithTests).toHaveBeenCalledTimes(phase === 'runner result' ? 1 : 0);
    });
  }

  it('clears stale test results when loading a different question', async () => {
    const codeStoreStub = {
      getJsAsync: jasmine.createSpy('getJsAsync').and.resolveTo(null),
      cloneJsBundleAsync: jasmine.createSpy('cloneJsBundleAsync').and.resolveTo(true),
      setJsBaselineAsync: jasmine.createSpy('setJsBaselineAsync').and.resolveTo(undefined),
      getJsLangStateAsync: jasmine.createSpy('getJsLangStateAsync').and.resolveTo({
        code: '',
        baseline: '',
        dirty: false,
        hasUserCode: false,
      }),
      getJsForLangAsync: jasmine.createSpy('getJsForLangAsync').and.callFake(async (_key: string, lang: 'js' | 'ts') => {
        return lang === 'js' ? 'const value = 1;' : 'const value: number = 1;';
      }),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      initJsAsync: jasmine.createSpy('initJsAsync').and.resolveTo({
        initial: 'const hydrated = true;',
        restored: false,
      }),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
    };

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );

    component.disablePersistence = false;
    component.question = {
      id: 'question-a',
      starterCode: 'export default function one() { return 1; }',
      starterCodeTs: 'export default function one(): number { return 1; }',
      tests: "test('one', () => expect(1).toBe(1));",
      testsTs: "test('one', () => expect(1).toBe(1));",
    } as any;

    component.hasRunTests.set(true);
    component.isRunningTests.set(true);
    component.testResults.set([{ name: 'stale result', passed: false }]);
    component.consoleEntries.set([{ level: 'error', message: 'stale log', timestamp: Date.now() }]);
    component.subTab.set('console');

    let emittedResults: TestResult[] | null = null;
    let emittedConsole: ConsoleEntry[] | null = null;
    component.testResultsChange.subscribe((results) => (emittedResults = results));
    component.consoleEntriesChange.subscribe((entries) => (emittedConsole = entries));

    await component.initFromQuestion();

    expect(component.hasRunTests()).toBe(false);
    expect(component.isRunningTests()).toBe(false);
    expect(component.testResults()).toEqual([]);
    expect(component.consoleEntries()).toEqual([]);
    expect(component.subTab()).toBe('tests');
    expect(emittedResults).not.toBeNull();
    expect(emittedConsole).not.toBeNull();
    expect(emittedResults ?? []).toEqual([]);
    expect(emittedConsole ?? []).toEqual([]);
  });

  it('does not seed JS/TS starters into saved user-code slots during init', async () => {
    const codeStoreStub = {
      getJsAsync: jasmine.createSpy('getJsAsync').and.resolveTo(null),
      cloneJsBundleAsync: jasmine.createSpy('cloneJsBundleAsync').and.resolveTo(false),
      setJsBaselineAsync: jasmine.createSpy('setJsBaselineAsync').and.resolveTo(undefined),
      getJsLangStateAsync: jasmine.createSpy('getJsLangStateAsync').and.callFake(async (_key: string, lang: 'js' | 'ts') => ({
        code: '',
        baseline: lang === 'ts' ? 'export default function value(): number { return 1; }' : 'export default function value() { return 1; }',
        dirty: false,
        hasUserCode: false,
      })),
      getLastLang: jasmine.createSpy('getLastLang').and.resolveTo(null),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
    };
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = {
      id: 'js-no-starter-seed',
      contentVersion: 'v1',
      starterCode: 'export default function value() { return 1; }',
      starterCodeTs: 'export default function value(): number { return 1; }',
      tests: '',
      testsTs: '',
    } as any;

    await component.initFromQuestion();

    expect(component.editorContent()).toBe('export default function value() { return 1; }');
    expect(codeStoreStub.saveJsAsync).not.toHaveBeenCalled();
    expect(codeStoreStub.setLastLangAsync).toHaveBeenCalledWith('js-no-starter-seed@v1', 'js');
  });

  it('saves what is typed while the decision graph of the task is still on its way', fakeAsync(() => {
    decisionGraphService.load.and.returnValue(NEVER);
    const codeStoreStub = {
      getJsAsync: jasmine.createSpy('getJsAsync').and.resolveTo(null),
      cloneJsBundleAsync: jasmine.createSpy('cloneJsBundleAsync').and.resolveTo(false),
      setJsBaselineAsync: jasmine.createSpy('setJsBaselineAsync').and.resolveTo(undefined),
      getJsLangStateAsync: jasmine.createSpy('getJsLangStateAsync').and.resolveTo({ code: '', baseline: '', dirty: false, hasUserCode: false }),
      getLastLang: jasmine.createSpy('getLastLang').and.resolveTo(null),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
    };
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = {
      id: 'js-slow-graph', contentVersion: 'v1', starterCode: 'const starter = 1;', tests: '', decisionGraphAsset: 'graph.json',
    } as any;

    void component.initFromQuestion();
    tick(40); // the two frames in which the editor takes over the code
    expect(decisionGraphService.load).toHaveBeenCalled();
    expect(component.editorContent()).toBe('const starter = 1;');
    component.onCodeChange('const mine = 2;');
    tick(200);

    expect(codeStoreStub.saveJsAsync).toHaveBeenCalledWith('js-slow-graph@v1', 'const mine = 2;', 'js', { allowEmpty: true });
  }));

  it('keeps JS and TS buffers isolated when switching into an empty target language', async () => {
    const codeStoreStub = {
      getJsForLangAsync: jasmine.createSpy('getJsForLangAsync').and.resolveTo(''),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
    };
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    const starterTs = 'export default function greet(): string { return "starter-ts"; }';
    const draftJs = '// JS_MARKER\nexport default function greet() { return "draft-js"; }';

    component.disablePersistence = false;
    component.question = {
      id: 'js-buffer-isolation',
      contentVersion: 'v1',
      starterCode: 'export default function greet() { return "starter-js"; }',
      starterCodeTs: starterTs,
      tests: '',
      testsTs: '',
    } as any;
    component.jsLang.set('js');
    component.editorContent.set(draftJs);
    (component as any)._hydrating = false;

    await component.setLanguage('ts');

    expect(component.jsLang()).toBe('ts');
    expect(component.editorContent()).toBe(starterTs);
    expect(component.editorContent()).not.toContain('JS_MARKER');
    expect(codeStoreStub.saveJsAsync).toHaveBeenCalledWith(
      'js-buffer-isolation@v1',
      draftJs,
      'js',
      { allowEmpty: true },
    );
    expect(codeStoreStub.saveJsAsync).toHaveBeenCalledWith(
      'js-buffer-isolation@v1',
      starterTs,
      'ts',
      { force: true },
    );
    expect(codeStoreStub.setLastLangAsync).toHaveBeenCalledWith('js-buffer-isolation@v1', 'ts');
  });

  it('keeps what is typed right after a language switch, while the language is still being recorded', fakeAsync(() => {
    const codeStoreStub = {
      getJsForLangAsync: jasmine.createSpy('getJsForLangAsync').and.resolveTo('const stored: number = 1;'),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.returnValue(new Promise<void>(() => { })),
    };
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = { id: 'js-slow-switch', contentVersion: 'v1', starterCode: '', starterCodeTs: '', tests: '', testsTs: '' } as any;
    (component as any)._hydrating = false;

    void component.setLanguage('ts');
    tick(40); // the two frames in which the editor takes over the stored code
    expect(component.editorContent()).toBe('const stored: number = 1;');
    component.onCodeChange('const typed: number = 2;');
    tick(200);

    expect(component.editorContent()).toBe('const typed: number = 2;');
    expect(codeStoreStub.saveJsAsync).toHaveBeenCalledWith('js-slow-switch@v1', 'const typed: number = 2;', 'ts', { allowEmpty: true });
  }));

  it('ignores stale async init results from an older JS question', async () => {
    const oldJsState = deferred<{ code: string; baseline: string; dirty: boolean; hasUserCode: boolean }>();
    const oldTsState = deferred<{ code: string; baseline: string; dirty: boolean; hasUserCode: boolean }>();
    const newJsState = deferred<{ code: string; baseline: string; dirty: boolean; hasUserCode: boolean }>();
    const newTsState = deferred<{ code: string; baseline: string; dirty: boolean; hasUserCode: boolean }>();
    const codeStoreStub = {
      getJsAsync: jasmine.createSpy('getJsAsync').and.resolveTo(null),
      cloneJsBundleAsync: jasmine.createSpy('cloneJsBundleAsync').and.resolveTo(false),
      setJsBaselineAsync: jasmine.createSpy('setJsBaselineAsync').and.resolveTo(undefined),
      getJsLangStateAsync: jasmine.createSpy('getJsLangStateAsync').and.callFake((key: string, lang: 'js' | 'ts') => {
        if (key.includes('js-old-init')) return lang === 'js' ? oldJsState.promise : oldTsState.promise;
        return lang === 'js' ? newJsState.promise : newTsState.promise;
      }),
      getLastLang: jasmine.createSpy('getLastLang').and.resolveTo(null),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
    };
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;

    component.question = {
      id: 'js-old-init',
      contentVersion: 'v1',
      starterCode: 'export default function oldValue() { return 1; }',
      starterCodeTs: 'export default function oldValue(): number { return 1; }',
      tests: '',
      testsTs: '',
    } as any;
    const firstInit = component.initFromQuestion();
    await flushMicrotasks();

    component.question = {
      id: 'js-new-init',
      contentVersion: 'v1',
      starterCode: 'export default function newValue() { return 2; }',
      starterCodeTs: 'export default function newValue(): number { return 2; }',
      tests: '',
      testsTs: '',
    } as any;
    const secondInit = component.initFromQuestion();
    await flushMicrotasks();

    newJsState.resolve({
      code: 'export default function newValue() { return 42; }',
      baseline: 'export default function newValue() { return 2; }',
      dirty: true,
      hasUserCode: true,
    });
    newTsState.resolve({
      code: '',
      baseline: 'export default function newValue(): number { return 2; }',
      dirty: false,
      hasUserCode: false,
    });
    await secondInit;

    oldJsState.resolve({
      code: 'export default function oldValue() { return 99; }',
      baseline: 'export default function oldValue() { return 1; }',
      dirty: true,
      hasUserCode: true,
    });
    oldTsState.resolve({
      code: '',
      baseline: 'export default function oldValue(): number { return 1; }',
      dirty: false,
      hasUserCode: false,
    });
    await firstInit;

    expect(component.question?.id).toBe('js-new-init');
    expect(component.editorContent()).toBe('export default function newValue() { return 42; }');
    expect(component.testCode()).toBe('');
  });

  it('loads sidecar decision graph and decorates Monaco lines in solution mode', async () => {
    const graphCode = [
      'export default function debounce(fn, delay, { leading = false } = {}) {',
      '  let timeoutId;',
      '  let lastArgs;',
      '  let lastThis;',
      '',
      '  return function (...args) {',
      '    lastArgs = args;',
      '    lastThis = this;',
      '    const shouldCallNow = leading && !timeoutId;',
      '    if (timeoutId) clearTimeout(timeoutId);',
      '  };',
      '}',
    ].join('\n');

    decisionGraphService.load.and.returnValue(of({
      questionId: 'js-debounce',
      version: 1,
      language: 'javascript',
      code: graphCode,
      nodes: [
        {
          id: 'd1',
          title: 'Leading gate',
          anchor: {
            lineStart: 9,
            lineEnd: 9,
            snippet: 'const shouldCallNow = leading && !timeoutId',
          },
          why: 'Prevent duplicate immediate calls.',
          alternative: 'Use timestamps.',
          tradeoff: 'Simpler timer-state gate.',
        },
      ],
    } as any));

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    component.disablePersistence = true;
    component.question = {
      id: 'js-debounce',
      starterCode: 'export default function debounce(fn, delay) {}',
      tests: "test('noop', () => expect(true).toBe(true));",
      decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
    } as any;

    const setLineHighlights = jasmine.createSpy('setLineHighlights');
    const clearLineHighlights = jasmine.createSpy('clearLineHighlights');
    const revealLine = jasmine.createSpy('revealLine');
    component.codeEditor = {
      setLineHighlights,
      clearLineHighlights,
      revealLine,
    } as any;
    component.codeEditorReady.set(true);
    component.topTab.set('tests');

    await component.initFromQuestion();
    expect(decisionGraphService.load).toHaveBeenCalledWith(
      'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
    );

    await component.applySolution(graphCode);
    await Promise.resolve();

    expect(component.decisionGraphVisible()).toBeTrue();
    expect(component.topTab()).toBe('code');
    expect(setLineHighlights).toHaveBeenCalled();
    expect(revealLine).toHaveBeenCalledWith(9);

    const highlightBatch = setLineHighlights.calls.mostRecent().args[0];
    expect(highlightBatch[0]).toEqual(jasmine.objectContaining({
      start: 9,
      end: 9,
    }));
  });

  it('loads shared sidecar with approach key when provided', async () => {
    const graphCode = 'export default function debounce(fn, delay) { return fn; }';

    decisionGraphService.load.and.returnValue(of({
      questionId: 'js-debounce',
      version: 1,
      key: 'approach2',
      language: 'javascript',
      code: graphCode,
      nodes: [
        {
          id: 'd1',
          title: 'Approach 2 marker',
          anchor: { lineStart: 1, lineEnd: 1, snippet: 'return fn;' },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
      ],
    } as any));

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    component.disablePersistence = true;
    component.question = {
      id: 'js-debounce',
      starterCode: 'export default function debounce(fn, delay) {}',
      tests: '',
      decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
    } as any;

    await component.applySolution(graphCode, {
      decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
      decisionGraphKey: 'approach2',
    });

    expect(decisionGraphService.load).toHaveBeenCalledWith(
      'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
      'approach2',
    );
    expect(component.decisionGraphDoc()?.key).toBe('approach2');
  });

  it('reverts to the exact pre-solution draft instead of starter boilerplate', async () => {
    const codeStoreStub = {
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
    };

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = {
      id: 'js-revert',
      starterCode: 'export default function noop() {}',
      starterCodeTs: 'export default function noop(): void {}',
      tests: '',
      testsTs: '',
    } as any;

    const draftCode = 'export default function noop() { return 42; }';
    const solutionCode = 'export default function noop() { return 99; }';
    component.jsLang.set('js');
    component.editorContent.set(draftCode);

    await component.applySolution(solutionCode);
    await component.revertToUserCodeFromBanner();

    expect(component.editorContent()).toBe(draftCode);
    expect(component.editorContent()).not.toBe('export default function noop() {}');
    expect(component.viewingSolution()).toBeFalse();
    expect(component.canRevertToUserCode()).toBeFalse();
    expect(component.restoreDismissed()).toBeTrue();
    expect(codeStoreStub.saveJsAsync.calls.mostRecent().args[1]).toBe(draftCode);
    expect(codeStoreStub.saveJsAsync.calls.mostRecent().args[2]).toBe('js');
    expect(codeStoreStub.saveJsAsync.calls.mostRecent().args[3]).toEqual({ force: true });
    expect(codeStoreStub.setLastLangAsync).toHaveBeenCalled();
  });

  it('keeps the original revert snapshot across repeated applySolution calls', async () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    component.disablePersistence = true;
    component.question = {
      id: 'js-reapply',
      starterCode: 'export default function example() {}',
      starterCodeTs: 'export default function example(): void {}',
      tests: '',
      testsTs: '',
    } as any;

    const draftCode = 'export default function example() { return "draft"; }';
    component.jsLang.set('js');
    component.editorContent.set(draftCode);

    await component.applySolution('export default function example() { return "solution-1"; }');
    await component.applySolution('export default function example() { return "solution-2"; }');
    await component.revertToUserCodeFromBanner();

    expect(component.editorContent()).toBe(draftCode);
    expect(component.viewingSolution()).toBeFalse();
    expect(component.canRevertToUserCode()).toBeFalse();
  });

  it('restores code rationale visibility after refresh when stored code matches canonical rationale code', async () => {
    const graphCode = [
      'export default function debounce(fn, delay, { leading = false } = {}) {',
      '  let timeoutId;',
      '  let lastArgs;',
      '  let lastThis;',
      '',
      '  return function (...args) {',
      '    lastArgs = args;',
      '    lastThis = this;',
      '    const shouldCallNow = leading && !timeoutId;',
      '    if (timeoutId) clearTimeout(timeoutId);',
      '    timeoutId = setTimeout(() => {',
      '      timeoutId = undefined;',
      '      if (!leading) fn.apply(lastThis, lastArgs);',
      '    }, delay);',
      '    if (shouldCallNow) fn.apply(lastThis, lastArgs);',
      '  };',
      '}',
    ].join('\n');

    decisionGraphService.load.and.returnValue(of({
      questionId: 'js-debounce',
      version: 1,
      language: 'javascript',
      code: graphCode,
      nodes: [
        {
          id: 'd1',
          title: 'Leading gate',
          anchor: {
            lineStart: 9,
            lineEnd: 9,
            snippet: 'const shouldCallNow = leading && !timeoutId',
          },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
      ],
    } as any));

    const codeStoreStub = {
      getJsAsync: jasmine.createSpy('getJsAsync').and.resolveTo(null),
      cloneJsBundleAsync: jasmine.createSpy('cloneJsBundleAsync').and.resolveTo(true),
      setJsBaselineAsync: jasmine.createSpy('setJsBaselineAsync').and.resolveTo(undefined),
      getJsLangStateAsync: jasmine.createSpy('getJsLangStateAsync').and.callFake(async (_key: string, lang: 'js' | 'ts') => ({
        code: graphCode,
        baseline: graphCode,
        dirty: lang === 'js',
        hasUserCode: lang === 'js',
      })),
      getJsForLangAsync: jasmine.createSpy('getJsForLangAsync').and.callFake(async (_key: string, lang: 'js' | 'ts') => {
        if (lang === 'js') return graphCode;
        return 'export default function debounce<F extends (...a: any[]) => void>(fn: F, delay: number): F { return fn; }';
      }),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      initJsAsync: jasmine.createSpy('initJsAsync').and.resolveTo({
        initial: graphCode,
        restored: true,
      }),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
    };

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = {
      id: 'js-debounce',
      starterCode: 'export default function debounce(fn, delay) {}',
      tests: '',
      decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
    } as any;

    await component.initFromQuestion();
    await Promise.resolve();

    expect(component.viewingSolution()).toBeFalse();
    expect(component.decisionGraphVisible()).toBeTrue();
  });

  it('does not treat self-written canonical code as the solution after a refresh', async () => {
    const graphCode = 'export default function debounce(fn, delay) { return fn; }';

    decisionGraphService.load.and.returnValue(of({
      questionId: 'js-debounce',
      version: 1,
      language: 'javascript',
      code: graphCode,
      nodes: [
        {
          id: 'd1',
          title: 'Return original fn',
          anchor: { lineStart: 1, lineEnd: 1, snippet: 'return fn;' },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
      ],
    } as any));

    const codeStoreStub = {
      getJsAsync: jasmine.createSpy('getJsAsync').and.resolveTo(null),
      cloneJsBundleAsync: jasmine.createSpy('cloneJsBundleAsync').and.resolveTo(true),
      setJsBaselineAsync: jasmine.createSpy('setJsBaselineAsync').and.resolveTo(undefined),
      getJsLangStateAsync: jasmine.createSpy('getJsLangStateAsync').and.callFake(async (_key: string, lang: 'js' | 'ts') => ({
        code: lang === 'js' ? graphCode : '',
        baseline: lang === 'js' ? graphCode : '',
        dirty: lang === 'js',
        hasUserCode: lang === 'js',
      })),
      getJsForLangAsync: jasmine.createSpy('getJsForLangAsync').and.callFake(async (_key: string, lang: 'js' | 'ts') => (
        lang === 'js' ? graphCode : ''
      )),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      initJsAsync: jasmine.createSpy('initJsAsync').and.resolveTo({
        initial: graphCode,
        restored: true,
      }),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
    };

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = {
      id: 'js-debounce',
      starterCode: 'export default function debounce(fn, delay) {}',
      starterCodeTs: 'export default function debounce(fn: (...args: any[]) => void, delay: number): (...args: any[]) => void { return fn; }',
      tests: '',
      testsTs: '',
      decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
    } as any;

    await component.initFromQuestion();
    await Promise.resolve();

    expect(component.viewingSolution()).toBeFalse();
    expect(component.canRevertToUserCode()).toBeFalse();
    expect(component.restoreBannerIsSolutionContext()).toBeFalse();
    expect(component.restoreBannerActionLabel()).toBeNull();
    expect(component.decisionGraphVisible()).toBeTrue();
  });

  it('restores the matching approach rationale after refresh based on persisted solution code', async () => {
    const approach1Code = [
      'export default function debounce(fn, delay) {',
      '  let timeoutId;',
      '  return function (...args) {',
      '    clearTimeout(timeoutId);',
      '    timeoutId = setTimeout(() => fn.apply(this, args), delay);',
      '  };',
      '}',
    ].join('\n');

    const approach2Code = [
      'export default function debounce(fn, delay) {',
      '  let timeoutId, lastArgs, lastThis;',
      '  function debounced(...args) {',
      '    lastArgs = args;',
      '    lastThis = this;',
      '    clearTimeout(timeoutId);',
      '    timeoutId = setTimeout(() => fn.apply(lastThis, lastArgs), delay);',
      '  }',
      '  return debounced;',
      '}',
    ].join('\n');

    decisionGraphService.load.and.callFake((assetPath: string) => {
      if (assetPath.includes('approach2')) {
        return of({
          questionId: 'js-debounce',
          version: 1,
          language: 'javascript',
          code: approach2Code,
          nodes: [
            {
              id: 'd1',
              title: 'Track latest args/context',
              anchor: {
                lineStart: 4,
                lineEnd: 5,
                snippet: 'lastArgs = args;',
              },
              why: 'why',
              alternative: 'alt',
              tradeoff: 'tradeoff',
            },
          ],
        } as any);
      }

      return of({
        questionId: 'js-debounce',
        version: 1,
        language: 'javascript',
        code: approach1Code,
        nodes: [
          {
            id: 'd1',
            title: 'Reset timer',
            anchor: {
              lineStart: 4,
              lineEnd: 4,
              snippet: 'clearTimeout(timeoutId);',
            },
            why: 'why',
            alternative: 'alt',
            tradeoff: 'tradeoff',
          },
        ],
      } as any);
    });

    const codeStoreStub = {
      getJsAsync: jasmine.createSpy('getJsAsync').and.resolveTo(null),
      cloneJsBundleAsync: jasmine.createSpy('cloneJsBundleAsync').and.resolveTo(true),
      setJsBaselineAsync: jasmine.createSpy('setJsBaselineAsync').and.resolveTo(undefined),
      getJsLangStateAsync: jasmine.createSpy('getJsLangStateAsync').and.callFake(async (_key: string, lang: 'js' | 'ts') => ({
        code: lang === 'js' ? approach2Code : '',
        baseline: lang === 'js' ? approach2Code : '',
        dirty: lang === 'js',
        hasUserCode: lang === 'js',
      })),
      getJsForLangAsync: jasmine.createSpy('getJsForLangAsync').and.callFake(async (_key: string, lang: 'js' | 'ts') => {
        if (lang === 'js') return approach2Code;
        return '';
      }),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      initJsAsync: jasmine.createSpy('initJsAsync').and.resolveTo({
        initial: approach2Code,
        restored: true,
      }),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
    };

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = {
      id: 'js-debounce',
      technology: 'javascript',
      starterCode: approach1Code,
      tests: '',
      decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce-approach1.v1.json',
      solutionBlock: {
        approaches: [
          {
            codeJs: approach1Code,
            decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce-approach1.v1.json',
          },
          {
            codeJs: approach2Code,
            decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce-approach2.v1.json',
          },
        ],
      },
    } as any;

    await component.initFromQuestion();
    await Promise.resolve();

    expect(decisionGraphService.load).toHaveBeenCalledWith(
      'assets/questions/javascript/decision-graphs/js-debounce-approach2.v1.json',
    );
    expect(component.viewingSolution()).toBeFalse();
    expect(component.decisionGraphVisible()).toBeTrue();
  });

  it('restores the original language draft after switching languages post-solution', async () => {
    const codeStoreStub = {
      getJsForLangAsync: jasmine.createSpy('getJsForLangAsync').and.resolveTo(''),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
    };

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = {
      id: 'js-lang-switch',
      starterCode: 'export default function greet() { return "starter-js"; }',
      starterCodeTs: 'export default function greet(): string { return "starter-ts"; }',
      tests: '',
      testsTs: '',
    } as any;

    const draftCode = 'export default function greet() { return "draft-js"; }';
    const solutionCode = 'export default function greet() { return "solution-js"; }';
    component.jsLang.set('js');
    component.editorContent.set(draftCode);

    await component.applySolution(solutionCode);
    await component.setLanguage('ts');
    await component.revertToUserCodeFromBanner();

    expect(component.jsLang()).toBe('js');
    expect(component.editorContent()).toBe(draftCode);
    expect(component.viewingSolution()).toBeFalse();
    expect(component.canRevertToUserCode()).toBeFalse();
  });

  it('resets to starter state when no solution draft snapshot exists', async () => {
    const codeStoreStub = {
      resetJsLangAsync: jasmine.createSpy('resetJsLangAsync').and.resolveTo(undefined),
    };

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = {
      id: 'js-revert',
      starterCode: 'export default function noop() {}',
      starterCodeTs: 'export default function noop(): void {}',
      tests: '',
      testsTs: '',
    } as any;

    component.viewingSolution.set(true);
    component.decisionGraphPopupOpen.set(true);
    component.restoredFromStorage.set(true);
    component.restoreDismissed.set(false);

    await component.resetToDefault();

    expect(component.viewingSolution()).toBeFalse();
    expect(component.decisionGraphPopupOpen()).toBeFalse();
    expect(component.canRevertToUserCode()).toBeFalse();
    expect(component.restoredFromStorage()).toBeFalse();
    expect(component.restoreDismissed()).toBeTrue();
    expect(component.editorContent()).toBe('export default function noop() {}');
    expect(codeStoreStub.resetJsLangAsync).toHaveBeenCalledOnceWith(jasmine.any(String), 'js', 'export default function noop() {}');
  });

  it('keeps rationale highlights visible when code is canonical even if viewingSolution is false', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );

    const graphCode = [
      'export default function debounce(fn, delay, { leading = false } = {}) {',
      '  let timeoutId;',
      '  return function (...args) {',
      '    const shouldCallNow = leading && !timeoutId;',
      '    if (timeoutId) clearTimeout(timeoutId);',
      '  };',
      '}',
    ].join('\n');

    component.topTab.set('code');
    component.jsLang.set('js');
    component.viewingSolution.set(false);
    component.editorContent.set(graphCode);
    component.decisionGraphDoc.set({
      questionId: 'q',
      version: 1,
      language: 'javascript',
      code: graphCode,
      nodes: [
        {
          id: 'd1',
          title: 'Leading gate',
          anchor: { lineStart: 4, lineEnd: 4, snippet: 'const shouldCallNow = leading && !timeoutId' },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
      ],
    } as any);

    expect(component.decisionGraphVisible()).toBeTrue();
    expect(component.decisionGraphShellVisible()).toBeTrue();
  });

  it('keeps selected solution code instead of forcing decision-graph canonical code', async () => {
    const graphCode = [
      'export default function debounce(fn, delay, { leading = false } = {}) {',
      '  let timeoutId;',
      '  let lastArgs;',
      '  let lastThis;',
      '',
      '  return function (...args) {',
      '    lastArgs = args;',
      '    lastThis = this;',
      '    const shouldCallNow = leading && !timeoutId;',
      '    if (timeoutId) clearTimeout(timeoutId);',
      '    timeoutId = setTimeout(() => {',
      '      timeoutId = undefined;',
      '      if (!leading) fn.apply(lastThis, lastArgs);',
      '    }, delay);',
      '    if (shouldCallNow) fn.apply(lastThis, lastArgs);',
      '  };',
      '}',
    ].join('\n');

    decisionGraphService.load.and.returnValue(of({
      questionId: 'js-debounce',
      version: 1,
      language: 'javascript',
      code: graphCode,
      nodes: [
        {
          id: 'd2',
          title: 'Reset debounce window',
          anchor: {
            lineStart: 10,
            lineEnd: 10,
            snippet: 'if (timeoutId) clearTimeout(timeoutId);',
          },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
      ],
    } as any));

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    component.disablePersistence = true;
    component.question = {
      id: 'js-debounce',
      starterCode: 'export default function debounce(fn, delay) {}',
      tests: '',
      decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
    } as any;

    const setLineHighlights = jasmine.createSpy('setLineHighlights');
    component.codeEditor = {
      setLineHighlights,
      clearLineHighlights: jasmine.createSpy('clearLineHighlights'),
      revealLine: jasmine.createSpy('revealLine'),
    } as any;
    component.codeEditorReady.set(true);

    await component.initFromQuestion();

    // Incoming raw code intentionally does not include the graph anchor snippet.
    await component.applySolution([
      'export default function debounce(fn, delay) {',
      '  let timeoutId;',
      '  return function (...args) {',
      '    clearTimeout(timeoutId);',
      '    timeoutId = setTimeout(() => fn.apply(this, args), delay);',
      '  };',
      '}',
    ].join('\n'));
    await Promise.resolve();

    expect(component.editorContent()).toContain('clearTimeout(timeoutId);');
    expect(component.editorContent()).not.toContain('const shouldCallNow = leading && !timeoutId;');
    expect(setLineHighlights).not.toHaveBeenCalled();
  });

  it('keeps decision graph dock visible with mismatch state when graph language differs', async () => {
    decisionGraphService.load.and.returnValue(of({
      questionId: 'js-debounce',
      version: 1,
      language: 'javascript',
      code: 'export default function debounce() {}',
      nodes: [
        {
          id: 'd1',
          title: 'Leading gate',
          anchor: { lineStart: 1, lineEnd: 1, snippet: 'export default function debounce() {}' },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
      ],
    } as any));

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    component.disablePersistence = true;
    component.question = {
      id: 'js-debounce',
      starterCode: 'export default function debounce() {}',
      starterCodeTs: 'export default function debounce(): void {}',
      tests: '',
      decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
    } as any;

    await component.initFromQuestion();
    component.jsLang.set('ts');
    await component.applySolution('export default function debounce(): void {}');
    await Promise.resolve();

    expect(component.decisionGraphLanguageMismatch()).toBeTrue();
    expect(component.decisionGraphVisible()).toBeFalse();
    expect(component.decisionGraphShellVisible()).toBeTrue();
  });

  it('opens per-line decision popup only when clicking highlighted lines', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );

    component.viewingSolution.set(true);
    component.topTab.set('code');
    component.jsLang.set('js');
    component.editorContent.set([
      'line-1',
      'line-2',
      'line-3',
      'line-4',
      'line-5',
      'line-6',
      'line-7',
      'line-8',
      'line-9',
      'line-10',
    ].join('\n'));

    component.decisionGraphDoc.set({
      questionId: 'q',
      version: 1,
      language: 'javascript',
      code: component.editorContent(),
      nodes: [
        {
          id: 'top',
          title: 'Top anchor',
          anchor: { lineStart: 2, lineEnd: 2, snippet: 'line-2' },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
        {
          id: 'bottom',
          title: 'Bottom anchor',
          anchor: { lineStart: 9, lineEnd: 9, snippet: 'line-9' },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
      ],
    } as any);
    component.codeEditorShell = {
      nativeElement: {
        getBoundingClientRect: () => ({
          left: 100,
          top: 50,
          width: 800,
          height: 500,
        }),
      },
    } as any;

    component.onCodeEditorLineClick({ lineNumber: 2, clientX: 240, clientY: 140 } as any);
    expect(component.decisionGraphPopupVisible()).toBeTrue();
    expect(component.decisionGraphPopupSide()).toBe('right');
    expect(component.isDecisionBranchExpanded('why')).toBeTrue();

    component.onCodeEditorLineClick({ lineNumber: 9, clientX: 820, clientY: 420 } as any);
    expect(component.decisionGraphPopupVisible()).toBeTrue();
    expect(component.decisionGraphPopupSide()).toBe('left');
    expect(component.isDecisionBranchExpanded('why')).toBeTrue();

    component.onCodeEditorLineClick({ lineNumber: 5, clientX: 420, clientY: 260 } as any);
    expect(component.decisionGraphPopupVisible()).toBeFalse();
  });

  it('allows toggling code rationale off from the hint controls', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );

    const code = [
      'export default function debounce(fn, delay) {',
      '  let timeoutId;',
      '  return function (...args) {',
      '    clearTimeout(timeoutId);',
      '    timeoutId = setTimeout(() => fn.apply(this, args), delay);',
      '  };',
      '}',
    ].join('\n');

    component.topTab.set('code');
    component.jsLang.set('js');
    component.viewingSolution.set(true);
    component.editorContent.set(code);
    component.decisionGraphDoc.set({
      questionId: 'q',
      version: 1,
      language: 'javascript',
      code,
      nodes: [
        {
          id: 'd1',
          title: 'Reset timer',
          anchor: { lineStart: 4, lineEnd: 4, snippet: 'clearTimeout(timeoutId);' },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
      ],
    } as any);
    component.decisionGraphPopupOpen.set(true);

    expect(component.decisionGraphVisible()).toBeTrue();
    component.toggleDecisionGraphUserEnabled();
    expect(component.decisionGraphUserEnabled()).toBeFalse();
    expect(component.decisionGraphVisible()).toBeFalse();
    expect(component.decisionGraphPopupOpen()).toBeFalse();
    expect(component.decisionGraphHintVisible()).toBeTrue();
  });

  it('does not pin unresolved anchors to the last editor line', async () => {
    decisionGraphService.load.and.returnValue(of({
      questionId: 'js-debounce',
      version: 1,
      language: 'javascript',
      code: 'export default function debounce(fn, delay) {}',
      nodes: [
        {
          id: 'd1',
          title: 'First decision',
          anchor: { lineStart: 9, lineEnd: 9, snippet: 'const shouldCallNow = leading && !timeoutId' },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
        {
          id: 'd2',
          title: 'Second decision',
          anchor: { lineStart: 11, lineEnd: 11, snippet: 'if (timeoutId) clearTimeout(timeoutId)' },
          why: 'why',
          alternative: 'alt',
          tradeoff: 'tradeoff',
        },
      ],
    } as any));

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    component.disablePersistence = true;
    component.question = {
      id: 'js-debounce',
      starterCode: 'export default function debounce(fn, delay) {}',
      tests: '',
      decisionGraphAsset: 'assets/questions/javascript/decision-graphs/js-debounce.v1.json',
    } as any;

    const setLineHighlights = jasmine.createSpy('setLineHighlights');
    const clearLineHighlights = jasmine.createSpy('clearLineHighlights');
    const revealLine = jasmine.createSpy('revealLine');
    component.codeEditor = {
      setLineHighlights,
      clearLineHighlights,
      revealLine,
    } as any;
    component.codeEditorReady.set(true);

    await component.initFromQuestion();
    await component.applySolution([
      'export default function debounce(fn, delay) {',
      '  let timeoutId;',
      '  return function (...args) {',
      '    clearTimeout(timeoutId);',
      '    timeoutId = setTimeout(() => fn.apply(this, args), delay);',
      '  };',
      '}',
    ].join('\n'));
    await Promise.resolve();

    expect(clearLineHighlights).toHaveBeenCalled();
    expect(setLineHighlights).not.toHaveBeenCalled();
    expect(revealLine).not.toHaveBeenCalled();
  });

  it('shows stuck nudge only after current-session test run and when level is at least 1', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );

    component.stuckState.set({
      level: 1,
      signature: 'sig',
      consecutiveCount: 2,
      firstSeenTs: Date.now() - 10_000,
      lastSeenTs: Date.now(),
    });
    expect(component.showStuckNudge()).toBeFalse();

    component.hasRunTests.set(true);
    expect(component.showStuckNudge()).toBeTrue();

    component.stuckState.set({
      level: 0,
      signature: 'sig',
      consecutiveCount: 0,
      firstSeenTs: Date.now(),
      lastSeenTs: Date.now(),
    });
    expect(component.showStuckNudge()).toBeFalse();
  });

  it('toggles timed-practice setup panel only when timed practice is inactive', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );

    expect(component.interviewSetupOpen()).toBeFalse();
    component.toggleInterviewSetupPanel();
    expect(component.interviewSetupOpen()).toBeTrue();
    component.toggleInterviewSetupPanel();
    expect(component.interviewSetupOpen()).toBeFalse();

    component.interviewModeEnabled.set(true);
    component.toggleInterviewSetupPanel();
    expect(component.interviewSetupOpen()).toBeFalse();
  });

  it('hides timed-practice setup while solution panel is open', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );

    expect(component.showInterviewSetup()).toBeTrue();

    component.solutionPanelOpen = true;
    expect(component.showInterviewSetup()).toBeFalse();
  });

  it('closes timed-practice setup panel when timed practice starts', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    component.question = { id: 'interview-start' } as any;
    component.interviewSetupOpen.set(true);

    component.startInterviewMode();

    expect(component.interviewModeEnabled()).toBeTrue();
    expect(component.interviewSetupOpen()).toBeFalse();
  });

  it('requires level 2 when assist intervention timing variant is late_l2', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    (component as any).interventionTimingVariant = 'late_l2';
    component.hasRunTests.set(true);

    component.stuckState.set({
      level: 1,
      signature: 'sig',
      consecutiveCount: 2,
      firstSeenTs: Date.now() - 30_000,
      lastSeenTs: Date.now(),
    });
    expect(component.showStuckNudge()).toBeFalse();

    component.stuckState.set({
      level: 2,
      signature: 'sig',
      consecutiveCount: 4,
      firstSeenTs: Date.now() - 80_000,
      lastSeenTs: Date.now(),
    });
    expect(component.showStuckNudge()).toBeTrue();
  });

  it('trims explain actions in compact hint density variant', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    (component as any).hintDensityVariant = 'compact';

    const normalized = (component as any).applyHintDensityVariant({
      ruleId: 'r',
      title: 't',
      why: 'w',
      actions: ['a1', 'a2', 'a3'],
      confidence: 0.9,
    });

    expect(normalized.actions).toEqual(['a1', 'a2']);
  });

  it('dismisses explain chip until next assist hint refresh', () => {
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );

    component.explainHint.set({
      ruleId: 'r',
      title: 't',
      why: 'w',
      actions: ['a'],
      confidence: 0.8,
    });
    component.explainDismissed.set(false);
    expect(component.showExplainCard()).toBeTrue();

    component.dismissExplainPanel();

    expect(component.explainDismissed()).toBeTrue();
    expect(component.showExplainCard()).toBeFalse();
  });

  it('accepts worker async matcher results without local fallback', async () => {
    const runner = {
      runWithTests: jasmine.createSpy('runWithTests').and.resolveTo({
        entries: [],
        results: [{ name: 'supports rejects.toThrow', passed: true }],
      } as { entries: ConsoleEntry[]; results: TestResult[] }),
    };
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    (component as any).loadRunner = async () => runner;
    component.question = { id: 'worker-async-matchers' } as any;
    component.disablePersistence = true;

    component.editorContent.set('export default function addTwoPromises(p1, p2) { return Promise.all([p1, p2]).then(([a, b]) => a + b); }');
    component.testCode.set(`describe('worker async matcher support', () => {
  test('supports rejects.toThrow', async () => {
    const p1 = Promise.resolve(1);
    const p2 = Promise.reject(new Error('boom'));
    await expect(addTwoPromises(p1, p2)).rejects.toThrow('boom');
  });
});
`);

    await component.runTests();

    expect(component.hasRunTests()).toBeTrue();
    expect(component.testResults().length).toBe(1);
    expect(component.testResults()[0].name).toBe('supports rejects.toThrow');
    expect(component.testResults()[0].passed).toBeTrue();
    expect(component.testResults().some((r) => r.name === 'Local runner error')).toBeFalse();
  });

  it('fails closed when the sandbox discovers no tests and does not execute code locally', async () => {
    const runner = new EmptyRunnerStub();
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    (component as any).loadRunner = async () => runner;
    component.question = { id: 'empty-worker-result' } as any;
    component.disablePersistence = true;

    const marker = '__FA_LOCAL_FALLBACK_ESCAPE_MARKER__';
    delete (globalThis as any)[marker];
    let solved: boolean | undefined;
    component.solvedChange.subscribe((value) => {
      solved = value;
    });

    component.editorContent.set(`globalThis.${marker} = 'executed'; export default function add(a, b) { return a + b; }`);
    component.testCode.set(`test('would pass in the old local fallback', () => {
  expect(add(1, 2)).toBe(3);
});
`);

    try {
      await component.runTests();

      expect((globalThis as any)[marker]).toBeUndefined();
      expect(component.isRunningTests()).toBeFalse();
      expect(component.hasRunTests()).toBeTrue();
      expect(component.testResults().length).toBe(1);
      expect(component.testResults()[0]).toEqual(jasmine.objectContaining({
        name: 'No tests were discovered',
        passed: false,
      }));
      expect(component.testResults()[0].error).toContain('test() or it() cases');
      expect(solved).toBeFalse();
    } finally {
      delete (globalThis as any)[marker];
    }
  });

  it('surfaces sandbox timeouts as a failed result without local fallback', async () => {
    const runner = new TimedOutRunnerStub();
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    (component as any).loadRunner = async () => runner;
    component.question = { id: 'timeout-case' } as any;
    component.disablePersistence = true;

    component.editorContent.set('export default function addTwoPromises(p1, p2) { return Promise.all([p1, p2]).then(([a, b]) => a + b); }');
    component.testCode.set(`test('would run locally', async () => {
  await expect(addTwoPromises(Promise.resolve(1), Promise.resolve(2))).resolves.toBe(3);
});
`);

    await component.runTests();

    expect(component.isRunningTests()).toBeFalse();
    expect(component.hasRunTests()).toBeTrue();
    expect(component.testResults().length).toBe(1);
    expect(component.testResults()[0]).toEqual(jasmine.objectContaining({
      name: 'Test execution timed out',
      passed: false,
    }));
    expect(component.testResults()[0].error).toContain('force-stopped');
    expect(component.testResults()[0].name).not.toBe('would run locally');
  });

  it('surfaces sandbox worker crashes as a failed result without local fallback', async () => {
    const runner = new CrashedRunnerStub();
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent({} as any),
    );
    (component as any).loadRunner = async () => runner;
    component.question = { id: 'crash-case' } as any;
    component.disablePersistence = true;

    component.editorContent.set('export default function addTwoPromises(p1, p2) { return Promise.all([p1, p2]).then(([a, b]) => a + b); }');
    component.testCode.set(`test('would run locally', async () => {
  await expect(addTwoPromises(Promise.resolve(1), Promise.resolve(2))).resolves.toBe(3);
});
`);

    await component.runTests();

    expect(component.isRunningTests()).toBeFalse();
    expect(component.hasRunTests()).toBeTrue();
    expect(component.testResults().length).toBe(1);
    expect(component.testResults()[0]).toEqual(jasmine.objectContaining({
      name: 'Test runner failed',
      passed: false,
    }));
    expect(component.testResults()[0].error).toContain('Worker crashed');
    expect(component.testResults()[0].name).not.toBe('would run locally');
  });

  function persistentCodeStoreStub(question: any, userCode: string) {
    return {
      getJsAsync: jasmine.createSpy('getJsAsync').and.resolveTo(null),
      cloneJsBundleAsync: jasmine.createSpy('cloneJsBundleAsync').and.resolveTo(true),
      setJsBaselineAsync: jasmine.createSpy('setJsBaselineAsync').and.resolveTo(undefined),
      getJsLangStateAsync: jasmine.createSpy('getJsLangStateAsync').and.callFake(async (_key: string, lang: 'js' | 'ts') => ({
        code: lang === 'js' ? userCode : '',
        baseline: lang === 'js' ? question.starterCode : question.starterCodeTs,
        dirty: lang === 'js' && userCode !== question.starterCode,
        hasUserCode: lang === 'js',
      })),
      getJsForLangAsync: jasmine.createSpy('getJsForLangAsync').and.resolveTo(''),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
      resetJsLangAsync: jasmine.createSpy('resetJsLangAsync').and.resolveTo(undefined),
    };
  }

  it('restores the pre-solution snapshot and solution mode after a refresh, and revert clears both', async () => {
    const userCode = 'export default function greet() { return "mine"; }';
    const solutionCode = 'export default function greet() { return "solution"; }';
    const question = {
      id: 'js-refresh-snapshot',
      starterCode: 'export default function greet() {}',
      starterCodeTs: 'export default function greet(): string { return ""; }',
      tests: '',
      testsTs: '',
    } as any;
    const storageKey = makeDraftKey(question.id, computeJsQuestionContentVersion(question));
    writeSolutionDraft(storageKey, { lang: 'js', code: userCode, viewingSolution: true });

    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(persistentCodeStoreStub(question, solutionCode) as any),
    );
    component.disablePersistence = false;
    component.question = question;

    try {
      await component.initFromQuestion();
      await Promise.resolve();

      expect(component.editorContent()).toBe(solutionCode);
      expect(component.viewingSolution()).toBeTrue();
      expect(component.canRevertToUserCode()).toBeTrue();
      expect(component.restoreBannerActionLabel()).toBe('Revert to your code');

      await component.revertToUserCodeFromBanner();

      expect(component.editorContent()).toBe(userCode);
      expect(component.viewingSolution()).toBeFalse();
      expect(component.canRevertToUserCode()).toBeFalse();
      expect(readSolutionDraft(storageKey)).toBeNull();
    } finally {
      clearSolutionDraft(storageKey);
      clearTestsDraft(storageKey);
    }
  });

  it('stores the snapshot when the solution is loaded and marks it edited on the first keystroke', async () => {
    const question = {
      id: 'js-solution-edit',
      starterCode: 'export default function f() {}',
      starterCodeTs: '',
      tests: '',
      testsTs: '',
    } as any;
    const storageKey = makeDraftKey(question.id, computeJsQuestionContentVersion(question));
    const codeStoreStub = {
      getJsForLangAsync: jasmine.createSpy('getJsForLangAsync').and.resolveTo(''),
      saveJsAsync: jasmine.createSpy('saveJsAsync').and.resolveTo(undefined),
      setLastLangAsync: jasmine.createSpy('setLastLangAsync').and.resolveTo(undefined),
    };
    const component = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(codeStoreStub as any),
    );
    component.disablePersistence = false;
    component.question = question;
    component.jsLang.set('js');
    component.editorContent.set('export default function f() { return 1; }');

    try {
      await component.applySolution('export default function f() { return 2; }');

      expect(readSolutionDraft(storageKey)).toEqual(jasmine.objectContaining({
        lang: 'js',
        code: 'export default function f() { return 1; }',
        viewingSolution: true,
      }));

      component['_hydrating'] = false;
      component.onCodeChange('export default function f() { return 3; }');

      expect(component.viewingSolution()).toBeFalse();
      expect(component.canRevertToUserCode()).toBeTrue();
      expect(readSolutionDraft(storageKey)?.viewingSolution).toBeFalse();
    } finally {
      clearSolutionDraft(storageKey);
    }
  });

  it('keeps the own code of the latest draft while an older one is open, until the older one is copied over it', async () => {
    const question = {
      id: 'spec-js-older-draft',
      starterCode: 'export default function f() {}',
      starterCodeTs: 'export default function f(): void {}',
      tests: '',
      testsTs: '',
    } as any;
    const own = 'export default function f() { return "mine"; }';
    const older = 'export default function f() { return "older draft"; }';
    const latestKey = makeDraftKey(question.id, computeJsQuestionContentVersion(question));
    const olderKey = makeDraftKey(question.id, 'spec-older');
    const storage = new CodeStorageService();
    const clearDrafts = async () => {
      for (const key of [latestKey, olderKey]) {
        await storage.clearJsAsync(key);
        clearSolutionDraft(key);
      }
      localStorage.removeItem(draftIndexKey(question.id));
    };
    await clearDrafts();
    await storage.saveJsAsync(olderKey, older, 'js', { force: true });
    const component = TestBed.runInInjectionContext(() => new CodingJsPanelComponent(storage));
    component.disablePersistence = false;
    component.question = question;

    try {
      await component.initFromQuestion();
      component.editorContent.set(own);
      await component.applySolution('export default function f() { return "solution"; }');

      await component.openOlderDraft('spec-older');
      expect(component.editorContent()).toBe(older);
      expect(component.canRevertToUserCode()).toBeFalse();
      expect(component.viewingSolution()).toBeFalse();

      await component.backToLatestDraft();
      expect(component.editorContent()).toContain('solution');
      expect(component.viewingSolution()).toBeTrue();
      expect(component.canRevertToUserCode()).toBeTrue();

      await component.openOlderDraft('spec-older');
      await component.copyActiveDraftIntoLatest();
      expect(component.editorContent()).toBe(older);
      expect(component.viewingSolution()).toBeFalse();
      expect(component.canRevertToUserCode()).toBeFalse();
    } finally {
      component.ngOnDestroy();
      await clearDrafts();
    }
  });

  describe('own code under loaded solutions', () => {
    const question = {
      id: 'spec-js-own-code',
      starterCode: 'export default function f() {}',
      starterCodeTs: 'export default function f(): void {}',
      tests: '',
      testsTs: '',
    } as any;
    const storageKey = makeDraftKey(question.id, computeJsQuestionContentVersion(question));
    const storage = new CodeStorageService();
    const solution = 'export default function f() { return "solution"; }';
    const otherSolution = 'export default function f() { return "another solution"; }';
    const own = 'export default function f() { return "mine"; }';
    const clearDraft = async () => {
      await storage.clearJsAsync(storageKey);
      clearSolutionDraft(storageKey);
      localStorage.removeItem(draftIndexKey(question.id));
    };
    const openTask = async () => {
      const panel = TestBed.runInInjectionContext(() => new CodingJsPanelComponent(storage));
      panel.disablePersistence = false;
      panel.question = question;
      await panel.initFromQuestion();
      return panel;
    };
    const type = (panel: CodingJsPanelComponent, code: string) => {
      panel['_hydrating'] = false;
      panel.onCodeChange(code);
    };
    const showsBanner = (panel: CodingJsPanelComponent) => panel.restoredFromStorage() && !panel.restoreDismissed();

    beforeEach(clearDraft);
    afterEach(clearDraft);

    it('comes back after the edited solution that a second solution replaced, one step at a time', async () => {
      const edited = 'export default function f() { return "an hour of work on the solution"; }';
      const first = await openTask();
      type(first, own);
      await first.applySolution(solution);
      type(first, edited);
      first.dismissRestoreBanner();
      await first.applySolution(solution);
      first.ngOnDestroy();

      const second = await openTask();
      await second.revertToUserCodeFromBanner();
      expect(second.editorContent()).toBe(edited);
      expect(showsBanner(second)).toBeTrue();
      second.ngOnDestroy();

      const third = await openTask();
      expect(third.editorContent()).toBe(edited);
      await third.revertToUserCodeFromBanner();
      expect(third.editorContent()).toBe(own);
      expect(showsBanner(third)).toBeFalse();
      expect(readSolutionDraft(storageKey)).toBeNull();
      third.ngOnDestroy();
    });

    it('is kept for each language', async () => {
      const ownTs = 'export default function f(): string { return "mine in TypeScript"; }';
      const panel = await openTask();
      type(panel, own);
      await panel.applySolution(solution);
      await panel.setLanguage('ts');
      type(panel, ownTs);
      await panel.applySolution(solution);

      await panel.revertToUserCodeFromBanner();
      expect([panel.jsLang(), panel.editorContent()]).toEqual(['ts', ownTs]);
      expect(showsBanner(panel)).toBeTrue();
      await panel.revertToUserCodeFromBanner();
      expect([panel.jsLang(), panel.editorContent()]).toEqual(['js', own]);
      expect(showsBanner(panel)).toBeFalse();
      panel.ngOnDestroy();
    });

    it('is never a solution that was only looked at, whichever language was open in between', async () => {
      const edited = 'export default function f() { return "solution, edited"; }';
      const panel = await openTask();
      type(panel, own);
      await panel.applySolution(solution);
      type(panel, edited);
      await panel.applySolution(otherSolution);
      await panel.setLanguage('ts');
      await panel.applySolution(solution);
      await panel.setLanguage('js');
      await panel.applySolution(solution);

      await panel.revertToUserCodeFromBanner();
      expect([panel.jsLang(), panel.editorContent()]).toEqual(['js', edited]);
      await panel.revertToUserCodeFromBanner();
      expect([panel.jsLang(), panel.editorContent()]).toEqual(['js', own]);
      panel.ngOnDestroy();
    });

    it('is one step away when the solution on screen was loaded before the site kept solutions apart', async () => {
      await storage.saveJsAsync(storageKey, solution, 'js', { force: true });
      writeSolutionDraft(storageKey, { lang: 'js', code: own, viewingSolution: true });
      const panel = await openTask();
      await panel.applySolution(otherSolution);

      await panel.revertToUserCodeFromBanner();
      expect(panel.editorContent()).toBe(own);
      expect(showsBanner(panel)).toBeFalse();
      panel.ngOnDestroy();
    });

    it('stays in the language that is not on screen when the other one goes back to its starter', async () => {
      const ownTs = 'export default function f(): string { return "mine in TypeScript"; }';
      const ownTests = "test('mine', () => {});";
      const panel = await openTask();
      type(panel, own);
      await panel.setLanguage('ts');
      type(panel, ownTs);
      panel['_hydrating'] = false;
      panel.onTestsChange(ownTests);
      await panel.setLanguage('js');
      await panel.resetToDefault();
      expect([panel.jsLang(), panel.editorContent()]).toEqual(['js', question.starterCode]);
      panel.ngOnDestroy();

      const again = await openTask();
      expect([again.jsLang(), again.editorContent()]).toEqual(['ts', ownTs]);
      expect(again.testCode()).toBe(ownTests);
      await again.setLanguage('js');
      expect(again.editorContent()).toBe(question.starterCode);
      again.ngOnDestroy();
      clearTestsDraft(storageKey);
    });

    it('can go back to its starter too after the other language did', async () => {
      const ownTs = 'export default function f(): string { return "mine in TypeScript"; }';
      const before = await openTask();
      type(before, own);
      await before.setLanguage('ts');
      type(before, ownTs);
      await before.setLanguage('js');
      before.ngOnDestroy();

      const panel = await openTask();
      expect([panel.jsLang(), showsBanner(panel)]).toEqual(['js', true]);
      await panel.resetToDefault();
      expect(showsBanner(panel)).toBeFalse();
      await panel.setLanguage('ts');
      expect([panel.editorContent(), showsBanner(panel)]).toEqual([ownTs, true]);
      await panel.resetToDefault();
      expect([panel.editorContent(), showsBanner(panel)]).toEqual([question.starterCodeTs, false]);
      // Both are at their starter now: there is nothing left to offer.
      await panel.setLanguage('js');
      expect([panel.editorContent(), showsBanner(panel)]).toEqual([question.starterCode, false]);
      panel.ngOnDestroy();
    });

    for (const from of ['the banner of the latest draft', 'the older draft']) {
      it(`stays under a TypeScript solution when older JavaScript is copied from ${from}`, async () => {
        const older = 'export default function f() { return "older draft"; }';
        const olderKey = makeDraftKey(question.id, 'spec-older');
        await storage.saveJsAsync(olderKey, older, 'js', { force: true });
        const panel = await openTask();
        await panel.setLanguage('ts');
        type(panel, own);
        await panel.applySolution(solution);
        await panel.setLanguage('js');
        type(panel, '// mine too');
        await panel.applySolution(solution);

        if (from === 'the older draft') {
          await panel.openOlderDraft('spec-older');
          await panel.copyActiveDraftIntoLatest();
        } else {
          await panel.copyDraftIntoLatest('spec-older');
        }
        expect([panel.jsLang(), panel.editorContent()]).toEqual(['js', older]);
        expect(panel.viewingSolution()).toBeFalse();

        await panel.revertToUserCodeFromBanner();
        expect([panel.jsLang(), panel.editorContent()]).toEqual(['ts', own]);
        expect(panel.canRevertToUserCode()).toBeFalse();
        panel.ngOnDestroy();
        await storage.clearJsAsync(olderKey);
      });
    }
  });

  it('keeps edited tests for the draft across a refresh and drops them on reset', async () => {
    const question = {
      id: 'js-tests-draft',
      starterCode: 'export default function f() {}',
      starterCodeTs: 'export default function f(): void {}',
      tests: "test('canonical', () => {});",
      testsTs: "test('canonical ts', () => {});",
    } as any;
    const storageKey = makeDraftKey(question.id, computeJsQuestionContentVersion(question));
    const editedTests = "test('mine', () => {});";

    const first = TestBed.runInInjectionContext(
      () => new CodingJsPanelComponent(persistentCodeStoreStub(question, question.starterCode) as any),
    );
    first.disablePersistence = false;
    first.question = question;

    try {
      await first.initFromQuestion();
      await Promise.resolve();
      expect(first.testCode()).toBe(question.tests);

      first['_hydrating'] = false;
      first.onTestsChange(editedTests);
      first['flushPendingTestsPersist']();
      expect(readTestsDraft(storageKey, 'js')).toBe(editedTests);

      const again = TestBed.runInInjectionContext(
        () => new CodingJsPanelComponent(persistentCodeStoreStub(question, question.starterCode) as any),
      );
      again.disablePersistence = false;
      again.question = question;
      await again.initFromQuestion();
      await Promise.resolve();
      expect(again.testCode()).toBe(editedTests);

      again['_hydrating'] = false;
      again.onTestsChange(question.tests);
      again['flushPendingTestsPersist']();
      expect(readTestsDraft(storageKey, 'js')).toBeNull();

      again.onTestsChange("test('mine again', () => {});");
      again['flushPendingTestsPersist']();
      await again.resetToDefault();
      expect(again.testCode()).toBe(question.tests);
      expect(readTestsDraft(storageKey, 'js')).toBeNull();
    } finally {
      clearTestsDraft(storageKey);
      clearSolutionDraft(storageKey);
    }
  });

});

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

async function flushMicrotasks(count = 10): Promise<void> {
  for (let i = 0; i < count; i += 1) {
    await Promise.resolve();
  }
}
