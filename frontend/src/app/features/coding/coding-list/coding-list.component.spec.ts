import { Location } from '@angular/common';
import { PLATFORM_ID, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, UrlTree, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { CODING_PRIORITY_LINK_GROUPS } from '../../../core/content/priority-links';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { AttemptInsightsService } from '../../../core/services/attempt-insights.service';
import { AuthService } from '../../../core/services/auth.service';
import { CodeStorageService } from '../../../core/services/code-storage.service';
import { EssentialQuestionsService } from '../../../core/services/essential-questions.service';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { CodingListStateService } from '../../../core/services/coding-list-state';
import { QuestionService } from '../../../core/services/question.service';
import { SeoService } from '../../../core/services/seo.service';
import { UserProgressService } from '../../../core/services/user-progress.service';
import { CodingListComponent } from './coding-list.component';

describe('CodingListComponent', () => {
  async function createComponent(options?: {
    queryParams?: Record<string, string>;
    items?: any[];
    debugItems?: any[];
    systemDesignItems?: any[];
    solved?: string[];
    source?: 'global-coding' | 'company';
    kind?: 'coding' | 'trivia' | 'all' | 'system-design';
    companySlug?: string;
    user?: Record<string, unknown> | null;
    savedState?: Record<string, unknown>;
    /** Drafts in this browser that differ from their starters, and each task's last run. */
    drafts?: Array<{ questionId: string; editedAt: number }>;
    runs?: Array<[string, { passCount: number; totalCount: number; ts: number }]>;
    /** Essential 60 ranks by `<kind>:<id>`, and the role chosen in onboarding. */
    ranks?: Map<string, number>;
    onboardingRole?: string;
    /** Runs after the module is set up and before the component starts (to spy on the router, for example). */
    beforeCreate?: () => void;
  }) {
    const routeData = {
      source: options?.source ?? 'global-coding',
      kind: options?.kind ?? 'coding',
      questionList: {
        source: 'global-coding',
        kind: 'coding',
        items: options?.items ?? [],
      },
    };

    const queryParams = options?.queryParams ?? { tech: 'javascript', kind: 'coding' };
    const queryParamMap$ = new BehaviorSubject(convertToParamMap(queryParams));
    const parentParamMap$ = new BehaviorSubject(convertToParamMap({ slug: options?.companySlug ?? '' }));
    const routeStub = {
      data: of(routeData),
      queryParamMap: queryParamMap$.asObservable(),
      snapshot: {
        data: routeData,
        queryParamMap: queryParamMap$.value,
        queryParams,
      },
      parent: options?.source === 'company'
        ? {
          paramMap: parentParamMap$.asObservable(),
          snapshot: { paramMap: parentParamMap$.value },
        }
        : null,
    };

    const solvedIds = signal(options?.solved ?? []);

    await TestBed.configureTestingModule({
      imports: [CodingListComponent],
      providers: [
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: ActivatedRoute, useValue: routeStub },
        {
          provide: QuestionService,
          useValue: {
            loadAllQuestionSummaries: jasmine.createSpy('loadAllQuestionSummaries').and.returnValue(of(options?.items ?? [])),
            loadAllDebugSummaries: jasmine.createSpy('loadAllDebugSummaries').and.returnValue(of(options?.debugItems ?? [])),
            loadQuestionSummaries: jasmine.createSpy('loadQuestionSummaries').and.callFake((tech: string, kind: string) => {
              const source = kind === 'debug' ? (options?.debugItems ?? []) : (options?.items ?? []);
              return of(source.filter((item) => !item.tech || item.tech === tech));
            }),
            loadQuestions: jasmine.createSpy('loadQuestions').and.callFake((tech: string, kind: string) => {
              const source = kind === 'debug' ? (options?.debugItems ?? []) : (options?.items ?? []);
              return of(source.filter((item) => !item.tech || item.tech === tech));
            }),
            loadSystemDesignList: jasmine
              .createSpy('loadSystemDesignList')
              .and.returnValue(of(options?.systemDesignItems ?? [])),
          },
        },
        {
          provide: UserProgressService,
          useValue: {
            solvedIds: computed(() => solvedIds()),
          },
        },
        {
          provide: AuthService,
          useValue: {
            user: signal(options?.user ?? null),
          },
        },
        {
          provide: SeoService,
          useValue: {
            updateTags: jasmine.createSpy('updateTags'),
            buildCanonicalUrl: jasmine.createSpy('buildCanonicalUrl').and.callFake((value: string) => value),
          },
        },
        {
          provide: CodeStorageService,
          useValue: { listEditedDraftsAsync: () => Promise.resolve(options?.drafts ?? []) },
        },
        {
          provide: AttemptInsightsService,
          useValue: { latestRunsByQuestion: () => new Map(options?.runs ?? []) },
        },
        {
          provide: AnalyticsService,
          useValue: { track: jasmine.createSpy('track').and.returnValue(true) },
        },
        {
          provide: EssentialQuestionsService,
          useValue: { loadRanks: () => of(options?.ranks ?? new Map()) },
        },
        {
          provide: OnboardingService,
          useValue: {
            getProfile: () => (options?.onboardingRole
              ? { targetRole: options.onboardingRole, framework: 'javascript', timeline: 'ongoing' }
              : null),
          },
        },
        {
          provide: CodingListStateService,
          useValue: {
            globalCodingState: options?.savedState ?? {},
          },
        },
        {
          provide: Location,
          useValue: {
            path: () => '/coding?tech=javascript',
          },
        },
      ],
    }).compileComponents();

    options?.beforeCreate?.();
    const fixture = TestBed.createComponent(CodingListComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  const question = (overrides: Partial<any> = {}) => ({
    id: 'js-safe-json-parse',
    title: 'Safe JSON parse',
    type: 'coding',
    technology: 'javascript',
    access: 'free',
    difficulty: 'easy',
    importance: 3,
    tech: 'javascript',
    tags: [],
    companies: [],
    description: 'Parse JSON safely.',
    ...overrides,
  });

  it('strips inline markup from row description previews', async () => {
    const fixture = await createComponent();
    const component = fixture.componentInstance;

    expect(component.descriptionText(question({
      description: { summary: 'Implement `compose(...fns)` from **right to left**.' },
    }) as any)).toBe('Implement compose(...fns) from right to left.');
    expect(component.descriptionText(question({ description: 'Parse &amp; keep entities.' }) as any)).toBe('Parse & keep entities.');
  });

  it('labels output-formatted trivia rows as Output while preserving standard kind labels', async () => {
    const fixture = await createComponent();
    const component = fixture.componentInstance;

    expect(component.questionRowKindLabel(question({ __kind: 'trivia', type: 'trivia' }) as any)).toBe('Concept');
    expect(component.questionRowKindLabel(question({
      __kind: 'trivia',
      type: 'trivia',
      questionFormat: 'output',
    }) as any)).toBe('Output');
    // A coding row in the coding list says nothing: every row there is coding.
    expect(component.questionRowKindLabel(question({ __kind: 'coding' }) as any)).toBe('');
    expect(component.questionRowKindLabel(question({ __kind: 'coding', __debug: true }) as any)).toBe('Debugging');
  });

  it('gives the question catalog search control an accessible name', async () => {
    const fixture = await createComponent();
    const search = fixture.nativeElement.querySelector('[data-testid="coding-list-search"]') as HTMLInputElement;

    expect(search.getAttribute('aria-label')).toBe('Search questions');
  });

  it('renders solved styling without visible solved text for solved questions in the list', async () => {
    const fixture = await createComponent({
      items: [question()],
      solved: ['js-safe-json-parse'],
    });

    const host = fixture.nativeElement as HTMLElement;
    const solvedMark = host.querySelector('[data-testid="question-card-solved-mark-js-safe-json-parse"]');
    const solvedCard = host.querySelector('[data-testid="question-card-js-safe-json-parse"]');

    expect(solvedMark).not.toBeNull();
    expect(solvedCard?.classList.contains('is-solved')).toBeTrue();
    expect(solvedCard?.textContent || '').not.toContain('Solved');
  });

  it('lets RouterLink exclusively own whole-card navigation while preserving practice state', async () => {
    const fixture = await createComponent({
      queryParams: { tech: 'javascript', kind: 'coding' },
      items: [question({ id: 'js-number-clamp', title: 'Clamp' })],
    });
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigate').and.resolveTo(true);
    const navigateByUrl = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    const row = fixture.nativeElement.querySelector(
      '[data-testid="question-card-js-number-clamp"]',
    ) as HTMLAnchorElement | null;

    expect(row).not.toBeNull();
    row!.click();
    await fixture.whenStable();

    expect(navigate).not.toHaveBeenCalled();
    expect(navigateByUrl).toHaveBeenCalledTimes(1);

    const [urlTree, extras] = navigateByUrl.calls.mostRecent().args;
    expect(urlTree instanceof UrlTree).toBeTrue();
    expect(router.serializeUrl(urlTree as UrlTree)).toBe('/javascript/coding/js-number-clamp');
    expect(extras?.state).toEqual(jasmine.objectContaining({
      // Each item carries its access, so the task page's Next can step over the Premium ones.
      session: {
        items: [{ tech: 'javascript', kind: 'coding', id: 'js-number-clamp', access: 'free' }],
        index: 0,
      },
      returnToUrl: '/coding?tech=javascript',
      returnLabel: 'All questions',
    }));
  });

  it('hands the rows of a list one shared practice session, and a filtered list its own', async () => {
    const fixture = await createComponent({
      queryParams: { tech: 'javascript', kind: 'coding' },
      items: [question({ id: 'js-a', title: 'A' }), question({ id: 'js-b', title: 'B' })],
    });
    const component = fixture.componentInstance;
    const sessions = async () => {
      const list = (await firstValueFrom(component.visible$))!;
      return list.map((row) => component.stateForNav(list, row, null).session);
    };

    const all = await sessions();
    expect(all.map(({ items, index }) => items[index].id)).toEqual(['js-a', 'js-b']);
    // The template asks for it on every check: a copy per row made each check of 371 rows build 138,000 objects.
    expect(all[1].items).toBe(all[0].items);

    (fixture.nativeElement.querySelector('[data-testid="coding-list-search"]') as HTMLInputElement).value = 'B';
    fixture.nativeElement.querySelector('[data-testid="coding-list-search"]').dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect((await sessions()).map(({ items, index }) => [index, items.map((item) => item.id)])).toEqual([[0, ['js-b']]]);
  });

  it('does not render question-level company attribution badges from internal company tags', async () => {
    const fixture = await createComponent({
      items: [question({ companies: ['google', 'meta'] })],
    });
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('[data-testid^="company-signal-"]')).toBeNull();
    expect(host.textContent || '').not.toContain('Google +1');
  });

  it('keeps canonical company tags for route filtering while explaining the editorial grouping', async () => {
    const fixture = await createComponent({
      source: 'company',
      kind: 'coding',
      companySlug: 'google',
      queryParams: {},
      items: [
        question({ id: 'google-grouped', title: 'Grouped for Google practice', companies: ['google'] }),
        question({ id: 'amazon-grouped', title: 'Grouped for Amazon practice', companies: ['amazon'] }),
      ],
      debugItems: [
        question({ id: 'google-debug', title: 'Fix a Google bug', companies: ['google'] }),
        question({ id: 'amazon-debug', title: 'Fix an Amazon bug', companies: ['amazon'] }),
      ],
    });
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('[data-testid="question-card-google-grouped"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="question-card-amazon-grouped"]')).toBeNull();
    // The company's debugging tasks sit in its coding set and open on their own route.
    const debugCard = host.querySelector('[data-testid="question-card-google-debug"]') as HTMLElement | null;
    expect(debugCard?.textContent).toContain('Debugging');
    expect(debugCard?.querySelector('a')?.getAttribute('href') ?? debugCard?.getAttribute('href')).toBe('/javascript/debug/google-debug');
    expect(host.querySelector('[data-testid="question-card-amazon-debug"]')).toBeNull();
    expect(host.querySelector('[data-testid^="company-signal-"]')).toBeNull();
    expect(host.querySelector('[data-testid="company-practice-disclaimer"]')?.textContent?.trim()).toBe(
      'Editorial practice groupings, not verified official interview questions or endorsements.',
    );
  });

  it('labels importance-derived ordering as editorial practice priority', async () => {
    const fixture = await createComponent({
      items: [question({ importance: 5 })],
    });
    const host = fixture.nativeElement as HTMLElement;
    const text = host.textContent || '';

    expect(host.querySelector('.fa-filter-section__title')?.textContent).toContain('Difficulty');
    expect(text).toContain('Practice priority');
    expect(text).toContain(
      'Practice priority is relative FrontendAtlas editorial ordering—not measured interview frequency.',
    );
    // The recommended order ranks by priority, so each row reads it out instead of drawing it.
    expect(host.querySelector('[aria-label="Practice priority: High"]')).toBeNull();
    expect(host.querySelector('.fa-question-row__sr-meta')?.textContent).toContain('Practice priority: High');
    fixture.componentInstance.setSort('title-asc');
    fixture.detectChanges();
    expect(host.querySelector('[aria-label="Practice priority: High"]')?.textContent).toContain('Priority: High');
    expect(text).not.toContain('Importance: High to Low');
  });

  it('names each sort order once and opens the menu toward the free side of its trigger', async () => {
    const fixture = await createComponent({ items: [question()] });
    const labels = fixture.componentInstance.sortOptions.map((option) => option.label);
    expect(new Set(labels).size).toBe(labels.length);

    const host = fixture.nativeElement as HTMLElement;
    const trigger = host.querySelector<HTMLElement>('[data-testid="coding-list-sort-trigger"]')!;
    const rect = spyOn(trigger, 'getBoundingClientRect');
    const openAt = (right: number) => {
      rect.and.returnValue({ right } as DOMRect);
      trigger.click();
      fixture.detectChanges();
      return host.querySelector('.fa-sort__menu')!.classList.contains('fa-sort__menu--start');
    };

    // A phone wraps the sort to the start of its row: the 260px menu has no room on the trigger's left.
    expect(openAt(238)).toBeTrue();
    trigger.click();
    expect(openAt(1200)).toBeFalse();
  });

  it('frames the default global coding route as a frontend coding challenge hub', async () => {
    const fixture = await createComponent({
      queryParams: { reset: '1' },
    });
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('.fa-page-kicker')?.textContent?.trim()).toBe('Coding Challenge Hub');
    expect(host.querySelector('.fa-page-title')?.textContent?.trim()).toBe('Frontend Coding Challenges');
    expect(host.textContent || '').toContain('Build and debug focused frontend prompts');
    const starts = host.querySelector('[data-testid="coding-start-paths"]') as HTMLElement;
    expect(starts.textContent).toContain('New to coding interviews?');
    expect(starts.textContent).toContain('Interview coming up?');
    expect(host.querySelector('[data-testid="coding-start-interview"]')?.textContent?.trim()).toBe('Start with Debounce');
    // The primary action keeps its room beside the starts, hidden, until a filter swaps the two.
    expect(starts.classList).not.toContain('is-swapped-out');
    expect(host.querySelector('[data-testid="coding-list-primary-action"]')?.closest('.fa-start-primary')?.classList)
      .toContain('is-swapped-out');
    expect(host.textContent).not.toContain('Essential 60 #1');
    expect(Array.from(host.querySelectorAll('[data-testid="coding-list-fit-pill"]')).map((pill) =>
      pill.textContent?.trim()
    )).toEqual(['Real prompts', 'Starter code', 'Tests', 'Solutions + follow-ups', 'Free to start']);
    expect(host.textContent || '').toContain('Selected frontend coding challenges are free to start');
    expect(host.querySelector('[data-testid="interview-hub-support-link"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="essential-questions-support-link"]')).not.toBeNull();

    const results = host.querySelector('[data-testid="coding-list-results"]') as HTMLElement | null;
    const discovery = host.querySelector('[data-testid="coding-discovery-sections"]') as HTMLElement | null;
    expect(results).not.toBeNull();
    expect(discovery).not.toBeNull();
    expect(results!.compareDocumentPosition(discovery!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('swaps a visitor\'s first-visit starts for the primary action in one cell when a filter applies', async () => {
    const fixture = await createComponent({ queryParams: { reset: '1' } });
    const host = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.toggleDiff('hard', true);
    fixture.detectChanges();

    // Both stay in the cell, so on a wide screen the header keeps its height (the prod e2e test measures it).
    expect(host.querySelector('[data-testid="coding-start-paths"]')?.classList).toContain('is-swapped-out');
    expect(host.querySelector('.fa-start-primary')?.classList).not.toContain('is-swapped-out');
    expect(host.querySelector('.fa-start-primary [data-testid="coding-list-primary-action"]')?.textContent?.trim())
      .toBe('Start first question');
  });

  it('keeps clean technology question links available with empty results and follows filter changes', async () => {
    const fixture = await createComponent({ queryParams: { reset: '1' } });
    const hrefs = () => Array.from(fixture.nativeElement.querySelectorAll(
      '[data-testid="coding-tech-question-hubs"] a',
    ) as NodeListOf<HTMLAnchorElement>, (link) => link.getAttribute('href'));
    const technologies = ['javascript', 'react', 'angular', 'vue', 'html', 'css'] as const;
    const allHubs = [...technologies, 'html-css'].map((tech) => `/${tech}/interview-questions`);

    expect(hrefs()).toEqual(allHubs);
    for (const tech of technologies) {
      fixture.componentInstance.toggleTech(tech);
      fixture.detectChanges();
      expect(hrefs()).withContext(`Selected ${tech}`).toEqual([`/${tech}/interview-questions`]);
      fixture.componentInstance.toggleTech(tech);
      fixture.detectChanges();
      expect(hrefs()).withContext(`Cleared ${tech}`).toEqual(allHubs);
    }
  });

  it('omits technology question links in formats view', async () => {
    const fixture = await createComponent({ queryParams: { view: 'formats', category: 'ui', reset: '1' } });
    expect(fixture.nativeElement.querySelector('[data-testid="coding-tech-question-hubs"]')).toBeNull();
  });

  it('omits global technology discovery in a company question list', async () => {
    const fixture = await createComponent({ source: 'company', companySlug: 'google' });
    expect(fixture.nativeElement.querySelector('[data-testid="coding-tech-question-hubs"]')).toBeNull();
  });

  it('links the coding priority pages between the technology hubs and discovery, regardless of the tech filter', async () => {
    const fixture = await createComponent({ queryParams: { reset: '1' } });
    const host = fixture.nativeElement as HTMLElement;
    const routes = CODING_PRIORITY_LINK_GROUPS.flatMap((group) => group.links.map((link) => link.route));
    const priorityHrefs = () => Array.from(
      host.querySelectorAll('[data-testid="coding-priority-links"] a'),
      (link) => link.getAttribute('href'),
    );

    expect(routes).toContain('/system-design/dashboard-widgets-draggable-resizable');
    expect(priorityHrefs()).toEqual(routes);
    // The hub contract counts every anchor in its container, so the priority block must stay outside it.
    expect(host.querySelectorAll('[data-testid="coding-tech-question-hubs"] a').length).toBe(7);

    const hubs = host.querySelector('[data-testid="coding-tech-question-hubs"]') as HTMLElement;
    const block = host.querySelector('[data-testid="coding-priority-links"]') as HTMLElement;
    const discovery = host.querySelector('[data-testid="coding-discovery-sections"]') as HTMLElement;
    expect(hubs.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(block.compareDocumentPosition(discovery) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    fixture.componentInstance.toggleTech('react');
    fixture.detectChanges();
    expect(priorityHrefs()).toEqual(routes);
  });

  it('omits the coding priority pages in formats view', async () => {
    const fixture = await createComponent({ queryParams: { view: 'formats', category: 'ui', reset: '1' } });
    expect(fixture.nativeElement.querySelector('[data-testid="coding-priority-links"]')).toBeNull();
  });

  it('omits the coding priority pages in a company question list', async () => {
    const fixture = await createComponent({ source: 'company', companySlug: 'google' });
    expect(fixture.nativeElement.querySelector('[data-testid="coding-priority-links"]')).toBeNull();
  });

  it('renders free coding hub discovery anchors by technology and skips premium discovery items', async () => {
    const fixture = await createComponent({
      queryParams: { reset: '1' },
      items: [
        question({ id: 'js-debounce', title: 'Debounce Function', importance: 5, difficulty: 'intermediate' }),
        question({ id: 'react-state-toggle', title: 'React State Toggle', technology: 'react', tech: 'react', importance: 5 }),
        question({ id: 'react-premium-grid', title: 'React Premium Grid', technology: 'react', tech: 'react', access: 'premium', importance: 6 }),
        question({ id: 'angular-form-control', title: 'Angular Form Control', technology: 'angular', tech: 'angular' }),
        question({ id: 'vue-todo-list', title: 'Vue Todo List', technology: 'vue', tech: 'vue' }),
        question({ id: 'html-form-semantics', title: 'HTML Form Semantics', technology: 'html', tech: 'html' }),
        question({ id: 'css-card-grid', title: 'CSS Card Grid', technology: 'css', tech: 'css' }),
      ],
    });
    const host = fixture.nativeElement as HTMLElement;
    const discovery = host.querySelector('[data-testid="coding-discovery-sections"]') as HTMLElement | null;

    expect(discovery).not.toBeNull();
    expect(discovery?.textContent || '').toContain('JavaScript coding challenges');
    expect(discovery?.textContent || '').toContain('React UI challenges');
    expect(discovery?.textContent || '').toContain('Angular challenges');
    expect(discovery?.textContent || '').toContain('Vue challenges');
    expect(discovery?.textContent || '').toContain('HTML/CSS implementation exercises');
    expect(discovery?.textContent || '').toContain('Debugging challenges');
    expect(discovery?.querySelector('[data-testid="coding-discovery-link-js-debounce"]')?.getAttribute('href'))
      .toBe('/javascript/coding/js-debounce');
    expect(discovery?.querySelector('[data-testid="coding-discovery-link-react-state-toggle"]')?.getAttribute('href'))
      .toBe('/react/coding/react-state-toggle');
    // The debugging section lists the first free debug tasks by title, so read the JavaScript one it shows.
    const debugLink = discovery?.querySelector('[data-testid^="coding-discovery-link-js-debug-"]');
    const debugId = debugLink?.getAttribute('data-testid')?.replace('coding-discovery-link-', '');
    expect(debugLink?.getAttribute('href')).toBe(`/javascript/debug/${debugId}`);
    expect(discovery?.querySelector('[data-testid="coding-discovery-link-react-premium-grid"]')).toBeNull();
    expect(discovery?.textContent || '').not.toContain('React Premium Grid');
  });

  it('opens Debounce from the interview start even with a warm-up listed above it', async () => {
    const fixture = await createComponent({
      queryParams: { reset: '1' },
      items: [
        question({ id: 'css-selectors-text-basics', title: 'Selectors & Text Warm-Up', technology: 'css', tech: 'css', importance: 5 }),
        question({ id: 'js-debounce', title: 'Debounce Function', difficulty: 'intermediate', importance: 5 }),
      ],
    });
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigate').and.resolveTo(true);

    fixture.componentInstance.startPath('interview');

    expect(navigate.calls.mostRecent().args[0]).toEqual(['/', 'javascript', 'coding', 'js-debounce']);
  });

  it('lets a guest hide the tasks behind a lock with Free only, and a filter reset shows them again', async () => {
    const fixture = await createComponent({
      items: [
        question({ id: 'js-free-task', title: 'Free task' }),
        question({ id: 'js-locked-task', title: 'Locked task', access: 'premium' }),
      ],
    });
    const host = fixture.nativeElement as HTMLElement;
    const toggle = host.querySelector<HTMLButtonElement>('[data-testid="coding-list-free-only"]')!;
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-testid="question-card-js-locked-task"]')).not.toBeNull();

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-testid="question-card-js-locked-task"]')).toBeNull();
    expect(host.querySelector('[data-testid="question-card-js-free-task"]')).not.toBeNull();
    expect(host.querySelector('.fa-count-badge')?.textContent?.trim()).toBe('1 match');

    fixture.componentInstance.resetAllFilters();
    fixture.detectChanges();
    expect(host.querySelector('[data-testid="question-card-js-locked-task"]')).not.toBeNull();

    // A choice made before upgrading hides nothing once the member's account arrives.
    fixture.componentInstance.toggleFreeOnly();
    fixture.detectChanges();
    expect(host.querySelector('[data-testid="question-card-js-locked-task"]')).toBeNull();
    (TestBed.inject(AuthService).user as any).set({ _id: 'premium-user', accessTier: 'premium' });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(host.querySelector('[data-testid="question-card-js-locked-task"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="coding-list-free-only"]')).toBeNull();
  });

  it('names a task the viewer cannot open as Premium on its row, first among its chips, and not for a member', async () => {
    const fixture = await createComponent({
      items: [
        question({ id: 'js-free-task', title: 'Free task' }),
        question({ id: 'js-locked-task', title: 'Locked task', access: 'premium' }),
      ],
    });
    const host = fixture.nativeElement as HTMLElement;
    const chips = (id: string) => Array.from(
      host.querySelectorAll(`[data-testid="question-card-${id}"] .fa-question-row__meta-chip`),
    ).map((chip) => chip.textContent?.trim());
    // First in a right-aligned group, so the difficulty and technology chips keep their places on every row.
    expect(chips('js-locked-task')[0]).toBe('Premium');
    expect(chips('js-free-task')).not.toContain('Premium');

    (TestBed.inject(AuthService).user as any).set({ _id: 'premium-user', accessTier: 'premium' });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(chips('js-locked-task')).not.toContain('Premium');
  });

  it('shows every active filter above the list and removes each one on its own', async () => {
    const fixture = await createComponent({
      queryParams: { tech: 'javascript', diff: 'easy', q: 'clamp', access: 'free' },
      items: [question({ id: 'js-number-clamp', title: 'Clamp', difficulty: 'easy' })],
    });
    const host = fixture.nativeElement as HTMLElement;
    const labels = () => Array.from(host.querySelectorAll('[data-testid^="coding-active-filter-"]'))
      .map((chip) => (chip.textContent || '').replace('Remove filter:', '').trim());

    expect(labels()).toEqual(['“clamp”', 'JavaScript', 'Easy', 'Free only']);

    (host.querySelector('[data-testid="coding-active-filter-diff:easy"]') as HTMLElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.diffs$.value).toEqual([]);
    expect(labels()).toEqual(['“clamp”', 'JavaScript', 'Free only']);

    (host.querySelector('[data-testid="coding-active-filters-clear"]') as HTMLElement).click();
    fixture.detectChanges();
    expect(host.querySelector('[data-testid="coding-active-filters"]')).toBeNull();
    expect(fixture.componentInstance.freeOnly$.value).toBeFalse();
  });

  /** Reads the stubbed drafts as the browser does after the first render (the specs render as the server). */
  async function loadDrafts(fixture: { componentInstance: CodingListComponent; detectChanges(): void; whenStable(): Promise<unknown> }) {
    await (fixture.componentInstance as any).loadPracticeProgress();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('offers the newest unsolved draft the viewer can open as Continue, with its last run, and marks drafted rows', async () => {
    const fixture = await createComponent({
      user: { _id: 'returning-user', accessTier: 'free' },
      solved: ['js-solved'],
      items: [
        question({ id: 'js-solved', title: 'Solved task' }),
        question({ id: 'js-older-draft', title: 'Older draft' }),
        question({ id: 'js-newer-draft', title: 'Newer draft' }),
        question({ id: 'js-locked-draft', title: 'Locked draft', access: 'premium' }),
      ],
      drafts: [
        { questionId: 'js-locked-draft', editedAt: 900 },
        { questionId: 'js-solved', editedAt: 500 },
        { questionId: 'js-newer-draft', editedAt: 300 },
        { questionId: 'js-older-draft', editedAt: 100 },
      ],
      runs: [['js-newer-draft', { passCount: 2, totalCount: 4, ts: 400 }]],
    });
    await loadDrafts(fixture);
    const host = fixture.nativeElement as HTMLElement;

    const card = host.querySelector('[data-testid="coding-continue-card"]') as HTMLElement;
    expect(card.querySelector('.fa-continue__title')?.textContent?.trim()).toBe('Newer draft');
    expect(card.textContent).toContain('Last run: 2 of 4 passed');
    const link = card.querySelector('[data-testid="coding-continue-link"]') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/javascript/coding/js-newer-draft');
    const status = (id: string) => host.querySelector(`[data-testid="question-card-${id}"] .fa-question-row__status`)!;
    expect(status('js-newer-draft').classList).toContain('is-in-progress');
    expect(status('js-solved').classList).not.toContain('is-in-progress');

    spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    link.click();
    expect(TestBed.inject(AnalyticsService).track).toHaveBeenCalledWith('coding_continue_clicked', {
      question_id: 'js-newer-draft',
      tech: 'javascript',
      has_run: true,
    });
  });

  it('does not offer a visitor a draft whose last run passed every test, since a visitor has no solved list', async () => {
    const items = [question({ id: 'js-passed', title: 'Passed draft' }), question({ id: 'js-open', title: 'Open draft' })];
    const drafts = [{ questionId: 'js-passed', editedAt: 300 }, { questionId: 'js-open', editedAt: 100 }];
    const runs: Array<[string, { passCount: number; totalCount: number; ts: number }]> = [
      ['js-passed', { passCount: 7, totalCount: 7, ts: 350 }],
      ['js-open', { passCount: 1, totalCount: 5, ts: 150 }],
    ];
    const title = (fixture: { nativeElement: unknown }) => (fixture.nativeElement as HTMLElement)
      .querySelector('[data-testid="coding-continue-card"] .fa-continue__title')?.textContent?.trim();

    const visitor = await createComponent({ items, drafts, runs });
    await loadDrafts(visitor);
    expect(title(visitor)).toBe('Open draft');

    // An account's solved list says what is finished: a full pass that was never submitted is still offered.
    TestBed.resetTestingModule();
    const account = await createComponent({ user: { _id: 'returning-user', accessTier: 'free' }, items, drafts, runs });
    await loadDrafts(account);
    expect(title(account)).toBe('Passed draft');
  });

  it('narrows the list by progress, hides solved tasks in one click, and clears both ways', async () => {
    const fixture = await createComponent({
      user: { _id: 'returning-user', accessTier: 'free' },
      solved: ['js-a'],
      items: [question({ id: 'js-a', title: 'A' }), question({ id: 'js-b', title: 'B' }), question({ id: 'js-c', title: 'C' })],
      drafts: [{ questionId: 'js-b', editedAt: 100 }],
    });
    await loadDrafts(fixture);
    const host = fixture.nativeElement as HTMLElement;
    const rows = () => Array.from(host.querySelectorAll('[data-testid^="question-card-js-"]')).map((row) => row.getAttribute('data-testid'));
    const component = fixture.componentInstance;

    const hideSolved = host.querySelector<HTMLButtonElement>('[data-testid="coding-list-hide-solved"]')!;
    hideSolved.click();
    fixture.detectChanges();
    expect(hideSolved.getAttribute('aria-pressed')).toBe('true');
    expect(rows()).toEqual(['question-card-js-b', 'question-card-js-c']);
    expect(host.querySelector('[data-testid="coding-active-filter-progress"]')?.textContent).toContain('Not solved');
    expect(TestBed.inject(AnalyticsService).track).toHaveBeenCalledWith('coding_progress_filter_changed', {
      filter: 'unsolved',
      control: 'toolbar',
    });

    component.setProgressFilter('in-progress');
    fixture.detectChanges();
    expect(rows()).toEqual(['question-card-js-b']);
    expect(hideSolved.getAttribute('aria-pressed')).toBe('false');

    component.setProgressFilter('solved');
    fixture.detectChanges();
    expect(rows()).toEqual(['question-card-js-a']);

    (host.querySelector('[data-testid="coding-active-filter-progress"]') as HTMLElement).click();
    fixture.detectChanges();
    expect(rows().length).toBe(3);

    component.setProgressFilter('unsolved');
    component.resetAllFilters();
    fixture.detectChanges();
    expect(component.progressFilter$.value).toBe('all');
    expect(rows().length).toBe(3);
  });

  it('gives a visitor the In progress view only, once a draft exists, and ignores a view kept from an account', async () => {
    const drafts: Array<{ questionId: string; editedAt: number }> = [];
    const fixture = await createComponent({
      items: [question({ id: 'js-a', title: 'A' }), question({ id: 'js-b', title: 'B' })],
      drafts,
    });
    const host = fixture.nativeElement as HTMLElement;
    const component = fixture.componentInstance;
    const rows = () => host.querySelectorAll('[data-testid^="question-card-js-"]').length;
    expect(host.querySelector('[data-testid="filter-progress"]')).toBeNull();

    component.progressFilter$.next('solved');
    fixture.detectChanges();
    expect(rows()).toBe(2);
    expect(host.querySelector('[data-testid="coding-active-filter-progress"]')).toBeNull();

    drafts.push({ questionId: 'js-b', editedAt: 100 });
    await loadDrafts(fixture);
    const options = Array.from(host.querySelectorAll('[data-testid^="filter-progress-"]')).map((el) => el.textContent?.trim());
    expect(options).toEqual(['All', 'In progress']);
    expect(host.querySelector('[data-testid="coding-list-hide-solved"]')).toBeNull();
    expect(host.querySelector('[data-testid="coding-progress-stats"]')).toBeNull();

    (host.querySelector('[data-testid="filter-progress-in-progress"] input') as HTMLInputElement).click();
    fixture.detectChanges();
    expect(rows()).toBe(1);

    const radio = host.querySelector('[data-testid="filter-progress-in-progress"] input');
    fixture.detectChanges();
    // A Progress radio survives a check: a rebuilt one is detached mid-click and never fires change.
    expect(host.querySelector('[data-testid="filter-progress-in-progress"] input')).toBe(radio);
  });

  it('shows a signed-in user how many tasks they solved and their streak', async () => {
    const fixture = await createComponent({
      user: { _id: 'returning-user', accessTier: 'free', stats: { streak: { current: 3 } } },
      solved: ['js-a', 'js-b'],
      items: [question({ id: 'js-a', title: 'A' }), question({ id: 'js-b', title: 'B' })],
    });

    const stats = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="coding-progress-stats"]');
    expect(stats?.textContent?.trim()).toBe('2 solved · 3-day streak');
  });

  it('opens each first-visit start on its first task, with the path as the task page\'s Prev and Next', async () => {
    const fixture = await createComponent({
      queryParams: { reset: '1' },
      items: [
        question({ id: 'js-debounce', title: 'Debounce', difficulty: 'intermediate', importance: 5 }),
        question({ id: 'js-throttle', title: 'Throttle', difficulty: 'intermediate', access: 'premium' }),
        question({ id: 'js-sum', title: 'Sum', importance: 4 }),
        question({ id: 'html-warmup', title: 'Warm-Up: Basic Structure', tech: 'html', technology: 'html' }),
      ],
      ranks: new Map([['coding:js-debounce', 1], ['coding:js-throttle', 3]]),
    });
    const host = fixture.nativeElement as HTMLElement;
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    const opened = () => {
      const [commands, extras] = navigate.calls.mostRecent().args as [unknown[], { state: any }];
      return { commands, path: extras.state.session.items.map((item: { id: string }) => item.id) };
    };

    (host.querySelector('[data-testid="coding-start-warmups"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(opened()).toEqual({ commands: ['/', 'javascript', 'coding', 'js-sum'], path: ['js-sum', 'html-warmup'] });
    expect(TestBed.inject(AnalyticsService).track).toHaveBeenCalledWith('coding_start_entry_clicked', { entry: 'warmups' });

    (host.querySelector('[data-testid="coding-start-interview"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(opened()).toEqual({
      commands: ['/', 'javascript', 'coding', 'js-debounce'],
      path: ['js-debounce', 'js-throttle', 'js-sum'],
    });
    expect(TestBed.inject(AnalyticsService).track).toHaveBeenCalledWith('coding_start_entry_clicked', { entry: 'interview' });
  });

  it('orders one technology by Essential 60 rank, or warm-ups first for a self-declared junior', async () => {
    const items = [
      question({ id: 'js-warmup', title: 'Warm-Up: Sum', importance: 2 }),
      question({ id: 'js-easy', title: 'Easy one', importance: 4 }),
      question({ id: 'js-promise-any', title: 'Promise.any', difficulty: 'intermediate', importance: 3 }),
      question({ id: 'js-debounce', title: 'Debounce', difficulty: 'intermediate', importance: 5 }),
    ];
    const ranks = new Map([['coding:js-debounce', 1], ['coding:js-promise-any', 21]]);
    const order = (fixture: { nativeElement: HTMLElement }) => Array.from(fixture.nativeElement
      .querySelectorAll('[data-testid^="question-card-js-"]')).map((row) => row.getAttribute('data-testid')?.slice(14));

    const mid = await createComponent({ queryParams: { tech: 'javascript' }, items, ranks });
    expect(order(mid)).toEqual(['js-debounce', 'js-promise-any', 'js-easy', 'js-warmup']);

    TestBed.resetTestingModule();
    const junior = await createComponent({ queryParams: { tech: 'javascript' }, items, ranks, onboardingRole: 'junior_frontend' });
    expect(order(junior)).toEqual(['js-warmup', 'js-easy', 'js-debounce', 'js-promise-any']);
  });

  it('turns Free only on from a shared link', async () => {
    const fixture = await createComponent({
      queryParams: { access: 'free' },
      items: [
        question({ id: 'js-free-task', title: 'Free task' }),
        question({ id: 'js-locked-task', title: 'Locked task', access: 'premium' }),
      ],
    });
    const host = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance.freeOnly$.value).toBeTrue();
    expect(host.querySelector('[data-testid="question-card-js-locked-task"]')).toBeNull();
    expect(host.querySelector('[data-testid="question-card-js-free-task"]')).not.toBeNull();
  });

  it('keeps filtered library start actions tied to the first visible unlocked row', async () => {
    const fixture = await createComponent({
      queryParams: { tech: 'react', kind: 'coding' },
      items: [
        question({ id: 'js-debounce', title: 'Debounce Function', difficulty: 'intermediate', importance: 5 }),
        question({ id: 'react-counter', title: 'React Counter', technology: 'react', tech: 'react', importance: 4 }),
      ],
    });
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigate').and.resolveTo(true);

    fixture.componentInstance.openFirstVisible();
    await fixture.whenStable();

    expect(navigate).not.toHaveBeenCalledWith(['/', 'javascript', 'coding', 'js-debounce']);
    expect(navigate.calls.mostRecent().args[0]).toEqual(['/', 'react', 'coding', 'react-counter']);
  });

  it('sends a returning visitor to the first open task they have not solved', async () => {
    const fixture = await createComponent({
      queryParams: { tech: 'javascript' },
      user: { _id: 'returning-user', accessTier: 'free' },
      solved: ['js-first'],
      items: [
        question({ id: 'js-first', title: 'First task', importance: 5 }),
        question({ id: 'js-locked', title: 'Locked task', access: 'premium', importance: 5 }),
        question({ id: 'js-second', title: 'Second task', importance: 4 }),
      ],
    });
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigate').and.resolveTo(true);

    expect(fixture.componentInstance.primaryActionLabel()).toBe('Open next unsolved task');
    fixture.componentInstance.openFirstVisible();
    await fixture.whenStable();

    expect(navigate.calls.mostRecent().args[0]).toEqual(['/', 'javascript', 'coding', 'js-second']);
  });

  it('finds a task by a tag or its description and lists title matches first', async () => {
    const fixture = await createComponent({
      queryParams: { q: 'closure' },
      items: [
        question({ id: 'js-once', title: 'Once', tags: ['closure'], importance: 5 }),
        question({ id: 'js-counter-fn', title: 'Create a Counter Function', description: 'Keep the count in a closure.', importance: 4 }),
        question({ id: 'js-closure-basics', title: 'Closure Basics', importance: 1 }),
        question({ id: 'js-flatten', title: 'Flatten', description: 'Flatten nested arrays.', importance: 5 }),
      ],
    });
    const host = fixture.nativeElement as HTMLElement;
    const ids = Array.from(host.querySelectorAll('[data-testid^="question-card-"]'))
      .map((card) => card.getAttribute('data-testid'));

    expect(ids[0]).toBe('question-card-js-closure-basics');
    expect(ids).toContain('question-card-js-once');
    expect(ids).toContain('question-card-js-counter-fn');
    expect(ids).not.toContain('question-card-js-flatten');
  });

  it('finds a task by the words of a search, however they are written', async () => {
    const items = [
      question({ id: 'js-promise-all', title: 'Implement Promise.all', tags: ['promise', 'async'] }),
      question({ id: 'js-sleep', title: 'Sleep', tags: ['promise'], description: 'A promise that all callers can await.' }),
      question({ id: 'react-tictactoe', title: 'Tic-Tac-Toe (Component State + Winner Detection)', tech: 'react' }),
    ];
    const idsFor = async (q: string) => {
      TestBed.resetTestingModule();
      const fixture = await createComponent({ queryParams: { q }, items });
      return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[data-testid^="question-card-"]'))
        .map((card) => card.getAttribute('data-testid')!.replace('question-card-', ''));
    };

    expect(await idsFor('promise all')).toEqual(['js-promise-all', 'js-sleep']);
    expect(await idsFor('Tic tac toe')).toEqual(['react-tictactoe']);
    expect(await idsFor('js sleep')).toEqual(['js-sleep']);
    expect(await idsFor('promise zebra')).toEqual([]);
  });

  it('offers the concept list when a search finds no coding task', async () => {
    const fixture = await createComponent({
      queryParams: { q: 'event loop' },
      items: [question({ id: 'js-flatten', title: 'Flatten', description: 'Flatten nested arrays.' })],
    });
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    const host = fixture.nativeElement as HTMLElement;
    const offer = host.querySelector<HTMLButtonElement>('[data-testid="coding-empty-search-concepts"]');

    expect(offer?.textContent).toContain('event loop');
    offer!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedKind$.value).toBe('trivia');
  });

  it('opens a shared filter link on the coding list even when the visitor last browsed concepts', async () => {
    const savedState = {
      tech: {
        searchTerm: '', sliderValue: 0, diffs: [], impTiers: [], selectedTags: [], sort: 'default',
        tagMatchMode: 'all', selectedTech: null, selectedKind: 'trivia', selectedCategory: null,
      },
    };
    const shared = await createComponent({ queryParams: { tech: 'javascript', diff: 'easy' }, savedState });
    expect(shared.componentInstance.selectedKind$.value).toBe('coding');

    // A bare /coding still brings the visitor back to the list they left (and writes it into the URL).
    TestBed.resetTestingModule();
    const plain = await createComponent({
      queryParams: {},
      savedState,
      beforeCreate: () => spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true),
    });
    expect(plain.componentInstance.selectedKind$.value).toBe('trivia');
  });

  describe('the filters of the last visit', () => {
    const left = {
      searchTerm: 'primitives references', sliderValue: 5, diffs: ['hard'], impTiers: ['low'], selectedTags: ['async'],
      sort: 'title-asc', tagMatchMode: 'any', selectedTech: 'javascript', selectedKind: 'trivia', selectedCategory: null,
    };
    const filtersOf = ({ componentInstance: list }: { componentInstance: CodingListComponent }) => ({
      search: list.searchTerm, tech: list.selectedTech$.value, kind: list.selectedKind$.value, diffs: list.diffs$.value,
      priorities: list.impTiers$.value, tags: list.selectedTags$.value, order: list.sort$.value,
    });
    const spyOnNavigate = () => spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);

    it('stay out of a link that names another list, except for the order', async () => {
      const fixture = await createComponent({
        queryParams: { tech: 'react', kind: 'coding' },
        savedState: { tech: left },
        items: [question({ id: 'react-counter', title: 'React Counter', tech: 'react' })],
      });

      expect(filtersOf(fixture)).toEqual({
        search: '', tech: 'react', kind: 'coding', diffs: [], priorities: [], tags: [], order: 'title-asc',
      });
      expect(fixture.nativeElement.querySelector('[data-testid="question-card-react-counter"]')).not.toBeNull();
    });

    it('come back with a bare /coding, without the text they searched for', async () => {
      const fixture = await createComponent({ queryParams: {}, savedState: { tech: left }, beforeCreate: spyOnNavigate });

      expect(filtersOf(fixture)).toEqual({
        search: '', tech: 'javascript', kind: 'trivia', diffs: ['hard'], priorities: ['low'], tags: ['async'], order: 'title-asc',
      });
    });

    it('leave a bare /coding without filters alone: navigating to the same address would scroll it to the top', async () => {
      const none = { ...left, searchTerm: '', diffs: [], impTiers: [], selectedTags: [], selectedTech: null, selectedKind: 'coding' };
      let navigate!: jasmine.Spy;
      await createComponent({ queryParams: {}, savedState: { tech: none }, beforeCreate: () => { navigate = spyOnNavigate(); } });

      expect(navigate).not.toHaveBeenCalled();
    });

    it('come back whole with the address the list had, such as after a reload', async () => {
      const fixture = await createComponent({
        queryParams: { tech: 'javascript', kind: 'trivia', q: 'primitives references', diff: 'hard', imp: 'low' },
        savedState: { tech: left },
      });

      expect(filtersOf(fixture)).toEqual({
        search: 'primitives references', tech: 'javascript', kind: 'trivia', diffs: ['hard'], priorities: ['low'],
        tags: ['async'], order: 'title-asc',
      });
    });

    it('stay out of a link to another practice type', async () => {
      const formats = { ...left, selectedTech: null, selectedKind: 'coding', selectedCategory: 'ui' };
      const other = await createComponent({
        queryParams: { view: 'formats', category: 'system' },
        savedState: { formats },
      });
      expect(other.componentInstance.selectedCategory$.value).toBe('system');
      expect(other.componentInstance.searchTerm).toBe('');
      expect(other.componentInstance.selectedTags$.value).toEqual([]);

      TestBed.resetTestingModule();
      const bare = await createComponent({ queryParams: { view: 'formats' }, savedState: { formats }, beforeCreate: spyOnNavigate });
      expect(bare.componentInstance.selectedCategory$.value).toBe('ui');
      expect(bare.componentInstance.searchTerm).toBe('');
      expect(bare.componentInstance.selectedTags$.value).toEqual(['async']);
    });
  });

  it('titles the hub for concept questions when Concepts is chosen', async () => {
    const fixture = await createComponent({
      queryParams: { kind: 'trivia' },
      items: [question({ id: 'js-closures', title: 'What is a closure?', type: 'trivia' })],
    });
    const component = fixture.componentInstance;

    expect(component.pageTitle()).toBe('Frontend Concept Questions');
    expect(component.pageFitPills()).not.toContain('Starter code');
    expect(component.primaryActionLabel()).toBe('Start first concept question');
    expect(component.pageAccessNote()).toContain('concept question');
  });

  it('lists the debugging tasks of the chosen technology with its coding tasks, on their own route', async () => {
    const fixture = await createComponent({
      queryParams: { tech: 'angular' },
      items: [question({ id: 'angular-counter', title: 'Angular Counter', technology: 'angular', tech: 'angular' })],
      debugItems: [
        question({ id: 'ng-debug-zoneless-board', title: 'Fix a zoneless board', technology: 'angular', tech: 'angular' }),
        question({ id: 'js-debug-off-by-one', title: 'Off by one', technology: 'javascript', tech: 'javascript' }),
      ],
    });
    const host = fixture.nativeElement as HTMLElement;
    const debugCard = host.querySelector('[data-testid="question-card-ng-debug-zoneless-board"]');

    expect(debugCard?.textContent).toContain('Debugging');
    expect(debugCard?.getAttribute('href')).toBe('/angular/debug/ng-debug-zoneless-board');
    expect(host.querySelector('[data-testid="question-card-js-debug-off-by-one"]')).toBeNull();
    expect(host.querySelector('.fa-count-badge')?.textContent?.trim()).toBe('2 matches');
  });

  it('opens formats UI as practice types with compact framework prep support', async () => {
    const fixture = await createComponent({
      queryParams: { view: 'formats', category: 'ui', reset: '1' },
    });
    const host = fixture.nativeElement as HTMLElement;
    const supportLink = host.querySelector('[data-testid="framework-prep-support-link"]') as HTMLAnchorElement | null;

    expect(host.querySelector('.fa-page-title')?.textContent?.trim()).toBe('Practice Types');
    expect(host.querySelector('[data-testid="coding-list-primary-action"]')?.textContent || '').toContain('Start format practice');
    expect(Array.from(host.querySelectorAll('[data-testid="coding-list-fit-pill"]')).map((pill) =>
      pill.textContent?.trim()
    )).toEqual(['Format-first', 'Good after basics']);
    expect(host.textContent || '').not.toContain('Coding route');
    expect(supportLink).not.toBeNull();
    expect(supportLink?.getAttribute('href')).toBe('/guides/framework-prep');
  });

  it('opens system design formats as system design practice and keeps detail links on /system-design/:id', async () => {
    const fixture = await createComponent({
      queryParams: { view: 'formats', category: 'system', reset: '1' },
      systemDesignItems: [
        {
          id: 'design-news-feed',
          title: 'Design a news feed',
          description: 'Plan feed rendering and delivery.',
          tags: ['system-design'],
          companies: [],
        },
      ],
    });
    const host = fixture.nativeElement as HTMLElement;
    const systemCard = host.querySelector('[data-testid="question-card-design-news-feed"]') as HTMLAnchorElement | null;

    expect(host.querySelector('.fa-page-kicker')?.textContent?.trim()).toBe('System Design Practice');
    expect(host.querySelector('.fa-page-title')?.textContent?.trim()).toBe('System Design Practice');
    expect(host.querySelector('[data-testid="coding-list-primary-action"]')?.textContent || '').toContain('Start system design prompt');
    expect(Array.from(host.querySelectorAll('[data-testid="coding-list-fit-pill"]')).map((pill) =>
      pill.textContent?.trim()
    )).toEqual(['Senior signal', 'Architecture + tradeoffs']);
    expect(host.textContent || '').not.toContain('Frontend coding challenges');
    expect(systemCard?.textContent || '').toContain('System design');
    expect(systemCard?.querySelector('[data-testid="coding-list-fit-pill"]')).toBeNull();
    expect(systemCard?.getAttribute('href')).toBe('/system-design/design-news-feed');
  });
});
