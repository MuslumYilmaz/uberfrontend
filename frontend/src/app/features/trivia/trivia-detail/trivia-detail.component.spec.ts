import { seoContentDateModified } from '../../../core/utils/seo-content-date.util';
import { SEED_STREAM_SENTENCES } from './rxjs-overlap-playground/rxjs-overlap-playground.content';
import { SEO_SUPPRESS_TOKEN } from '../../../core/services/seo-context';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, ReplaySubject } from 'rxjs';
import { ActivityService } from '../../../core/services/activity.service';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { AuthService } from '../../../core/services/auth.service';
import { BugReportService } from '../../../core/services/bug-report.service';
import { ExperimentService } from '../../../core/services/experiment.service';
import { GuestSaveService } from '../../../core/services/guest-save.service';
import { LifecyclePromptService } from '../../../core/services/lifecycle-prompt.service';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { QuestionService } from '../../../core/services/question.service';
import { SeoService } from '../../../core/services/seo.service';
import { TriviaIncidentService } from '../../../core/services/trivia-incident.service';
import { UserProgressService } from '../../../core/services/user-progress.service';
import { TriviaDetailComponent } from './trivia-detail.component';
import { PUBLIC_QUESTION_NAVIGATION } from '../../../generated/public-question-navigation';

describe('TriviaDetailComponent', () => {
  let routeData$: ReplaySubject<any>;
  let bugReport: jasmine.SpyObj<BugReportService>;
  let seo: jasmine.SpyObj<SeoService>;
  let progress: jasmine.SpyObj<UserProgressService>;
  let auth: jasmine.SpyObj<AuthService>;
  let activity: jasmine.SpyObj<ActivityService>;
  let analytics: jasmine.SpyObj<AnalyticsService>;
  let onboarding: jasmine.SpyObj<OnboardingService>;
  let triviaIncident: jasmine.SpyObj<TriviaIncidentService>;
  let originalPath = '';
  let originalHiddenDescriptor: PropertyDescriptor | undefined;

  const makeResolved = (access: 'free' | 'premium', extras: Record<string, any> = {}) => ({
    tech: 'javascript',
    kind: 'trivia',
    id: 'q1',
    list: [{
      id: 'q1',
      title: 'What is closure?',
      description: 'Closure keeps lexical scope.',
      answer: {
        blocks: [
          {
            type: 'text',
            text: 'Closure captures lexical scope so later callbacks can still read outer variables safely in asynchronous UI code.',
          },
          {
            type: 'text',
            text: 'Example: a click handler can increment a value from the outer factory function without re-reading global state.',
          },
        ],
      },
      importance: 3,
      difficulty: 'easy',
      type: 'trivia',
      technology: 'javascript',
      access,
      tags: ['closures', 'functions'],
      updatedAt: '2026-04-02',
      ...extras,
    }, {
      id: 'q2',
      title: 'What is event delegation?',
      description: 'Event delegation uses bubbling.',
      answer: {
        blocks: [
          {
            type: 'text',
            text: 'Event delegation attaches one listener high in the tree and handles matching descendants as events bubble upward.',
          },
          {
            type: 'text',
            text: 'Example: a todo list can use one listener on the list root instead of one listener per button.',
          },
        ],
      },
      importance: 3,
      difficulty: 'easy',
      type: 'trivia',
      technology: 'javascript',
      access,
      tags: ['closures', 'dom-events'],
      updatedAt: '2026-04-02',
    }],
    question: null,
  });

  const outputQuestionExtras = () => ({
    id: 'js-event-loop-nested-microtask-output',
    title: 'What does this nested microtask code output?',
    questionFormat: 'output',
    estimatedMinutes: 3,
    outputChallenge: {
      language: 'javascript',
      runtime: 'browser',
      responseType: 'single-choice',
      prompt: 'Choose the exact console output order.',
      code: [
        "console.log('A');",
        '',
        "setTimeout(() => console.log('B'), 0);",
        '',
        'Promise.resolve().then(() => {',
        "  console.log('C');",
        "  queueMicrotask(() => console.log('D'));",
        '});',
        '',
        "console.log('E');",
      ].join('\n'),
      options: [
        { id: 'timer-before-nested', lines: ['A', 'E', 'C', 'B', 'D'] },
        { id: 'nested-before-timer', lines: ['A', 'E', 'C', 'D', 'B'] },
        { id: 'timer-before-promise', lines: ['A', 'E', 'B', 'C', 'D'] },
      ],
      correctOptionId: 'nested-before-timer',
      explanation: 'Synchronous logs run first. The microtask queue drains before the timer task.',
    },
  });

  function toSummary(q: any) {
    return {
      id: q.id,
      title: q.title,
      type: q.type,
      technology: q.technology,
      access: q.access,
      difficulty: q.difficulty,
      tags: q.tags,
      importance: q.importance,
      companies: q.companies || [],
      description: undefined,
      shortDescription: undefined,
    };
  }

  function trackCalls(eventName: string) {
    return analytics.track.calls.allArgs().filter(([name]) => name === eventName);
  }

  function setDocumentHidden(value: boolean) {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => value,
    });
  }

  function resetTriviaAnalyticsState(component: any) {
    if (component.triviaVisibleIntervalId !== null) {
      window.clearInterval(component.triviaVisibleIntervalId);
      component.triviaVisibleIntervalId = null;
    }

    component.maxTriviaDepthPercent = 0;
    component.trackedTriviaDepths = new Set<number>();
    component.triviaReadEngagedTracked = false;
    component.visibleTriviaMs = 0;
  }

  function dispatchTrackedClick(anchor: HTMLAnchorElement) {
    anchor.addEventListener('click', (event) => event.preventDefault(), { once: true });
    anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  }

  function appendTrackedAnchor(container: Element, href: string, text: string) {
    const anchor = document.createElement('a');
    anchor.setAttribute('href', href);
    anchor.textContent = text;
    container.appendChild(anchor);
    return anchor;
  }

  beforeEach(async () => {
    routeData$ = new ReplaySubject<any>(1);
    bugReport = jasmine.createSpyObj<BugReportService>('BugReportService', ['open']);
    seo = jasmine.createSpyObj<SeoService>('SeoService', ['updateTags', 'buildCanonicalUrl']);
    progress = jasmine.createSpyObj<UserProgressService>('UserProgressService', [
      'isSolved',
      'markSolved',
      'markSolvedLocal',
      'setSolvedIds',
      'solvedIds',
    ]);
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['user', 'isLoggedIn', 'headers']);
    activity = jasmine.createSpyObj<ActivityService>('ActivityService', ['complete', 'uncomplete', 'isCompletionPending']);
    analytics = jasmine.createSpyObj<AnalyticsService>('AnalyticsService', ['track']);
    onboarding = jasmine.createSpyObj<OnboardingService>('OnboardingService', ['getProfile', 'markPending']);
    triviaIncident = jasmine.createSpyObj<TriviaIncidentService>('TriviaIncidentService', ['getIncident', 'answerIncident']);

    progress.isSolved.and.returnValue(false);
    progress.solvedIds.and.returnValue([]);
    progress.markSolved.and.resolveTo();
    progress.markSolvedLocal.and.stub();
    progress.setSolvedIds.and.stub();
    auth.user.and.returnValue(null);
    auth.isLoggedIn.and.returnValue(false);
    activity.complete.and.returnValue(of({ solvedQuestionIds: ['q1'], stats: {} } as any));
    activity.uncomplete.and.returnValue(of({ solvedQuestionIds: [], stats: {}, rollbackApplied: true } as any));
    activity.isCompletionPending.and.returnValue(false);
    onboarding.getProfile.and.returnValue(null);
    triviaIncident.getIncident.and.returnValue(of(null));
    triviaIncident.answerIncident.and.returnValue(of({
      questionId: 'q1',
      tech: 'javascript' as any,
      correct: false,
      feedback: 'Not quite.',
      rereadRecommended: true,
    }));
    seo.buildCanonicalUrl.and.callFake((value: string) => {
      const raw = String(value || '').trim();
      if (!raw) return 'https://frontendatlas.com/';
      if (/^https?:\/\//i.test(raw)) return raw;
      return raw.startsWith('/')
        ? `https://frontendatlas.com${raw}`
        : `https://frontendatlas.com/${raw}`;
    });
    originalPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    originalHiddenDescriptor = Object.getOwnPropertyDescriptor(document, 'hidden');
    window.history.pushState({}, '', '/javascript/trivia/q1');

    await TestBed.configureTestingModule({
      imports: [TriviaDetailComponent, RouterTestingModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: routeData$.asObservable(),
            parent: { paramMap: of(convertToParamMap({ tech: 'javascript' })) },
            paramMap: of(convertToParamMap({ id: 'q1' })),
          },
        },
        { provide: QuestionService, useValue: { loadQuestions: () => of([]) } },
        { provide: SeoService, useValue: seo },
        { provide: UserProgressService, useValue: progress },
        { provide: AuthService, useValue: auth },
        { provide: ActivityService, useValue: activity },
        { provide: AnalyticsService, useValue: analytics },
        { provide: BugReportService, useValue: bugReport },
        { provide: ExperimentService, useValue: { variant: () => 'control', expose: () => { } } },
        { provide: OnboardingService, useValue: onboarding },
        { provide: TriviaIncidentService, useValue: triviaIncident },
        {
          provide: LifecyclePromptService,
          useValue: {
            thresholdFor: () => 10,
            nextMilestone: () => null,
            markShown: () => { },
            markDismissed: () => { },
            markAccepted: () => { },
          },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    sessionStorage.removeItem('fa:trivia:lab-complete:js_event_loop_75s_v1');
    sessionStorage.removeItem('fa:trivia:lab-complete:angular_change_detection_visualizer');
    sessionStorage.removeItem('fa:trivia:lab-complete:rxjs_overlap_playground');
    window.history.pushState({}, '', originalPath || '/');
    if (originalHiddenDescriptor) {
      Object.defineProperty(document, 'hidden', originalHiddenDescriptor);
    }
  });

  async function createLoadedFixture(access: 'free' | 'premium' = 'free', extras: Record<string, any> = {}) {
    const resolved = makeResolved(access, extras);
    const currentQuestion = resolved.list[0];
    routeData$.next({
      questionDetail: {
        ...resolved,
        id: currentQuestion.id,
        question: currentQuestion,
      },
    });
    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  function expectCommonTriviaSchema(payload = seo.updateTags.calls.mostRecent().args[0] as any) {
    const graph = Array.isArray(payload?.jsonLd) ? payload.jsonLd : [];
    const typeNames = graph.map((node: any) => node?.['@type']);
    const breadcrumb = graph.find((node: any) => node?.['@type'] === 'BreadcrumbList');
    const article = graph.find((node: any) => node?.['@type'] === 'Article');

    expect(typeNames).toEqual(['BreadcrumbList', 'Article']);
    expect(typeNames).not.toContain('TechArticle');
    expect(typeNames).not.toContain('Question');
    expect(typeNames).not.toContain('FAQPage');
    expect(typeNames).not.toContain('QAPage');
    expect(breadcrumb).toBeTruthy();
    expect(article).toBeTruthy();
    expect(article?.citation).toBeUndefined();
    expect(article?.hasPart).toBeUndefined();

    return { graph, breadcrumb, article };
  }

  it('demotes the question title to h2 when SEO is suppressed for an embedded preview', async () => {
    TestBed.overrideProvider(SEO_SUPPRESS_TOKEN, { useValue: true });
    const fixture = await createLoadedFixture('free');
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('h1')).toBeNull();
    expect(host.querySelector('h2.title .title__question')?.textContent?.trim()).toBeTruthy();
  });

  it('shows report issue button on unlocked trivia detail', async () => {
    routeData$.next({ questionDetail: makeResolved('free') });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const reportButton = fixture.nativeElement.querySelector('.report-issue-btn') as HTMLButtonElement | null;
    expect(reportButton).toBeTruthy();
    expect(reportButton?.textContent || '').toContain('Report issue');
  });

  it('renders a question-led H1 intent label without changing meta title or description', async () => {
    const fixture = await createLoadedFixture('free', {
      seo: {
        title: 'JavaScript Closure Interview SEO Title',
        description: 'Practice explaining JavaScript closures in interviews without losing the original question title.',
      },
    });

    const h1 = fixture.nativeElement.querySelector('h1.title') as HTMLElement | null;
    expect(h1?.querySelector('.title__question')?.textContent?.trim()).toBe('What is closure?');
    expect(h1?.textContent?.trim()).toBe('What is closure?');
    expect(h1?.querySelector('.title__intent')).toBeNull();
    expect(fixture.nativeElement.querySelector('.title-copy > .title__intent')?.textContent?.trim()).toBe(
      'Frontend interview practice question',
    );

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    expect(payload.title).toBe('JavaScript Closure Interview SEO Title');
    expect(payload.description).toBe(
      'Practice explaining JavaScript closures in interviews without losing the original question title.',
    );

    const { article } = expectCommonTriviaSchema(payload);

    expect(article?.headline).toBe('What is closure? - Frontend interview practice question');
    expect(article?.isAccessibleForFree).toBeTrue();
    expect(payload.robots).toBeUndefined();
  });

  it('marks premium trivia content noindex without accepted-answer schema, even for premium users', async () => {
    auth.user.and.returnValue({ accessTier: 'premium' } as any);

    await createLoadedFixture('premium', {
      id: 'js-async-race-conditions',
      title: 'Fix stale UI from async race conditions',
    });

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);

    expect(payload.robots).toBe('noindex,follow');
    expect(payload.canonical).toBe('https://frontendatlas.com/javascript/trivia/js-async-race-conditions');
    expect(article?.isAccessibleForFree).toBeFalse();
  });

  it('keeps internal company tags out of trivia metadata and structured-data keywords', async () => {
    await createLoadedFixture('free', {
      companies: ['google'],
      companyTags: ['meta'],
    });

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);

    expect(payload.keywords).toContain('closures');
    expect(payload.keywords).not.toContain('google');
    expect(payload.keywords).not.toContain('meta');
    expect(article?.keywords).toBeUndefined();
    expect(String(article?.keywords || '')).not.toContain('google');
    expect(String(article?.keywords || '')).not.toContain('meta');
  });

  it('uses a question-level H1 intent label while preserving the shared Article headline contract', async () => {
    const fixture = await createLoadedFixture('free', {
      seo: {
        title: 'Angular HttpClient unsubscribe: 5 cancellation gotchas',
        description:
          'Yes—unsubscribing aborts an in-flight Angular HttpClient request. Compare switchMap, takeUntil, AsyncPipe, mergeMap, and stale-response handling.',
        h1IntentLabel: 'Debugging interview answer',
      },
    });

    const h1 = fixture.nativeElement.querySelector('h1.title') as HTMLElement | null;
    expect(h1?.querySelector('.title__question')?.textContent?.trim()).toBe('What is closure?');
    expect(h1?.textContent?.trim()).toBe('What is closure?');
    expect(h1?.querySelector('.title__intent')).toBeNull();
    expect(fixture.nativeElement.querySelector('.title-copy > .title__intent')?.textContent?.trim()).toBe(
      'Debugging interview answer',
    );

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);

    expect(article?.headline).toBe('What is closure? - Frontend interview practice question');
  });

  it('keeps the interview-practice label alongside a question-level SEO H1 override', async () => {
    const fixture = await createLoadedFixture('free', {
      seo: {
        title: 'React Return null vs undefined: React 18+ Explained',
        description:
          'Compare null and undefined returns in React 18+, see what changed since React 17, and catch accidental missing returns with TypeScript and lint rules.',
        h1: 'Can React Components Return undefined? React 18 vs null',
      },
    });

    const h1 = fixture.nativeElement.querySelector('h1.title') as HTMLElement | null;
    expect(h1?.querySelector('.title__question')?.textContent?.trim()).toBe(
      'Can React Components Return undefined? React 18 vs null',
    );
    expect(h1?.textContent?.trim()).toBe(
      'Can React Components Return undefined? React 18 vs null',
    );
    expect(h1?.querySelector('.title__intent')).toBeNull();
    expect(fixture.nativeElement.querySelector('.title-copy > .title__intent')?.textContent?.trim()).toBe(
      'Frontend interview practice question',
    );

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);

    expect(article?.headline).toBe(
      'Can React Components Return undefined? React 18 vs null - Frontend interview practice question',
    );
  });

  it('renders article body card headings as H2 and markdown answer headings as H3', async () => {
    const fixture = await createLoadedFixture('free', {
      answer: {
        blocks: [
          {
            type: 'text',
            text: '## Quick answer\n\nUse this return-value map to debug empty UI: return null for intentional no UI, fix undefined as a missing return, avoid numeric && leaks, use fragments when you need no wrapper, and test absent DOM explicitly.',
          },
          {
            type: 'text',
            text: '## Return value map\n\nReact accepts several ReactNode shapes.',
          },
          {
            type: 'text',
            text: '## Return null or skip rendering the child?\n\nParent conditionals unmount; child null returns keep the decision inside the child.',
          },
          {
            type: 'text',
            text: '## Does return null unmount the component?\n\nNo, not when the parent still renders that component.',
          },
          {
            type: 'text',
            text: '## Component return vs JSX child\n\nComponent returns and JSX child holes have different intent.',
          },
          {
            type: 'text',
            text: '## Testable proof\n\nAssert absent DOM for intentional no-UI states.',
          },
          {
            type: 'text',
            text: '## FrontendAtlas review note\n\nThis answer is written for interview debugging.',
          },
          {
            type: 'text',
            text: '<strong>Still so complicated?</strong><br><br>Focus on whether the empty output is intentional or accidental.',
          },
          {
            type: 'text',
            text: '<strong>Summary</strong><br><br>Use null for no UI and fix undefined returns.',
          },
        ],
      },
    });

    const h2Text = Array.from(fixture.nativeElement.querySelectorAll('h2.card-head'))
      .map((node: any) => String(node.textContent || '').trim());
    expect(h2Text).toContain('Interview focus');
    expect(h2Text).toContain('Interview quick answer');
    expect(h2Text).toContain('Full interview answer');
    expect(h2Text).toContain('Still so complicated?');
    expect(h2Text).toContain('Summary');

    const h3Text = Array.from(fixture.nativeElement.querySelectorAll('.blocks h3.md-h3'))
      .map((node: any) => String(node.textContent || '').trim());
    expect(h3Text).toContain('Quick answer');
    expect(h3Text).toContain('Return value map');
    expect(h3Text).toContain('Return null or skip rendering the child?');
    expect(h3Text).toContain('Does return null unmount the component?');
    expect(h3Text).toContain('Component return vs JSX child');
    expect(h3Text).not.toContain('Further reading');
    expect(h3Text).toContain('Testable proof');
    expect(h3Text).toContain('FrontendAtlas review note');
    expect(fixture.nativeElement.textContent || '').toContain('Use this return-value map to debug empty UI');
  });

  describe('markdown answers', () => {
    let md: (src: string) => string;
    let mdCell: (src: string) => string;

    beforeEach(async () => {
      const fixture = await createLoadedFixture();
      md = (src) => fixture.componentInstance.md(src);
      mdCell = (src) => fixture.componentInstance.mdCell(src);
    });

    it('keeps a tag named inside inline code as visible text instead of rendering it', () => {
      expect(md('Examples include <code>&lt;span&gt;</code>, <code>&lt;em&gt;</code>, and <code>&lt;strong&gt;</code>.'))
        .toBe('<p>Examples include <code>&lt;span&gt;</code>, <code>&lt;em&gt;</code>, and <code>&lt;strong&gt;</code>.</p>');
      expect(md('Keep `<h1>` single and `**bold**` literal.'))
        .toBe('<p>Keep <code class="inline-code">&lt;h1&gt;</code> single and <code class="inline-code">**bold**</code> literal.</p>');
    });

    it('shows code inside code instead of the name it keeps for it', () => {
      expect(md('Example: `<code>&lt;img alt=""&gt;</code>`'))
        .toBe('<p>Example: <code class="inline-code"><code>&lt;img alt=""&gt;</code></code></p>');
    });

    it('treats <br> before a word as a line break and a named <br> as text', () => {
      expect(md('<strong>Model</strong><br><br>For a typical run')).toBe('<p><strong>Model</strong><br><br>For a typical run</p>');
      expect(md('Use the <br> tag sparingly')).toBe('<p>Use the <code class="inline-code">&lt;br&gt;</code> tag sparingly</p>');
    });

    it('needs a space after # for a heading, so a selector at the start of a line stays text', () => {
      expect(md('# Cascade')).toBe('<h2 class="md-h md-h2">Cascade</h2>');
      expect(md('#header wins here')).toBe('<p>#header wins here</p>');
    });

    it('keeps a table cell one value: no heading or list from its first characters, no heading tags', () => {
      expect(mdCell('#header')).toBe('<p>#header</p>');
      expect(mdCell('* or inherited styles')).toBe('<p>* or inherited styles</p>');
      expect(mdCell('1. Reproduce')).toBe('<p>1. Reproduce</p>');
      expect(mdCell('1. One<br>2. Two')).toBe('<p>1. One<br>2. Two</p>');
      expect(mdCell('<h1>Hello</h1>')).not.toContain('<h1');
    });
  });

  it('renders quick answer before interview focus and practice frame', async () => {
    const fixture = await createLoadedFixture('free');
    const root = fixture.nativeElement as HTMLElement;
    const titleBlock = root.querySelector('.title-block') as HTMLElement | null;
    const practiceFrame = root.querySelector('[data-testid="trivia-practice-frame"]') as HTMLElement | null;
    const heads = Array.from(root.querySelectorAll('h2.card-head')) as HTMLElement[];
    const quickHead = heads.find((head) => head.textContent?.trim() === 'Interview quick answer') ?? null;
    const focusHead = heads.find((head) => head.textContent?.trim() === 'Interview focus') ?? null;
    const fullHead = heads.find((head) => head.textContent?.trim() === 'Full interview answer') ?? null;
    const isBefore = (left: Element | null, right: Element | null) =>
      Boolean(left && right && (left.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING));

    expect(isBefore(titleBlock, quickHead)).toBeTrue();
    expect(isBefore(quickHead, focusHead)).toBeTrue();
    expect(isBefore(focusHead, practiceFrame)).toBeTrue();
    expect(isBefore(practiceFrame, fullHead)).toBeTrue();
  });

  it('renders the React stale-closure practice block before case files and uses the common schema', async () => {
    const expectedTitle = 'React Stale Closures: 6 PRs, Which Fix Is Right?';
    const expectedH1 = 'React Stale Closure Case Files: Diagnose Six Pull Requests';
    const expectedDescription =
      'Review six React pull requests: four stale closures, one intentional snapshot, and one async race. Predict the failure and reveal the minimal safe diff.';
    const expectedFragments = [
      'pr-interval-counter',
      'pr-chat-theme',
      'pr-escape-listener',
      'pr-debounced-autosave',
      'pr-export-snapshot',
      'pr-search-ordering',
    ];
    const resolved: any = makeResolved('free', {
      id: 'react-stale-state-closures',
      title: 'Why does React sometimes show stale state in closures? How do you fix it?',
      technology: 'react',
      description:
        'A stale closure is a bug only when a callback contract requires a newer render value.',
      seo: {
        title: expectedTitle,
        h1: expectedH1,
        description: expectedDescription,
      },
      publishedAt: '2026-01-25',
      updatedAt: '2026-08-03',
      answer: {
        blocks: [
          {
            type: 'text',
            text: '## Diagnosis table\n\nCompare the six callback contracts.',
          },
          {
            type: 'text',
            text: '## Source check\n\nUse the official React references.',
          },
        ],
      },
    });
    resolved.tech = 'react';
    const currentQuestion = resolved.list[0];
    routeData$.next({
      questionDetail: {
        ...resolved,
        id: currentQuestion.id,
        question: currentQuestion,
      },
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const h1s = Array.from(root.querySelectorAll('h1')) as HTMLElement[];
    const heads = Array.from(root.querySelectorAll('h2.card-head')) as HTMLElement[];
    const directHead = heads.find((head) => head.textContent?.trim() === 'React stale closures: direct answer') ?? null;
    const fullHead = heads.find((head) => head.textContent?.trim() === 'Diagnosis table and production review') ?? null;
    const focusHead = heads.find((head) => head.textContent?.trim() === 'Interview focus') ?? null;
    const caseFiles = root.querySelector('[data-testid="react-stale-closure-case-files"]') as HTMLElement | null;
    const practiceFrame = root.querySelector('[data-testid="trivia-practice-frame"]') as HTMLElement | null;
    const prepEntry = root.querySelector('[data-testid="trivia-prep-entry"]') as HTMLElement | null;
    const isBefore = (left: Element | null, right: Element | null) =>
      Boolean(left && right && (left.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING));

    expect(h1s.length).toBe(1);
    expect(h1s[0]?.textContent?.trim()).toBe(expectedH1);
    expect(root.querySelector('.title-copy > .title__intent')?.textContent?.trim()).toBe(
      'Frontend interview practice question',
    );
    expect(directHead).toBeTruthy();
    expect(caseFiles).toBeTruthy();
    expect(fullHead).toBeTruthy();
    expect(focusHead).toBeTruthy();
    expect(practiceFrame).toBeTruthy();
    expect(prepEntry).toBeTruthy();
    expect(isBefore(directHead, focusHead)).toBeTrue();
    expect(isBefore(focusHead, practiceFrame)).toBeTrue();
    expect(isBefore(practiceFrame, caseFiles)).toBeTrue();
    expect(isBefore(caseFiles, fullHead)).toBeTrue();
    expect(isBefore(fullHead, prepEntry)).toBeTrue();
    expect(root.textContent || '').not.toContain('Source check');
    expect(root.textContent || '').not.toContain('official React references');
    expect(root.textContent).toContain(
      'These are representative FrontendAtlas code-review scenarios, not real pull requests or leaked interview material.',
    );
    const renderedCaseFiles = Array.from(caseFiles?.querySelectorAll('details.case-file') || []);
    expect(renderedCaseFiles.length).toBe(6);
    expect((renderedCaseFiles[0] as HTMLDetailsElement | undefined)?.open).toBeTrue();
    expect(renderedCaseFiles.map((element) => element.id)).toEqual(expectedFragments);

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { breadcrumb, article } = expectCommonTriviaSchema(payload);

    expect(payload.title).toBe(expectedTitle);
    expect(payload.description).toBe(expectedDescription);
    expect(payload.canonical).toBe('https://frontendatlas.com/react/trivia/react-stale-state-closures');
    expect(payload.robots).toBeUndefined();
    expect(breadcrumb?.itemListElement?.[2]?.item).toBe(payload.canonical);
    expect(article?.headline).toBe(`${expectedH1} - Frontend interview practice question`);
    expect(article?.datePublished).toBe('2026-01-25T00:00:00.000Z');
    expect(article?.dateModified).toBe(seoContentDateModified(article.url));
  });

  it('renders Angular HttpClient interview practice before the lab with the common schema', async () => {
    const expectedTitle = 'Does Angular HttpClient Unsubscribe Cancel Requests?';
    const expectedH1 = 'Angular HttpClient Cancellation: Debug, Test, and Prevent Stale UI';
    const expectedDescription =
      'Test when unsubscribe cancels Angular HTTP requests, why server work may continue, and how six runnable tests expose stale UI bugs.';
    const question: any = {
      id: 'angular-http-what-actually-cancels-request',
      title: 'Does Angular HttpClient unsubscribe cancel requests?',
      description:
        'Unsubscribing from an active HttpClient Observable tears down the subscription and aborts the client request. That does not prove server work stopped or stale UI is impossible. The lab below shows how to verify each layer.',
      answer: {
        blocks: [
          {
            type: 'text',
            text: '## Four-layer cancellation model\n\nSeparate RxJS teardown, browser transport, UI ownership, and server work.',
          },
          {
            type: 'text',
            text: '## Source check\n\nCompare the behavior with the Angular HTTP and testing guides.',
          },
          {
            type: 'code',
            language: 'typescript',
            code: [
              'HttpTestingController;',
              'provideHttpClientTesting();',
              "it('manual unsubscribe', () => {});",
              "it('switchMap', () => {});",
              "it('mergeMap', () => {});",
              "it('takeUntilDestroyed', () => {});",
              "it('AsyncPipe', () => {});",
              "it('shareReplay', () => {});",
            ].join('\n'),
          },
        ],
      },
      importance: 5,
      difficulty: 'intermediate',
      type: 'trivia',
      technology: 'angular',
      access: 'free',
      tags: ['angular', 'rxjs', 'http', 'cancellation'],
      publishedAt: '2026-01-25',
      updatedAt: '2026-08-03',
      seo: {
        title: expectedTitle,
        h1: expectedH1,
        description: expectedDescription,
      },
      interviewFocus: {
        summary: 'Prove which layer stopped instead of repeating that unsubscribe cancels.',
        tests: ['RxJS teardown ownership', 'transport evidence', 'stale UI prevention'],
      },
    };

    routeData$.next({
      questionDetail: {
        tech: 'angular',
        kind: 'trivia',
        id: question.id,
        list: [question],
        listSummaries: [toSummary(question)],
        question,
      },
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const h1s = Array.from(root.querySelectorAll('h1')) as HTMLElement[];
    const heads = Array.from(root.querySelectorAll('h2.card-head')) as HTMLElement[];
    const quickHead = heads.find((head) => head.textContent?.trim() === '15-second answer') ?? null;
    const fullHead = heads.find((head) =>
      head.textContent?.trim() === 'Cancellation patterns, proof, and production rules') ?? null;
    const focusHead = heads.find((head) => head.textContent?.trim() === 'Interview focus') ?? null;
    const lab = root.querySelector('[data-testid="angular-http-cancellation-lab"]') as HTMLElement | null;
    const isBefore = (left: Element | null, right: Element | null) =>
      Boolean(left && right && (left.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING));

    expect(h1s.length).toBe(1);
    expect(h1s[0]?.textContent?.trim()).toBe(expectedH1);
    expect(root.querySelector('.title-copy > .title__intent')?.textContent?.trim()).toBe(
      'Frontend interview practice question',
    );
    expect(quickHead).toBeTruthy();
    expect(quickHead?.parentElement?.textContent).toContain(
      'That does not prove server work stopped or stale UI is impossible.',
    );
    expect(lab).toBeTruthy();
    expect(fullHead).toBeTruthy();
    expect(focusHead).toBeTruthy();
    const practiceFrame = root.querySelector('[data-testid="trivia-practice-frame"]') as HTMLElement | null;
    expect(practiceFrame).toBeTruthy();
    expect(isBefore(quickHead, focusHead)).toBeTrue();
    expect(isBefore(focusHead, practiceFrame)).toBeTrue();
    expect(isBefore(practiceFrame, lab)).toBeTrue();
    expect(isBefore(lab, fullHead)).toBeTrue();
    expect(fixture.componentInstance.angularHttpCancellationTestSuite().match(/\bit\(/g)?.length).toBe(6);
    expect(
      (lab?.querySelector('[data-testid="angular-http-cancellation-copy-suite"]') as HTMLButtonElement)
        ?.disabled,
    ).toBeFalse();
    expect(root.querySelector('[data-testid="trivia-prep-entry"]')).toBeNull();
    expect(root.querySelector('[data-trivia-link-zone="similar"]')).toBeNull();
    expect(Array.from(root.querySelectorAll('h2.card-head, .card-head')).some((node) =>
      node.textContent?.trim() === 'Guides')).toBeFalse();
    expect(root.textContent || '').not.toContain('Source check');
    expect(root.textContent || '').not.toContain('Angular HTTP and testing guides');

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);

    expect(payload.title).toBe(expectedTitle);
    expect(payload.description).toBe(expectedDescription);
    expect(payload.canonical).toBe(
      'https://frontendatlas.com/angular/trivia/angular-http-what-actually-cancels-request',
    );
    expect(payload.robots).toBeUndefined();
    expect(article?.headline).toBe(`${expectedH1} - Frontend interview practice question`);
    expect(article?.datePublished).toBe('2026-01-25T00:00:00.000Z');
    expect(article?.dateModified).toBe(seoContentDateModified(article.url));
  });

  it('does not render the Angular HttpClient cancellation lab for generic trivia', async () => {
    const fixture = await createLoadedFixture('free');

    expect(
      fixture.nativeElement.querySelector('[data-testid="angular-http-cancellation-lab"]'),
    ).toBeNull();
    expect(
      fixture.nativeElement.querySelector('[data-testid="react-stale-closure-case-files"]'),
    ).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-testid="trivia-practice-frame"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[data-testid="trivia-prep-entry"]')).toBeTruthy();
  });

  it('adds mobile stacked-table labels to wide answer tables', async () => {
    const fixture = await createLoadedFixture('free', {
      answer: {
        blocks: [
          {
            type: 'list',
            columns: ['Operator', 'What it checks', 'Coercion', 'Example'],
            rows: [
              ['<code>==</code>', 'Value after conversion', 'Yes', "<code>'5' == 5</code>"],
            ],
          },
        ],
      },
    });

    const table = fixture.nativeElement.querySelector('table.table') as HTMLTableElement | null;
    const cells = Array.from(fixture.nativeElement.querySelectorAll('table.table tbody td')) as HTMLTableCellElement[];

    expect(table?.classList.contains('table--stacked-mobile')).toBeTrue();
    expect(cells.map((cell) => cell.getAttribute('data-label'))).toEqual([
      'Operator',
      'What it checks',
      'Coercion',
      'Example',
    ]);
  });

  it('renders equality answer section headings as H3', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'js-equality-vs-strict-equality',
      title: 'What is the difference between == and === in JavaScript?',
      technology: 'javascript',
      tags: ['operators', 'comparison', 'types', 'javascript'],
      answer: {
        blocks: [
          { type: 'text', text: '## Core idea\n\nUse === by default.' },
          { type: 'text', text: '## Loose equality\n\nLoose equality can coerce operands.' },
          { type: 'text', text: '## How == decides\n\nLoose equality follows a decision order.' },
          { type: 'text', text: '## Strict equality\n\nStrict equality does not coerce operands.' },
          { type: 'text', text: '## Beyond ===: Object.is and SameValueZero\n\nOther equality models matter for NaN and collections.' },
          { type: 'text', text: '## Pitfalls\n\nWatch nullish values, NaN, and references.' },
          { type: 'text', text: '## Practical rule\n\nConvert boundary values explicitly.' },
          { type: 'text', text: '## FrontendAtlas review note\n\nBoundary coercion is reviewed as a debugging rule.' },
          { type: 'text', text: '## Equality predictor\n\nCompare edge cases across equality models.' },
        ],
      },
    });

    const h3Text = Array.from(fixture.nativeElement.querySelectorAll('.blocks h3.md-h3'))
      .map((node: any) => String(node.textContent || '').trim());
    expect(h3Text).toContain('Core idea');
    expect(h3Text).toContain('Loose equality');
    expect(h3Text).toContain('How == decides');
    expect(h3Text).toContain('Strict equality');
    expect(h3Text).toContain('Beyond ===: Object.is and SameValueZero');
    expect(h3Text).toContain('Pitfalls');
    expect(h3Text).toContain('Practical rule');
    expect(h3Text).not.toContain('Source check');
    expect(h3Text).toContain('FrontendAtlas review note');
    expect(h3Text).toContain('Equality predictor');
  });

  it('keeps reference-only source blocks and their links out of the rendered DOM', async () => {
    const fixture = await createLoadedFixture('free', {
      answer: {
        blocks: [
          {
            type: 'text',
            text:
              '## Source check\n\nRead [MDN Equality](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality).',
          },
        ],
      },
    });

    const root = fixture.nativeElement as HTMLElement;
    const link = root.querySelector(
      '.blocks a[href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality"]'
    ) as HTMLAnchorElement | null;

    expect(root.querySelector('.source-check')).toBeNull();
    expect(link).toBeNull();
    expect(root.textContent || '').not.toContain('Source check');
    expect(root.textContent || '').not.toContain('MDN Equality');
  });

  it('renders safe raw html anchors as links without exposing literal anchor text', async () => {
    const fixture = await createLoadedFixture('free', {
      answer: {
        blocks: [
          {
            type: 'text',
            text:
              '## Testable proof\n\nIn Angular tests, use <a href="https://angular.dev/api/common/http/testing/TestRequest" target="_blank" rel="noopener"><code>TestRequest.cancelled</code></a> as the proof point.',
          },
        ],
      },
    });

    const root = fixture.nativeElement as HTMLElement;
    const link = root.querySelector(
      '.blocks a[href="https://angular.dev/api/common/http/testing/TestRequest"]'
    ) as HTMLAnchorElement | null;

    expect(link).toBeTruthy();
    expect(link?.textContent?.trim()).toBe('TestRequest.cancelled');
    expect(link?.querySelector('code')?.textContent?.trim()).toBe('TestRequest.cancelled');
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel') || '').toContain('noopener');
    expect(link?.getAttribute('rel') || '').toContain('noreferrer');
    expect(root.querySelector('.blocks')?.textContent || '').not.toContain('<a href=');
  });

  it('keeps anchor markup inside code literal instead of creating a crawlable link', async () => {
    const href = 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality';
    const fixture = await createLoadedFixture('free', {
      answer: {
        blocks: [
          {
            type: 'text',
            text: `## Code review\n\nUse <code><a href="${href}">MDN Equality</a></code> only as a string example.`,
          },
        ],
      },
    });

    const root = fixture.nativeElement as HTMLElement;
    const code = root.querySelector('.blocks code') as HTMLElement | null;

    expect(code).toBeTruthy();
    expect(code?.querySelector('a')).toBeNull();
    expect(root.querySelector(`.blocks a[href="${href}"]`)).toBeNull();
    expect(code?.textContent || '').toContain('<a href=');
    expect(code?.textContent || '').toContain('MDN Equality');
  });

  it('keeps unsafe raw html anchors escaped instead of making them clickable', async () => {
    const fixture = await createLoadedFixture('free', {
      answer: {
        blocks: [
          {
            type: 'text',
            text:
              '## Unsafe source\n\nDo not render <a href="javascript:alert(1)" target="_blank" rel="noopener">unsafe docs</a> as a link.',
          },
        ],
      },
    });

    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('.blocks a[href^="javascript:"]')).toBeNull();
    expect(root.querySelector('.blocks')?.textContent || '').toContain('<a href="javascript:alert(1)"');
  });

  it('keeps consecutive markdown list items in one list so ordered numbering continues', async () => {
    const fixture = await createLoadedFixture('free', {
      answer: {
        blocks: [
          {
            type: 'text',
            text:
              'Each loop turn:\n1. Run the current task.\n2. Drain microtasks.\n3. Render if needed.\n\nWatch for:\n- Long tasks\n- Starved rendering',
          },
        ],
      },
    });

    const root = fixture.nativeElement as HTMLElement;
    const orderedLists = Array.from(root.querySelectorAll('.blocks ol.md-ol'));
    const unorderedLists = Array.from(root.querySelectorAll('.blocks ul.md-ul'));

    expect(orderedLists.length).toBe(1);
    expect(Array.from(orderedLists[0].querySelectorAll('li')).map((li) => li.textContent?.trim())).toEqual([
      'Run the current task.',
      'Drain microtasks.',
      'Render if needed.',
    ]);
    expect(unorderedLists.length).toBe(1);
    expect(unorderedLists[0].querySelectorAll('li').length).toBe(2);
  });

  it('renders async race answer section headings as H3', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'js-async-race-conditions',
      title: 'Async Race Conditions and Stale UI Updates',
      description:
        'Async race conditions happen when an older request or async task resolves after a newer one and overwrites fresh UI.',
      technology: 'javascript',
      tags: ['async', 'concurrency', 'cancellation', 'abort-controller', 'ui'],
      seo: {
        h1: 'Async Race Conditions and Stale UI Updates',
      },
      answer: {
        blocks: [
          { type: 'text', text: '## The core issue\n\nOlder async work can overwrite newer UI.' },
          { type: 'text', text: '## How to prevent it\n\nCancel old work or guard stale results.' },
          { type: 'text', text: '## Before / after: stale search UI\n\nShow the stale search bug and the guarded fix.' },
          { type: 'text', text: '## React useEffect cleanup version\n\nUse a cleanup flag for stale state writes.' },
          { type: 'text', text: '## Choosing the right guard\n\nPick the guard by ownership and cancellation support.' },
          { type: 'text', text: '## When the async work cannot be aborted\n\nUse a latest-version guard.' },
          { type: 'text', text: '## Shared-controller follow-up\n\nRoute cleanup can share one controller.' },
          { type: 'text', text: '## Pitfalls\n\nDebounce is not cancellation.' },
          { type: 'text', text: '## Source check\n\nCompare this answer with MDN AbortController, the React useEffect page, and the RxJS switchMap operator page.' },
          { type: 'text', text: '## Test sketch\n\nAdapt the helper and assert stale results cannot overwrite newer UI.' },
          { type: 'text', text: '## Guard every UI state change\n\nGuard stale errors and loading updates as well as results.' },
          { type: 'text', text: '## Production debugging standard\n\nOlder completions cannot update state.' },
        ],
      },
    });

    const h1 = fixture.nativeElement.querySelector('h1.title') as HTMLElement | null;
    expect(h1?.querySelector('.title__question')?.textContent?.trim()).toBe(
      'Async Race Conditions and Stale UI Updates',
    );
    expect(h1?.textContent?.trim()).toBe('Async Race Conditions and Stale UI Updates');
    expect(h1?.querySelector('.title__intent')).toBeNull();
    expect(fixture.nativeElement.querySelector('.title-copy > .title__intent')?.textContent?.trim()).toBe(
      'Frontend interview practice question',
    );
    expect(fixture.nativeElement.querySelector('.main-stack--async-race')).toBeTruthy();

    const h2Text = Array.from(fixture.nativeElement.querySelectorAll('h2.card-head'))
      .map((node: any) => String(node.textContent || '').trim());
    expect(h2Text).toContain('How to prevent stale async UI');
    expect(h2Text).not.toContain('Full interview answer');

    const h3Text = Array.from(fixture.nativeElement.querySelectorAll('.blocks h3.md-h3'))
      .map((node: any) => String(node.textContent || '').trim());
    expect(h3Text).toContain('The core issue');
    expect(h3Text).toContain('How to prevent it');
    expect(h3Text).toContain('Before / after: stale search UI');
    expect(h3Text).toContain('React useEffect cleanup version');
    expect(h3Text).toContain('Choosing the right guard');
    expect(h3Text).toContain('When the async work cannot be aborted');
    expect(h3Text).toContain('Shared-controller follow-up');
    expect(h3Text).toContain('Pitfalls');
    expect(h3Text).not.toContain('Source check');
    expect(h3Text).toContain('Test sketch');
    expect(h3Text).toContain('Guard every UI state change');
    expect(h3Text).toContain('Production debugging standard');

    expect(fixture.nativeElement.querySelector('.source-check')).toBeNull();
  });

  it('uses async race practice-frame copy only for the target question', async () => {
    const targetFixture = await createLoadedFixture('free', {
      id: 'js-async-race-conditions',
      title: 'Async Race Conditions and Stale UI Updates',
      technology: 'javascript',
      tags: ['async', 'concurrency'],
    });

    expect(targetFixture.nativeElement.textContent || '').toContain(
      'Use this drill to explain why debounce alone fails, when AbortController is enough, and when a request-id guard is still required.',
    );
    expect(targetFixture.nativeElement.textContent || '').not.toContain(
      'Use this JavaScript interview question to rehearse a quick answer, common mistake, follow-up, and production pitfall.',
    );

    targetFixture.destroy();

    const nonTargetFixture = await createLoadedFixture('free', {
      id: 'js-event-loop',
      title: 'Explain the JavaScript Event Loop',
      technology: 'javascript',
      tags: ['event-loop'],
    });

    expect(nonTargetFixture.nativeElement.textContent || '').toContain(
      'Use this JavaScript interview question to rehearse a quick answer, common mistake, follow-up, and production pitfall.',
    );
    expect(nonTargetFixture.nativeElement.textContent || '').not.toContain(
      'Use this drill to explain why debounce alone fails, when AbortController is enough, and when a request-id guard is still required.',
    );
  });

  it('renders illustrative async race scenarios only for the async race question', async () => {
    const targetFixture = await createLoadedFixture('free', {
      id: 'js-async-race-conditions',
      title: 'Async Race Conditions and Stale UI Updates',
      technology: 'javascript',
      tags: ['async', 'concurrency'],
    });

    const simulator = targetFixture.nativeElement.querySelector('[data-testid="async-race-simulator"]') as HTMLElement | null;
    expect(simulator).toBeTruthy();
    expect(simulator?.querySelector('h2')?.textContent?.trim()).toBe('Async race scenarios');
    expect(simulator?.querySelector('.async-race-timeline')).toBeTruthy();
    expect(simulator?.textContent || '').toContain('rea request starts');
    expect(simulator?.textContent || '').toContain('UI write allowed');
    expect(simulator?.textContent || '').toContain('stale write');
    expect(simulator?.textContent || '').toContain("Stale UI: results for 'rea' overwrite the newer 'react' results.");
    expect(simulator?.textContent || '').toContain('Compare predefined timelines');
    expect(simulator?.textContent || '').toContain('Example assertions to adapt');
    expect(simulator?.textContent || '').not.toContain('Race verified by deterministic test');

    targetFixture.destroy();

    const nonTargetFixture = await createLoadedFixture('free', {
      id: 'js-event-loop',
      title: 'Explain the JavaScript Event Loop',
      technology: 'javascript',
      tags: ['event-loop'],
    });

    expect(nonTargetFixture.nativeElement.querySelector('[data-testid="async-race-simulator"]')).toBeNull();
    expect(nonTargetFixture.nativeElement.querySelector('.async-race-proof-strip')).toBeNull();
  });

  it('switches the illustrated async race outcome when a strategy is selected', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'js-async-race-conditions',
      title: 'Async Race Conditions and Stale UI Updates',
      technology: 'javascript',
      tags: ['async', 'concurrency'],
    });

    const simulator = fixture.nativeElement.querySelector('[data-testid="async-race-simulator"]') as HTMLElement;
    expect(simulator.textContent || '').toContain("Stale UI: results for 'rea' overwrite the newer 'react' results.");
    expect(simulator.textContent || '').toContain('A failing test would show final results equal to stale data');

    const requestIdButton = Array.from(simulator.querySelectorAll('.return-simulator__tab'))
      .find((button: any) => String(button.textContent || '').trim() === 'request id guard') as HTMLButtonElement | undefined;
    expect(requestIdButton).toBeTruthy();

    requestIdButton?.click();
    fixture.detectChanges();

    expect(simulator.textContent || '').toContain('Fresh UI: request B owns the screen, so A cannot overwrite it.');
    expect(simulator.textContent || '').toContain('UI write blocked');
    expect(simulator.textContent || '').toContain('guarded');
    expect(simulator.textContent || '').toContain('The completion handler compares its id with the latest id before writing state.');
    expect(simulator.textContent || '').toContain("Resolve B, then A; expect(view.results()).toEqual(['React results']).");
    const blockedSteps = simulator.querySelectorAll('.async-race-timeline__step--blocked');
    expect(blockedSteps.length).toBeGreaterThan(0);
  });

  it('renders the equality predictor only for the equality question with default model results', async () => {
    const targetFixture = await createLoadedFixture('free', {
      id: 'js-equality-vs-strict-equality',
      title: 'What is the difference between == and === in JavaScript?',
      technology: 'javascript',
      tags: ['operators', 'comparison', 'types', 'javascript'],
    });

    const predictor = targetFixture.nativeElement.querySelector('[data-testid="equality-predictor"]') as HTMLElement | null;
    expect(predictor).toBeTruthy();
    expect(predictor?.querySelector('h2')?.textContent?.trim()).toBe('Equality predictor');
    expect(predictor?.textContent || '').toContain("'5' vs 5");
    expect(predictor?.textContent || '').toContain('String is coerced to number.');
    expect(Array.from(predictor?.querySelectorAll('.equality-predictor__result .return-simulator__label') || [])
      .map((node: any) => String(node.textContent || '').trim())).toEqual([
        '==',
        '===',
        'Object.is',
        'SameValueZero',
      ]);

    targetFixture.destroy();

    const nonTargetFixture = await createLoadedFixture('free', {
      id: 'js-event-loop',
      title: 'Explain the JavaScript Event Loop',
      technology: 'javascript',
      tags: ['event-loop'],
    });

    expect(nonTargetFixture.nativeElement.querySelector('[data-testid="equality-predictor"]')).toBeNull();
  });

  it('updates equality predictor results for NaN and signed zero edge cases', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'js-equality-vs-strict-equality',
      title: 'What is the difference between == and === in JavaScript?',
      technology: 'javascript',
      tags: ['operators', 'comparison', 'types', 'javascript'],
    });

    const predictor = fixture.nativeElement.querySelector('[data-testid="equality-predictor"]') as HTMLElement;
    const clickScenario = (label: string) => {
      const button = Array.from(predictor.querySelectorAll('.return-simulator__tab'))
        .find((node: any) => String(node.textContent || '').trim() === label) as HTMLButtonElement | undefined;
      expect(button).toBeTruthy();
      button?.click();
      fixture.detectChanges();
    };
    const resultFor = (model: string) => {
      const card = Array.from(predictor.querySelectorAll('.equality-predictor__result'))
        .find((node: any) => String(node.querySelector('.return-simulator__label')?.textContent || '').trim() === model) as HTMLElement | undefined;
      return String(card?.querySelector('.equality-predictor__boolean')?.textContent || '').trim();
    };

    clickScenario('NaN vs NaN');
    expect(resultFor('==')).toBe('false');
    expect(resultFor('===')).toBe('false');
    expect(resultFor('Object.is')).toBe('true');
    expect(resultFor('SameValueZero')).toBe('true');

    clickScenario('+0 vs -0');
    expect(resultFor('==')).toBe('true');
    expect(resultFor('===')).toBe('true');
    expect(resultFor('Object.is')).toBe('false');
    expect(resultFor('SameValueZero')).toBe('true');
  });

  it('renders the return value simulator only for the render-nothing question', async () => {
    const targetFixture = await createLoadedFixture('free', {
      id: 'react-render-nothing-return-value',
      title: 'Can a React component return undefined?',
      technology: 'react',
      tags: ['react', 'rendering', 'null', 'conditional', 'components'],
    });

    const simulator = targetFixture.nativeElement.querySelector('[data-testid="return-value-simulator"]') as HTMLElement | null;
    expect(simulator).toBeTruthy();
    expect(simulator?.querySelector('h2')?.textContent?.trim()).toBe('Return value simulator');

    targetFixture.destroy();

    const nonTargetFixture = await createLoadedFixture('free', {
      id: 'react-one-way-data-flow',
      technology: 'react',
      tags: ['react', 'state'],
    });

    expect(nonTargetFixture.nativeElement.querySelector('[data-testid="return-value-simulator"]')).toBeNull();
  });

  it('updates return value simulator output when a segment is selected', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'react-render-nothing-return-value',
      title: 'Can a React component return undefined?',
      technology: 'react',
      tags: ['react', 'rendering', 'null', 'conditional', 'components'],
    });

    const simulator = fixture.nativeElement.querySelector('[data-testid="return-value-simulator"]') as HTMLElement;
    expect(simulator.textContent || '').toContain('No DOM output for this component render.');
    expect(simulator.textContent || '').toContain('queryByRole');

    const undefinedButton = Array.from(simulator.querySelectorAll('.return-simulator__tab'))
      .find((button: any) => String(button.textContent || '').trim() === 'undefined') as HTMLButtonElement | undefined;
    expect(undefinedButton).toBeTruthy();

    undefinedButton?.click();
    fixture.detectChanges();

    expect(simulator.textContent || '').toContain('React 18+: no DOM output.');
    expect(simulator.textContent || '').toContain('React 17 and earlier could throw');
    expect(simulator.textContent || '').toContain('TypeScript and linting');

    const zeroButton = Array.from(simulator.querySelectorAll('.return-simulator__tab'))
      .find((button: any) => String(button.textContent || '').trim() === '0') as HTMLButtonElement | undefined;
    expect(zeroButton).toBeTruthy();

    zeroButton?.click();
    fixture.detectChanges();

    expect(simulator.textContent || '').toContain('Renders a text node: 0.');
    expect(simulator.textContent || '').toContain("screen.queryByText('0')");
    expect(simulator.textContent || '').toContain('Mounted and visible as text unless your condition prevents it.');
  });

  it('omits unresolved modification dates and preserves the editorial publication fallback and visible date', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'unresolved-content-date',
      publishedAt: undefined,
      updatedAt: '2025-03-15',
    });
    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);
    expect(Object.prototype.hasOwnProperty.call(article, 'dateModified')).toBeFalse();
    expect(article.datePublished).toBe('2025-03-15T00:00:00.000Z');
    expect(fixture.componentInstance.updatedLabel({ updatedAt: '2025-03-15' } as any)).toBe('Mar 15, 2025');
    fixture.destroy();
  });

  it('shows the sitemap modification date as the visible updated label when it resolves', async () => {
    const fixture = await createLoadedFixture('free', { id: 'js-equality-vs-strict-equality', updatedAt: '2025-03-15' });
    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const contentDate = seoContentDateModified(payload.canonical);
    expect(contentDate).toBeTruthy();
    expect(fixture.componentInstance.updatedLabel(fixture.componentInstance.question())).toBe(
      new Date(contentDate!).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
    );
    expect(fixture.componentInstance.updatedLabel(fixture.componentInstance.question())).not.toBe('Mar 15, 2025');
    fixture.destroy();
  });

  it('uses the common trivia schema for async race and generic questions', async () => {
    const targetFixture = await createLoadedFixture('free', {
      id: 'js-async-race-conditions',
      title: 'Async Race Conditions and Stale UI Updates',
      description:
        'Async race conditions happen when an older request or async task resolves after a newer one and overwrites fresh UI.',
      technology: 'javascript',
      tags: ['async', 'concurrency', 'cancellation', 'abort-controller', 'ui'],
      publishedAt: '2026-04-10',
      updatedAt: '2026-07-03',
    });

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);

    expect(article?.author).toEqual({ '@type': 'Organization', name: 'FrontendAtlas Editorial' });
    expect(article?.editor).toEqual(jasmine.objectContaining({ '@type': 'Person', name: 'Müslüm Yılmaz' }));
    expect(article?.headline).toBe(
      'Async Race Conditions and Stale UI Updates - Frontend interview practice question',
    );
    expect(article?.datePublished).toBe('2026-04-10T00:00:00.000Z');
    expect(article?.dateModified).toBe(seoContentDateModified(article.url));

    targetFixture.destroy();

    const nonTargetFixture = await createLoadedFixture('free', {
      id: 'js-event-loop',
      title: 'Explain the JavaScript Event Loop',
      technology: 'javascript',
      tags: ['event-loop'],
    });

    expectCommonTriviaSchema();

    nonTargetFixture.destroy();
  });

  it('uses the common trivia schema and hides source-only copy for the NgRx selector page', async () => {
    const question = {
      id: 'ngrx-selectors-memoization-derived-state-performance',
      title: 'NgRx selectors beyond getting state: memoization, derived state, and Angular performance',
      description:
        'NgRx selectors are memoized projections for derived state; this answer traces four selector boundaries, shows a projector test, and flags the mistakes that cause component churn.',
      answer: {
        blocks: [
          {
            type: 'text',
            text:
              '## Memoized read model\n\nSelectors compose feature state into reusable view models.',
          },
          {
            type: 'text',
            text:
              '## Worked example\n\nStart with a feature selector, then compose focused selectors into a view model.',
          },
          {
            type: 'text',
            text:
              '## Failure pattern\n\n- Mutating reducer state breaks selector expectations.',
          },
          {
            type: 'text',
            text:
              '## Selector purity and projector tests\n\nA selector projector should be a pure function.',
          },
          {
            type: 'text',
            text:
              '## Testable proof\n\nA focused projector test proves the selector contract.',
          },
          {
            type: 'text',
            text:
              '## Projector run trace\n\nTrace whether unrelated updates rerun projectors.',
          },
          {
            type: 'text',
            text:
              '## Selector factory boundary\n\nUse selector factories only for stable parameters.',
          },
          {
            type: 'text',
            text:
              '## Selector review checklist\n\n- Keep input selectors narrow.',
          },
          {
            type: 'text',
            text:
              '## FrontendAtlas review note\n\nReview selectors by reducer references and component boundaries.',
          },
          {
            type: 'text',
            text:
              '## Source check\n\nCompare this answer with the NgRx <a href="https://ngrx.io/guide/store/selectors" target="_blank" rel="noopener">selectors guide</a> and <a href="https://ngrx.io/api/store/createSelector" target="_blank" rel="noopener"><code>createSelector</code> API page</a>.',
          },
          {
            type: 'text',
            text:
              '## Interview summary\n\nNgRx selectors are a memoized read-model layer.',
          },
        ],
      },
      importance: 4,
      difficulty: 'intermediate',
      technology: 'angular',
      access: 'free',
      tags: ['angular', 'store', 'selectors', 'memoization', 'performance'],
      updatedAt: '2026-04-19',
      seo: {
        title: 'NgRx selector memoization: why projectors rerun',
        description:
          'Trace 4 NgRx selector memoization paths, test projector logic, and avoid common Angular component churn mistakes with a focused interview answer.',
      },
    };

    routeData$.next({
      questionDetail: {
        tech: 'angular',
        kind: 'trivia',
        id: question.id,
        list: [question],
        listSummaries: [toSummary(question)],
        question,
      },
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { graph, article } = expectCommonTriviaSchema(payload);

    expect(payload.title).toBe('NgRx selector memoization: why projectors rerun');
    expect(payload.description).toBe(
      'Trace 4 NgRx selector memoization paths, test projector logic, and avoid common Angular component churn mistakes with a focused interview answer.',
    );
    expect(`${payload.title} ${payload.description}`.toLowerCase()).not.toContain('official docs');
    expect(`${payload.title} ${payload.description}`.toLowerCase()).not.toContain('documentation');
    expect(`${payload.title} ${payload.description}`.toLowerCase()).not.toContain('docs wording');
    expect(payload.canonical).toBe(
      'https://frontendatlas.com/angular/trivia/ngrx-selectors-memoization-derived-state-performance',
    );

    const quickAnswerText = String(
      fixture.nativeElement.querySelector('.card .content')?.textContent || ''
    );
    expect(quickAnswerText).toContain('traces four selector boundaries');
    expect(quickAnswerText).toContain('projector test');
    expect(quickAnswerText).toContain('component churn');

    expect(article?.headline).toBe(`${question.title} - Frontend interview practice question`);
    expect(JSON.stringify(graph).toLowerCase()).not.toContain('official docs');
    expect(JSON.stringify(graph).toLowerCase()).not.toContain('documentation');
    expect(JSON.stringify(graph).toLowerCase()).not.toContain('docs wording');

    const h3Text = Array.from(fixture.nativeElement.querySelectorAll('.blocks h3.md-h3'))
      .map((node: any) => String(node.textContent || '').trim());
    expect(h3Text).toEqual([
      'Memoized read model',
      'Worked example',
      'Failure pattern',
      'Selector purity and projector tests',
      'Testable proof',
      'Projector run trace',
      'Selector factory boundary',
      'Selector review checklist',
      'FrontendAtlas review note',
      'Interview summary',
    ]);

    const h1 = fixture.nativeElement.querySelector('h1.title') as HTMLElement | null;
    expect(h1?.textContent?.trim()).toBe(question.title);
    expect(h1?.querySelector('.title__intent')).toBeNull();
    expect(fixture.nativeElement.querySelector('.title-copy > .title__intent')?.textContent?.trim()).toBe(
      'Frontend interview practice question',
    );

    expect(fixture.nativeElement.querySelector('.source-check')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="https://ngrx.io/guide/store/selectors"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="https://ngrx.io/api/store/createSelector"]')).toBeNull();

    const simulator = fixture.nativeElement.querySelector(
      '[data-testid="selector-trace-simulator"]'
    ) as HTMLElement | null;
    expect(simulator).toBeTruthy();
    expect(simulator?.textContent || '').toContain('Component selects the whole root store.');
    expect(simulator?.textContent || '').toContain('Rebuilt');

    const atomicButton = Array.from(simulator!.querySelectorAll('button'))
      .find((button: any) => String(button.textContent || '').trim() === 'Atomic selectors') as HTMLButtonElement | undefined;
    expect(atomicButton).toBeTruthy();
    atomicButton!.click();
    fixture.detectChanges();

    expect(simulator?.textContent || '').toContain('Projector is skipped and the cached result is reused.');
    expect(simulator?.textContent || '').toContain('Stable');
    expect(simulator?.textContent || '').toContain('Good memoization boundary for unrelated updates.');
  });

  it('uses the common trivia schema and hides source-only copy for the NgRx data-flow page', async () => {
    const question = {
      id: 'ngrx-data-flow-end-to-end-angular',
      title: 'NgRx data flow end-to-end in Angular: actions, reducers, effects, selectors',
      description:
        'NgRx data flow in Angular is a 5-step, DevTools-traceable loop: component action dispatch, immutable reducer state diff, effect success/failure result, selector VM, and template loading/data/error/retry UI.',
      answer: {
        blocks: [
          {
            type: 'text',
            text:
              '## Operational loop\n\nNgRx is most useful when you explain it as a debuggable one-way loop that matches a DevTools trace: component action dispatch, immutable reducer state diff, effect success/failure result, selector VM, and template loading/data/error/retry UI.',
          },
          {
            type: 'list',
            columns: ['Step', 'Who does it', 'What happens', 'Why it matters'],
            rows: [
              ['1. UI intent', 'Component', 'Dispatches an action', 'Intent is traceable'],
              ['2. State transition', 'Reducer', 'Returns immutable state', 'Updates stay predictable'],
            ],
            caption: 'NgRx data flow diagram (end-to-end loop)',
          },
          {
            type: 'code',
            language: 'typescript',
            code: "export const loadBooks = createAction('[Books Page] Load Books');",
          },
          {
            type: 'code',
            language: 'typescript',
            code: 'on(loadBooks, state => ({ ...state, loading: true }))',
          },
          {
            type: 'code',
            language: 'typescript',
            code: 'loadBooks$ = createEffect(() => this.actions$.pipe(ofType(loadBooks)));',
          },
          {
            type: 'code',
            language: 'typescript',
            code: 'export const selectVm = createSelector(selectBooks, books => ({ books }));',
          },
          {
            type: 'code',
            language: 'typescript',
            code: 'readonly vm$ = this.store.select(selectVm);',
          },
          {
            type: 'list',
            columns: ['Common mistake', 'Why it breaks', 'Fix'],
            rows: [
              ['Putting HTTP in reducers', 'Reducers must be synchronous and pure', 'Move async work to effects'],
              ['Doing heavy mapping in components', 'Duplicates logic', 'Use memoized selectors'],
            ],
            caption: 'What interviewers flag quickly',
            stackOnMobile: true,
          },
          {
            type: 'text',
            text:
              '## Pure reducer update vs effect-driven async update\n\nReducers update flags synchronously. Effects handle API work.',
          },
          {
            type: 'text',
            text:
              '## Compact trace you should be able to say out loud\n\nLoad Books click -> loadBooks action -> reducer -> effect -> selector -> template.',
          },
          {
            type: 'text',
            text:
              '## Selectors are memoized read models\n\nA selector is the read layer for the component view model.',
          },
          {
            type: 'text',
            text:
              '## When this loop is worth the ceremony\n\nUse NgRx when state is shared, long-lived, async-heavy, or needs replayable debugging.',
          },
          {
            type: 'list',
            columns: ['State pressure', 'Use NgRx when', 'Keep local when'],
            rows: [
              ['Shared ownership', 'Multiple screens depend on the same entity state', 'One component owns it'],
              ['Debug/audit need', 'Action history and state diffs matter', 'It is a local UI toggle'],
            ],
            caption: 'NgRx ceremony decision check',
            stackOnMobile: true,
          },
          {
            type: 'text',
            text:
              '## Store state vs selector view model\n\nStore state is durable truth; selectors expose the exact read model.',
          },
          {
            type: 'list',
            columns: ['Layer', 'Owns', 'Avoid'],
            rows: [
              ['Store state', 'Raw/domain state', 'Filtered UI-only copies'],
              ['Selector view model', 'Derived render data', 'Component-local mapping'],
            ],
            caption: 'Store truth vs selector read model',
            stackOnMobile: true,
          },
          {
            type: 'text',
            text:
              '## Where this plugs into Angular\n\nRegister the feature reducer and effects at the Angular boundary.',
          },
          {
            type: 'code',
            language: 'typescript',
            code: "export const booksFeatureProviders = [provideState('books', booksReducer), provideEffects(BooksEffects)];",
          },
          {
            type: 'text',
            text:
              '## Debugging an NgRx loop in DevTools\n\nThe action log, state diff, effect result, selector output, and template state should tell the same story.',
          },
          {
            type: 'list',
            columns: ['Debug point', 'What to inspect', 'Bad signal'],
            rows: [
              ['Action log', 'loadBooks then success or failure', 'No action appears'],
              ['Selector output', 'selectVm exposes render model', 'Component rebuilds arrays'],
            ],
            caption: 'NgRx DevTools debugging trace',
            stackOnMobile: true,
          },
          {
            type: 'text',
            text:
              '## Failure path and retry UI trace\n\nThe effect dispatches failure, the reducer records error, the selector exposes retry state, and retry dispatches loadBooks again.',
          },
          {
            type: 'list',
            columns: ['Step', 'State/action', 'UI result'],
            rows: [
              ['API fails', 'loadBooksFailure({ error })', 'Error state is stored'],
              ['User retries', 'Retry button dispatches loadBooks()', 'The same loop restarts'],
            ],
            caption: 'Failure action to retry UI trace',
            stackOnMobile: true,
          },
          {
            type: 'text',
            text:
              '## Interactive DevTools trace visual\n\nUse the interactive trace below to inspect action log, reducer state diff, effect result, selector VM, template state, and retry path.',
          },
          {
            type: 'text',
            text:
              '## Testable proof\n\nA focused reducer and selector test should prove the failure path without bootstrapping Angular.',
          },
          {
            type: 'code',
            language: 'typescript',
            code: "expect(selectVm.projector([], false, 'Network error')).toEqual({ canRetry: true });",
          },
          {
            type: 'text',
            text:
              '## FrontendAtlas review note\n\nWhen we review an NgRx data-flow answer, we look for concrete boundaries.',
          },
          {
            type: 'text',
            text:
              '## Source check\n\nCompare this answer with the NgRx <a href="https://ngrx.io/guide/store/actions" target="_blank" rel="noopener">Actions guide</a>, <a href="https://ngrx.io/guide/store/reducers" target="_blank" rel="noopener">Reducers guide</a>, <a href="https://ngrx.io/guide/effects" target="_blank" rel="noopener">Effects guide</a>, and <a href="https://ngrx.io/guide/store/selectors" target="_blank" rel="noopener">Selectors guide</a>. FrontendAtlas content is maintained under the <a href="/legal/editorial-policy">Editorial Policy</a>.',
          },
          {
            type: 'text',
            text:
              '## Interview summary\n\nComponents dispatch actions, reducers compute state, effects handle async work, selectors expose read models, and templates render output.',
          },
        ],
      },
      importance: 5,
      difficulty: 'intermediate',
      technology: 'angular',
      access: 'free',
      tags: ['angular', 'store', 'selectors', 'effects', 'state-management'],
      updatedAt: '2026-04-10',
      seo: {
        title: 'NgRx Data Flow in Angular: From Action to Retry UI',
        description:
          'See how one Load Books click travels through action, reducer state diff, effect success/failure, selector VM, template render, and retry UI.',
      },
    };

    routeData$.next({
      questionDetail: {
        tech: 'angular',
        kind: 'trivia',
        id: question.id,
        list: [question],
        listSummaries: [toSummary(question)],
        question,
      },
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { breadcrumb, article } = expectCommonTriviaSchema(payload);

    expect(payload.title).toBe('NgRx Data Flow in Angular: From Action to Retry UI');
    expect(payload.description).toBe(
      'See how one Load Books click travels through action, reducer state diff, effect success/failure, selector VM, template render, and retry UI.',
    );
    expect(payload.canonical).toBe('https://frontendatlas.com/angular/trivia/ngrx-data-flow-end-to-end-angular');

    expect(breadcrumb?.itemListElement?.[2]?.item).toBe(
      'https://frontendatlas.com/angular/trivia/ngrx-data-flow-end-to-end-angular',
    );

    expect(article?.headline).toBe(`${question.title} - Frontend interview practice question`);
    expect(article?.author).toEqual({ '@type': 'Organization', name: 'FrontendAtlas Editorial' });
    expect(article?.editor).toEqual(jasmine.objectContaining({ '@type': 'Person', name: 'Müslüm Yılmaz' }));

    const quickAnswerText = String(
      fixture.nativeElement.querySelector('.card .content')?.textContent || ''
    );
    expect(quickAnswerText).toContain('5-step');
    expect(quickAnswerText).toContain('DevTools-traceable');
    expect(quickAnswerText).toContain('component action dispatch');
    expect(quickAnswerText).toContain('immutable reducer state diff');
    expect(quickAnswerText).toContain('selector VM');
    expect(quickAnswerText).toContain('retry UI');

    const h3Text = Array.from(fixture.nativeElement.querySelectorAll('.blocks h3.md-h3'))
      .map((node: any) => String(node.textContent || '').trim());
    expect(h3Text).toEqual([
      'Operational loop',
      'Pure reducer update vs effect-driven async update',
      'Compact trace you should be able to say out loud',
      'Selectors are memoized read models',
      'When this loop is worth the ceremony',
      'Store state vs selector view model',
      'Where this plugs into Angular',
      'Debugging an NgRx loop in DevTools',
      'Failure path and retry UI trace',
      'Interactive DevTools trace visual',
      'Testable proof',
      'FrontendAtlas review note',
      'Interview summary',
    ]);

    const dataFlowTrace = fixture.nativeElement.querySelector('[data-testid="ngrx-data-flow-trace"]') as HTMLElement | null;
    expect(dataFlowTrace).toBeTruthy();
    expect(dataFlowTrace?.textContent || '').toContain('[Books Page] Load Books');
    expect(dataFlowTrace?.textContent || '').toContain('The user intent appears first as a named action');

    const failureButton = Array.from(dataFlowTrace!.querySelectorAll('.return-simulator__tab'))
      .find((button: any) => String(button.textContent || '').trim() === 'Effect failure') as HTMLButtonElement | undefined;
    expect(failureButton).toBeTruthy();
    failureButton!.click();
    fixture.detectChanges();

    expect(dataFlowTrace?.textContent || '').toContain('[Books API] Load Books Failure');
    expect(dataFlowTrace?.textContent || '').toContain("loadBooksFailure({ error: 'Network error' })");
    expect(dataFlowTrace?.textContent || '').toContain("canRetry: true");
    expect(dataFlowTrace?.textContent || '').toContain('Try again button');
    expect(dataFlowTrace?.textContent || '').toContain('retry dispatches loadBooks again');

    expect(fixture.nativeElement.querySelector('.source-check')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="https://ngrx.io/guide/store/actions"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="https://ngrx.io/guide/store/reducers"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="https://ngrx.io/guide/effects"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="https://ngrx.io/guide/store/selectors"]')).toBeNull();

    const findTableByCaption = (caption: string): HTMLTableElement | null => {
      const figure = Array.from(fixture.nativeElement.querySelectorAll('figure.b-list'))
        .find((node: any) => String(node.textContent || '').includes(caption)) as HTMLElement | undefined;
      return figure?.querySelector('table.table') as HTMLTableElement | null;
    };

    [
      'What interviewers flag quickly',
      'NgRx ceremony decision check',
      'Store truth vs selector read model',
      'NgRx DevTools debugging trace',
      'Failure action to retry UI trace',
    ].forEach((caption) => {
      expect(findTableByCaption(caption)?.classList.contains('table--stacked-mobile')).toBeTrue();
    });
  });

  it('uses the common schema, shows verified sources, and stacks Angular forms tables', async () => {
    const question = {
      id: 'angular-template-driven-vs-reactive-forms-which-scales',
      title: 'Template-Driven vs Reactive Forms in Angular: Which One Scales and Why?',
      description:
        'Template-driven forms fit small, mostly static Angular forms. Reactive Forms scale better when dynamic controls, cross-field or async validation, explicit state transitions, or isolated tests become requirements. Stable Signal Forms are a production option in Angular 22 for new signal-first apps, but they are a separate architecture choice rather than the primary answer to this comparison.',
      answer: {
        blocks: [
          {
            type: 'text',
            text:
              '## Source of truth\n\nReactive forms scale better for large or dynamic Angular forms because the model lives in TypeScript. Use 5 practical signals to know when an Angular form outgrows ngModel: source of truth, validation state, dynamic fields, testability, and migration timing. When those signals accumulate, an ngModel-based template-driven form has usually reached the point where a reactive model is easier to change and test.',
          },
          {
            type: 'text',
            text:
              '## Worked example\n\nA checkout flow with conditional sections is easier to scale with reactive forms.',
          },
          {
            type: 'text',
            text:
              '## Decision rule\n\n<ul><li>Use template-driven forms for small forms.</li><li>Use reactive forms when fields are dynamic.</li></ul>',
          },
          {
            type: 'list',
            columns: ['Dimension', 'Template-driven', 'Reactive'],
            rows: [
              ['Where the model lives', 'In the template', 'In TypeScript'],
              ['Validation', 'Template-based', 'Function-based'],
            ],
            caption: 'Template-driven vs reactive forms',
            stackOnMobile: true,
          },
          {
            type: 'text',
            text: '## Template-driven example\n\nSmall and mostly static.',
          },
          {
            type: 'code',
            language: 'html',
            code: '<form #f="ngForm">\n  <input name="email" ngModel required email />\n</form>',
          },
          {
            type: 'text',
            text: '## Reactive example\n\nExplicit TypeScript model.',
          },
          {
            type: 'code',
            language: 'typescript',
            code: "form = new FormGroup({\n  email: new FormControl('', [Validators.required])\n});",
          },
          {
            type: 'text',
            text:
              '## Scaling pressure points\n\n<ul><li>Dynamic fields.</li><li>Cross-field validation.</li><li>Testable validation logic.</li></ul>',
          },
          {
            type: 'text',
            text:
              '## Data flow timing\n\nReactive forms connect each input directly to a control instance: <code>input</code> event -> CVA -> <code>FormControl</code> -> <code>valueChanges</code>.',
          },
          {
            type: 'text',
            text:
              '## Validation state and error UX\n\nBoth approaches expose <code>touched</code>, <code>dirty</code>, <code>pristine</code>, <code>valid</code>, and <code>invalid</code>.',
          },
          {
            type: 'text',
            text:
              '## API ergonomics\n\n<code>FormBuilder</code>, <code>setValue</code>, <code>patchValue</code>, <code>reset</code>, and custom validator functions keep workflow changes in TypeScript.',
          },
          {
            type: 'text',
            text:
              '## Migration threshold checklist\n\nUse this as a practical threshold, not a style preference.',
          },
          {
            type: 'list',
            columns: ['Signal', 'Stay template-driven', 'Move reactive'],
            rows: [
              ['Dynamic rows', 'One fixed fieldset', 'Users can add/remove rows'],
              ['Cross-field rule', 'Single-field checks', 'Rules compare controls'],
              ['Async validator', 'No server lookup', 'Checks call an API'],
              ['Draft/autosave', 'Submit once', 'Save intermediate states'],
              ['Unit-tested business rule', 'Template-only validation', 'Pure TypeScript tests'],
            ],
            caption: 'Migration threshold checklist',
            stackOnMobile: true,
          },
          {
            type: 'text',
            text:
              '## Same form, three changes later\n\nThe migration point appears when state transitions are easier to model than infer from directives.',
          },
          {
            type: 'list',
            columns: ['Step', 'New requirement', 'Best fit'],
            rows: [
              ['Step 1', 'Email and password checks', 'Template-driven is acceptable'],
              ['Step 2', 'Company users reveal VAT fields', 'Either works'],
              ['Step 3', 'Users can add multiple shipping rows', 'Reactive form'],
              ['Step 4', 'Async coupon check and draft restore', 'Reactive model'],
            ],
            caption: 'Same form progression',
            stackOnMobile: true,
          },
          {
            type: 'text',
            text:
              '## Angular 22 note: where Signal Forms fit\n\nStable Signal Forms are a production option in Angular 22 for new signal-first applications, but they do not change the core template-driven vs reactive comparison.',
          },
          {
            type: 'text',
            text:
              '## Architecture fit\n\n<ul><li><code>OnPush</code> change detection.</li><li>Observable-based workflows.</li></ul>',
          },
          {
            type: 'text',
            text:
              '## When template-driven forms are still OK\n\n<ul><li>Very small forms.</li><li>Quick internal tools.</li></ul>',
          },
          {
            type: 'text',
            text:
              '## Senior-level pitfalls\n\n<ul><li>Mixing both approaches in the same form.</li></ul>',
          },
          {
            type: 'text',
            text:
              '## Testable proof\n\nReactive form rules can be checked without rendering the template.',
          },
          {
            type: 'code',
            language: 'typescript',
            code:
              "const email = new FormControl('', [Validators.required, Validators.email]);\n\nemail.setValue('not-an-email');\nemail.markAsTouched();\n\nexpect(email.invalid).toBeTrue();\nexpect(email.hasError('email')).toBeTrue();",
          },
          {
            type: 'text',
            text:
              '## What a strong interview answer includes\n\nState where the form model lives and whether the workflow can be tested without rendering the template.',
          },
          {
            type: 'text',
            text:
              '## Verify the comparison\n\nCheck the decision boundaries against Angular\'s <a href="https://angular.dev/guide/forms/template-driven-forms" target="_blank" rel="noopener">template-driven forms guide</a>, <a href="https://angular.dev/guide/forms/reactive-forms" target="_blank" rel="noopener">Reactive Forms guide</a>, <a href="https://angular.dev/guide/forms/form-validation" target="_blank" rel="noopener">form validation guide</a>, and the official <a href="https://blog.angular.dev/announcing-angular-v22-c52bb83a4664" target="_blank" rel="noopener">Angular 22 release announcement</a>.',
          },
          {
            type: 'text',
            text:
              '## Practice next\n\nUse the <a href="/guides/framework-prep/angular-prep-path">Angular prep path</a>, <a href="/angular/coding/angular-contact-form-starter">Angular contact form starter</a>, <a href="/angular/coding/angular-multi-step-form-starter">Angular multi-step form starter</a>, and <a href="/angular/trivia/angular-controlvalueaccessor-vs-custom-two-way-binding">ControlValueAccessor vs two-way binding</a>.',
          },
          {
            type: 'text',
            text: '## Interview summary\n\nReactive forms are the better default once workflows need explicit state.',
          },
        ],
      },
      importance: 4,
      difficulty: 'intermediate',
      technology: 'angular',
      access: 'free',
      tags: ['angular', 'forms', 'reactive-forms', 'template-driven', 'basics'],
      updatedAt: '2026-08-27',
      seo: {
        title: 'Template-Driven vs Reactive Forms: Angular Interview',
        description:
          'Angular interview answer comparing template-driven and reactive forms by state, validation, dynamic controls, testing, and when ngModel stops scaling.',
      },
    };

    routeData$.next({
      questionDetail: {
        tech: 'angular',
        kind: 'trivia',
        id: question.id,
        list: [question],
        listSummaries: [toSummary(question)],
        question,
      },
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const h3Text = Array.from(fixture.nativeElement.querySelectorAll('.blocks h3.md-h3'))
      .map((node: any) => String(node.textContent || '').trim());
    expect(h3Text).toEqual([
      'Source of truth',
      'Worked example',
      'Decision rule',
      'Template-driven example',
      'Reactive example',
      'Scaling pressure points',
      'Data flow timing',
      'Validation state and error UX',
      'API ergonomics',
      'Migration threshold checklist',
      'Same form, three changes later',
      'Angular 22 note: where Signal Forms fit',
      'Architecture fit',
      'When template-driven forms are still OK',
      'Senior-level pitfalls',
      'Testable proof',
      'What a strong interview answer includes',
      'Verify the comparison',
      'Practice next',
      'Interview summary',
    ]);

    const stackedTables = Array.from(
      fixture.nativeElement.querySelectorAll('table.table.table--stacked-mobile')
    ) as HTMLTableElement[];
    expect(stackedTables.length).toBe(3);
    const firstTableCells = Array.from(stackedTables[0].querySelectorAll('tbody td')) as HTMLTableCellElement[];
    expect(firstTableCells.map((cell) => cell.getAttribute('data-label')).slice(0, 3)).toEqual([
      'Dimension',
      'Template-driven',
      'Reactive',
    ]);
    expect(fixture.nativeElement.textContent).toContain('Migration threshold checklist');
    expect(fixture.nativeElement.textContent).toContain('5 practical signals');
    expect(fixture.nativeElement.textContent).toContain('outgrows ngModel');
    expect(fixture.nativeElement.textContent).toContain('source of truth, validation state, dynamic fields, testability, and migration timing');
    expect(fixture.nativeElement.textContent).toContain('Dynamic rows');
    expect(fixture.nativeElement.textContent).toContain('Same form progression');
    expect(fixture.nativeElement.textContent).toContain('Step 1');
    expect(fixture.nativeElement.textContent).toContain('Email and password checks');
    expect(fixture.nativeElement.textContent).toContain('Reactive form rules can be checked without rendering the template');
    expect(fixture.nativeElement.textContent).toContain('What a strong interview answer includes');
    expect(fixture.nativeElement.textContent).toContain('Angular 22 note: where Signal Forms fit');
    expect(fixture.nativeElement.textContent).toContain('Verify the comparison');
    expect(fixture.nativeElement.textContent).not.toContain('Source check');
    expect(fixture.nativeElement.textContent).not.toContain('Editorial Policy');
    expect(fixture.nativeElement.textContent).not.toContain('The comparator below turns the abstract choice into four traces');
    expect(fixture.nativeElement.textContent).not.toContain('Large-form tradeoffs');
    expect(fixture.nativeElement.textContent).toContain('Angular prep path');
    expect(fixture.nativeElement.textContent).not.toContain('❌');
    expect(fixture.nativeElement.textContent).not.toContain('✅');
    expect(fixture.nativeElement.textContent).not.toContain('⚠️');
    const codeText = Array.from(fixture.nativeElement.querySelectorAll('pre code'))
      .map((node: any) => String(node.textContent || ''))
      .join('\n');
    expect(codeText).toContain("email.setValue('not-an-email')");
    expect(codeText).toContain('email.markAsTouched()');
    expect(codeText).toContain("email.hasError('email')");
    expect(
      fixture.nativeElement.querySelector('a[href="https://angular.dev/guide/forms"]')
    ).toBeNull();
    expect(
      fixture.nativeElement.querySelector('a[href="https://angular.dev/guide/forms/reactive-forms"]')
    ).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('a[href="https://angular.dev/guide/forms/template-driven-forms"]')
    ).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('a[href="https://angular.dev/guide/forms/form-validation"]')
    ).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('a[href="https://blog.angular.dev/announcing-angular-v22-c52bb83a4664"]')
    ).toBeTruthy();
    // The sources block must not link the editorial policy; the site footer below the article does.
    expect(fixture.nativeElement.querySelector('.main-stack a[href="/legal/editorial-policy"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('.site-footer a[href="/legal/editorial-policy"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a[href="/guides/framework-prep/angular-prep-path"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a[href="/angular/coding/angular-contact-form-starter"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a[href="/angular/coding/angular-multi-step-form-starter"]')).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('a[href="/angular/trivia/angular-controlvalueaccessor-vs-custom-two-way-binding"]')
    ).toBeTruthy();

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);

    expect(payload.title).toBe('Template-Driven vs Reactive Forms: Angular Interview');
    expect(payload.description).toBe(
      'Angular interview answer comparing template-driven and reactive forms by state, validation, dynamic controls, testing, and when ngModel stops scaling.'
    );
    expect(article?.headline).toBe(`${question.title} - Frontend interview practice question`);
    expect(article?.author).toEqual({ '@type': 'Organization', name: 'FrontendAtlas Editorial' });
    expect(article?.editor).toEqual(jasmine.objectContaining({ '@type': 'Person', name: 'Müslüm Yılmaz' }));
  });

  it('renders the Angular forms flow comparator only for the target question', async () => {
    const targetFixture = await createLoadedFixture('free', {
      id: 'angular-template-driven-vs-reactive-forms-which-scales',
      title: 'Template-Driven vs Reactive Forms in Angular: Which One Scales and Why?',
      description: 'Reactive forms scale better for dynamic Angular forms.',
      answer: {
        blocks: [
          {
            type: 'text',
            text: '## Source of truth\n\nReactive forms keep the model explicit.',
          },
        ],
      },
      technology: 'angular',
      tags: ['angular', 'forms', 'reactive-forms'],
      updatedAt: '2026-07-04',
    });

    const comparator = targetFixture.nativeElement.querySelector(
      '[data-testid="angular-forms-flow-comparator"]'
    ) as HTMLElement | null;
    expect(comparator).toBeTruthy();
    expect(comparator?.textContent || '').toContain('Angular form flow comparator');
    expect(comparator?.textContent || '').toContain('valueChanges');
    expect(comparator?.textContent || '').toContain('test assertion');
    expect(comparator?.textContent || '').toContain('Maintained by Müslüm Yılmaz');
    expect(comparator?.textContent || '').toContain('Cross-checked with Angular forms docs');
    expect(comparator?.textContent || '').toContain('State transitions mapped to testable assertions');

    const buttons = Array.from(comparator!.querySelectorAll('button')) as HTMLButtonElement[];
    const reactiveButton = buttons.find((button) => String(button.textContent || '').trim() === 'Reactive input');
    const templateButton = buttons.find((button) => String(button.textContent || '').trim() === 'Template-driven input');
    expect(reactiveButton?.getAttribute('aria-pressed')).toBe('true');
    expect(reactiveButton?.classList.contains('is-active')).toBeTrue();
    expect(templateButton).toBeTruthy();

    templateButton!.click();
    targetFixture.detectChanges();

    expect(reactiveButton?.getAttribute('aria-pressed')).toBe('false');
    expect(templateButton?.getAttribute('aria-pressed')).toBe('true');
    expect(comparator?.textContent || '').toContain('ngModelChange');
    expect(comparator?.textContent || '').toContain('change detection');
    expect(comparator?.textContent || '').toContain('two-way bound property');

    targetFixture.destroy();

    const nonTargetFixture = await createLoadedFixture('free', {
      id: 'angular-change-detection-default-vs-onpush',
      title: 'What is the difference between default and OnPush change detection in Angular?',
      description: 'OnPush limits when Angular checks a component.',
      answer: {
        blocks: [
          {
            type: 'text',
            text: '## Quick answer\n\nOnPush checks components on input changes and explicit marks.',
          },
        ],
      },
      technology: 'angular',
      tags: ['angular', 'change-detection'],
      updatedAt: '2026-07-04',
    });

    expect(nonTargetFixture.nativeElement.querySelector('[data-testid="angular-forms-flow-comparator"]')).toBeNull();
    nonTargetFixture.destroy();
  });

  it('uses the common trivia schema for the equality page', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'js-equality-vs-strict-equality',
      title: 'What is the difference between == and === in JavaScript?',
      description:
        'Loose equality and strict equality differ because coercion can silently change operands.',
      technology: 'javascript',
      tags: ['operators', 'comparison', 'types', 'javascript'],
      publishedAt: '2025-11-08',
      updatedAt: '2026-07-03',
      seo: {
        title: 'JavaScript == vs ===: frontend coercion bug playbook',
        description:
          'Debug form, query param, storage, API, NaN, and collection equality bugs with strict comparison, explicit normalization, and edge-case tests.',
      },
    });

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);

    expect(payload?.title).toBe('JavaScript == vs ===: frontend coercion bug playbook');
    expect(payload?.description).toContain('Debug form, query param, storage, API, NaN');
    expect(article?.headline).toBe(
      'What is the difference between == and === in JavaScript? - Frontend interview practice question',
    );
    expect(article?.datePublished).toBe('2025-11-08T00:00:00.000Z');
    expect(article?.dateModified).toBe(seoContentDateModified(article.url));

    fixture.destroy();
  });

  it('uses the common trivia schema for the React render-nothing page', async () => {
    const question = {
      id: 'react-render-nothing-return-value',
      title: 'Can a React component return undefined?',
      description:
        'Yes. In React 18+, a component may return undefined and React renders no DOM for that return. In React 17 and earlier, the same return could throw "Nothing was returned from render." Use return null for intentional empty UI, and catch accidental missing returns with TypeScript and lint rules.',
      answer: {
        blocks: [
          {
            type: 'text',
            text: '## Quick answer\n\nReact 18+ permits undefined component returns, but return null is clearer.',
          },
        ],
      },
      importance: 2,
      difficulty: 'intermediate',
      technology: 'react',
      access: 'free',
      tags: ['react', 'rendering', 'null', 'conditional', 'components'],
      updatedAt: '2026-06-29',
      seo: {
        title: 'React Return null vs undefined: React 18+ Explained',
        description:
          'Compare null and undefined returns in React 18+, see what changed since React 17, and catch accidental missing returns with TypeScript and lint rules.',
        h1: 'Can React Components Return undefined? React 18 vs null',
      },
    };

    routeData$.next({
      questionDetail: {
        tech: 'react',
        kind: 'trivia',
        id: question.id,
        list: [question],
        question,
      },
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { article } = expectCommonTriviaSchema(payload);

    expect(article?.headline).toBe(
      'Can React Components Return undefined? React 18 vs null - Frontend interview practice question',
    );
  });

  it('uses the same public footer destination and preserves practice and return state once', async () => {
    const target = PUBLIC_QUESTION_NAVIGATION.find((item) => item.kind === 'trivia')!;
    const session = {
      items: [
        { tech: 'javascript', kind: 'trivia', id: 'q1' },
        { tech: target.tech, kind: target.kind, id: target.route.split('/').pop()! },
      ],
      index: 0,
    };
    const returnTo = ['/guides', 'framework-prep', 'javascript-prep-path', 'mastery'];
    window.history.replaceState({
      session, sessionSource: 'mastery', returnTo,
      returnToUrl: '/coding?tech=javascript&kind=trivia', returnLabel: 'JavaScript practice',
    }, '');
    const fixture = await createLoadedFixture();
    const component = fixture.componentInstance;
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    const next = fixture.nativeElement.querySelector('a[data-testid="footer-next"]') as HTMLAnchorElement;
    expect(next.getAttribute('href')).toBe(target.route);
    expect(component.prevHref()).toBeNull();
    next.click();
    expect(navigate).toHaveBeenCalledOnceWith(['/', target.tech, target.kind, session.items[1].id], {
      state: {
        session: { items: session.items, index: 1 }, sessionSource: 'mastery', returnTo,
        returnToUrl: '/coding?tech=javascript&kind=trivia', returnLabel: 'JavaScript practice',
      },
    });
    (component as any).practice = { items: session.items, index: 1 };
    expect(component.nextHref()).toBeNull();
    (component as any).practice = null;
    expect(component.prevHref()).toBeNull();
    expect(component.nextHref()).toBeNull();
  });

  it('renders crawlable sidebar links and preserves the practice session when navigating', async () => {
    const session = {
      items: [
        { tech: 'javascript', kind: 'trivia', id: 'q2' },
        { tech: 'javascript', kind: 'trivia', id: 'q1' },
      ],
      index: 1,
    };
    const returnTo = ['/guides', 'framework-prep', 'javascript-prep-path', 'mastery'];
    window.history.replaceState({
      session,
      sessionSource: 'mastery',
      returnTo,
      returnToUrl: '/coding?tech=javascript&kind=trivia',
      returnLabel: 'JavaScript practice',
    }, '');
    const fixture = await createLoadedFixture();
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    const saveScrollSpy = spyOn<any>(fixture.componentInstance, 'saveSidebarScrollPosition').and.callThrough();
    analytics.track.calls.reset();

    const sideLink = fixture.nativeElement.querySelector('.side .side-list a.side-item') as HTMLAnchorElement;
    expect(sideLink.getAttribute('href')).toBe('/javascript/trivia/q2');
    expect(fixture.nativeElement.querySelector('.side-list button.side-item')).toBeNull();
    expect(fixture.nativeElement.querySelector('.side .side-item[aria-current="page"]')?.getAttribute('href'))
      .toBe('/javascript/trivia/q1');

    sideLink.click();
    expect(navigateSpy).toHaveBeenCalledTimes(1);
    const [target, extras] = navigateSpy.calls.mostRecent().args;
    expect(String(target)).toBe('/javascript/trivia/q2');
    expect(extras).toEqual(jasmine.objectContaining({
      state: jasmine.objectContaining({
        session: { items: session.items, index: 0 },
        sessionSource: 'mastery',
        returnTo,
        returnToUrl: '/coding?tech=javascript&kind=trivia',
        returnLabel: 'JavaScript practice',
      }),
    }));
    expect(saveScrollSpy).toHaveBeenCalledTimes(1);
    const linkEvents = trackCalls('trivia_internal_link_clicked');
    expect(linkEvents.length).toBe(1);
    expect(linkEvents[0][1]).toEqual(jasmine.objectContaining({
      location: 'sidebar',
      target_path: '/javascript/trivia/q2',
    }));

    const framePrimary = fixture.nativeElement.querySelector('[data-testid="trivia-practice-frame-primary"]') as HTMLAnchorElement | null;
    const framePlan = fixture.nativeElement.querySelector('[data-testid="trivia-practice-frame-plan"]') as HTMLAnchorElement | null;
    const frameHub = fixture.nativeElement.querySelector('[data-testid="trivia-practice-frame-hub"]') as HTMLAnchorElement | null;

    expect(framePrimary?.getAttribute('href') || '').toContain('/javascript/interview-questions');
    expect(framePlan?.getAttribute('href') || '').toContain('/guides/framework-prep/javascript-prep-path/mastery');
    expect(frameHub?.getAttribute('href') || '').toContain('/interview-questions/essential');
  });

  it('closes the mobile question chooser and tracks its real navigation once', async () => {
    const fixture = await createLoadedFixture();
    const navigateSpy = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    fixture.componentInstance.openQnav();
    fixture.detectChanges();
    analytics.track.calls.reset();

    const link = fixture.nativeElement.querySelector('.mobile-qnav__body a[href="/javascript/trivia/q2"]') as HTMLAnchorElement;
    link.click();

    expect(fixture.componentInstance.qnavOpen()).toBeFalse();
    expect(navigateSpy).toHaveBeenCalledTimes(1);
    const linkEvents = trackCalls('trivia_internal_link_clicked');
    expect(linkEvents.length).toBe(1);
    expect(linkEvents[0][1]).toEqual(jasmine.objectContaining({
      location: 'mobile_nav',
      target_path: '/javascript/trivia/q2',
    }));
  });

  it('leaves modified and middle clicks to the browser without closing the question chooser', async () => {
    const fixture = await createLoadedFixture();
    const navigateSpy = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    const saveScrollSpy = spyOn<any>(fixture.componentInstance, 'saveSidebarScrollPosition');
    fixture.componentInstance.openQnav();
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('.mobile-qnav__body a[href="/javascript/trivia/q2"]') as HTMLAnchorElement;

    for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
      const eventType = init.button === 1 ? 'auxclick' : 'click';
      let preventedByApp = false;
      link.addEventListener(eventType, (event) => {
        preventedByApp = event.defaultPrevented;
        event.preventDefault(); // Keep native tab creation out of the test runner.
      }, { once: true });
      link.dispatchEvent(new MouseEvent(eventType, { bubbles: true, cancelable: true, ...init }));
      expect(preventedByApp).toBeFalse();
      expect(fixture.componentInstance.qnavOpen()).toBeTrue();
    }

    expect(navigateSpy).not.toHaveBeenCalled();
    expect(saveScrollSpy).not.toHaveBeenCalled();
  });

  it('hydrates the current question from a lightweight resolver payload while keeping list entries as summaries', async () => {
    const resolved = makeResolved('free');
    const fullQuestion = resolved.list[0];
    routeData$.next({
      questionDetail: {
        ...resolved,
        list: [],
        listSummaries: resolved.list.map(toSummary),
        question: fullQuestion,
      },
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1.title')?.textContent || '').toContain('What is closure?');
    expect(fixture.nativeElement.textContent || '').toContain('Closure captures lexical scope');
    expect(fixture.nativeElement.querySelectorAll('.side-list a.side-item').length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('.side-list button.side-item').length).toBe(0);
    expect(fixture.nativeElement.querySelector('.similar-list')).toBeTruthy();
    expect((fixture.componentInstance.question() as any)?.answer).toBe(fullQuestion.answer);
    expect((fixture.componentInstance.questionsList[0] as any).answer).toBeUndefined();
  });

  it('sends a wrong address to /404 only when a loaded list proves it, never after a failed load', async () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    const resolved = makeResolved('free');
    routeData$.next({ questionDetail: { ...resolved, id: 'missing-question', list: [], listSummaries: [], question: null } });
    const failedLoad = TestBed.createComponent(TriviaDetailComponent);
    failedLoad.detectChanges();
    await failedLoad.whenStable();
    expect(failedLoad.componentInstance.loadState()).toBe('notFound');
    expect(navigate).not.toHaveBeenCalled();

    routeData$.next({ questionDetail: { ...resolved, id: 'missing-question', list: [], listSummaries: resolved.list.map(toSummary), question: null } });
    await failedLoad.whenStable();
    expect(navigate).toHaveBeenCalledWith('/404', jasmine.objectContaining({ replaceUrl: true }));
  });

  it('keeps a missing lightweight detail in not-found state instead of rendering a summary as the question', async () => {
    const resolved = makeResolved('free');
    routeData$.next({
      questionDetail: {
        ...resolved,
        id: 'missing-question',
        list: [],
        listSummaries: resolved.list.map(toSummary),
        question: null,
      },
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.question()).toBeNull();
    expect(fixture.componentInstance.loadState()).toBe('notFound');
  });

  it('renders unlocked trivia shell with sidebar, similar, guides, and prep bridge blocks', async () => {
    const fixture = await createLoadedFixture();

    const pageFrame = fixture.nativeElement.querySelector('.page-frame') as HTMLElement;
    const main = fixture.nativeElement.querySelector('[data-testid="trivia-detail-main"]') as HTMLElement;
    const side = fixture.nativeElement.querySelector('.side') as HTMLElement;
    expect(pageFrame.firstElementChild).toBe(main);
    expect(Boolean(main.compareDocumentPosition(side) & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTrue();
    expect(fixture.nativeElement.querySelector('.side-list')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[data-testid="trivia-practice-frame"]')).toBeTruthy();
    expect(fixture.nativeElement.textContent || '').toContain('Interview answer drill');
    expect(fixture.nativeElement.textContent || '').toContain('Interview quick answer');
    expect(fixture.nativeElement.textContent || '').toContain('Full interview answer');
    expect(fixture.nativeElement.querySelector('.similar-list')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.guide-links')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[data-testid="trivia-prep-entry"]')).toBeTruthy();

    const footerLeft = fixture.nativeElement.querySelector('[data-testid="footer-left"]') as HTMLAnchorElement | null;
    expect(footerLeft?.textContent || '').toContain('Question Library');
    expect(footerLeft?.getAttribute('href') || '').toContain('/coding');
  });

  it('leads back to the company plan from a question opened there', async () => {
    const address = '/companies/preview?companies=agoda&when=next-week&level=junior';
    window.history.replaceState({ returnToUrl: address, returnLabel: 'Back to plan' }, '');
    const fixture = await createLoadedFixture();

    const footerLeft = fixture.nativeElement.querySelector('[data-testid="footer-left"]') as HTMLAnchorElement;
    expect(footerLeft.textContent).toContain('Back to plan');
    expect(footerLeft.getAttribute('href')).toBe(address);
  });

  it('uses a native disclosure button for similar questions', async () => {
    const fixture = await createLoadedFixture();
    const toggle = fixture.nativeElement.querySelector(
      'button[aria-controls="similar-questions-panel"]',
    ) as HTMLButtonElement;

    expect(toggle).toBeTruthy();
    expect(toggle.textContent || '').toContain('Similar questions');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('#similar-questions-panel')).toBeTruthy();

    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(fixture.nativeElement.querySelector('#similar-questions-panel')).toBeNull();
  });

  it('maps trivia detail tech to interview hub routes', () => {
    const fixture = TestBed.createComponent(TriviaDetailComponent);
    const component = fixture.componentInstance;

    component.tech = 'html';
    expect(component.interviewQuestionsHubRoute()).toEqual(['/html/interview-questions']);
    expect(component.interviewQuestionsHubLabel()).toBe('HTML interview questions');
    expect(component.isHtmlTech()).toBeTrue();
    expect(component.isHtmlCssTech()).toBeTrue();

    component.tech = 'css';
    expect(component.interviewQuestionsHubRoute()).toEqual(['/css/interview-questions']);
    expect(component.interviewQuestionsHubLabel()).toBe('CSS interview questions');
    expect(component.isHtmlTech()).toBeFalse();
    expect(component.isHtmlCssTech()).toBeTrue();
  });

  it('keeps CSS trivia prep links on the CSS hub and reserves the combined hub CTA for HTML', async () => {
    const fixture = await createLoadedFixture();
    const component = fixture.componentInstance;
    const prepLinks = () => Array.from(
      fixture.nativeElement.querySelectorAll('.prep-bridge__links a'),
    ) as HTMLAnchorElement[];
    const hasPrepLink = (path: string) => prepLinks().some((link) =>
      (link.getAttribute('href') || '').includes(path));

    component.tech = 'css';
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="trivia-prep-entry"]')).toBeTruthy();
    expect(hasPrepLink('/css/interview-questions')).toBeTrue();
    expect(hasPrepLink('/html-css/interview-questions')).toBeFalse();

    component.tech = 'html';
    fixture.detectChanges();

    expect(hasPrepLink('/html/interview-questions')).toBeTrue();
    expect(hasPrepLink('/html-css/interview-questions')).toBeTrue();
  });

  it('shows report access issue action on locked trivia detail', async () => {
    routeData$.next({ questionDetail: makeResolved('premium') });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const reportButton = fixture.nativeElement.querySelector('.report-issue-btn') as HTMLButtonElement | null;
    expect(reportButton).toBeNull();

    const lockedActions = fixture.nativeElement.querySelector('.locked-actions') as HTMLElement | null;
    expect(lockedActions).toBeTruthy();
    expect(lockedActions?.textContent || '').toContain('Report access issue');

    const lockedHeading = fixture.nativeElement.querySelector('h1.locked-title') as HTMLElement | null;
    expect(lockedHeading?.querySelector('.locked-title__question')?.textContent?.trim()).toBe('What is closure?');
    expect(lockedHeading?.textContent?.trim()).toBe('What is closure?');
    expect(lockedHeading?.querySelector('.locked-title__intent')).toBeNull();
    expect(fixture.nativeElement.querySelector('.locked-title__intent')?.textContent?.trim()).toBe(
      'Frontend interview practice question',
    );

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    expect(payload.robots).toBe('noindex,follow');
  });

  it('fires trivia scroll depth exactly once per threshold from the main scroll container', fakeAsync(() => {
    routeData$.next({ questionDetail: makeResolved('free') });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const component = fixture.componentInstance as any;
    const main = fixture.nativeElement.querySelector('[data-testid="trivia-detail-main"]') as HTMLElement;
    analytics.track.calls.reset();
    resetTriviaAnalyticsState(component);
    spyOn(component, 'computeTriviaScrollDepth').and.returnValues(30, 60, 100, 100);

    main.dispatchEvent(new Event('scroll'));
    main.dispatchEvent(new Event('scroll'));
    main.dispatchEvent(new Event('scroll'));
    main.dispatchEvent(new Event('scroll'));

    const depths = trackCalls('trivia_scroll_depth').map(([, params]) => (params as any).depth_percent);
    expect(depths).toEqual([25, 50, 75, 100]);

    fixture.destroy();
  }));

  it('waits for both time and scroll depth before tracking trivia engaged read', fakeAsync(() => {
    routeData$.next({ questionDetail: makeResolved('free') });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const component = fixture.componentInstance as any;
    analytics.track.calls.reset();
    resetTriviaAnalyticsState(component);
    spyOn(component, 'computeTriviaScrollDepth').and.returnValue(60);

    component.startTriviaVisibilityTimer();
    component.onMainScroll();
    tick(29_000);
    expect(trackCalls('trivia_read_engaged').length).toBe(0);

    tick(1_000);
    expect(trackCalls('trivia_read_engaged').length).toBe(1);
    expect(trackCalls('trivia_read_engaged')[0][1]).toEqual(jasmine.objectContaining({
      tech: 'javascript',
      question_id: 'q1',
      question_title: 'What is closure?',
      max_depth_percent: 60,
      seconds_visible: 30,
    }));

    fixture.destroy();
  }));

  it('does not count hidden-tab time toward trivia engaged read', fakeAsync(() => {
    routeData$.next({ questionDetail: makeResolved('free') });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const component = fixture.componentInstance as any;
    analytics.track.calls.reset();
    resetTriviaAnalyticsState(component);
    spyOn(component, 'computeTriviaScrollDepth').and.returnValue(60);

    component.startTriviaVisibilityTimer();
    component.onMainScroll();
    setDocumentHidden(true);
    tick(30_000);
    expect(trackCalls('trivia_read_engaged').length).toBe(0);

    setDocumentHidden(false);
    tick(30_000);
    expect(trackCalls('trivia_read_engaged').length).toBe(1);

    fixture.destroy();
  }));

  it('tracks sidebar, mobile nav, similar, guides, prep bridge, and body internal link clicks', async () => {
    const fixture = await createLoadedFixture();
    analytics.track.calls.reset();

    const component = fixture.componentInstance;
    component.openQnav();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const sidebarLink = appendTrackedAnchor(
      fixture.nativeElement.querySelector('.side') as HTMLElement,
      '/javascript/trivia/sidebar-target',
      'Sidebar link',
    );
    const mobileNavLink = appendTrackedAnchor(
      fixture.nativeElement.querySelector('.mobile-qnav__body') as HTMLElement,
      '/javascript/trivia/mobile-target',
      'Mobile nav link',
    );
    const similarLink = appendTrackedAnchor(
      fixture.nativeElement.querySelector('.similar-list') as HTMLElement,
      '/javascript/trivia/similar-target',
      'Similar link',
    );
    (similarLink as HTMLAnchorElement).setAttribute('data-trivia-link-zone', 'similar');
    const guideLink = appendTrackedAnchor(
      fixture.nativeElement.querySelector('.guide-links') as HTMLElement,
      '/guides/interview-blueprint/guide-target',
      'Guide link',
    );
    guideLink.setAttribute('data-trivia-link-zone', 'guides');
    const prepLink = appendTrackedAnchor(
      fixture.nativeElement.querySelector('.prep-bridge__links') as HTMLElement,
      '/tracks/prep-target',
      'Prep link',
    );
    prepLink.setAttribute('data-trivia-link-zone', 'prep_bridge');
    const bodyLink = appendTrackedAnchor(
      fixture.nativeElement.querySelector('.content') as HTMLElement,
      '/guides/interview-blueprint/body-target',
      'Body link',
    );

    [sidebarLink, mobileNavLink, similarLink, guideLink, prepLink, bodyLink].forEach((anchor) => {
      dispatchTrackedClick(anchor);
    });

    const locations = trackCalls('trivia_internal_link_clicked').map(([, params]) => (params as any).location);
    expect(locations).toEqual(['sidebar', 'mobile_nav', 'similar', 'guides', 'prep_bridge', 'body']);
  });

  it('ignores external links and same-page hash links', async () => {
    const fixture = await createLoadedFixture();
    analytics.track.calls.reset();

    const contentHost = fixture.nativeElement.querySelector('.content') as HTMLElement;
    const hashLink = document.createElement('a');
    hashLink.setAttribute('href', '#answer');
    hashLink.textContent = 'Hash link';
    const externalLink = document.createElement('a');
    externalLink.setAttribute('href', 'https://example.com/external');
    externalLink.textContent = 'External link';
    contentHost.append(hashLink, externalLink);

    dispatchTrackedClick(hashLink);
    dispatchTrackedClick(externalLink);

    expect(trackCalls('trivia_internal_link_clicked').length).toBe(0);
  });

  it('publishes the common BreadcrumbList and Article json-ld contract', async () => {
    routeData$.next({ questionDetail: makeResolved('free') });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(seo.updateTags).toHaveBeenCalled();
    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const { breadcrumb, article } = expectCommonTriviaSchema(payload);

    expect(breadcrumb?.itemListElement?.[2]?.item).toBe(payload.canonical);
    expect(article?.headline).toBe('What is closure? - Frontend interview practice question');
    expect(article?.mainEntityOfPage).toBe(payload.canonical);
    expect(article?.isAccessibleForFree).toBeTrue();
  });

  it('opens bug report flow from report issue action', async () => {
    routeData$.next({ questionDetail: makeResolved('free') });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const reportButton = fixture.nativeElement.querySelector('.report-issue-btn') as HTMLButtonElement;
    reportButton.click();

    expect(bugReport.open).toHaveBeenCalledWith(jasmine.objectContaining({
      source: 'trivia_detail',
      tech: 'javascript',
      questionId: 'q1',
      questionTitle: 'What is closure?',
    }));
  });

  it('places the deferred event-loop experience after the quick answer and before interview practice', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'js-event-loop',
      title: 'JavaScript Event Loop Visualizer: Learn by Predicting',
      tags: ['event-loop', 'microtasks', 'timers'],
    });

    const quickAnswer = Array.from(fixture.nativeElement.querySelectorAll('.card'))
      .find((element: any) => element.querySelector('.card-head')?.textContent?.includes('Interview quick answer')) as HTMLElement | undefined;
    const experienceSlot = fixture.nativeElement.querySelector('[data-testid="javascript-event-loop-experience-slot"]') as HTMLElement | null;
    const interviewFocus = fixture.nativeElement.querySelector('.interview-focus') as HTMLElement | null;
    const fullAnswer = fixture.nativeElement.querySelector('[data-testid="trivia-full-answer"]') as HTMLElement | null;

    expect(quickAnswer).toBeTruthy();
    expect(experienceSlot).toBeTruthy();
    expect(interviewFocus).toBeTruthy();
    expect(fullAnswer).toBeTruthy();
    expect(quickAnswer!.compareDocumentPosition(experienceSlot!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(experienceSlot!.compareDocumentPosition(interviewFocus!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(interviewFocus!.compareDocumentPosition(fullAnswer!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(experienceSlot?.textContent || '').toContain('Predict the browser event loop');
  });

  it('does not render the event-loop experience on other trivia questions', async () => {
    const fixture = await createLoadedFixture('free');

    expect(fixture.nativeElement.querySelector('[data-testid="javascript-event-loop-experience-slot"]')).toBeNull();
  });

  it('places the deferred CSS sticky lab after the quick answer and before interview practice', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'css-position-sticky-not-working',
      title: 'Why is CSS position: sticky not working?',
      technology: 'css' as any,
      tags: ['css', 'position', 'debugging'],
    });

    const quickAnswer = Array.from(fixture.nativeElement.querySelectorAll('.card'))
      .find((element: any) => element.querySelector('.card-head')?.textContent?.includes('Quick diagnosis')) as HTMLElement | undefined;
    const labSlot = fixture.nativeElement.querySelector('[data-testid="css-sticky-debugging-lab-slot"]') as HTMLElement | null;
    const interviewFocus = fixture.nativeElement.querySelector('.interview-focus') as HTMLElement | null;
    const fullAnswer = fixture.nativeElement.querySelector('[data-testid="trivia-full-answer"]') as HTMLElement | null;

    expect(quickAnswer).toBeTruthy();
    expect(labSlot).toBeTruthy();
    expect(interviewFocus).toBeTruthy();
    expect(fullAnswer).toBeTruthy();
    expect(quickAnswer!.compareDocumentPosition(labSlot!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(labSlot!.compareDocumentPosition(interviewFocus!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(interviewFocus!.compareDocumentPosition(fullAnswer!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(labSlot?.textContent || '').toContain('Diagnose why position: sticky is not working');
    expect(labSlot?.textContent || '').toContain('Unexpected scroll container');
  });

  it('does not render the CSS sticky lab on other trivia questions', async () => {
    const fixture = await createLoadedFixture('free');

    expect(fixture.nativeElement.querySelector('[data-testid="css-sticky-debugging-lab-slot"]')).toBeNull();
  });

  it('places the deferred Angular change detection visualizer after the direct answer and before interview practice', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'angular-change-detection-strategies',
      title: 'What are change detection strategies in Angular, and how do they work?',
      technology: 'angular' as any,
      tags: ['angular', 'change-detection', 'performance'],
    });

    const quickAnswer = Array.from(fixture.nativeElement.querySelectorAll('.card'))
      .find((element: any) => element.querySelector('.card-head')?.textContent?.includes('Direct answer')) as HTMLElement | undefined;
    const labSlot = fixture.nativeElement.querySelector('[data-testid="angular-change-detection-visualizer-slot"]') as HTMLElement | null;
    const interviewFocus = fixture.nativeElement.querySelector('.interview-focus') as HTMLElement | null;
    const fullAnswer = fixture.nativeElement.querySelector('[data-testid="trivia-full-answer"]') as HTMLElement | null;

    expect(quickAnswer).toBeTruthy();
    expect(labSlot).toBeTruthy();
    expect(interviewFocus).toBeTruthy();
    expect(fullAnswer).toBeTruthy();
    expect(quickAnswer!.compareDocumentPosition(labSlot!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(labSlot!.compareDocumentPosition(interviewFocus!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(interviewFocus!.compareDocumentPosition(fullAnswer!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(labSlot?.textContent || '').toContain('Trace which components Angular checks after each trigger');
    expect(labSlot?.textContent || '').toContain('Zoneless timer');
    expect(labSlot?.querySelectorAll('[id^="cd-scenario-"]').length).toBe(5);
    expect(fullAnswer?.querySelector('.card-head')?.textContent).toContain('Trigger rules, zoneless migration, and DevTools proof');
  });

  it('does not render the Angular change detection visualizer on other trivia questions', async () => {
    const fixture = await createLoadedFixture('free');

    expect(fixture.nativeElement.querySelector('[data-testid="angular-change-detection-visualizer-slot"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('.card-head')?.textContent).not.toContain('Direct answer');
  });

  it('uses a completed change detection visualizer instead of the incident gate without auto-completing', async () => {
    auth.isLoggedIn.and.returnValue(true);
    triviaIncident.getIncident.and.returnValue(of({
      questionId: 'angular-change-detection-strategies',
      tech: 'angular' as any,
      title: 'OnPush trigger check',
      scenario: 'Which explanation is better?',
      options: [
        { id: 'wrong', label: 'OnPush is flaky' },
        { id: 'right', label: 'OnPush needs a trigger' },
      ],
    }));
    const fixture = await createLoadedFixture('free', {
      id: 'angular-change-detection-strategies',
      title: 'What are change detection strategies in Angular, and how do they work?',
      technology: 'angular' as any,
    });
    const component = fixture.componentInstance;

    component.onJavascriptEventLoopExperienceCompleted();
    expect(component.labCompletedQuestionId()).toBeNull();

    component.onAngularChangeDetectionVisualizerCompleted();

    expect(component.labCompletedQuestionId()).toBe('angular-change-detection-strategies');
    expect(sessionStorage.getItem('fa:trivia:lab-complete:angular_change_detection_visualizer')).toBe('angular-change-detection-strategies');
    expect(activity.complete).not.toHaveBeenCalled();

    await component.markComplete();

    expect(triviaIncident.getIncident).not.toHaveBeenCalled();
    expect(activity.complete).toHaveBeenCalledWith(jasmine.objectContaining({
      kind: 'trivia',
      itemId: 'angular-change-detection-strategies',
    }));
  });

  it('restores change detection visualizer eligibility from session storage for its own question only', async () => {
    sessionStorage.setItem('fa:trivia:lab-complete:angular_change_detection_visualizer', 'angular-change-detection-strategies');
    const fixture = await createLoadedFixture('free', {
      id: 'angular-change-detection-strategies',
      title: 'What are change detection strategies in Angular, and how do they work?',
      technology: 'angular' as any,
    });
    const component = fixture.componentInstance;

    expect(component.labCompletedQuestionId()).toBe('angular-change-detection-strategies');

    const nextResolved = makeResolved('free', { id: 'angular-onpush-change-detection-debugging-real-bug', technology: 'angular' as any });
    const nextQuestion = nextResolved.list[0];
    routeData$.next({
      questionDetail: {
        ...nextResolved,
        id: nextQuestion.id,
        question: nextQuestion,
      },
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.question()?.id).toBe('angular-onpush-change-detection-debugging-real-bug');
    expect(component.labCompletedQuestionId()).toBeNull();
  });

  it('places the deferred RxJS overlap playground after the direct answer and before interview practice', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use',
      title: 'switchMap vs mergeMap vs exhaustMap vs concatMap: When Would You Use Each in Angular?',
      technology: 'angular' as any,
      tags: ['angular', 'rxjs', 'operators'],
    });

    const quickAnswer = Array.from(fixture.nativeElement.querySelectorAll('.card'))
      .find((element: any) => element.querySelector('.card-head')?.textContent?.includes('Direct answer')) as HTMLElement | undefined;
    const labSlot = fixture.nativeElement.querySelector('[data-testid="rxjs-overlap-playground-slot"]') as HTMLElement | null;
    const interviewFocus = fixture.nativeElement.querySelector('.interview-focus') as HTMLElement | null;
    const fullAnswer = fixture.nativeElement.querySelector('[data-testid="trivia-full-answer"]') as HTMLElement | null;

    expect(quickAnswer).toBeTruthy();
    expect(labSlot).toBeTruthy();
    expect(interviewFocus).toBeTruthy();
    expect(fullAnswer).toBeTruthy();
    expect(quickAnswer!.compareDocumentPosition(labSlot!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(labSlot!.compareDocumentPosition(interviewFocus!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(interviewFocus!.compareDocumentPosition(fullAnswer!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const slotText = (labSlot?.textContent || '').replace(/\s+/g, ' ');
    expect(slotText).toContain('Run the same trigger stream through switchMap, mergeMap, concatMap, and exhaustMap');
    for (const sentence of SEED_STREAM_SENTENCES) {
      expect(slotText).toContain(sentence);
    }
    expect(labSlot?.querySelectorAll('[id^="overlap-scenario-"]').length).toBe(7);
    expect(labSlot?.querySelector('a[href="/angular/trivia/angular-http-what-actually-cancels-request"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[data-testid="angular-change-detection-visualizer-slot"]')).toBeNull();
    expect(fullAnswer?.querySelector('.card-head')?.textContent).toContain('Operator policies, timelines, and senior pitfalls');
  });

  it('does not render the RxJS overlap playground on other trivia questions', async () => {
    const fixture = await createLoadedFixture('free');

    expect(fixture.nativeElement.querySelector('[data-testid="rxjs-overlap-playground-slot"]')).toBeNull();
  });

  it('uses a completed overlap playground instead of the incident gate for its own question only', async () => {
    auth.isLoggedIn.and.returnValue(true);
    triviaIncident.getIncident.and.returnValue(of({
      questionId: 'rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use',
      tech: 'angular' as any,
      title: 'Autocomplete race condition check',
      scenario: 'Which explanation is better?',
      options: [
        { id: 'merge', label: 'Use mergeMap' },
        { id: 'switch', label: 'Use switchMap' },
      ],
    }));
    const fixture = await createLoadedFixture('free', {
      id: 'rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use',
      title: 'switchMap vs mergeMap vs exhaustMap vs concatMap: When Would You Use Each in Angular?',
      technology: 'angular' as any,
    });
    const component = fixture.componentInstance;

    component.onAngularChangeDetectionVisualizerCompleted();
    expect(component.labCompletedQuestionId()).toBeNull();

    component.onRxjsOverlapPlaygroundCompleted();

    expect(component.labCompletedQuestionId()).toBe('rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use');
    expect(sessionStorage.getItem('fa:trivia:lab-complete:rxjs_overlap_playground')).toBe('rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use');
    expect(activity.complete).not.toHaveBeenCalled();

    await component.markComplete();

    expect(triviaIncident.getIncident).not.toHaveBeenCalled();
    expect(activity.complete).toHaveBeenCalledWith(jasmine.objectContaining({
      kind: 'trivia',
      itemId: 'rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use',
    }));
  });

  it('restores overlap playground eligibility from session storage for its own question only', async () => {
    sessionStorage.setItem('fa:trivia:lab-complete:rxjs_overlap_playground', 'rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use');
    const fixture = await createLoadedFixture('free', {
      id: 'rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use',
      title: 'switchMap vs mergeMap vs exhaustMap vs concatMap: When Would You Use Each in Angular?',
      technology: 'angular' as any,
    });
    const component = fixture.componentInstance;

    expect(component.labCompletedQuestionId()).toBe('rxjs-switchmap-mergemap-exhaustmap-concatmap-angular-when-to-use');

    const nextResolved = makeResolved('free', { id: 'angular-http-what-actually-cancels-request', technology: 'angular' as any });
    const nextQuestion = nextResolved.list[0];
    routeData$.next({
      questionDetail: {
        ...nextResolved,
        id: nextQuestion.id,
        question: nextQuestion,
      },
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.question()?.id).toBe('angular-http-what-actually-cancels-request');
    expect(component.labCompletedQuestionId()).toBeNull();
  });

  it('uses a completed event-loop experience instead of the incident gate without auto-completing', async () => {
    auth.isLoggedIn.and.returnValue(true);
    triviaIncident.getIncident.and.returnValue(of({
      questionId: 'js-event-loop',
      tech: 'javascript' as any,
      title: 'Event loop checkpoint',
      scenario: 'Which queue runs first?',
      options: [
        { id: 'timer', label: 'Timer task' },
        { id: 'microtask', label: 'Microtask checkpoint' },
      ],
    }));
    const fixture = await createLoadedFixture('free', {
      id: 'js-event-loop',
      title: 'JavaScript Event Loop Visualizer: Learn by Predicting',
    });
    const component = fixture.componentInstance;

    component.onJavascriptEventLoopExperienceCompleted();

    expect(component.labCompletedQuestionId()).toBe('js-event-loop');
    expect(activity.complete).not.toHaveBeenCalled();
    expect(triviaIncident.getIncident).not.toHaveBeenCalled();

    await component.markComplete();

    expect(triviaIncident.getIncident).not.toHaveBeenCalled();
    expect(activity.complete).toHaveBeenCalledWith(jasmine.objectContaining({
      kind: 'trivia',
      tech: 'javascript',
      itemId: 'js-event-loop',
    }));
  });

  it('keeps the existing incident gate when the event-loop experience is incomplete', async () => {
    triviaIncident.getIncident.and.returnValue(of({
      questionId: 'js-event-loop',
      tech: 'javascript' as any,
      title: 'Event loop checkpoint',
      scenario: 'Which queue runs first?',
      options: [
        { id: 'timer', label: 'Timer task' },
        { id: 'microtask', label: 'Microtask checkpoint' },
      ],
    }));
    const fixture = await createLoadedFixture('free', {
      id: 'js-event-loop',
      title: 'JavaScript Event Loop Visualizer: Learn by Predicting',
    });

    await fixture.componentInstance.markComplete();

    expect(triviaIncident.getIncident).toHaveBeenCalledWith('javascript', 'js-event-loop');
    expect(fixture.componentInstance.incidentPromptOpen).toBeTrue();
    expect(activity.complete).not.toHaveBeenCalled();
  });

  it('preserves guest auth behavior after the event-loop experience completes', async () => {
    const fixture = await createLoadedFixture('free', {
      id: 'js-event-loop',
      title: 'JavaScript Event Loop Visualizer: Learn by Predicting',
    });
    const component = fixture.componentInstance;

    component.onJavascriptEventLoopExperienceCompleted();
    await component.markComplete();

    expect(component.loginPromptOpen).toBeTrue();
    expect(onboarding.markPending).toHaveBeenCalledWith('save_prompt');
    expect(triviaIncident.getIncident).not.toHaveBeenCalled();
    expect(activity.complete).not.toHaveBeenCalled();
  });

  it('restores event-loop incident eligibility from session storage without leaking it to another question', async () => {
    sessionStorage.setItem('fa:trivia:lab-complete:js_event_loop_75s_v1', 'js-event-loop');
    const fixture = await createLoadedFixture('free', {
      id: 'js-event-loop',
      title: 'JavaScript Event Loop Visualizer: Learn by Predicting',
    });
    const component = fixture.componentInstance;

    expect(component.labCompletedQuestionId()).toBe('js-event-loop');

    const nextResolved = makeResolved('free', { id: 'js-event-loop-second-question' });
    const nextQuestion = nextResolved.list[0];
    routeData$.next({
      questionDetail: {
        ...nextResolved,
        id: nextQuestion.id,
        question: nextQuestion,
      },
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.question()?.id).toBe('js-event-loop-second-question');
    expect(component.labCompletedQuestionId()).toBeNull();
  });

  it('places the output challenge before the hidden deep dive without rendering the quick answer', async () => {
    const fixture = await createLoadedFixture('free', outputQuestionExtras());

    const outputCard = fixture.nativeElement.querySelector('[data-testid="trivia-output-question"]') as HTMLElement | null;
    const fullAnswer = fixture.nativeElement.querySelector('[data-testid="trivia-full-answer"]') as HTMLElement | null;

    expect(outputCard).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.card-head')?.textContent).not.toContain('Interview quick answer');
    expect(fullAnswer).toBeTruthy();
    expect(fullAnswer?.hidden).toBeTrue();
    expect(outputCard!.compareDocumentPosition(fullAnswer!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(trackCalls('trivia_output_shown')).toEqual([
      ['trivia_output_shown', {
        question_id: 'js-event-loop-nested-microtask-output',
        tech: 'javascript',
        runtime: 'browser',
        option_count: 3,
      }],
    ]);
  });

  it('keeps completion and spoilers blocked until either a correct or wrong output check', async () => {
    const fixture = await createLoadedFixture('free', outputQuestionExtras());
    const component = fixture.componentInstance;
    const footerSubmit = () => fixture.nativeElement.querySelector('[data-testid="footer-submit"]') as HTMLButtonElement;
    const fullAnswer = () => fixture.nativeElement.querySelector('[data-testid="trivia-full-answer"]') as HTMLElement;

    expect(component.isCompletionDisabled()).toBeTrue();
    expect(footerSubmit().disabled).toBeTrue();
    expect(fullAnswer().hidden).toBeTrue();

    component.onOutputQuestionAnswered({ correct: false, runtime: 'browser', optionCount: 3 });
    fixture.detectChanges();

    expect(component.outputAttempted()).toBeTrue();
    expect(component.isCompletionDisabled()).toBeFalse();
    expect(footerSubmit().disabled).toBeFalse();
    expect(fullAnswer().hidden).toBeTrue();

    component.openOutputDeepDive();
    fixture.detectChanges();
    expect(fullAnswer().hidden).toBeFalse();
  });

  it('skips the incident API and allows output completion after one wrong check', async () => {
    auth.isLoggedIn.and.returnValue(true);
    const fixture = await createLoadedFixture('free', outputQuestionExtras());
    const component = fixture.componentInstance;

    await component.markComplete();
    expect(triviaIncident.getIncident).not.toHaveBeenCalled();
    expect(activity.complete).not.toHaveBeenCalled();

    component.onOutputQuestionAnswered({ correct: false, runtime: 'browser', optionCount: 3 });
    await component.markComplete();

    expect(triviaIncident.getIncident).not.toHaveBeenCalled();
    expect(activity.complete).toHaveBeenCalledWith(jasmine.objectContaining({
      kind: 'trivia',
      tech: 'javascript',
      itemId: 'js-event-loop-nested-microtask-output',
      durationMin: 3,
    }));
    expect(component.solved()).toBeTrue();
  });

  it('preserves the guest login prompt after an output answer check', async () => {
    const fixture = await createLoadedFixture('free', outputQuestionExtras());
    const component = fixture.componentInstance;

    component.onOutputQuestionAnswered({ correct: true, runtime: 'browser', optionCount: 3 });
    await component.markComplete();

    expect(component.loginPromptOpen).toBeTrue();
    expect(triviaIncident.getIncident).not.toHaveBeenCalled();
    expect(activity.complete).not.toHaveBeenCalled();
  });

  it('completes the answer a guest chose to save once they are back with an account, and nothing else', async () => {
    const user = signal<any>(null);
    (auth.user as unknown as jasmine.Spy).and.callFake(() => user());
    (auth.isLoggedIn as unknown as jasmine.Spy).and.callFake(() => !!user());
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    sessionStorage.removeItem('fa:guest-save:v1');

    const asGuest = await createLoadedFixture('free');
    const page = asGuest.componentInstance;
    // The dialog alone keeps nothing: a guest who closes it asked for no save.
    await page.markComplete();
    expect(page.loginPromptOpen).toBeTrue();
    expect(sessionStorage.getItem('fa:guest-save:v1')).toBeNull();
    asGuest.detectChanges();
    await asGuest.whenStable();
    (document.querySelector('[data-testid="login-required-login"]') as HTMLButtonElement).click();
    asGuest.destroy();

    // The account arrives after the question.
    const back = await createLoadedFixture('free');
    expect(activity.complete).not.toHaveBeenCalled();
    user.set({ _id: 'user-1', solvedQuestionIds: [] });
    back.detectChanges();
    await back.whenStable();
    expect(activity.complete).toHaveBeenCalledOnceWith(jasmine.objectContaining({ kind: 'trivia', itemId: 'q1' }));
    expect(back.componentInstance.solved()).toBeTrue();
    back.destroy();

    await createLoadedFixture('free');
    expect(activity.complete).toHaveBeenCalledTimes(1);
    expect(activity.uncomplete).not.toHaveBeenCalled();
  });

  it('leaves an answer alone that the account behind the sign-in has already solved', async () => {
    TestBed.inject(GuestSaveService).remember('trivia', 'q1');
    progress.isSolved.and.returnValue(true);
    progress.solvedIds.and.returnValue(['q1']);
    auth.isLoggedIn.and.returnValue(true);
    auth.user.and.returnValue({ _id: 'user-1', solvedQuestionIds: ['q1'] } as any);

    const fixture = await createLoadedFixture('free');

    expect(fixture.componentInstance.solved()).toBeTrue();
    expect(activity.complete).not.toHaveBeenCalled();
    expect(activity.uncomplete).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('fa:guest-save:v1')).toBeNull();
  });

  it('lets an already solved output question be marked incomplete without a fresh check', async () => {
    progress.isSolved.and.returnValue(true);
    progress.solvedIds.and.returnValue(['js-event-loop-nested-microtask-output']);
    auth.isLoggedIn.and.returnValue(true);
    auth.user.and.returnValue({ _id: 'user-1' } as any);
    const fixture = await createLoadedFixture('free', outputQuestionExtras());
    const component = fixture.componentInstance;

    expect(component.solved()).toBeTrue();
    expect(component.outputAttempted()).toBeFalse();
    expect(component.isCompletionDisabled()).toBeFalse();

    await component.markComplete();

    expect(activity.uncomplete).toHaveBeenCalledWith({
      kind: 'trivia',
      tech: 'javascript',
      itemId: 'js-event-loop-nested-microtask-output',
    });
    expect(triviaIncident.getIncident).not.toHaveBeenCalled();
  });

  it('tracks output events once without option identifiers, order, or output text', async () => {
    const fixture = await createLoadedFixture('free', outputQuestionExtras());
    const component = fixture.componentInstance;
    analytics.track.calls.reset();
    (component as any).outputShownTracked = false;

    component.onOutputQuestionShown({ runtime: 'browser', optionCount: 3 });
    component.onOutputQuestionShown({ runtime: 'browser', optionCount: 3 });
    component.onOutputQuestionAnswered({ correct: true, runtime: 'browser', optionCount: 3 });
    component.onOutputQuestionAnswered({ correct: false, runtime: 'browser', optionCount: 3 });
    component.openOutputDeepDive();
    component.openOutputDeepDive();

    expect(trackCalls('trivia_output_shown')).toEqual([
      ['trivia_output_shown', {
        question_id: 'js-event-loop-nested-microtask-output',
        tech: 'javascript',
        runtime: 'browser',
        option_count: 3,
      }],
    ]);
    expect(trackCalls('trivia_output_answered')).toEqual([
      ['trivia_output_answered', {
        question_id: 'js-event-loop-nested-microtask-output',
        tech: 'javascript',
        correct: true,
        runtime: 'browser',
        option_count: 3,
      }],
    ]);
    expect(trackCalls('trivia_output_deep_dive_opened')).toEqual([
      ['trivia_output_deep_dive_opened', {
        question_id: 'js-event-loop-nested-microtask-output',
        tech: 'javascript',
      }],
    ]);
  });

  it('resets output attempt and reveal state when navigation selects another question', async () => {
    const fixture = await createLoadedFixture('free', outputQuestionExtras());
    const component = fixture.componentInstance;
    component.onOutputQuestionAnswered({ correct: true, runtime: 'browser', optionCount: 3 });
    component.openOutputDeepDive();

    const nextResolved = makeResolved('free', {
      ...outputQuestionExtras(),
      id: 'js-event-loop-second-output',
    });
    const nextQuestion = nextResolved.list[0];
    routeData$.next({
      questionDetail: {
        ...nextResolved,
        id: nextQuestion.id,
        question: nextQuestion,
      },
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.question()?.id).toBe('js-event-loop-second-output');
    expect(component.outputAttempted()).toBeFalse();
    expect(component.outputDeepDiveOpen()).toBeFalse();
    expect(component.isCompletionDisabled()).toBeTrue();
  });

  it('opens incident prompt before completion when incident card exists', async () => {
    triviaIncident.getIncident.and.returnValue(of({
      questionId: 'q1',
      tech: 'javascript' as any,
      title: 'Root Cause Check',
      scenario: 'Users report UI freezes after a release.',
      options: [
        { id: 'a', label: 'Large image dimensions' },
        { id: 'b', label: 'Recursive microtask chain never yielding to render' },
        { id: 'c', label: 'Slow DNS lookup' },
      ],
    }));
    routeData$.next({
      questionDetail: makeResolved('free'),
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    await fixture.componentInstance.markComplete();

    expect(fixture.componentInstance.incidentPromptOpen).toBeTrue();
    expect(triviaIncident.getIncident).toHaveBeenCalledWith('javascript', 'q1');
    expect(progress.markSolved).not.toHaveBeenCalled();
  });

  it('requires correct incident answer before marking as complete', async () => {
    auth.isLoggedIn.and.returnValue(true);
    triviaIncident.getIncident.and.returnValue(of({
      questionId: 'q1',
      tech: 'javascript' as any,
      title: 'Root Cause Check',
      scenario: 'Users report UI freezes after a release.',
      options: [
        { id: 'a', label: 'Large image dimensions' },
        { id: 'b', label: 'Recursive microtask chain never yielding to render' },
        { id: 'c', label: 'Slow DNS lookup' },
      ],
    }));
    triviaIncident.answerIncident.and.callFake((_tech: any, _id: any, optionId: string) => {
      if (optionId === 'b') {
        return of({
          questionId: 'q1',
          tech: 'javascript' as any,
          correct: true,
          feedback: 'Correct root cause. You can mark this question as completed.',
          rereadRecommended: false,
        });
      }
      return of({
        questionId: 'q1',
        tech: 'javascript' as any,
        correct: false,
        feedback: 'Not quite. Re-read and try again.',
        rereadRecommended: true,
      });
    });
    routeData$.next({
      questionDetail: makeResolved('free'),
    });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    await fixture.componentInstance.markComplete();
    fixture.componentInstance.selectIncidentOption('a');
    await fixture.componentInstance.submitIncidentChoice();
    expect(fixture.componentInstance.incidentOutcome()).toBe('wrong');
    expect(triviaIncident.answerIncident).toHaveBeenCalledWith('javascript', 'q1', 'a');
    expect(progress.markSolved).not.toHaveBeenCalled();
    expect(fixture.componentInstance.solved()).toBeFalse();

    fixture.componentInstance.selectIncidentOption('b');
    await fixture.componentInstance.submitIncidentChoice();
    expect(triviaIncident.answerIncident).toHaveBeenCalledWith('javascript', 'q1', 'b');
    expect(progress.setSolvedIds).toHaveBeenCalledWith(['q1']);
    expect(activity.complete).toHaveBeenCalled();
    expect(fixture.componentInstance.solved()).toBeTrue();
  });

  it('uses activity rollback when marking a solved trivia question incomplete', async () => {
    progress.isSolved.and.returnValue(true);
    progress.solvedIds.and.returnValue(['q1']);
    auth.isLoggedIn.and.returnValue(true);
    auth.user.and.returnValue({ _id: 'user-1' } as any);
    routeData$.next({ questionDetail: makeResolved('free') });

    const fixture = TestBed.createComponent(TriviaDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.solved()).toBeTrue();

    await fixture.componentInstance.markComplete();

    expect(activity.uncomplete).toHaveBeenCalledWith({
      kind: 'trivia',
      tech: 'javascript',
      itemId: 'q1',
    });
    expect(fixture.componentInstance.solved()).toBeFalse();
  });
});
