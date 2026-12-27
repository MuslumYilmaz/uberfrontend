import { PLATFORM_ID, NgZone, SimpleChange } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { AttemptInsightsService } from '../../../../core/services/attempt-insights.service';
import { CodeStorageService } from '../../../../core/services/code-storage.service';
import { PreviewBuilderService } from '../../../../core/services/preview-builder.service';
import { PREVIEW_HOST_MODE } from '../../../../core/utils/preview-host-protocol';
import { userVisibleFailures } from '../../../../core/utils/user-visible-failure-reporter';
import { draftIndexKey } from '../../../../core/utils/versioned-drafts.util';
import { CodingFrameworkPanelComponent } from './coding-framework-panel';

describe('CodingFrameworkPanelComponent', () => {
  let codeStore: jasmine.SpyObj<CodeStorageService>;
  let previewBuilder: jasmine.SpyObj<PreviewBuilderService>;
  let attemptInsights: jasmine.SpyObj<AttemptInsightsService>;

  beforeEach(() => {
    spyOn(userVisibleFailures, 'report');
    codeStore = jasmine.createSpyObj<CodeStorageService>('CodeStorageService', [
      'saveFrameworkFileAsync',
      'setFrameworkBundleAsync',
      'getFrameworkDraftSnapshotAsync',
      'cloneFrameworkBundleAsync',
      'initFrameworkAsync',
      'resetFrameworkAsync',
    ]);
    codeStore.saveFrameworkFileAsync.and.resolveTo(undefined);
    codeStore.setFrameworkBundleAsync.and.resolveTo(undefined);
    codeStore.getFrameworkDraftSnapshotAsync.and.resolveTo(null);
    codeStore.cloneFrameworkBundleAsync.and.resolveTo(false);
    codeStore.initFrameworkAsync.and.callFake(async (_key: string, _tech: any, starters: Record<string, string>, entryHint?: string) => ({
      files: { ...starters },
      entryFile: entryHint || Object.keys(starters || {})[0] || '',
      restored: false,
    }));
    codeStore.resetFrameworkAsync.and.resolveTo(undefined);

    previewBuilder = jasmine.createSpyObj<PreviewBuilderService>('PreviewBuilderService', ['build', 'buildHostDocument', 'buildRenderPayload']);
    previewBuilder.build.and.resolveTo('<!doctype html><html><body>preview</body></html>');
    attemptInsights = jasmine.createSpyObj<AttemptInsightsService>('AttemptInsightsService', [
      'getRunsForQuestion',
      'recordRun',
      'getInterviewSession',
      'saveInterviewSession',
      'clearInterviewSession',
    ]);
    attemptInsights.getRunsForQuestion.and.returnValue([]);
    attemptInsights.recordRun.and.returnValue({ runsForQuestion: [] });
    attemptInsights.getInterviewSession.and.returnValue(null);

    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: AttemptInsightsService, useValue: attemptInsights },
      ],
    });
  });

  function createComponent(http: any = {}): CodingFrameworkPanelComponent {
    const sanitizer = TestBed.inject(DomSanitizer);
    const zone = TestBed.inject(NgZone);

    const component = TestBed.runInInjectionContext(
      () => new CodingFrameworkPanelComponent(
        codeStore,
        http,
        sanitizer,
        zone,
        previewBuilder,
      ),
    );

    component.tech = 'react' as any;
    // Most tests here cover the one-shot document, which Vue, Angular and every check use. The persistent host tests
    // below switch React back to its own mode.
    (component as any).previewHostModes = { react: 'reload', vue: 'reload', angular: 'reload' };
    component.question = { id: 'react-case', tags: ['react', 'state'] } as any;
    component.filesMap.set({
      'src/App.tsx': 'export default function App() { return <div>User</div>; }',
      'src/App.css': '.user { color: white; }',
    });
    component.openPath.set('src/App.tsx');
    component.frameworkEntryFile = 'src/App.tsx';
    component.editorContent.set(component.filesMap()['src/App.tsx']);
    component.solutionFilesMap = {
      'src/App.tsx': 'export default function App() { return <div>Solution</div>; }',
      'src/App.css': '.solution { color: lime; }',
    };

    return component;
  }

  function setCounterCheck(component: CodingFrameworkPanelComponent): void {
    component.question = {
      id: 'react-counter',
      tags: ['react', 'state'],
      frameworkTests: [
        {
          id: 'counter-flow',
          name: 'Counter flow',
          steps: [
            { type: 'expectText', selector: '.value', text: '0' },
            { type: 'expectDisabled', selector: '.actions button', index: 0, disabled: true },
            { type: 'click', selector: '.actions button', index: 1 },
            { type: 'waitForText', selector: '.value', text: '1' },
            { type: 'click', selector: '.actions button', index: 2 },
            { type: 'waitForText', selector: '.value', text: '0' },
          ],
        },
      ],
    } as any;
    component.initFromQuestion();
    component.filesMap.set({
      'src/App.tsx': 'export default function App() { return <div className="value">0</div>; }',
      'src/App.css': '.value { color: white; }',
    });
  }

  function counterHtml(options: { broken?: boolean } = {}): string {
    const broken = !!options.broken;
    return `<!doctype html><html><body>
      <div class="value">0</div>
      <div class="actions">
        <button disabled>-</button>
        <button>+</button>
        <button>Reset</button>
      </div>
      <script>
        const value = document.querySelector('.value');
        const buttons = document.querySelectorAll('.actions button');
        let count = 0;
        buttons[1].addEventListener('click', () => {
          count += ${broken ? 0 : 1};
          value.textContent = String(count);
          buttons[0].disabled = count === 0;
        });
        buttons[0].addEventListener('click', () => {
          count = Math.max(0, count - 1);
          value.textContent = String(count);
          buttons[0].disabled = count === 0;
        });
        buttons[2].addEventListener('click', () => {
          count = 0;
          value.textContent = String(count);
          buttons[0].disabled = true;
        });
        setTimeout(() => window.__FA_NOTIFY_PREVIEW_READY && window.__FA_NOTIFY_PREVIEW_READY('test'), 0);
      </script>
    </body></html>`;
  }

  it('does not bootstrap from ngOnInit because input changes own framework initialization', () => {
    const component = createComponent();
    const initSpy = spyOn(component, 'initFromQuestion');

    component.ngOnInit();

    expect(initSpy).not.toHaveBeenCalled();
  });

  it('shows solution files without persisting them over the user draft', () => {
    const component = createComponent();

    component.applySolutionFiles('src/App.tsx');

    expect(component.viewingSolution()).toBeTrue();
    expect(component.editorContent()).toContain('Solution');
    expect(codeStore.setFrameworkBundleAsync).not.toHaveBeenCalled();

    component.revertToUserCodeFromBanner();

    expect(component.editorContent()).toContain('User');
    expect(codeStore.setFrameworkBundleAsync).toHaveBeenCalledWith(
      'react-case',
      'react',
      jasmine.objectContaining({
        'src/App.tsx': jasmine.stringMatching('User'),
      }),
      'src/App.tsx',
    );
  });

  it('flushes pending user edits before showing solution files', () => {
    const component = createComponent();

    component.onFrameworkCodeChange('export default function App() { return <div>Unsaved</div>; }');
    component.applySolutionFiles('src/App.tsx');

    expect(codeStore.saveFrameworkFileAsync).toHaveBeenCalledWith(
      'react-case',
      'react',
      'src/App.tsx',
      'export default function App() { return <div>Unsaved</div>; }',
      { allowEmpty: true },
    );
    expect(codeStore.setFrameworkBundleAsync).not.toHaveBeenCalled();
  });

  describe('own files under a loaded solution', () => {
    const app = (text: string) => `export default function App() { return <div>${text}</div>; }`;
    const starters = { 'src/App.tsx': app('Starter'), 'src/App.css': '.starter { color: white; }' };
    const solution = {
      'src/App.tsx': app('Solution'),
      'src/App.css': '.solution { color: lime; }',
      'src/Row.tsx': 'export const Row = () => null;',
    };
    const id = 'spec-react-own-files';
    const olderKey = `${id}@spec-older`;
    let opened: CodingFrameworkPanelComponent[] = [];
    let latestKey = '';

    /** The panel as a fresh page load has it: its own storage service, so only what was stored is there. */
    async function openTask(): Promise<CodingFrameworkPanelComponent> {
      const panel = TestBed.runInInjectionContext(() => new CodingFrameworkPanelComponent(
        new CodeStorageService(), {} as any, TestBed.inject(DomSanitizer), TestBed.inject(NgZone), previewBuilder,
      ));
      opened.push(panel);
      spyOn(panel as any, 'scheduleRebuild').and.stub();
      panel.tech = 'react' as any;
      (panel as any).previewHostModes = { react: 'reload', vue: 'reload', angular: 'reload' };
      panel.question = { id, tags: ['react'] } as any;
      panel.starterFilesOverride = starters;
      panel.solutionFilesMap = solution;
      panel.initFromQuestion();
      await until(() => Object.keys(panel.filesMap()).length > 0);
      latestKey = (panel as any).storageKey(panel.question);
      return panel;
    }

    /** Leaves the task and waits for the saves it started. */
    async function leaveTask(panel: CodingFrameworkPanelComponent): Promise<void> {
      panel.ngOnDestroy();
      await Promise.all((panel as any).codeStore.bundleOpQueue.values());
    }

    async function clearDrafts(): Promise<void> {
      const storage = new CodeStorageService();
      if (latestKey) await storage.clearFrameworkAsync('react', latestKey);
      await storage.clearFrameworkAsync('react', olderKey);
      localStorage.removeItem(draftIndexKey(id));
    }

    beforeEach(clearDrafts);
    afterEach(async () => {
      opened.forEach((panel) => panel.ngOnDestroy());
      opened = [];
      await clearDrafts();
    });

    it('come back from the banner after the solution was edited and the page reloaded', async () => {
      const first = await openTask();
      first.onFrameworkCodeChange(app('Mine'));
      first.applySolutionFiles();
      first.onFrameworkCodeChange(app('Solution, edited'));
      expect(first.canRevertToUserCode()).toBeTrue();
      await leaveTask(first);

      const second = await openTask();
      // The whole solution is the draft now, with the file the starter did not have.
      expect(second.filesMap()).toEqual({ ...solution, 'src/App.tsx': app('Solution, edited') });
      await until(() => second.showRestoreBanner());
      expect(second.canRevertToUserCode()).toBeTrue();
      second.onFrameworkCodeChange(app('Edited once more'));
      second.revertToUserCodeFromBanner();
      expect(second.filesMap()).toEqual({ ...starters, 'src/App.tsx': app('Mine') });
      await leaveTask(second);

      const third = await openTask();
      expect(third.filesMap()).toEqual({ ...starters, 'src/App.tsx': app('Mine') });
      expect(third.canRevertToUserCode()).toBeFalse();
    });

    it('stay the draft while a solution is only looked at', async () => {
      const first = await openTask();
      first.onFrameworkCodeChange(app('Mine'));
      first.applySolutionFiles();
      await leaveTask(first);

      const second = await openTask();
      expect(second.filesMap()).toEqual({ ...starters, 'src/App.tsx': app('Mine') });
      expect(second.canRevertToUserCode()).toBeFalse();
    });

    it('come back after the edited solution that a second solution replaced, one step at a time', async () => {
      const first = await openTask();
      first.onFrameworkCodeChange(app('Mine'));
      first.applySolutionFiles();
      first.onFrameworkCodeChange(app('An hour of work on the solution'));
      first.dismissRestoreBanner();
      await leaveTask(first);

      const second = await openTask();
      second.applySolutionFiles();
      second.onFrameworkCodeChange(app('Solution again, edited'));
      await leaveTask(second);

      const third = await openTask();
      third.revertToUserCodeFromBanner();
      expect(third.editorContent()).toBe(app('An hour of work on the solution'));
      expect(third.showRestoreBanner()).toBeTrue();
      third.revertToUserCodeFromBanner();
      expect(third.filesMap()).toEqual({ ...starters, 'src/App.tsx': app('Mine') });
      expect(third.showRestoreBanner()).toBeFalse();
    });

    it('go with a reset', async () => {
      const first = await openTask();
      first.onFrameworkCodeChange(app('Mine'));
      first.applySolutionFiles();
      first.onFrameworkCodeChange(app('Solution, edited'));
      await first.resetToStarter();
      expect(first.canRevertToUserCode()).toBeFalse();
      await leaveTask(first);

      const second = await openTask();
      expect(second.filesMap()).toEqual(starters);
      expect(second.canRevertToUserCode()).toBeFalse();
    });

    it('stay with their own draft while an older one is open, and go when the older one is copied over it', async () => {
      const storage = new CodeStorageService();
      await storage.initFrameworkAsync(olderKey, 'react', starters, 'src/App.tsx');
      await storage.saveFrameworkFileAsync(olderKey, 'react', 'src/App.tsx', app('Older draft'), { force: true });
      const panel = await openTask();
      panel.onFrameworkCodeChange(app('Mine'));
      panel.applySolutionFiles();
      panel.onFrameworkCodeChange(app('Solution, edited'));

      await panel.openOlderDraft('spec-older');
      expect(panel.editorContent()).toBe(app('Older draft'));
      expect(panel.canRevertToUserCode()).toBeFalse();

      panel.backToLatestDraft();
      await until(() => panel.editorContent() === app('Solution, edited'));
      expect(panel.canRevertToUserCode()).toBeTrue();

      await panel.copyDraftIntoLatest('spec-older');
      await until(() => panel.editorContent() === app('Older draft'));
      expect(panel.canRevertToUserCode()).toBeFalse();
    });

    it('can still be asked for when the solution was loaded before the first preview was ready', async () => {
      const firstPreview = deferred<string>();
      previewBuilder.build.and.returnValue(firstPreview.promise);
      const panel = await openTask();
      panel.applySolutionFiles();
      firstPreview.resolve('<!doctype html><html><body>starter</body></html>');
      await flushMicrotasks();

      expect(panel.editorContent()).toBe(app('Solution'));
      expect(panel.viewingSolution()).toBeTrue();
      expect(panel.showRestoreBanner()).toBeTrue();
    });
  });

  it('persists an intentionally emptied framework file', fakeAsync(() => {
    const component = createComponent();

    component.onFrameworkCodeChange('');
    tick(250);

    expect(codeStore.saveFrameworkFileAsync).toHaveBeenCalledWith(
      'react-case',
      'react',
      'src/App.tsx',
      '',
      { allowEmpty: true },
    );
  }));

  it('uses an editable fallback path after Monaco fails to load', fakeAsync(() => {
    const component = createComponent();
    spyOn(component as any, 'scheduleRebuild').and.stub();

    component.onEditorLoadFailed();
    component.onFrameworkCodeChange('export default function App() { return <div>Fallback</div>; }');
    tick(250);

    expect(component.monacoLoadFailed()).toBeTrue();
    expect(component.useMonaco()).toBeFalse();
    expect(component.editorContent()).toContain('Fallback');
    expect(codeStore.saveFrameworkFileAsync).toHaveBeenCalledWith(
      'react-case',
      'react',
      'src/App.tsx',
      'export default function App() { return <div>Fallback</div>; }',
      { allowEmpty: true },
    );
  }));

  it('does not expose manual checks when question has no framework tests', () => {
    const component = createComponent();

    component.initFromQuestion();

    expect(component.frameworkChecks()).toEqual([]);
  });

  it('tabs the files a task is solved in, code before template before styles, and walks them with the arrow keys', () => {
    const component = createComponent();
    component.filesMap.set({
      '/package.json': '{}',
      '/tsconfig.json': '{}',
      '/src/index.html': '<app-root></app-root>',
      '/src/main.ts': 'bootstrapApplication(AppComponent);',
      '/src/styles.css': 'body {}',
      '/src/app/app.component.css': ':host {}',
      '/src/app/app.component.html': '<p>Hi</p>',
      '/src/app/app.component.ts': 'export class AppComponent {}',
    });
    component.openFile('/src/app/app.component.ts');

    expect(component.tabFiles()).toEqual([
      '/src/app/app.component.ts',
      '/src/app/app.component.html',
      '/src/app/app.component.css',
      '/src/styles.css',
    ]);

    const press = (key: string) => {
      const event = new KeyboardEvent('keydown', { key, cancelable: true });
      component.onFileTabsKey(event);
      return event.defaultPrevented;
    };
    expect(press('ArrowRight')).toBeTrue();
    expect(component.currentPath()).toBe('/src/app/app.component.html');
    press('ArrowLeft');
    press('ArrowLeft');
    expect(component.currentPath()).toBe('/src/styles.css');
    press('Home');
    expect(component.currentPath()).toBe('/src/app/app.component.ts');
    expect(press('Enter')).toBeFalse();

    // A set-up file opened from the file tree joins the tabs while it is open.
    component.openFile('/src/main.ts');
    expect(component.tabFiles()).toContain('/src/main.ts');
  });

  it('moves the splitter above the checks from the keyboard, starting from the split on screen', () => {
    const component = createComponent();
    expect(component.previewRowsPercent()).toBeNull();

    const press = (key: string) => component.onPreviewRowsKey(new KeyboardEvent('keydown', { key, cancelable: true }));
    press('ArrowUp');
    // Unrendered, the split on screen reads as the default 60%; one step gives the checks 2% more.
    expect(component.previewRowsPercent()).toBe(58);
    press('End');
    expect(component.previewRowsPercent()).toBe(85);
    press('Home');
    expect(component.previewRowsPercent()).toBe(20);
  });

  it('keeps every configured framework check instead of truncating after six', () => {
    const component = createComponent();
    component.question = {
      id: 'react-thirteen-checks',
      tags: ['react'],
      frameworkTests: Array.from({ length: 13 }, (_unused, index) => ({
        id: `check-${index + 1}`,
        name: `Check ${index + 1}`,
        steps: [{ type: 'expectExists', selector: `.target-${index + 1}` }],
      })),
    } as any;

    component.initFromQuestion();

    expect(component.frameworkChecks().length).toBe(13);
    expect(component.frameworkChecks().map((check) => check.id)).toEqual(
      Array.from({ length: 13 }, (_unused, index) => `check-${index + 1}`),
    );
  });

  it('keeps the viewport and media a framework check sets, so its layout checks run at that size', () => {
    const component = createComponent();
    component.question = {
      id: 'react-layout-checks',
      tags: ['react'],
      frameworkTests: [
        { id: 'wide', name: 'Wide', viewport: { width: 1024, height: 900 }, steps: [{ type: 'expectLayout', selector: '.card', columns: 2 }] },
        { id: 'dark', name: 'Dark', media: { 'prefers-color-scheme': 'dark' }, steps: [{ type: 'expectExists', selector: '.card' }] },
        { id: 'plain', name: 'Plain', viewport: { width: 0 }, steps: [{ type: 'expectExists', selector: '.card' }] },
      ],
    } as any;

    component.initFromQuestion();

    const [wide, dark, plain] = component.frameworkChecks();
    expect(wide.viewport).toEqual({ width: 1024, height: 900 });
    expect(dark.media).toEqual({ 'prefers-color-scheme': 'dark' } as any);
    expect(plain.viewport).toBeUndefined();
  });

  it('switches pressure checks without reinitializing the framework workspace', () => {
    const component = createComponent();
    const initSpy = spyOn(component, 'initFromQuestion');
    const pressureChecks = [{
      id: 'pressure-round-2',
      name: 'Pressure round 2',
      steps: [{ type: 'expectValue', selector: '#step-size', value: '5' }],
    }] as any;

    component.frameworkTestsOverride = pressureChecks;
    component.ngOnChanges({
      frameworkTestsOverride: new SimpleChange(null, pressureChecks, false),
    });

    expect(initSpy).not.toHaveBeenCalled();
    expect(component.frameworkChecks()).toEqual(pressureChecks);
    expect(component.frameworkCheckResults()).toEqual([]);
  });

  it('boots interview files from the override without fetching a catalog asset', async () => {
    const http = jasmine.createSpyObj('HttpClient', ['get']);
    const component = createComponent(http);
    component.question = {
      id: 'react-interview',
      tags: ['react'],
      sdk: { asset: 'assets/private-or-catalog-starter.json', openFile: 'src/App.tsx' },
    } as any;
    component.interviewMode = true;
    component.disablePersistence = true;
    component.starterFilesOverride = {
      'src/App.tsx': 'export default function App() { return <main>Interview</main>; }',
      'src/App.css': 'main { display: grid; }',
    };

    component.initFromQuestion();
    await flushMicrotasks();

    expect(http.get).not.toHaveBeenCalled();
    expect(component.filesMap()['src/App.tsx']).toContain('Interview');
    expect(codeStore.initFrameworkAsync).not.toHaveBeenCalled();
    expect(codeStore.saveFrameworkFileAsync).not.toHaveBeenCalled();
  });

  it('fetches only the pinned public starter asset for a new interview workspace', async () => {
    const http = jasmine.createSpyObj('HttpClient', ['get']);
    http.get.and.returnValue(of({
      openFile: 'src/App.tsx',
      files: {
        'src/App.tsx': 'export default function App() { return <main>Starter</main>; }',
        'src/App.css': 'main { display: grid; }',
      },
    }));
    const component = createComponent(http);
    component.question = {
      id: 'react-new-interview',
      tags: ['react'],
      sdk: { asset: 'assets/sb/react/question/react-counter.v2.json' },
    } as any;
    component.interviewMode = true;
    component.disablePersistence = true;
    component.starterFilesOverride = null;

    component.initFromQuestion();
    await flushMicrotasks();

    expect(http.get).toHaveBeenCalledTimes(1);
    expect(http.get).toHaveBeenCalledWith('assets/sb/react/question/react-counter.v2.json');
    expect(component.filesMap()['src/App.tsx']).toContain('Starter');
    expect(codeStore.initFrameworkAsync).not.toHaveBeenCalled();
  });

  it('emits bounded interview files without using normal draft persistence', async () => {
    const component = createComponent();
    const emitted: Record<string, string>[] = [];
    component.interviewMode = true;
    component.disablePersistence = true;
    component.starterFilesOverride = {
      '/src/App.tsx': 'export default function App() { return null; }',
    };
    component.filesChanged.subscribe((files) => emitted.push(files));

    component.initFromQuestion();
    await flushMicrotasks();
    component.onFrameworkCodeChange('export default function App() { return <p>Edited</p>; }');

    expect(emitted.length).toBeGreaterThan(0);
    const latest = emitted[emitted.length - 1];
    expect(latest['src/App.tsx']).toContain('Edited');
    expect(Object.getPrototypeOf(latest)).toBe(Object.prototype);
    expect(codeStore.saveFrameworkFileAsync).not.toHaveBeenCalled();
    expect(codeStore.setFrameworkBundleAsync).not.toHaveBeenCalled();
  });

  it('does not re-bootstrap the interview workspace when one file is edited', async () => {
    const component = createComponent();
    component.interviewMode = true;
    component.disablePersistence = true;
    component.starterFilesOverride = {
      'src/App.tsx': 'export default function App() { return null; }',
    };
    component.initFromQuestion();
    await flushMicrotasks();
    const bootstrap = spyOn(component, 'initFromQuestion').and.callThrough();

    component.onFrameworkCodeChange('export default function App() { return <p>Edited</p>; }');

    expect(bootstrap).not.toHaveBeenCalled();
    expect(component.filesMap()['src/App.tsx']).toContain('Edited');
  });

  it('flushes the old draft and reinitializes when the storage key changes', async () => {
    const component = createComponent();
    component.onFrameworkCodeChange('export default function App() { return <div>Normal draft</div>; }');
    component.storageKeyOverride = 'pressure:counter-pressure-v1:react-case';

    component.ngOnChanges({
      storageKeyOverride: new SimpleChange(null, component.storageKeyOverride, false),
    });
    await flushMicrotasks();

    expect(codeStore.saveFrameworkFileAsync).toHaveBeenCalledWith(
      'react-case',
      'react',
      'src/App.tsx',
      'export default function App() { return <div>Normal draft</div>; }',
      { allowEmpty: true },
    );
    expect(codeStore.initFrameworkAsync).toHaveBeenCalledWith(
      jasmine.stringMatching(/^pressure:counter-pressure-v1:react-case@/),
      'react',
      jasmine.any(Object),
      jasmine.any(String),
    );
  });

  it('ignores stale async framework init results from an older question', async () => {
    const component = createComponent();
    const oldInit = deferred<{ files: Record<string, string>; entryFile: string; restored: boolean }>();
    const newInit = deferred<{ files: Record<string, string>; entryFile: string; restored: boolean }>();
    codeStore.initFrameworkAsync.and.callFake(async (key: string) => {
      if (key.includes('react-old-init')) return oldInit.promise;
      return newInit.promise;
    });
    component.deferPreview = true;

    component.question = {
      id: 'react-old-init',
      tags: ['react'],
    } as any;
    component.initFromQuestion();
    await flushMicrotasks();

    component.question = {
      id: 'react-new-init',
      tags: ['react'],
    } as any;
    component.initFromQuestion();
    await flushMicrotasks();

    newInit.resolve({
      files: {
        'src/App.tsx': 'export default function App() { return <div>New</div>; }',
      },
      entryFile: 'src/App.tsx',
      restored: true,
    });
    await flushMicrotasks();

    oldInit.resolve({
      files: {
        'src/App.tsx': 'export default function App() { return <div>Old</div>; }',
      },
      entryFile: 'src/App.tsx',
      restored: true,
    });
    await flushMicrotasks();

    expect(component.question.id).toBe('react-new-init');
    expect(component.editorContent()).toContain('New');
    expect(component.filesMap()['src/App.tsx']).toContain('New');
    expect(component.showRestoreBanner()).toBeTrue();
  });

  it('does not launch a scratch check iframe when an edit cancels a delayed preview build', async () => {
    const component = createComponent();
    const delayedBuild = deferred<string>();
    const question = {
      id: 'react-delayed-check',
      tags: ['react'],
      frameworkTests: [{
        id: 'delayed-check',
        name: 'Delayed check',
        steps: [{ type: 'expectText', selector: '.value', text: '0' }],
      }],
    } as any;
    component.question = question;
    component.frameworkChecks.set(question.frameworkTests);
    previewBuilder.build.and.returnValue(delayedBuild.promise);
    const runFramework = spyOn<any>((component as any).opaqueCheckRunner, 'runFramework')
      .and.resolveTo([]);

    const pendingRun = component.runFrameworkChecks();
    await flushMicrotasks();

    component.onFrameworkCodeChange('export default function App() { return <div>Edited</div>; }');
    delayedBuild.resolve('<!doctype html><html><body><div class="value">0</div></body></html>');

    expect(await pendingRun).toEqual([]);
    expect(runFramework).not.toHaveBeenCalled();
    expect(component.frameworkChecksRunning()).toBeFalse();
    component.ngOnDestroy();
  });

  it('keeps the newest visible preview when an older build resolves last', async () => {
    const component = createComponent();
    const olderBuild = deferred<string>();
    const newerBuild = deferred<string>();
    let buildCall = 0;
    previewBuilder.build.and.callFake(() => {
      buildCall += 1;
      return buildCall === 1 ? olderBuild.promise : newerBuild.promise;
    });
    const setPreviewHtml = spyOn<any>(component as any, 'setPreviewHtml').and.stub();

    const olderPreview = component.rebuildFrameworkPreview();
    await flushMicrotasks();
    const newerPreview = component.rebuildFrameworkPreview();
    await flushMicrotasks();

    newerBuild.resolve('<!doctype html><html><body>newest</body></html>');
    await newerPreview;
    olderBuild.resolve('<!doctype html><html><body>stale</body></html>');
    await olderPreview;

    expect(setPreviewHtml).toHaveBeenCalledTimes(1);
    expect(setPreviewHtml.calls.mostRecent().args[0]).toBe(
      '<!doctype html><html><body>newest</body></html>',
    );
    component.ngOnDestroy();
  });

  it('does not let an older visible-preview build error clear a newer preview', async () => {
    const component = createComponent();
    const olderBuild = deferred<string>();
    const newerBuild = deferred<string>();
    let buildCall = 0;
    previewBuilder.build.and.callFake(() => {
      buildCall += 1;
      return buildCall === 1 ? olderBuild.promise : newerBuild.promise;
    });
    const setPreviewHtml = spyOn<any>(component as any, 'setPreviewHtml').and.stub();

    const olderPreview = component.rebuildFrameworkPreview();
    await flushMicrotasks();
    const newerPreview = component.rebuildFrameworkPreview();
    await flushMicrotasks();

    newerBuild.resolve('<!doctype html><html><body>newest</body></html>');
    await newerPreview;
    olderBuild.reject(new Error('stale compilation error'));
    await olderPreview;

    expect(setPreviewHtml).toHaveBeenCalledTimes(1);
    expect(setPreviewHtml.calls.mostRecent().args[0]).toBe(
      '<!doctype html><html><body>newest</body></html>',
    );
    component.ngOnDestroy();
  });

  it('reports a bounded infrastructure timeout when visible preview navigation never loads', fakeAsync(() => {
    const component = createComponent();
    const replace = jasmine.createSpy('replace');
    const postMessage = jasmine.createSpy('postMessage');
    const frame = {
      contentWindow: {
        location: { replace },
        postMessage,
      },
      onload: null,
      src: '',
    } as unknown as HTMLIFrameElement;
    component.previewFrame = { nativeElement: frame } as any;
    spyOn(URL, 'createObjectURL').and.returnValue('blob:preview-never-loads');
    spyOn(URL, 'revokeObjectURL').and.stub();

    (component as any).setPreviewHtml('<!doctype html><html><body>preview</body></html>');

    expect(replace).toHaveBeenCalledWith('blob:preview-never-loads');
    expect(postMessage).not.toHaveBeenCalled();
    expect(component.loadingPreview()).toBeTrue();
    expect(component.previewFailure()).toBeNull();

    tick(29_999);
    expect(component.loadingPreview()).toBeTrue();
    expect(userVisibleFailures.report).not.toHaveBeenCalled();

    tick(1);
    expect(component.loadingPreview()).toBeFalse();
    expect(component.previewFailure()).toEqual({
      kind: 'infrastructure-timeout',
      message: 'Preview did not report a ready or error state before the infrastructure timeout.',
    });
    expect(userVisibleFailures.report).toHaveBeenCalledOnceWith('preview_timed_out');
    component.ngOnDestroy();
  }));

  it('lets go of each preview document once the next one has loaded, and of the last one when it closes', () => {
    // With the vendor runtimes written in, each document is 3 to 10 MB; a kept blob would pile up with every edit.
    const component = createComponent();
    const frame = {
      contentWindow: {
        location: { replace: jasmine.createSpy('replace') },
        postMessage: jasmine.createSpy('postMessage'),
      },
      onload: null,
      src: '',
    } as unknown as HTMLIFrameElement;
    component.previewFrame = { nativeElement: frame } as any;
    let created = 0;
    spyOn(URL, 'createObjectURL').and.callFake(() => `blob:preview-${++created}`);
    const revoke = spyOn(URL, 'revokeObjectURL').and.stub();

    for (let build = 1; build <= 5; build += 1) {
      (component as any).setPreviewHtml(`<!doctype html><html><body>build ${build}</body></html>`);
      (frame.onload as unknown as () => void)();
    }

    expect(revoke.calls.allArgs()).toEqual([
      ['blob:preview-1'],
      ['blob:preview-2'],
      ['blob:preview-3'],
      ['blob:preview-4'],
    ]);
    component.ngOnDestroy();
    expect(revoke.calls.mostRecent().args).toEqual(['blob:preview-5']);
    expect(revoke).toHaveBeenCalledTimes(5);
  });

  it('runs no checks while a rehearsal keeps the task locked, and runs them again once it lets go', async () => {
    const component = createComponent();
    setCounterCheck(component);
    previewBuilder.build.and.resolveTo(counterHtml());
    const runFramework = spyOn<any>((component as any).opaqueCheckRunner, 'runFramework').and.resolveTo([
      { name: 'Counter flow', passed: true },
    ]);
    const emitted: unknown[] = [];
    component.frameworkCheckRun.subscribe((event) => emitted.push(event));

    component.locked = true;
    expect(await component.runFrameworkChecks()).toEqual([]);
    expect(runFramework).not.toHaveBeenCalled();
    expect(emitted).toEqual([]);

    component.locked = false;
    expect((await component.runFrameworkChecks()).length).toBe(1);
    expect(runFramework).toHaveBeenCalledTimes(1);
    component.ngOnDestroy();
  });

  it('runs pilot framework checks and records bounded framework telemetry', async () => {
    const component = createComponent();
    setCounterCheck(component);
    previewBuilder.build.and.resolveTo(counterHtml());
    spyOn<any>((component as any).opaqueCheckRunner, 'runFramework').and.resolveTo([
      { name: 'Counter flow', passed: true },
    ]);

    const results = await component.runFrameworkChecks();

    expect(results.length).toBe(1);
    expect(results[0].passed).toBeTrue();
    expect(component.frameworkCheckResults()[0].passed).toBeTrue();
    expect(attemptInsights.recordRun).toHaveBeenCalledWith(jasmine.objectContaining({
      questionId: 'react-counter',
      lang: 'react',
      passCount: 1,
      totalCount: 1,
      firstFailName: '',
      errorLine: 'unknown-error',
      interviewMode: false,
      tags: ['react', 'state'],
    }));
    const record = attemptInsights.recordRun.calls.mostRecent().args[0] as any;
    expect(record.codeHash).toEqual(jasmine.any(String));
    expect(record.files).toBeUndefined();
    expect(record.code).toBeUndefined();
  });

  it('runs timed practice on the shared clock: each check run counts, and ending it sums the runs up', async () => {
    const sessions = new Map<string, any>();
    attemptInsights.getInterviewSession.and.callFake((id: string) => sessions.get(id) ?? null);
    attemptInsights.saveInterviewSession.and.callFake((session: any) => { sessions.set(session.questionId, session); });
    attemptInsights.clearInterviewSession.and.callFake((id: string) => { sessions.delete(id); });
    const component = createComponent();
    setCounterCheck(component);
    previewBuilder.build.and.resolveTo(counterHtml());
    spyOn<any>((component as any).opaqueCheckRunner, 'runFramework').and.resolveTo([
      { name: 'Counter flow', passed: true },
      { name: 'Reset clears the count', passed: false, error: '.value expected text "0" but found "1"' },
    ]);

    expect(component.showTimedPracticeSetup()).toBeTrue();
    component.onTimedPracticeMinutes('45');
    component.startTimedPractice();
    expect(component.timedPractice.active()).toBeTrue();
    expect(component.timedPractice.remainingLabel()).toBe('45:00 left');
    expect(component.showTimedPracticeSetup()).toBeFalse();

    await component.runFrameworkChecks();
    expect(sessions.get('react-counter')).toEqual(jasmine.objectContaining({ durationMin: 45, runs: 1, bestPassPct: 0.5 }));
    // Runs in timed practice are marked as such in the attempt history, as the JavaScript workspace marks them.
    expect(attemptInsights.recordRun).toHaveBeenCalledWith(jasmine.objectContaining({ interviewMode: true }));

    component.endTimedPractice();
    expect(component.timedPractice.active()).toBeFalse();
    expect(component.timedPractice.summary()).toEqual(jasmine.objectContaining({ runs: 1, bestPassPct: 50 }));
    expect(sessions.has('react-counter')).toBeFalse();
  });

  it('offers timed practice only where no other clock runs and the solution is put away, and resumes one after a reload', async () => {
    const component = createComponent();
    expect(component.showTimedPracticeSetup()).toBeTrue();
    const plain = { interviewMode: false, clockLabel: null, locked: false, timedPracticeHidden: false, solutionPanelOpen: false };
    for (const mode of [
      { interviewMode: true },
      { clockLabel: '34:00 left' },
      { locked: true },
      { timedPracticeHidden: true },
      { solutionPanelOpen: true },
    ]) {
      Object.assign(component, plain, mode);
      expect(component.showTimedPracticeSetup()).withContext(JSON.stringify(mode)).toBeFalse();
    }
    Object.assign(component, plain);
    component.viewingSolution.set(true);
    expect(component.showTimedPracticeSetup()).toBeFalse();

    const startedAt = Date.now() - 5 * 60_000;
    attemptInsights.getInterviewSession.and.returnValue({
      questionId: 'react-case', startedAt, durationMin: 15, runs: 2, bestPassPct: 0.5, updatedAt: startedAt,
    });
    const reloaded = createComponent();
    reloaded.storageKeyOverride = 'react-case';
    reloaded.ngOnChanges({ storageKeyOverride: new SimpleChange(null, 'react-case', true) });
    await flushMicrotasks();

    expect(reloaded.timedPractice.active()).toBeTrue();
    expect(reloaded.timedPracticeMinutes()).toBe(15);
    expect(reloaded.timedPractice.remainingLabel()).toBe('10:00 left');
    reloaded.ngOnDestroy();
  });

  it('can run interview checks without recording normal attempt insights', async () => {
    const component = createComponent();
    component.interviewMode = true;
    component.suppressAttemptRecording = true;
    component.disablePersistence = true;
    setCounterCheck(component);
    previewBuilder.build.and.resolveTo(counterHtml());
    spyOn<any>((component as any).opaqueCheckRunner, 'runFramework').and.resolveTo([
      { name: 'Counter flow', passed: true },
    ]);

    const results = await component.runFrameworkChecks();

    expect(results[0].passed).toBeTrue();
    expect(attemptInsights.recordRun).not.toHaveBeenCalled();
    expect(codeStore.saveFrameworkFileAsync).not.toHaveBeenCalled();
  });

  it('records failed framework checks with category and signature metadata', async () => {
    const component = createComponent();
    setCounterCheck(component);
    previewBuilder.build.and.resolveTo(counterHtml({ broken: true }));
    spyOn<any>((component as any).opaqueCheckRunner, 'runFramework').and.resolveTo([{
      name: 'Counter flow',
      passed: false,
      error: '.value expected text "1" but found "0"',
      failureKind: 'assertion',
    }]);

    const results = await component.runFrameworkChecks();

    expect(results[0].passed).toBeFalse();
    expect(results[0].error).toContain('expected text "1" but found "0"');
    const record = attemptInsights.recordRun.calls.mostRecent().args[0] as any;
    expect(record.lang).toBe('react');
    expect(record.passCount).toBe(0);
    expect(record.totalCount).toBe(1);
    expect(record.firstFailName).toBe('Counter flow');
    expect(record.signature).toContain('Counter flow');
    expect(record.errorCategory).toBeDefined();
  });

  it('records a failed framework attempt when preview render times out', async () => {
    const component = createComponent();
    setCounterCheck(component);
    (component as any).frameworkCheckReadyTimeoutMs = 5;
    previewBuilder.build.and.resolveTo('<!doctype html><html><body><div class="value">0</div></body></html>');
    spyOn<any>((component as any).opaqueCheckRunner, 'runFramework').and.resolveTo([{
      name: 'Counter flow',
      passed: false,
      error: 'Framework check sandbox timed out waiting for preview render readiness',
      failureKind: 'infrastructure-timeout',
    }]);

    const results = await component.runFrameworkChecks();

    expect(results[0].passed).toBeFalse();
    expect(results[0].error).toContain('timed out');
    const record = attemptInsights.recordRun.calls.mostRecent().args[0] as any;
    expect(record.lang).toBe('react');
    expect(record.errorCategory).toBe('timeout');
  });

  it('supports extended structured check steps and emits the run result', async () => {
    const component = createComponent();
    const emitted: any[] = [];
    component.question = {
      id: 'react-form-like',
      tags: ['react', 'forms'],
      frameworkTests: [
        {
          id: 'extended-dsl',
          name: 'Extended DSL',
          steps: [
            { type: 'expectCount', selector: '.item', count: 0 },
            { type: 'expectNoText', selector: 'body', text: 'Ada', match: 'contains' },
            { type: 'expectAttribute', selector: '.entry', attribute: 'aria-label', expected: 'Entry' },
            { type: 'setValue', selector: '.entry', value: 'Ada' },
            { type: 'expectValue', selector: '.entry', value: 'Ada' },
            { type: 'key', selector: '.entry', key: 'Enter' },
            { type: 'expectFocused', selector: '.entry' },
            { type: 'waitForCount', selector: '.item', count: 1 },
            { type: 'expectText', selector: '.item', text: 'Ada' },
            { type: 'expectClass', selector: '.item', className: 'active' },
            { type: 'mouseDown', selector: '.mouse-target' },
            { type: 'expectText', selector: '.interaction-state', text: 'mouse down' },
            { type: 'pointerDown', selector: '.pointer-target' },
            { type: 'expectText', selector: '.interaction-state', text: 'pointer down' },
            { type: 'wait', durationMs: 10 },
            { type: 'unmountPreview' },
            { type: 'expectNoPreviewLeaks' },
          ],
        },
      ],
    } as any;
    component.frameworkCheckRun.subscribe((event) => emitted.push(event));
    component.initFromQuestion();
    component.filesMap.set({ 'src/App.tsx': 'const marker = "hash-only";' });
    previewBuilder.build.and.resolveTo(`<!doctype html><html><body>
      <input class="entry" aria-label="Entry" />
      <button class="mouse-target" type="button">Mouse target</button>
      <button class="pointer-target" type="button">Pointer target</button>
      <div class="interaction-state"></div>
      <ul class="items"></ul>
      <script>
        const input = document.querySelector('.entry');
        const items = document.querySelector('.items');
        const state = document.querySelector('.interaction-state');
        document.querySelector('.mouse-target').addEventListener('mousedown', () => {
          state.textContent = 'mouse down';
        });
        document.querySelector('.pointer-target').addEventListener('pointerdown', () => {
          state.textContent = 'pointer down';
        });
        input.addEventListener('keydown', (event) => {
          if (event.key !== 'Enter' || !input.value.trim()) return;
          const li = document.createElement('li');
          li.className = 'item active';
          li.textContent = input.value.trim();
          items.appendChild(li);
        });
        window.__FA_UNMOUNT_PREVIEW = () => {};
        window.__FA_GET_PREVIEW_LEAKS = () => ({ timers: 0, documentListeners: 0 });
        setTimeout(() => window.__FA_NOTIFY_PREVIEW_READY && window.__FA_NOTIFY_PREVIEW_READY('test'), 0);
      </script>
    </body></html>`);

    const results = await component.runFrameworkChecks();

    expect(results[0].passed).toBeTrue();
    expect(emitted[0]).toEqual(jasmine.objectContaining({
      questionId: 'react-form-like',
      passed: true,
    }));
    expect(attemptInsights.recordRun).toHaveBeenCalledWith(jasmine.objectContaining({
      questionId: 'react-form-like',
      passCount: 1,
      totalCount: 1,
    }));
  }, 15_000);

  it('mounts a fresh scratch preview for each framework check', async () => {
    const component = createComponent();
    component.question = {
      id: 'react-isolated-checks',
      tags: ['react'],
      frameworkTests: [
        {
          id: 'mutates-dom',
          name: 'Mutates DOM',
          steps: [
            { type: 'click', selector: '.add' },
            { type: 'expectCount', selector: '.item', count: 1 },
          ],
        },
        {
          id: 'starts-clean',
          name: 'Starts clean',
          steps: [
            { type: 'expectCount', selector: '.item', count: 0 },
          ],
        },
      ],
    } as any;
    component.initFromQuestion();
    previewBuilder.build.and.resolveTo(`<!doctype html><html><body>
      <button class="add" type="button">Add</button>
      <ul class="items"></ul>
      <script>
        document.querySelector('.add').addEventListener('click', () => {
          const li = document.createElement('li');
          li.className = 'item';
          li.textContent = 'item';
          document.querySelector('.items').appendChild(li);
        });
        setTimeout(() => window.__FA_NOTIFY_PREVIEW_READY && window.__FA_NOTIFY_PREVIEW_READY('test'), 0);
      </script>
    </body></html>`);

    const results = await component.runFrameworkChecks();

    expect(results.map((result) => result.passed)).toEqual([true, true]);
  }, 15_000);
  describe('with a persistent preview host', () => {
    type Posted = { type: string; version: number; token: string; payload: unknown };
    let posted: Posted[];
    let frame: HTMLIFrameElement;
    let createUrl: jasmine.Spy;

    beforeEach(() => {
      posted = [];
      frame = {
        contentWindow: {
          location: { replace: jasmine.createSpy('replace') },
          postMessage: jasmine.createSpy('postMessage').and.callFake((message: Posted) => { posted.push(message); }),
        },
        onload: null,
        src: '',
      } as unknown as HTMLIFrameElement;
      previewBuilder.buildHostDocument.and.resolveTo('<!doctype html><html><head></head><body><div id="root"></div></body></html>');
      previewBuilder.buildRenderPayload.and.callFake(async (_tech: any, files: Record<string, string>) => ({ files }));
      let created = 0;
      createUrl = spyOn(URL, 'createObjectURL').and.callFake(() => `blob:document-${++created}`);
      spyOn(URL, 'revokeObjectURL').and.stub();
    });

    function persistent(component: CodingFrameworkPanelComponent): CodingFrameworkPanelComponent {
      (component as any).previewHostModes = { react: 'persistent', vue: 'reload', angular: 'reload' };
      component.previewFrame = { nativeElement: frame } as any;
      return component;
    }

    const renders = () => posted.filter((message) => message.type === 'FA_PREVIEW_RENDER');
    const hostId = (component: CodingFrameworkPanelComponent): string => (component as any).previewHost?.id;

    function fromHost(component: CodingFrameworkPanelComponent, data: Record<string, unknown>): void {
      (component as any).onPreviewMessage({ source: frame.contentWindow, data: { version: 3, ...data } });
    }

    function hostReady(component: CodingFrameworkPanelComponent): void {
      fromHost(component, { type: 'FA_PREVIEW_HOST_READY', hostId: hostId(component) });
    }

    function lifecycle(component: CodingFrameworkPanelComponent, token: string, state: string, error = ''): void {
      fromHost(component, { type: 'FA_PREVIEW_LIFECYCLE', token, state, error });
    }

    async function until(condition: () => boolean): Promise<void> {
      for (let i = 0; i < 100 && !condition(); i += 1) await new Promise((resolve) => setTimeout(resolve, 0));
      expect(condition()).withContext('condition never held').toBeTrue();
    }

    /** A host loaded, ready, and done with its first build. */
    async function hostWithFirstBuild(component: CodingFrameworkPanelComponent): Promise<Posted> {
      await component.rebuildFrameworkPreview(undefined, undefined, { freshDocument: true });
      hostReady(component);
      const first = renders()[0];
      lifecycle(component, first.token, 'render-ready');
      return first;
    }

    it('keeps the live preview of every framework in a persistent host', async () => {
      expect(PREVIEW_HOST_MODE).toEqual({ react: 'persistent', vue: 'persistent', angular: 'persistent' });
      const component = createComponent();
      (component as any).previewHostModes = PREVIEW_HOST_MODE;
      component.previewFrame = { nativeElement: frame } as any;

      for (const tech of ['angular', 'vue', 'react'] as const) {
        component.tech = tech as any;
        await component.rebuildFrameworkPreview();
        expect(previewBuilder.buildHostDocument).toHaveBeenCalledWith(tech);
      }

      expect(previewBuilder.buildHostDocument).toHaveBeenCalledTimes(3);
      expect(previewBuilder.build).not.toHaveBeenCalled();
      component.ngOnDestroy();
    });

    it('loads one host and sends it every build, each with a token of its own', async () => {
      const component = persistent(createComponent());

      await component.rebuildFrameworkPreview(undefined, undefined, { freshDocument: true });
      // Nothing is sent before the host says it is ready.
      expect(createUrl).toHaveBeenCalledTimes(1);
      expect(renders()).toEqual([]);
      expect(component.loadingPreview()).toBeTrue();

      hostReady(component);
      const first = renders()[0];
      expect(first).toEqual(jasmine.objectContaining({ type: 'FA_PREVIEW_RENDER', version: 3, payload: { files: component.filesMap() } }));
      lifecycle(component, first.token, 'render-ready');
      expect(component.loadingPreview()).toBeFalse();
      expect(component.previewFailure()).toBeNull();

      await component.rebuildFrameworkPreview();
      await component.rebuildFrameworkPreview();

      expect(createUrl).toHaveBeenCalledTimes(1);
      expect(previewBuilder.buildHostDocument).toHaveBeenCalledTimes(1);
      expect(previewBuilder.build).not.toHaveBeenCalled();
      expect(new Set(renders().map((render) => render.token)).size).toBe(3);
      component.ngOnDestroy();
    });

    it('ignores a report about a build that is no longer the latest', async () => {
      const component = persistent(createComponent());
      await hostWithFirstBuild(component);

      await component.rebuildFrameworkPreview();
      await component.rebuildFrameworkPreview();
      const [, older, newer] = renders();
      lifecycle(component, older.token, 'render-ready');
      expect(component.loadingPreview()).toBeTrue();

      lifecycle(component, newer.token, 'runtime-error', 'Cannot read properties of undefined');
      expect(component.loadingPreview()).toBeFalse();
      expect(component.previewFailure()).toEqual({
        kind: 'preview-runtime',
        message: 'Preview failed during render: Cannot read properties of undefined',
      });
      component.ngOnDestroy();
    });

    it('gives the same build to a new host when the host asks for one', async () => {
      const component = persistent(createComponent());
      const first = await hostWithFirstBuild(component);
      await component.rebuildFrameworkPreview();
      const second = renders()[1];

      lifecycle(component, second.token, 'needs-reload', 'The last build defined the custom element <x-a>');
      await until(() => createUrl.calls.count() === 2);
      expect(previewBuilder.buildHostDocument).toHaveBeenCalledTimes(2);
      expect(component.loadingPreview()).toBeTrue();

      hostReady(component);
      expect(renders().length).toBe(3);
      expect(renders()[2].token).toBe(second.token);
      expect(renders()[2].payload).toEqual(second.payload);
      lifecycle(component, second.token, 'render-ready');
      expect(component.loadingPreview()).toBeFalse();
      expect(component.previewFailure()).toBeNull();
      expect(first.token).not.toBe(second.token);
      component.ngOnDestroy();
    });

    it('tries a build that fails to boot once more in a new host, then reports it', async () => {
      const component = persistent(createComponent());
      await component.rebuildFrameworkPreview(undefined, undefined, { freshDocument: true });
      hostReady(component);
      const { token } = renders()[0];

      lifecycle(component, token, 'boot-error', 'The preview compiler could not start.');
      await until(() => createUrl.calls.count() === 2);
      hostReady(component);
      lifecycle(component, token, 'boot-error', 'The preview compiler could not start.');

      expect(component.loadingPreview()).toBeFalse();
      expect(component.previewFailure()).toEqual({
        kind: 'preview-boot',
        message: 'Preview failed to boot: The preview compiler could not start.',
      });
      expect(previewBuilder.buildHostDocument).toHaveBeenCalledTimes(2);
      component.ngOnDestroy();
    });

    it('starts each task in a new host and drops the reports of the last one', async () => {
      const component = persistent(createComponent());
      component.disablePersistence = true;
      component.starterFilesOverride = { 'src/App.tsx': 'export default function App() { return <div>Task</div>; }' };
      component.question = { id: 'react-first-task', tags: ['react'] } as any;
      component.initFromQuestion();
      await until(() => createUrl.calls.count() === 1);
      hostReady(component);
      await until(() => renders().length === 1);
      const firstTask = renders()[0];

      component.question = { id: 'react-second-task', tags: ['react'] } as any;
      component.initFromQuestion();
      await until(() => createUrl.calls.count() === 2);
      lifecycle(component, firstTask.token, 'render-ready');
      expect(component.loadingPreview()).toBeTrue();

      hostReady(component);
      await until(() => renders().length === 2);
      lifecycle(component, renders()[1].token, 'render-ready');
      expect(component.loadingPreview()).toBeFalse();
      expect(previewBuilder.buildHostDocument).toHaveBeenCalledTimes(2);
      component.ngOnDestroy();
    });

    it('loads a new host for the Rebuild button, and for a frame the code navigated away', async () => {
      const component = persistent(createComponent());
      await hostWithFirstBuild(component);

      await component.rebuildFreshPreview();
      expect(createUrl).toHaveBeenCalledTimes(2);
      expect(renders().length).toBe(1);
      hostReady(component);
      expect(renders().length).toBe(2);

      (frame.onload as unknown as () => void)();
      (frame.onload as unknown as () => void)();
      await component.rebuildFrameworkPreview();
      expect(createUrl).toHaveBeenCalledTimes(3);
      component.ngOnDestroy();
    });

    it('still renders a locked task\'s preview, as reload mode does; only its checks wait', async () => {
      const component = persistent(createComponent());
      component.locked = true;

      await hostWithFirstBuild(component);
      await component.rebuildFrameworkPreview();

      expect(renders().length).toBe(2);
      component.ngOnDestroy();
    });

    it('shows the console of the latest build only', async () => {
      const component = persistent(createComponent());
      await component.rebuildFrameworkPreview(undefined, undefined, { freshDocument: true });
      hostReady(component);
      const { token } = renders()[0];

      fromHost(component, { type: 'FA_PREVIEW_CONSOLE', token, level: 'warn', message: 'from this build' });
      fromHost(component, { type: 'FA_PREVIEW_CONSOLE', token: 'an-earlier-build', level: 'log', message: 'from an earlier build' });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

      expect(component.previewConsole().map(({ level, message }) => ({ level, message })))
        .toEqual([{ level: 'warn', message: 'from this build' }]);
      component.ngOnDestroy();
    });

    it('renders the solution preview in the same host', async () => {
      const component = persistent(createComponent());
      await hostWithFirstBuild(component);

      await component.openSolutionPreview();

      expect(renders().length).toBe(2);
      expect(renders()[1].payload).toEqual({ files: component.solutionFilesMap });
      expect(component.showingFrameworkSolutionPreview()).toBeTrue();
      expect(createUrl).toHaveBeenCalledTimes(1);
      component.ngOnDestroy();
    });

    it('reports the infrastructure timeout when a host never says it is ready', fakeAsync(() => {
      const component = persistent(createComponent());

      (component as any).renderInPreviewHost({ files: {} }, '<!doctype html><html><head></head><body></body></html>');
      tick(29_999);
      expect(component.loadingPreview()).toBeTrue();
      tick(1);

      expect(component.loadingPreview()).toBeFalse();
      expect(component.previewFailure()?.kind).toBe('infrastructure-timeout');
      expect(renders()).toEqual([]);
      component.ngOnDestroy();
    }));
  });

});

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function flushMicrotasks(count = 10): Promise<void> {
  for (let i = 0; i < count; i += 1) {
    await Promise.resolve();
  }
}

/** Waits for work that goes through IndexedDB. The suite's own time limit ends a wait that never comes true. */
async function until(condition: () => boolean): Promise<void> {
  while (!condition()) await new Promise((resolve) => setTimeout(resolve, 5));
}
