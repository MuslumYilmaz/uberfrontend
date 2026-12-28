import { NgZone } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AttemptInsightsService } from '../../../../core/services/attempt-insights.service';
import { CodeStorageService } from '../../../../core/services/code-storage.service';
import { computeWebQuestionContentVersion } from '../../../../core/utils/content-version.util';
import { draftIndexKey } from '../../../../core/utils/versioned-drafts.util';
import { CodingWebPanelComponent } from './coding-web-panel.component';

describe('CodingWebPanelComponent attempt feedback', () => {
  let component: CodingWebPanelComponent;
  let attemptInsights: jasmine.SpyObj<AttemptInsightsService>;

  const question: any = {
    id: 'html-card',
    title: 'Accessible card',
    type: 'coding',
    technology: 'html',
    access: 'free',
    difficulty: 'intermediate',
    tags: ['semantic', 'accessibility'],
    importance: 80,
  };

  beforeEach(() => {
    attemptInsights = jasmine.createSpyObj<AttemptInsightsService>('AttemptInsightsService', [
      'getRunsForQuestion',
      'recordRun',
    ]);
    attemptInsights.getRunsForQuestion.and.returnValue([]);

    TestBed.configureTestingModule({
      providers: [
        { provide: AttemptInsightsService, useValue: attemptInsights },
        {
          provide: CodeStorageService,
          useValue: {
            getWebDraftSnapshotAsync: jasmine.createSpy('getWebDraftSnapshotAsync').and.resolveTo(null),
            cloneWebBundleAsync: jasmine.createSpy('cloneWebBundleAsync').and.resolveTo(false),
            initWebAsync: jasmine.createSpy('initWebAsync').and.resolveTo({
              html: '<main>Stored</main>',
              css: '.stored { color: white; }',
              restored: false,
            }),
            saveWebAsync: jasmine.createSpy('saveWebAsync').and.resolveTo(undefined),
            resetWebBothAsync: jasmine.createSpy('resetWebBothAsync').and.resolveTo(undefined),
          },
        },
        {
          provide: DomSanitizer,
          useValue: {
            bypassSecurityTrustResourceUrl: (value: string) => value,
          },
        },
      ],
    });

    component = TestBed.runInInjectionContext(() => new CodingWebPanelComponent(
      TestBed.inject(DomSanitizer),
      TestBed.inject(NgZone),
      TestBed.inject(CodeStorageService),
    ));
    component.question = question;
    component.tech = 'html';
    component.disablePersistence = true;
  });

  afterEach(() => {
    component.ngOnDestroy();
  });

  it('records a web attempt after DOM tests run', async () => {
    const runWeb = spyOn<any>((component as any).opaqueCheckRunner, 'runWeb').and.resolveTo([
      { name: 'renders cta text', passed: true },
    ]);
    (component as any).htmlCode.set('<button class="cta">Save</button>');
    (component as any).cssCode.set('.cta { display: block; }');
    component.testCode.set(`
      test('renders cta text', () => {
        expect(q('.cta')?.textContent?.trim()).toBe('Save');
      });
    `);

    const results = await component.runWebTests();

    expect(results).toEqual([{ name: 'renders cta text', passed: true }]);
    expect(runWeb).toHaveBeenCalledWith(
      jasmine.stringMatching('<button class="cta">Save</button>'),
      jasmine.stringMatching("test\\('renders cta text'"),
    );
    expect(attemptInsights.recordRun).toHaveBeenCalledWith(jasmine.objectContaining({
      questionId: 'html-card',
      lang: 'web',
      passCount: 1,
      totalCount: 1,
      firstFailName: '',
      interviewMode: false,
      errorCategory: 'unknown',
      tags: ['semantic', 'accessibility'],
    }));
    const payload = attemptInsights.recordRun.calls.mostRecent().args[0] as any;
    expect(payload.codeHash).toEqual(jasmine.any(String));
    expect(payload.codeHash).not.toContain('Save');
    expect(payload.rawCode).toBeUndefined();
    expect(payload.sourceCode).toBeUndefined();
  });

  it('preserves existing HTML when applying a CSS-only solution payload', async () => {
    spyOn(component as any, 'scheduleWebPreview').and.stub();
    (component as any).htmlCode.set('<section class="gallery"><article class="card">Card</article></section>');
    (component as any).cssCode.set('.gallery { display: block; }');

    await component.applySolution({
      css: '.gallery {\\n  display: grid;\\n  gap: 1rem;\\n}',
    });

    expect(component.webHtml()).toBe('<section class="gallery"><article class="card">Card</article></section>');
    expect(component.webCss()).toContain('display: grid');
    expect(component.webCss()).toContain('gap: 1rem');
  });

  it('updates and persists fallback textarea buffers after Monaco fails to load', fakeAsync(() => {
    const codeStorage = TestBed.inject(CodeStorageService) as jasmine.SpyObj<CodeStorageService>;
    component.disablePersistence = false;
    spyOn(component as any, 'scheduleWebPreview').and.stub();

    component.onEditorLoadFailed();
    component.onHtmlChange('<main class="fallback">Fallback</main>');
    tick(200);

    expect(component.monacoLoadFailed()).toBeTrue();
    expect(component.useMonaco()).toBeFalse();
    expect(component.webHtml()).toContain('Fallback');
    expect(codeStorage.saveWebAsync).toHaveBeenCalledWith(
      jasmine.any(String),
      'html',
      '<main class="fallback">Fallback</main>',
      { allowEmpty: true },
    );

    component.onCssChange('.fallback { color: lime; }');
    tick(200);

    expect(component.webCss()).toContain('lime');
    expect(codeStorage.saveWebAsync).toHaveBeenCalledWith(
      jasmine.any(String),
      'css',
      '.fallback { color: lime; }',
      { allowEmpty: true },
    );
  }));

  it('persists rapid HTML and CSS edits from the same debounce window', fakeAsync(() => {
    const codeStorage = TestBed.inject(CodeStorageService) as jasmine.SpyObj<CodeStorageService>;
    component.disablePersistence = false;
    spyOn(component as any, 'scheduleWebPreview').and.stub();

    component.onHtmlChange('<section>Saved HTML</section>');
    component.onCssChange('section { color: red; }');
    tick(200);

    expect(codeStorage.saveWebAsync).toHaveBeenCalledWith(
      jasmine.any(String),
      'html',
      '<section>Saved HTML</section>',
      { allowEmpty: true },
    );
    expect(codeStorage.saveWebAsync).toHaveBeenCalledWith(
      jasmine.any(String),
      'css',
      'section { color: red; }',
      { allowEmpty: true },
    );
  }));

  it('flushes a pending web edit on destroy', fakeAsync(() => {
    const codeStorage = TestBed.inject(CodeStorageService) as jasmine.SpyObj<CodeStorageService>;
    component.disablePersistence = false;
    spyOn(component as any, 'scheduleWebPreview').and.stub();

    component.onHtmlChange('<main>Late draft</main>');
    component.ngOnDestroy();

    expect(codeStorage.saveWebAsync).toHaveBeenCalledWith(
      jasmine.any(String),
      'html',
      '<main>Late draft</main>',
      { allowEmpty: true },
    );
  }));

  it('persists intentionally emptied web editor content', fakeAsync(() => {
    const codeStorage = TestBed.inject(CodeStorageService) as jasmine.SpyObj<CodeStorageService>;
    component.disablePersistence = false;
    spyOn(component as any, 'scheduleWebPreview').and.stub();

    component.onHtmlChange('');
    tick(200);

    expect(codeStorage.saveWebAsync).toHaveBeenCalledWith(
      jasmine.any(String),
      'html',
      '',
      { allowEmpty: true },
    );
  }));

  it('keeps solution preview active when a pending live preview rebuild fires', fakeAsync(() => {
    component.question = {
      ...question,
      webSolutionHtml: '<main class="solution">Solution preview</main>',
      webSolutionCss: '.solution { color: green; }',
    };
    const setPreviewHtml = spyOn(component as any, 'setPreviewHtml').and.stub();

    (component as any).scheduleWebPreview();
    component.openSolutionPreview();
    tick(120);

    expect(component.showingSolutionPreview).toBeTrue();
    expect(setPreviewHtml.calls.count()).toBe(1);
    expect(setPreviewHtml.calls.mostRecent().args[0]).toContain('Solution preview');
  }));

  it('ignores stale async init results from an older question', async () => {
    const codeStorage = TestBed.inject(CodeStorageService) as jasmine.SpyObj<CodeStorageService>;
    const oldInit = deferred<{ html: string; css: string; restored: boolean }>();
    const newInit = deferred<{ html: string; css: string; restored: boolean }>();
    codeStorage.initWebAsync.and.callFake(async (key: string) => {
      if (key.includes('web-old')) return oldInit.promise;
      return newInit.promise;
    });
    spyOn(component as any, 'scheduleWebPreview').and.stub();
    component.disablePersistence = false;

    component.question = {
      ...question,
      id: 'web-old',
      title: 'Old web',
      web: { starterHtml: '<main>Old starter</main>', starterCss: '.old {}' },
    };
    const firstInit = component.initFromQuestion();
    await flushMicrotasks();

    component.question = {
      ...question,
      id: 'web-new',
      title: 'New web',
      web: { starterHtml: '<main>New starter</main>', starterCss: '.new {}' },
    };
    const secondInit = component.initFromQuestion();
    await flushMicrotasks();

    newInit.resolve({ html: '<main>New draft</main>', css: '.new { color: green; }', restored: true });
    await secondInit;

    oldInit.resolve({ html: '<main>Old draft</main>', css: '.old { color: red; }', restored: true });
    await firstInit;

    expect(component.webHtml()).toBe('<main>New draft</main>');
    expect(component.webCss()).toBe('.new { color: green; }');
    expect(component.showRestoreBanner()).toBeTrue();
  });

  it('records failure metadata for failing DOM tests', async () => {
    spyOn<any>((component as any).opaqueCheckRunner, 'runWeb').and.resolveTo([{
      name: 'renders cta text',
      passed: false,
      error: 'Expected "Cancel" to be "Save"',
      failureKind: 'assertion',
    }]);
    (component as any).htmlCode.set('<button class="cta">Cancel</button>');
    (component as any).cssCode.set('.cta { display: block; }');
    component.testCode.set(`
      test('renders cta text', () => {
        expect(q('.cta')?.textContent?.trim()).toBe('Save');
      });
    `);

    await component.runWebTests();

    const payload = attemptInsights.recordRun.calls.mostRecent().args[0] as any;
    expect(payload).toEqual(jasmine.objectContaining({
      questionId: 'html-card',
      lang: 'web',
      passCount: 0,
      totalCount: 1,
      firstFailName: 'renders cta text',
      codeChanged: true,
      tags: ['semantic', 'accessibility'],
    }));
    expect(payload.errorLine).toContain('Expected "Cancel" to be "Save"');
    expect(payload.signature).toContain('renders cta text');
    expect(payload.errorCategory).toEqual(jasmine.any(String));
  });

  it('runs the task\'s checks on the preview page at a laptop size, with hover and focus states, and reports the run', async () => {
    const checks: any[] = [
      { id: 'cta', name: 'The button reads Save', steps: [{ type: 'expectText', selector: '.cta', text: 'Save' }] },
      {
        id: 'dark',
        name: 'Dark',
        viewport: { width: 375 },
        media: { 'prefers-color-scheme': 'dark' },
        steps: [{ type: 'expectExists', selector: '.cta' }],
      },
      { id: 'empty', name: 'No steps', steps: [] },
    ];
    component.question = { ...question, frameworkTests: checks };
    await component.initFromQuestion();
    (component as any).htmlCode.set('<button class="cta">Save</button>');
    const runFramework = spyOn<any>((component as any).opaqueCheckRunner, 'runFramework').and.resolveTo([
      { name: 'The button reads Save', passed: true },
      { name: 'Dark', passed: false, error: '.cta was not found', failureKind: 'assertion' },
    ]);
    const emitted: any[] = [];
    component.checkRun.subscribe((event) => emitted.push(event));

    const results = await component.runWebChecks();

    expect(component.webChecks().map((check) => check.id)).toEqual(['cta', 'dark']);
    const [doc, ranChecks, options] = runFramework.calls.mostRecent().args as any[];
    expect(doc).toContain('<button class="cta">Save</button>');
    expect(ranChecks[1]).toEqual(jasmine.objectContaining({ viewport: { width: 375 }, media: { 'prefers-color-scheme': 'dark' } }));
    expect(options).toEqual({ startOn: 'load', states: true, viewport: { width: 1024, height: 768 } });
    expect(results.length).toBe(2);
    expect(component.webCheckResults()).toEqual(results);
    expect(component.webCheckPassedCount()).toBe(1);
    expect(emitted).toEqual([{ questionId: 'html-card', passed: false, results }]);
    expect(attemptInsights.recordRun).toHaveBeenCalledWith(jasmine.objectContaining({ lang: 'web', passCount: 1, totalCount: 2 }));

    // The footer's Run checks completes the task itself, so the panel only shows the results.
    await component.runWebChecks({ emitCompletion: false });
    expect(emitted.length).toBe(1);
  });

  it('offers light and dark previews only for a task about color schemes, settling its media queries', async () => {
    component.question = { ...question, webSolutionCss: '@media (prefers-color-scheme: dark) { :root { --bg: #000; } }' };
    await component.initFromQuestion();
    spyOn(component as any, 'scheduleWebPreview').and.stub();

    expect(component.schemeToggle()).toBeTrue();
    expect(component.previewScheme()).toBe('system');
    const doc = '<style>@media (prefers-color-scheme: dark) { body { color: white; } }</style>';
    expect((component as any).withPreviewScheme(doc)).toBe(doc);
    component.setPreviewScheme('dark');
    expect((component as any).withPreviewScheme(doc)).toBe('<style>@media (min-width: 0px) { body { color: white; } }</style>');
    component.setPreviewScheme('light');
    expect((component as any).withPreviewScheme(doc)).toBe('<style>@media (max-width: 0px) { body { color: white; } }</style>');

    component.question = { ...question };
    await component.initFromQuestion();
    expect(component.schemeToggle()).toBeFalse();
    expect(component.previewScheme()).toBe('system');
  });

  describe('scripts in the page', () => {
    /** The first `count` messages of this page's preview to the page around it, in a frame with the real one's sandbox. */
    async function previewMessages(html: string, count: number): Promise<unknown[]> {
      (component as any).htmlCode.set(html);
      const frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.srcdoc = component.previewDocRaw();
      const messages: unknown[] = [];
      const listen = (event: MessageEvent) => {
        if (event.source === frame.contentWindow) messages.push(event.data);
      };
      window.addEventListener('message', listen);
      try {
        const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
        document.body.append(frame);
        await loaded;
        // The frame may live in another process, so what it says can arrive after its load event.
        const end = performance.now() + (count ? 3000 : 50);
        while (messages.length < Math.max(count, 1) && performance.now() < end) {
          await new Promise((resolve) => setTimeout(resolve, 5));
        }
        return messages;
      } finally {
        window.removeEventListener('message', listen);
        frame.remove();
      }
    }

    /** Inline handlers do run in the preview, so a page can use itself once it has loaded. */
    const afterLoad = (code: string) => `<img alt="" src="data:," onerror="window.onload = () => { ${code} }">`;

    it('never run in the preview, however their tags are written, while its own script does', async () => {
      const run = `parent.postMessage('a script of the page ran', '*')`;
      const link = '<a target="_blank" href="https://example.com/">Open</a>'
        + afterLoad(`document.querySelector('a').click();`);
      const opened = [{ type: 'UF_OPEN_EXTERNAL', url: 'https://example.com/' }];

      for (const [script, messages] of [
        [`<script>${run}</script>`, opened],
        [`<script>${run}</script foo="bar">`, opened],
        [`<script>${run}</script\t\n bar>`, opened],
        [`<scr<script></script>ipt>${run}</script>`, opened],
        // The browser reads the rest of the page, the preview's script too, as the text of a script that never ends.
        [`<script>${run}`, []],
      ] as const) {
        expect(await previewMessages(link + script, messages.length)).withContext(script).toEqual([...messages]);
      }
    });

    it('still tell the preview what the solution says on a submit', async () => {
      component.question = {
        ...question,
        webSolutionHtml: `<form></form><script>
          if (!form.checkValidity()) status.textContent = 'Fix the highlighted fields.';
          else status.textContent = 'Looks good';
        </script>`,
      };

      expect(await previewMessages(
        '<form><input required><button>Send</button><p id="status"></p></form>'
        + afterLoad(`
          for (const text of ['', 'Ada']) {
            document.querySelector('input').value = text;
            document.querySelector('button').click();
            parent.postMessage(document.querySelector('#status').textContent, '*');
          }`),
        2,
      )).toEqual(['Fix the highlighted fields.', 'Looks good']);
    });
  });

  describe('own code under a loaded solution', () => {
    const own = { html: '<main>Mine</main>', css: 'main { color: red; }' };
    const task: any = {
      ...question,
      id: 'spec-web-own-code',
      web: { starterHtml: '<main>Starter</main>', starterCss: 'main { color: white; }' },
    };
    const key = `${task.id}@${computeWebQuestionContentVersion(task)}`;
    const olderKey = `${task.id}@spec-older`;
    let opened: CodingWebPanelComponent[] = [];

    /** The panel as a fresh page load has it: its own storage service, so only what was stored is there. */
    async function openTask(): Promise<CodingWebPanelComponent> {
      const panel = TestBed.runInInjectionContext(() => new CodingWebPanelComponent(
        TestBed.inject(DomSanitizer), TestBed.inject(NgZone), new CodeStorageService(),
      ));
      opened.push(panel);
      spyOn(panel as any, 'scheduleWebPreview').and.stub();
      panel.question = task;
      panel.tech = 'html';
      await panel.initFromQuestion();
      return panel;
    }

    /** Leaves the task and lets the last debounced edit reach storage. */
    async function leaveTask(panel: CodingWebPanelComponent): Promise<void> {
      await (panel as any).flushPendingWebSaves();
      panel.ngOnDestroy();
    }

    const code = (panel: CodingWebPanelComponent) => ({ html: panel.webHtml(), css: panel.webCss() });

    async function clearDrafts(): Promise<void> {
      const storage = new CodeStorageService();
      await Promise.all([key, olderKey].map((draft) => storage.clearWebAsync(draft)));
      localStorage.removeItem(draftIndexKey(task.id));
    }

    beforeEach(clearDrafts);
    afterEach(async () => {
      opened.forEach((panel) => panel.ngOnDestroy());
      opened = [];
      await clearDrafts();
    });

    it('comes back from the banner after the solution was edited and the page reloaded', async () => {
      const first = await openTask();
      first.onHtmlChange(own.html);
      first.onCssChange(own.css);
      await first.applySolution({ html: '<main>Solution</main>', css: 'main { gap: 1rem; }' });
      first.onHtmlChange('<main>Solution, edited</main>');
      await leaveTask(first);

      const second = await openTask();
      expect(second.webHtml()).toBe('<main>Solution, edited</main>');
      expect(second.showRestoreBanner()).toBeTrue();
      expect(second.canRevertToUserCode()).toBeTrue();
      second.onCssChange('main { gap: 2rem; }');
      await second.revertToUserCodeFromBanner();
      expect(code(second)).toEqual(own);
      expect(second.showRestoreBanner()).toBeFalse();
      expect(second.canRevertToUserCode()).toBeFalse();
      await leaveTask(second);

      const third = await openTask();
      expect(code(third)).toEqual(own);
      expect(third.canRevertToUserCode()).toBeFalse();
    });

    it('is one step away after looking at one approach and then another', async () => {
      const panel = await openTask();
      panel.onHtmlChange(own.html);
      panel.onCssChange(own.css);
      await panel.applySolution({ html: '<main>First approach</main>', css: '' });
      await panel.applySolution({ html: '<main>Second approach</main>', css: '' });
      await panel.revertToUserCodeFromBanner();

      expect(code(panel)).toEqual(own);
      expect(panel.canRevertToUserCode()).toBeFalse();
    });

    it('is one step away after a look at one approach, a reload and a look at another', async () => {
      const first = await openTask();
      first.onHtmlChange(own.html);
      first.onCssChange(own.css);
      await first.applySolution({ html: '<main>First approach</main>', css: '' });
      await leaveTask(first);

      const second = await openTask();
      await second.applySolution({ html: '<main>Second approach</main>', css: '' });
      await second.revertToUserCodeFromBanner();
      expect(code(second)).toEqual(own);
      expect(second.canRevertToUserCode()).toBeFalse();
    });

    it('comes back after the edited solution that a second solution replaced, one step at a time', async () => {
      const first = await openTask();
      first.onHtmlChange(own.html);
      first.onCssChange(own.css);
      await first.applySolution({ html: '<main>Solution</main>', css: '' });
      first.onHtmlChange('<main>An hour of work on the solution</main>');
      first.dismissRestoreBanner();
      await first.applySolution({ html: '<main>Solution</main>', css: '' });
      await leaveTask(first);

      const second = await openTask();
      await second.revertToUserCodeFromBanner();
      expect(second.webHtml()).toBe('<main>An hour of work on the solution</main>');
      expect(second.showRestoreBanner()).toBeTrue();
      await leaveTask(second);

      const third = await openTask();
      await third.revertToUserCodeFromBanner();
      expect(code(third)).toEqual(own);
      expect(third.showRestoreBanner()).toBeFalse();
    });

    it('stays one step away when the same solution is loaded again after a reload', async () => {
      const first = await openTask();
      first.onHtmlChange(own.html);
      first.onCssChange(own.css);
      await first.applySolution({ html: '<main>Solution</main>', css: '' });
      await leaveTask(first);

      const second = await openTask();
      await second.applySolution({ html: '<main>Solution</main>', css: '' });
      await second.revertToUserCodeFromBanner();
      expect(code(second)).toEqual(own);
    });

    it('goes with a reset, after which the banner has nothing to give back', async () => {
      const panel = await openTask();
      const starter = code(panel);
      panel.onHtmlChange(own.html);
      await panel.applySolution({ html: '<main>Solution</main>' });
      await panel.resetQuestion();
      expect(panel.canRevertToUserCode()).toBeFalse();
      await leaveTask(panel);

      const reloaded = await openTask();
      expect(code(reloaded)).toEqual(starter);
      expect(reloaded.showRestoreBanner()).toBeFalse();
    });

    it('stays with its own draft while an older one is open, and goes when the older one is copied over it', async () => {
      const storage = new CodeStorageService();
      await storage.initWebAsync(olderKey, { html: '<main>Old starter</main>', css: '' });
      await storage.saveWebAsync(olderKey, 'html', '<main>Older draft</main>', { force: true });
      const panel = await openTask();
      panel.onHtmlChange(own.html);
      panel.onCssChange(own.css);
      await panel.applySolution({ html: '<main>Solution</main>' });

      await panel.openOlderDraft('spec-older');
      expect(panel.webHtml()).toBe('<main>Older draft</main>');
      expect(panel.canRevertToUserCode()).toBeFalse();

      await panel.backToLatestDraft();
      expect(panel.webHtml()).toBe('<main>Solution</main>');
      expect(panel.canRevertToUserCode()).toBeTrue();

      await panel.copyDraftIntoLatest('spec-older');
      expect(panel.webHtml()).toBe('<main>Older draft</main>');
      expect(panel.canRevertToUserCode()).toBeFalse();
      expect((await new CodeStorageService().getWebDraftSnapshotAsync(key))?.beforeSolution).toBeUndefined();
    });

    it('is kept for the visit only where the task saves nothing', async () => {
      component.onHtmlChange(own.html);
      component.onCssChange(own.css);
      await component.applySolution({ html: '<main>Solution</main>' });
      component.onHtmlChange('<main>Solution, edited</main>');
      await component.revertToUserCodeFromBanner();

      expect(code(component)).toEqual(own);
      expect(TestBed.inject(CodeStorageService).saveWebAsync).not.toHaveBeenCalled();
    });
  });

  it('says an edit leaves an earlier pass behind', () => {
    spyOn(component as any, 'scheduleWebPreview').and.stub();
    let changes = 0;
    component.filesChanged.subscribe(() => { changes += 1; });

    component.onHtmlChange('<main>Edited</main>');
    component.onCssChange('main { color: red; }');

    expect(changes).toBe(2);
  });

  it('does not record an attempt when no tests run', async () => {
    (component as any).htmlCode.set('<button>Save</button>');
    (component as any).cssCode.set('');
    component.testCode.set('');

    const results = await component.runWebTests();

    expect(results).toEqual([]);
    expect(attemptInsights.recordRun).not.toHaveBeenCalled();
  });
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

async function flushMicrotasks(count = 8): Promise<void> {
  for (let i = 0; i < count; i += 1) {
    await Promise.resolve();
  }
}
