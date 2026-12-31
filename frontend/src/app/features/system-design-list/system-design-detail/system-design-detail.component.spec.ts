import { seoContentDateModified } from '../../../core/utils/seo-content-date.util';
import { signal } from '@angular/core';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { InterviewAvailabilityStore } from '../../../core/services/interview-availability.store';
import { AuthService } from '../../../core/services/auth.service';
import { BugReportService } from '../../../core/services/bug-report.service';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { QuestionService } from '../../../core/services/question.service';
import { SeoService } from '../../../core/services/seo.service';
import { SEO_SUPPRESS_TOKEN } from '../../../core/services/seo-context';
import { SystemDesignDetailComponent } from './system-design-detail.component';
import { StoryComponent } from './story/player/story.component';
import { TOAST_ENTRY } from './story/stories/toast/toast-entry';

describe('SystemDesignDetailComponent', () => {
  let bugReport: jasmine.SpyObj<BugReportService>;
  let seo: jasmine.SpyObj<SeoService>;
  let questionService: jasmine.SpyObj<QuestionService>;
  let analytics: jasmine.SpyObj<AnalyticsService>;
  let authUser: any;
  let interviewAvailability: jasmine.SpyObj<InterviewAvailabilityStore>;
  let originalHiddenDescriptor: PropertyDescriptor | undefined;

  beforeEach(async () => {
    originalHiddenDescriptor = Object.getOwnPropertyDescriptor(document, 'hidden');
    bugReport = jasmine.createSpyObj<BugReportService>('BugReportService', ['open']);
    seo = jasmine.createSpyObj<SeoService>('SeoService', ['updateTags', 'buildCanonicalUrl']);
    questionService = jasmine.createSpyObj<QuestionService>(
      'QuestionService',
      ['loadSystemDesign', 'loadSystemDesignQuestion', 'clearCache'],
    );
    questionService.loadSystemDesign.and.returnValue(of([]));
    questionService.loadSystemDesignQuestion.and.returnValue(of(null));
    analytics = jasmine.createSpyObj<AnalyticsService>('AnalyticsService', ['track']);
    seo.buildCanonicalUrl.and.callFake((value: string) => value);
    authUser = null;
    interviewAvailability = jasmine.createSpyObj<InterviewAvailabilityStore>(
      'InterviewAvailabilityStore',
      ['resolve'],
    );
    interviewAvailability.resolve.and.returnValue(of({
      enabled: true,
      accessMode: 'public',
      unavailableReason: null,
      quota: null,
      quotas: { coding: null, 'system-design': null },
      activeSession: null,
      lastResults: [],
      targets: [],
      formats: [],
      formatAvailability: [
        { format: 'coding', enabled: true, unavailableReason: null },
        { format: 'system-design', enabled: true, unavailableReason: null },
      ],
      levels: [],
      tracks: [],
      minViewportWidth: 768,
      timing: {
        mcqSeconds: 600,
        codingReadySeconds: 300,
        systemDesignSeconds: { junior: 600, mid: 900, senior: 1200 },
      },
    }));

    await TestBed.configureTestingModule({
      imports: [SystemDesignDetailComponent, RouterTestingModule],
      providers: [
        { provide: QuestionService, useValue: questionService },
        { provide: SeoService, useValue: seo },
        { provide: AuthService, useValue: { user: () => authUser, isLoggedIn: () => !!authUser } },
        { provide: OnboardingService, useValue: { getProfile: () => null } },
        { provide: AnalyticsService, useValue: analytics },
        { provide: InterviewAvailabilityStore, useValue: interviewAvailability },
        { provide: BugReportService, useValue: bugReport },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    if (originalHiddenDescriptor) {
      Object.defineProperty(document, 'hidden', originalHiddenDescriptor);
    } else {
      delete (document as any).hidden;
    }
  });

  function trackCalls(eventName: string) {
    return analytics.track.calls.allArgs().filter(([name]) => name === eventName);
  }

  function setDocumentHidden(value: boolean) {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => value,
    });
  }

  function toggleEvent(open: boolean): Event {
    return { currentTarget: { open } } as unknown as Event;
  }

  function toastRadioQuestion() {
    return {
      id: 'notification-toast-system',
      title: 'Design a Toast Notification System',
      description: 'Design global toast behavior.',
      tags: ['toast'],
      access: 'free' as const,
      radio: [
        { key: 'R', title: 'Requirements', blocks: [{ type: 'text' as const, text: 'Requirements answer.' }] },
        { key: 'A', title: 'Architecture', blocks: [{ type: 'text' as const, text: 'Architecture answer.' }] },
      ],
    };
  }

  it('omits unresolved modification dates and preserves the editorial publication fallback and visible date', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    const question = {
      id: 'unresolved-content-date', title: 'System design', access: 'free',
      updatedAt: '2025-03-15', radio: [],
    } as any;
    (component as any).updateSeo(question);
    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const article = payload.jsonLd.find((entry: any) => entry['@type'] === 'Article');
    expect(Object.prototype.hasOwnProperty.call(article, 'dateModified')).toBeFalse();
    expect(article.datePublished).toBe('2025-03-15T00:00:00.000Z');
    expect(component.updatedLabel(question)).toBe('Mar 15, 2025');
  });

  it('promotes the dashboard opening once, clears it on errors and route changes, and keeps the source intact', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    const opening = { type: 'callout' as const, title: 'Interview opening', text: 'Keep pointer previews local and persist a revision on commit.' };
    const question = {
      id: 'dashboard-widgets-draggable-resizable', title: 'Dashboard', access: 'free' as const,
      radio: [{ key: 'R', title: 'Requirements', blocks: [opening, { type: 'text' as const, text: 'Detailed requirements.' }] }],
    };
    component.q.set(question);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const overview = host.querySelector('[data-testid="dashboard-short-answer"]')!;
    expect(overview.textContent).toContain(opening.text);
    expect(overview.closest('details')).toBeNull();
    expect(overview.compareDocumentPosition(host.querySelector('[data-testid="sd-try-first"]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(host.querySelector('.sd-blocks')?.textContent).not.toContain(opening.text);
    expect(question.radio[0].blocks[0]).toBe(opening);
    expect(component.sections()[0].blocks.length).toBe(1);

    for (const override of [{ contentLoadState: 'error' as const }, { id: 'infinite-scroll-list' }, { access: 'premium' as const }]) {
      component.q.set({ ...question, ...override });
      fixture.detectChanges();
      expect(host.querySelector('[data-testid="dashboard-short-answer"]')).toBeNull();
    }
    component.q.set({ ...question, radio: [] });
    fixture.detectChanges();
    expect(host.querySelector('[data-testid="dashboard-short-answer"]')).toBeNull();
    component.q.set(question);
    fixture.detectChanges();
    expect(host.querySelectorAll('[data-testid="dashboard-short-answer"]').length).toBe(1);
  });

  it('links free neighboring system design questions without changing order or exposing premium targets', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigate').and.resolveTo(true);
    component.all = [
      { id: 'free-a', title: 'Free A', access: 'free' },
      { id: 'free-b', title: 'Free B', access: 'free' },
      { id: 'premium-c', title: 'Premium C', access: 'premium' },
    ];
    component.q.set(component.all[0]);
    fixture.detectChanges();
    expect(component.prevHref).toBeNull();
    expect(component.nextHref).toBe('/system-design/free-b');
    component.onNext();
    expect(navigate).toHaveBeenCalledOnceWith(['/system-design', 'free-b']);
    component.idx = 1;
    component.q.set(component.all[1]);
    fixture.detectChanges();
    expect(component.prevHref).toBe('/system-design/free-a');
    expect(component.nextHref).toBeNull();
    expect(component.hasNext).toBeTrue();
    expect(fixture.nativeElement.querySelector('[data-testid="footer-next"]').tagName).toBe('BUTTON');
    component.idx = 2;
    component.q.set(component.all[2]);
    expect(component.nextHref).toBeNull();
    component.all = [];
    expect(component.prevHref).toBeNull();
  });

  it('leads back to the company plan from a walkthrough opened there, and to the incidents hub otherwise', () => {
    const state = window.history.state;
    const footerLeft = (returnState: unknown) => {
      window.history.replaceState(returnState, '');
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      fixture.componentInstance.q.set({ id: 'free-a', title: 'Free A', access: 'free' } as any);
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('[data-testid="footer-left"]') as HTMLAnchorElement;
    };

    const fromPlan = footerLeft({ returnToUrl: '/companies/plan', returnLabel: 'Back to plan' });
    expect(fromPlan.textContent).toContain('Back to plan');
    expect(fromPlan.getAttribute('href')).toBe('/companies/plan');

    const fromList = footerLeft({ returnToUrl: '/coding?tech=javascript', returnLabel: 'Back to questions' });
    expect(fromList.textContent).toContain('Incidents hub');
    expect(fromList.getAttribute('href')).toBe('/incidents');
    window.history.replaceState(state, '');
  });

  it('opens bug report flow from system design detail action', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    component.q.set({
      id: 'sd-1',
      title: 'Design URL Shortener',
      description: 'Shortener design question.',
      tags: [],
      access: 'free',
    });

    component.reportIssue();

    expect(bugReport.open).toHaveBeenCalledWith(jasmine.objectContaining({
      source: 'system_design_detail',
      tech: 'system-design',
      questionId: 'sd-1',
      questionTitle: 'Design URL Shortener',
    }));
  });

  it('opens bug report flow from system design locked action', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    component.q.set({
      id: 'sd-1',
      title: 'Design URL Shortener',
      description: 'Shortener design question.',
      tags: [],
      access: 'premium',
    });

    component.reportAccessIssue();

    expect(bugReport.open).toHaveBeenCalledWith(jasmine.objectContaining({
      source: 'system_design_locked',
      tech: 'system-design',
      questionId: 'sd-1',
      questionTitle: 'Design URL Shortener',
    }));
  });

  it('demotes the title to h2 when SEO is suppressed for an embedded preview', () => {
    TestBed.overrideProvider(SEO_SUPPRESS_TOKEN, { useValue: true });
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    (component as any).applyResolvedQuestion({
      id: 'dashboard-widgets-draggable-resizable',
      title: 'Drag-and-Drop Dashboard Frontend System Design',
      description: 'Long visible challenge description.',
      tags: ['dashboard'],
      access: 'free',
    });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('h1')).toBeNull();
    expect(host.querySelector('h2.title')?.textContent?.trim()).toBe('Drag-and-Drop Dashboard Frontend System Design');
  });

  it('uses SEO override metadata without changing the visible question title', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    (component as any).applyResolvedQuestion({
      id: 'dashboard-widgets-draggable-resizable',
      title: 'Drag-and-Drop Dashboard Frontend System Design',
      description: 'Long visible challenge description.',
      tags: ['dashboard'],
      access: 'free',
      seo: {
        title: 'Drag-and-Drop Dashboard Frontend System Design: Grid Layout, Resize, Collision and Persistence',
        description: 'Practice draggable dashboard frontend system design with a grid data model, pointer interactions, collision snapping, rAF rendering, persistence migrations, responsive behavior, and accessibility.',
      },
    });

    expect(component.title()).toBe('Drag-and-Drop Dashboard Frontend System Design');
    expect(seo.updateTags).toHaveBeenCalledWith(jasmine.objectContaining({
      title: 'Drag-and-Drop Dashboard Frontend System Design: Grid Layout, Resize, Collision and Persistence',
      description: 'Practice draggable dashboard frontend system design with a grid data model, pointer interactions, collision snapping, rAF rendering, persistence migrations, responsive behavior, and accessibility.',
      canonical: '/system-design/dashboard-widgets-draggable-resizable',
      robots: undefined,
    }));
  });

  it('keeps the infinite-scroll metadata contract and publishes truthful structured-data dates', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    const title = 'Infinite Scroll System Design: Frontend Interview Answer';
    const seoTitle = 'Infinite Scroll System Design: Frontend Interview Guide';
    const description = 'Design an infinite-scroll list with cursor pagination, request recovery, bounded DOM rendering, stable scroll anchors, and accessible alternatives.';
    const seoDescription = 'Practice infinite scroll system design with cursor pagination, virtualization, stale-response guards, scroll restoration, and Load More recovery.';

    (component as any).applyResolvedQuestion({
      id: 'infinite-scroll-list',
      title,
      description,
      tags: ['infinite-scroll', 'pagination', 'virtualization'],
      access: 'free',
      difficulty: 'intermediate',
      publishedAt: '2025-11-22',
      updatedAt: '2026-08-13',
      seo: {
        title: seoTitle,
        description: seoDescription,
      },
      editorial: {
        primaryKeyword: 'infinite scroll system design',
        factCheckedAt: '2026-07-28',
      },
      radio: [
        {
          key: 'R',
          title: 'Infinite Scroll System Design: Requirements and a 60-Second Answer',
          blocks: [
            {
              type: 'text',
              text: 'In an infinite scroll system design interview, begin by turning the interaction pattern into a bounded product problem.',
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Infinite scroll system design: interview-ready opening',
              text: 'Render a server-addressable first page before loading cursor-based pages.',
            },
            {
              type: 'links',
              title: 'Requirements references',
              items: [
                {
                  label: 'Frontend system design interview questions and practice',
                  href: '/system-design',
                },
              ],
            },
          ],
        },
      ],
    });
    fixture.detectChanges();

    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const graph = Array.isArray(payload?.jsonLd) ? payload.jsonLd : [];
    const article = graph.find((entry: any) => entry?.['@type'] === 'Article');
    const learningResource = graph.find((entry: any) => entry?.['@type'] === 'LearningResource');
    const typeNames = graph.map((entry: any) => entry?.['@type']);

    const host = fixture.nativeElement as HTMLElement;
    expect(component.title()).toBe(title);
    expect(component.q()?.editorial?.['primaryKeyword']).toBe('infinite scroll system design');
    expect(host.querySelectorAll('h1')).toHaveSize(1);
    expect(host.querySelector('h1')?.textContent?.trim()).toBe(title);
    expect(host.textContent || '').toContain('Infinite Scroll System Design: Requirements and a 60-Second Answer');
    expect(host.textContent || '').toContain('In an infinite scroll system design interview, begin by');
    expect(host.textContent || '').toContain('Infinite scroll system design: interview-ready opening');
    expect(host.querySelector('a[href="/system-design"]')?.textContent || '')
      .toContain('Frontend system design interview questions and practice');
    expect(payload).toEqual(jasmine.objectContaining({
      title: seoTitle,
      description: seoDescription,
      canonical: '/system-design/infinite-scroll-list',
      robots: undefined,
    }));
    expect(article?.datePublished).toBe('2025-11-22T00:00:00.000Z');
    expect(article?.dateModified).toBe(seoContentDateModified(article.url));
    expect(article?.isAccessibleForFree).toBeTrue();
    expect(learningResource?.isAccessibleForFree).toBeTrue();
    expect(learningResource?.educationalLevel).toBe('mid');
    expect(learningResource?.timeRequired).toBe('PT15M');
    expect(typeNames).toContain('BreadcrumbList');
    expect(typeNames).toContain('Article');
    expect(typeNames).toContain('LearningResource');
    expect(typeNames).not.toContain('FAQPage');
  });

  it('marks premium system design content noindex without FAQ answer schema', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    authUser = { accessTier: 'premium' };

    (component as any).applyResolvedQuestion({
      id: 'endless-short-video-feed',
      title: 'Design an Endless Short-Video Feed',
      description: 'Premium system design prompt teaser.',
      tags: ['feeds'],
      access: 'premium',
      radio: [
        {
          key: 'R',
          title: 'Requirements',
          blocks: [{ type: 'text', text: 'Full paid requirements analysis should not appear in schema.' }],
        },
      ],
    });

    expect(seo.updateTags).toHaveBeenCalled();
    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const graph = Array.isArray(payload?.jsonLd) ? payload.jsonLd : [];
    const article = graph.find((entry: any) => entry?.['@type'] === 'Article');
    const learningResource = graph.find((entry: any) => entry?.['@type'] === 'LearningResource');
    const typeNames = graph.map((entry: any) => entry?.['@type']);

    expect(payload.robots).toBe('noindex,follow');
    expect(payload.canonical).toBe('/system-design/endless-short-video-feed');
    expect(article?.isAccessibleForFree).toBeFalse();
    expect(article?.author).toEqual({ '@type': 'Organization', name: 'FrontendAtlas Editorial' });
    expect(article?.editor).toEqual(jasmine.objectContaining({ '@type': 'Person', name: 'Müslüm Yılmaz' }));
    expect(learningResource?.isAccessibleForFree).toBeFalse();
    expect(learningResource?.author).toEqual({ '@type': 'Organization', name: 'FrontendAtlas Editorial' });
    expect(learningResource?.editor).toEqual(jasmine.objectContaining({ '@type': 'Person', name: 'Müslüm Yılmaz' }));
    expect(typeNames).not.toContain('FAQPage');
    expect(component.locked()).toBeFalse();
  });

  it('renders heading blocks semantically and separates internal from safe external links', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    component.q.set({
      id: 'dashboard-widgets-draggable-resizable',
      title: 'Drag-and-Drop Dashboard Frontend System Design',
      description: 'Dashboard layout question.',
      tags: ['dashboard'],
      access: 'free',
      radio: [
        {
          key: 'R',
          title: 'Interview framing and requirements',
          blocks: [
            {
              type: 'heading',
              text: 'Choose a pagination strategy',
            },
            {
              type: 'links',
              title: 'Contextual practice links',
              items: [
                {
                  label: 'Frontend system design question bank',
                  href: '/system-design',
                  description: 'Use this prompt alongside other frontend architecture scenarios.',
                },
                {
                  label: 'Machine coding hub',
                  href: '/machine-coding',
                },
                {
                  label: 'MDN Intersection Observer',
                  href: 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API',
                  description: 'Review the browser API used for the loading sentinel.',
                },
              ],
            },
          ],
        },
      ],
    });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const heading = host.querySelector('h3.sd-h3') as HTMLHeadingElement | null;
    const links = Array.from(host.querySelectorAll('.sd-link-item')) as HTMLAnchorElement[];
    const internalLink = links.find((link) => link.textContent?.includes('Frontend system design question bank'));
    const externalLink = links.find((link) => link.textContent?.includes('MDN Intersection Observer'));

    expect(heading?.textContent?.trim()).toBe('Choose a pagination strategy');
    expect(internalLink?.getAttribute('href')).toBe('/system-design');
    expect(internalLink?.hasAttribute('target')).toBeFalse();
    expect(externalLink?.getAttribute('href')).toBe('https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API');
    expect(externalLink?.getAttribute('target')).toBe('_blank');
    expect(externalLink?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(host.textContent || '').toContain('Use this prompt alongside other frontend architecture scenarios.');
  });

  it('renders read-only code and tables as semantic SSR-friendly content', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    component.q.set({
      id: 'offline-email-client',
      title: 'Gmail-Style Offline Email Client Frontend System Design',
      description: 'Offline mailbox design.',
      tags: ['email'],
      access: 'free',
      contentLoadState: 'ready',
      radio: [
        {
          key: 'D',
          title: 'Data',
          blocks: [
            {
              type: 'code',
              language: 'typescript',
              code: 'interface MailboxSnapshot { syncCursor: string }',
            },
            {
              type: 'table',
              title: 'Mailbox states',
              columns: ['State', 'Invariant'],
              rows: [['Cached', 'Never presented as fresh']],
            },
          ],
        },
      ],
    });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const code = host.querySelector('pre.sd-code code');
    const caption = host.querySelector('.sd-table caption');
    const headers = Array.from(host.querySelectorAll('.sd-table th'));
    const tableScroller = host.querySelector('.sd-table-scroll');

    expect(code?.textContent).toContain('MailboxSnapshot');
    expect(host.querySelector('app-monaco-editor')).toBeNull();
    expect(caption?.textContent?.trim()).toBe('Mailbox states');
    expect(headers.map((header) => header.getAttribute('scope'))).toEqual(['col', 'col']);
    expect(tableScroller?.getAttribute('tabindex')).toBe('0');
    expect(tableScroller?.getAttribute('aria-label')).toBe('Mailbox states table');
  });

  it('renders the evaluation spine and keeps the three decision hints closed for V2 prompts', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    component.q.set({
      id: 'notification-toast-system',
      title: 'Design a Toast Notification System',
      description: 'Design global toast behavior.',
      tags: ['toast'],
      access: 'free',
      contentSchemaVersion: 2,
      practice: {
        targetLevel: 'junior',
        timeboxMinutes: 10,
        candidatePrompt: 'Design a global toast system with a single cleanup path.',
        constraints: ['Only three are visible.', 'Speech does not repeat.'],
        expectedDecisions: ['Choose the owner.', 'Resolve timer races.', 'Separate announcements.'],
        prerequisites: ['Component state', 'ARIA live regions'],
        coreSkills: ['State ownership', 'Accessibility'],
        evaluationSpine: {
          mustCover: ['One owner orders records.', 'Dismiss and timeout share cleanup.'],
          strongSignals: ['Actions persist.', 'Announcement identity stays separate.'],
          expertStretch: 'Route scope and pause behavior.',
          redFlag: 'Every component owns a timer.',
        },
      },
      radio: [{ key: 'R', title: 'Requirements', blocks: [] }],
    });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const hint = host.querySelector('.sd-decision-hint') as HTMLDetailsElement | null;
    expect(host.textContent || '').toContain('Must cover');
    expect(host.textContent || '').toContain('Stretch if time');
    expect(host.textContent || '').toContain('Every component owns a timer.');
    expect(hint).not.toBeNull();
    expect(hint?.open).toBeFalse();
    expect(host.querySelector('.sd-try-first__decisions')).toBeNull();

    // The prompt and the actions stay on the first screen; constraints and the
    // evaluation spine collapse into one closed disclosure below the prompt.
    const tryFirstDetails = host.querySelector('.sd-try-first__details') as HTMLDetailsElement | null;
    expect(tryFirstDetails).not.toBeNull();
    expect(tryFirstDetails?.open).toBeFalse();
    expect(tryFirstDetails?.querySelector('summary')?.textContent?.replace(/\s+/g, ' ').trim())
      .toBe('Constraints and what good looks like');
    expect(tryFirstDetails?.querySelector('.sd-try-first__grid')).not.toBeNull();
    expect(tryFirstDetails?.querySelector('.sd-decision-hint')).not.toBeNull();
    expect(tryFirstDetails?.querySelector('.sd-try-first__prompt')).toBeNull();
    expect(tryFirstDetails?.querySelector('.sd-try-first__actions')).toBeNull();
    const prompt = host.querySelector('.sd-try-first__prompt');
    const actions = host.querySelector('.sd-try-first__actions');
    expect(prompt && tryFirstDetails
      ? prompt.compareDocumentPosition(tryFirstDetails) & Node.DOCUMENT_POSITION_FOLLOWING
      : 0).toBeTruthy();
    expect(tryFirstDetails && actions
      ? tryFirstDetails.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING
      : 0).toBeTruthy();
  });

  it('normalizes divider runs and only strips a matching source step number without mutating content', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    const sourceBlocks: any[] = [
      { type: 'divider' },
      {
        type: 'steps',
        title: 'Answer path',
        steps: [
          { title: '1. Frame the race', text: 'Start with one event.' },
          { title: '3) Keep the mismatch', text: 'This prefix carries source meaning.' },
        ],
      },
      { type: 'divider' },
      { type: 'divider' },
      {
        type: 'columns',
        columns: [{ blocks: [{ type: 'divider' }, { type: 'text', text: 'Nested content.' }, { type: 'divider' }] }],
      },
      { type: 'divider' },
    ];
    component.q.set({
      id: 'renderer-normalization',
      title: 'Renderer normalization',
      description: 'Test display normalization.',
      tags: [],
      access: 'free',
      radio: [{ key: 'R', title: 'Requirements', blocks: sourceBlocks }],
    });
    fixture.detectChanges();

    const normalized = component.sections()[0].blocks;
    expect(normalized.map((block) => block.type)).toEqual(['steps', 'divider', 'columns']);
    expect((normalized[0] as any).steps.map((step: any) => step.title))
      .toEqual(['Frame the race', '3) Keep the mismatch']);
    expect((normalized[2] as any).columns[0].blocks.map((block: any) => block.type)).toEqual(['text']);
    expect((sourceBlocks[1] as any).steps[0].title).toBe('1. Frame the race');
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.sd-steps ol > li')).toHaveSize(2);
  });

  it('keeps one canonical H1 when the mobile overview is open', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    component.q.set({
      id: 'offline-email-client',
      title: 'Gmail-Style Offline Email Client Frontend System Design',
      description: 'Offline mailbox design.',
      tags: ['email'],
      access: 'free',
      contentLoadState: 'ready',
      radio: [{ key: 'R', title: 'Requirements', blocks: [] }],
    });
    component.mobileOverviewOpen.set(true);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelectorAll('h1')).toHaveSize(1);
    expect(host.querySelector('h1')?.textContent?.trim())
      .toBe('Gmail-Style Offline Email Client Frontend System Design');
    expect(host.querySelector('#sd-mobile-overview-panel h1')).toBeNull();
  });

  it('disables smooth section scrolling when reduced motion is requested', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    spyOn(window, 'matchMedia').and.returnValue({
      matches: true,
    } as MediaQueryList);

    expect((component as any).preferredScrollBehavior()).toBe('auto');
  });

  it('surfaces an atomic content error and replaces it after a successful retry', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    const indexEntry = {
      id: 'offline-email-client',
      title: 'Gmail-Style Offline Email Client Frontend System Design',
      description: 'Catalog description.',
      tags: ['email'],
      type: 'system-design' as const,
      access: 'free' as const,
      difficulty: 'hard' as const,
      contentLoadState: 'error' as const,
    };
    component.all = [indexEntry];
    component.q.set(indexEntry);
    questionService.loadSystemDesignQuestion.and.returnValue(of({
      id: indexEntry.id,
      title: indexEntry.title,
      description: indexEntry.description,
      tags: indexEntry.tags,
      seo: { title: 'Offline email SEO title' },
      radio: [
        {
          key: 'R',
          title: 'Requirements',
          blocks: [{ type: 'text', text: 'Complete answer loaded.' }],
        },
      ],
      contentLoadState: 'ready',
    }));

    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-testid="sd-content-error"]'))
      .not.toBeNull();

    component.openSectionKeys.set(new Set(['R']));
    component.retrySystemDesignContent();
    fixture.detectChanges();

    expect(questionService.loadSystemDesignQuestion)
      .toHaveBeenCalledWith(indexEntry.id, { transferState: false });
    expect(component.contentLoadState()).toBe('ready');
    expect(component.sections().map((section) => section.key)).toEqual(['R']);
    expect(component.isSectionOpen('R')).toBeTrue();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Complete answer loaded.');
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-testid="sd-content-error"]'))
      .toBeNull();
  });

  it('surfaces RADIO plus the matched blueprint guide without duplicate guide links', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    component.q.set({
      id: 'sd-performance',
      title: 'Design a live chart',
      description: 'Handle high-frequency updates without blocking the UI.',
      tags: ['performance', 'real-time', 'virtualization'],
      access: 'free',
    });

    expect(component.recommendedBlueprintGuide().slug).toBe('performance');

    const slugs = component.guideLinks().map((link) => link.slug);
    expect(slugs[0]).toBe('radio-framework');
    expect(slugs[1]).toBe('performance');
    expect(slugs).toContain('evaluation');
    expect(slugs).toContain('pitfalls');
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(component.supportingGuideLinks().some((link) => link.slug === 'radio-framework')).toBeFalse();
  });

  it('uses cluster keyword anchor text for the recommended performance guide', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    component.q.set({
      id: 'live-chart-high-frequency-updates',
      title: 'Live Chart Rendering',
      description: 'Handle high-frequency updates without blocking the UI.',
      tags: ['charts', 'real-time', 'performance'],
      access: 'free',
    });

    expect(component.recommendedBlueprintGuide().slug).toBe('performance');
    expect(component.recommendedBlueprintGuide().title).toBe('live chart performance system design');
    expect(component.guideLinks().find((link) => link.slug === 'performance')?.title)
      .toBe('live chart performance system design');
    expect(component.guideLinks().find((link) => link.slug === 'evaluation')?.title)
      .toBe('live chart system design interview evaluation');
    expect(component.guideLinks().find((link) => link.slug === 'pitfalls')?.title)
      .toBe('live chart system design pitfalls');
  });

  it('uses explicit RADIO requirements metadata for the recommended blueprint guide', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    component.q.set({
      id: 'sd-requirements',
      title: 'Clarify scope for a frontend system',
      description: 'Focus the interview scope before architecture.',
      tags: ['scope'],
      guideSlug: 'radio-requirements',
      access: 'free',
    });

    expect(component.recommendedBlueprintGuide().slug).toBe('radio-requirements');
    expect(component.guideLinks().map((link) => link.slug)).toContain('radio-requirements');
  });

  it('marks only the generic prep bridge CTA as nosnippet', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;

    component.q.set({
      id: 'notification-toast-system',
      title: 'Design a Toast Notification System',
      description: 'Frontend system design interview example for global toasts.',
      tags: ['toast'],
      access: 'free',
      radio: [
        {
          key: 'R',
          title: 'Requirements exploration',
          blocks: [{ type: 'text', text: 'Main toast notification system content.' }],
        },
      ],
    });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const mainText = host.querySelector('.sd-text') as HTMLElement | null;
    const prepBridge = host.querySelector('[data-testid="system-design-prep-entry"]') as HTMLElement | null;

    expect(mainText).not.toBeNull();
    expect(prepBridge).not.toBeNull();
    expect(mainText!.hasAttribute('data-nosnippet')).toBeFalse();
    expect(prepBridge!.hasAttribute('data-nosnippet')).toBeTrue();
  });

  it('keeps reference content in the DOM, opens the first RADIO disclosure by default, and toggles the rest independently', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    (component as any).applyResolvedQuestion(toastRadioQuestion());
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const details = Array.from(host.querySelectorAll('details.sd-section')) as HTMLDetailsElement[];
    expect(details.map((item) => item.open)).toEqual([true, false]);
    expect(host.textContent).toContain('Requirements answer.');
    expect(host.textContent).toContain('Architecture answer.');

    component.onSectionToggle('A', toggleEvent(true));
    fixture.detectChanges();
    expect(details.map((item) => item.open)).toEqual([true, true]);

    component.onSectionToggle('R', toggleEvent(false));
    fixture.detectChanges();
    expect(details.map((item) => item.open)).toEqual([false, true]);
    fixture.destroy();
  });

  it('keeps every RADIO disclosure closed inside the embedded preview', () => {
    TestBed.overrideProvider(SEO_SUPPRESS_TOKEN, { useValue: true });
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    (component as any).applyResolvedQuestion(toastRadioQuestion());
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const details = Array.from(host.querySelectorAll('details.sd-section')) as HTMLDetailsElement[];
    expect(details.map((item) => item.open)).toEqual([false, false]);
    expect(component.openSectionKeys().size).toBe(0);
    fixture.destroy();
  });

  it('tracks only user-initiated section opens and ignores echoes of code-driven disclosure changes', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    (component as any).applyResolvedQuestion(toastRadioQuestion());
    fixture.detectChanges();
    analytics.track.calls.reset();

    // Native toggle echoing the default-open first section.
    component.onSectionToggle('R', toggleEvent(true));
    expect(trackCalls('system_design_section_opened').length).toBe(0);

    component.onSectionToggle('A', toggleEvent(true));
    expect(trackCalls('system_design_section_opened').length).toBe(1);
    expect(trackCalls('system_design_section_opened')[0][1]).toEqual(jasmine.objectContaining({
      question_id: 'notification-toast-system',
      section_key: 'A',
      section_index: 1,
      open: true,
    }));

    component.onSectionToggle('A', toggleEvent(false));
    expect(trackCalls('system_design_section_opened').length).toBe(1);

    // TOC navigation opens the section in code first; the native echo must not count.
    component.navigateToSection('A', false);
    component.onSectionToggle('A', toggleEvent(true));
    expect(trackCalls('system_design_section_opened').length).toBe(1);
    fixture.destroy();
  });

  it('tracks system_design_read_engaged once after ten visible seconds with enough scroll depth', fakeAsync(() => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance as any;
    spyOn(component, 'computeScrollDepth').and.returnValue(30);
    component.applyResolvedQuestion(toastRadioQuestion());
    fixture.detectChanges();
    tick();
    analytics.track.calls.reset();

    tick(9_000);
    expect(trackCalls('system_design_read_engaged').length).toBe(0);

    tick(1_000);
    expect(trackCalls('system_design_read_engaged').length).toBe(1);
    expect(trackCalls('system_design_read_engaged')[0][1]).toEqual(jasmine.objectContaining({
      question_id: 'notification-toast-system',
      seconds_visible: 10,
      max_depth_percent: 30,
      sections_opened: 0,
      first_section_default_open: true,
    }));

    tick(10_000);
    expect(trackCalls('system_design_read_engaged').length).toBe(1);
    fixture.destroy();
  }));

  it('counts a user-opened section as engagement even when the page was not scrolled', fakeAsync(() => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance as any;
    spyOn(component, 'computeScrollDepth').and.returnValue(5);
    component.applyResolvedQuestion(toastRadioQuestion());
    fixture.detectChanges();
    tick();
    analytics.track.calls.reset();

    tick(10_000);
    expect(trackCalls('system_design_read_engaged').length).toBe(0);

    component.onSectionToggle('A', toggleEvent(true));
    tick(1_000);
    expect(trackCalls('system_design_read_engaged').length).toBe(1);
    expect(trackCalls('system_design_read_engaged')[0][1]).toEqual(jasmine.objectContaining({
      max_depth_percent: 5,
      sections_opened: 1,
    }));
    fixture.destroy();
  }));

  it('does not count hidden-tab time toward system_design_read_engaged', fakeAsync(() => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance as any;
    spyOn(component, 'computeScrollDepth').and.returnValue(60);
    component.applyResolvedQuestion(toastRadioQuestion());
    fixture.detectChanges();
    tick();
    analytics.track.calls.reset();

    setDocumentHidden(true);
    tick(10_000);
    expect(trackCalls('system_design_read_engaged').length).toBe(0);

    setDocumentHidden(false);
    tick(10_000);
    expect(trackCalls('system_design_read_engaged').length).toBe(1);
    fixture.destroy();
  }));

  it('never emits engagement events from the embedded preview', fakeAsync(() => {
    TestBed.overrideProvider(SEO_SUPPRESS_TOKEN, { useValue: true });
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance as any;
    spyOn(component, 'computeScrollDepth').and.returnValue(100);
    component.applyResolvedQuestion(toastRadioQuestion());
    fixture.detectChanges();
    tick();
    analytics.track.calls.reset();

    component.onSectionToggle('A', toggleEvent(true));
    tick(20_000);
    expect(trackCalls('system_design_section_opened').length).toBe(0);
    expect(trackCalls('system_design_read_engaged').length).toBe(0);
    fixture.destroy();
  }));

  it('opens only Requirements through #answer and restores the default disclosure when that history state is left', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    component.q.set({
      id: 'notification-toast-system',
      title: 'Design a Toast Notification System',
      description: 'Design global toast behavior.',
      tags: ['toast'],
      access: 'free',
      radio: [
        { key: 'R', title: 'Requirements', blocks: [] },
        { key: 'A', title: 'Architecture', blocks: [] },
      ],
    });
    component.openSectionKeys.set(new Set(['A']));

    component.openReferenceAnswer();

    expect([...component.openSectionKeys()]).toEqual(['R']);
    expect(router.navigate).toHaveBeenCalledWith([], jasmine.objectContaining({
      fragment: 'answer',
      queryParamsHandling: 'preserve',
    }));
    expect(analytics.track).toHaveBeenCalledWith(
      'system_design_reference_opened',
      jasmine.objectContaining({ question_id: 'notification-toast-system' }),
    );

    component.onSectionToggle('A', { currentTarget: { open: true } } as unknown as Event);
    expect([...component.openSectionKeys()]).toEqual(['R', 'A']);

    (component as any).applyFragment(null);
    expect([...component.openSectionKeys()]).toEqual(['R']);
  });

  it('opens recognized section fragments and ignores unknown fragments', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    component.q.set({
      id: 'ai-chat-textarea-design',
      title: 'Design an AI Chat Composer',
      description: 'Design a safe chat composer.',
      tags: ['ai'],
      access: 'free',
      radio: [
        { key: 'R', title: 'Requirements', blocks: [] },
        { key: 'D', title: 'Data', blocks: [] },
      ],
    });

    (component as any).applyFragment('sec-D');
    expect(component.isSectionOpen('D')).toBeTrue();
    const before = [...component.openSectionKeys()];
    (component as any).applyFragment('sec-unknown');
    expect([...component.openSectionKeys()]).toEqual(before);
  });

  it('does not put premium RADIO answers or diagrams in the locked DOM', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    component.q.set({
      id: 'ai-ux-considerations',
      title: 'AI Proposal Review and Action Controls',
      description: 'Premium prompt preview.',
      tags: ['ai'],
      access: 'premium',
      contentSchemaVersion: 2,
      practice: {
        targetLevel: 'mid',
        timeboxMinutes: 15,
        candidatePrompt: 'Design a public proposal review prompt.',
        constraints: ['Approval is explicit.', 'Cancel is not rollback.'],
        expectedDecisions: ['Separate proposal.', 'Bind approval.', 'Recover outcomes.'],
        prerequisites: ['Versioned state', 'Async feedback'],
        coreSkills: ['Authority', 'Recovery'],
        guidedMock: true,
        evaluationSpine: {
          mustCover: ['Paid must-cover answer one.', 'Paid must-cover answer two.'],
          strongSignals: ['Paid strong signal one.', 'Paid strong signal two.'],
          expertStretch: 'Paid stretch answer.',
          redFlag: 'Paid red flag answer.',
        },
      },
      radio: [{
        key: 'R',
        title: 'Requirements',
        blocks: [
          { type: 'text', text: 'Paid reference answer.' },
          {
            type: 'image',
            src: 'questions/system-design/ai-ux-considerations/proposal.svg',
            alt: 'Proposal flow',
          },
        ],
      }],
    });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(component.locked()).toBeTrue();
    expect(host.querySelector('.sd-section')).toBeNull();
    expect(host.querySelector('.sd-figure')).toBeNull();
    expect(host.querySelector('[data-testid="sd-locked-prompt-preview"]')).not.toBeNull();
    expect(host.textContent || '').toContain('Design a public proposal review prompt.');
    expect(host.textContent || '').toContain('Cancel is not rollback.');
    expect(host.textContent || '').not.toContain('Paid must-cover answer one.');
    expect(host.textContent || '').not.toContain('Practice this exact case');
    expect(host.textContent || '').not.toContain('Start reference answer');
    expect(host.textContent).not.toContain('Paid reference answer.');
  });

  it('shows the exact-case CTA only when practice metadata enables guided mock', () => {
    authUser = { _id: 'user-1', role: 'user' };
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    const component = fixture.componentInstance;
    component.q.set({
      id: 'notification-toast-system',
      title: 'Design a Toast Notification System',
      description: 'Design global toast behavior.',
      tags: ['toast'],
      access: 'free',
      contentSchemaVersion: 2,
      practice: {
        targetLevel: 'junior',
        timeboxMinutes: 10,
        candidatePrompt: 'Design a global toast system with explicit lifecycle behavior.',
        constraints: ['Limit visible toasts.', 'Keep announcements accessible.'],
        expectedDecisions: ['Queue ownership', 'Timer lifecycle', 'Announcement policy'],
        prerequisites: ['DOM events', 'Accessible status messages'],
        coreSkills: ['State machines', 'Accessibility'],
        guidedMock: true,
      },
      radio: [{ key: 'R', title: 'Requirements', blocks: [] }],
    });
    fixture.detectChanges();
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const guided = Array.from(host.querySelectorAll('a')).find((link) =>
      link.textContent?.includes('Practice this exact case')
    ) as HTMLAnchorElement | undefined;
    expect(guided).toBeDefined();
    expect(guided?.getAttribute('href')).toContain('sourceQuestionId=notification-toast-system');

    component.q.update((question) => question ? {
      ...question,
      practice: { ...question.practice!, guidedMock: false },
    } : question);
    fixture.detectChanges();
    expect(host.textContent).not.toContain('Practice this exact case');
  });

  it('removes the direct Interview href when System Design mocks are off', () => {
    authUser = { _id: 'user-1', role: 'user' };
    interviewAvailability.resolve.and.returnValue(of({
      enabled: false,
      accessMode: 'off',
      unavailableReason: 'Interview Mode is unavailable.',
      quota: null,
      quotas: { coding: null, 'system-design': null },
      activeSession: null,
      lastResults: [],
      targets: [],
      formats: [],
      formatAvailability: [
        { format: 'coding', enabled: false, unavailableReason: null },
        { format: 'system-design', enabled: false, unavailableReason: null },
      ],
      levels: [],
      tracks: [],
      minViewportWidth: 768,
      timing: {
        mcqSeconds: 600,
        codingReadySeconds: 300,
        systemDesignSeconds: { junior: 600, mid: 900, senior: 1200 },
      },
    }));
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    fixture.componentInstance.q.set({
      id: 'notification-toast-system',
      title: 'Design a Toast Notification System',
      description: 'Design global toast behavior.',
      tags: ['toast'],
      access: 'free',
      contentSchemaVersion: 2,
      practice: {
        targetLevel: 'junior',
        timeboxMinutes: 10,
        candidatePrompt: 'Design a global toast system.',
        constraints: ['Limit visible toasts.', 'Keep announcements accessible.'],
        expectedDecisions: ['Queue ownership', 'Timer lifecycle', 'Announcement policy'],
        prerequisites: ['DOM events', 'Accessible status messages'],
        coreSkills: ['State machines', 'Accessibility'],
        guidedMock: true,
      },
      radio: [{ key: 'R', title: 'Requirements', blocks: [] }],
    });
    fixture.detectChanges();
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Guided mock is currently unavailable.');
    expect(host.textContent).not.toContain('Practice this exact case');
    expect(host.querySelector('a[href*="/interview"]')).toBeNull();
  });

  it('sends guests to login without promising that the mock is enabled', () => {
    const fixture = TestBed.createComponent(SystemDesignDetailComponent);
    fixture.componentInstance.q.set({
      id: 'notification-toast-system',
      title: 'Design a Toast Notification System',
      description: 'Design global toast behavior.',
      tags: ['toast'],
      access: 'free',
      contentSchemaVersion: 2,
      practice: {
        targetLevel: 'junior',
        timeboxMinutes: 10,
        candidatePrompt: 'Design a global toast system.',
        constraints: ['Limit visible toasts.', 'Keep announcements accessible.'],
        expectedDecisions: ['Queue ownership', 'Timer lifecycle', 'Announcement policy'],
        prerequisites: ['DOM events', 'Accessible status messages'],
        coreSkills: ['State machines', 'Accessibility'],
        guidedMock: true,
      },
      radio: [{ key: 'R', title: 'Requirements', blocks: [] }],
    });
    fixture.detectChanges();
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Sign in to check mock availability');
    expect(host.textContent).not.toContain('Practice this exact case');
    expect(interviewAvailability.resolve).not.toHaveBeenCalled();
  });

  describe('animated story of a guide', () => {
    const waysIn = (host: HTMLElement) => Array.from(
      host.querySelectorAll<HTMLElement>('[data-testid^="story"]'),
      (element) => element.dataset['testid'],
    );

    it('stands on the toast guide only, with a way in from each section that it shows', () => {
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      const component = fixture.componentInstance as any;
      component.applyResolvedQuestion(toastRadioQuestion());
      fixture.detectChanges();
      expect(waysIn(fixture.nativeElement)).toEqual([
        'story', 'story-open', 'story-link-R', 'story-link-A',
      ]);

      component.applyResolvedQuestion({ ...toastRadioQuestion(), id: 'dashboard-widgets-draggable-resizable' });
      fixture.detectChanges();
      expect(waysIn(fixture.nativeElement)).toEqual([]);
      fixture.destroy();
    });

    it('stays away while the answer could not load', () => {
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      fixture.componentInstance.q.set({ ...toastRadioQuestion(), contentLoadState: 'error' });
      fixture.detectChanges();
      expect(waysIn(fixture.nativeElement)).toEqual([]);
      fixture.destroy();
    });

    it('stays out of the embedded preview', () => {
      TestBed.overrideProvider(SEO_SUPPRESS_TOKEN, { useValue: true });
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      (fixture.componentInstance as any).applyResolvedQuestion(toastRadioQuestion());
      fixture.detectChanges();
      expect(waysIn(fixture.nativeElement)).toEqual([]);
      fixture.destroy();
    });

    it('opens the scene of the section that was pressed, reports the visit, and goes on to the written answer', () => {
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      (fixture.componentInstance as any).applyResolvedQuestion(toastRadioQuestion());
      fixture.detectChanges();
      const story: StoryComponent = fixture.debugElement.query(By.directive(StoryComponent)).componentInstance;
      const open = spyOn(story, 'open');

      const link = fixture.nativeElement.querySelector('[data-testid="story-link-A"]') as HTMLButtonElement;
      link.click();
      expect(open).toHaveBeenCalledOnceWith(jasmine.objectContaining({ button: link }), jasmine.objectContaining({ key: 'A' }));

      story.opened.emit({ section: TOAST_ENTRY.sections.find(({ key }) => key === 'A')! });
      story.opened.emit({ section: null });
      story.closed.emit({ furthestScene: 9 });
      expect(trackCalls('system_design_story_opened').map(([, params]) => params)).toEqual([
        jasmine.objectContaining({ question_id: 'notification-toast-system', source: 'section', section_key: 'A' }),
        jasmine.objectContaining({ question_id: 'notification-toast-system', source: 'band', section_key: null }),
      ]);
      expect(trackCalls('system_design_story_closed')[0][1]).toEqual(jasmine.objectContaining({ furthest_scene: 9 }));

      story.readAnswer.emit();
      expect(navigate).toHaveBeenCalledWith([], jasmine.objectContaining({ fragment: 'answer' }));
      fixture.destroy();
    });

    it('is open to everybody on a locked guide, and goes on to what Premium adds', () => {
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      (fixture.componentInstance as any).applyResolvedQuestion({ ...toastRadioQuestion(), access: 'premium' });
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      document.body.append(host);
      expect(host.querySelector('.locked-card')).not.toBeNull();
      expect(waysIn(host)).toEqual(['story', 'story-open']);

      const story: StoryComponent = fixture.debugElement.query(By.directive(StoryComponent)).componentInstance;
      story.opened.emit({ section: null });
      story.closed.emit({ furthestScene: 10 });
      const visit = { question_id: 'notification-toast-system', access_state: 'locked' };
      expect(trackCalls('system_design_story_opened')[0][1]).toEqual(jasmine.objectContaining(visit));
      expect(trackCalls('system_design_story_closed')[0][1]).toEqual(jasmine.objectContaining({ ...visit, furthest_scene: 10 }));

      story.readAnswer.emit();
      expect(document.activeElement?.textContent).toBe('View pricing');
      expect(trackCalls('premium_unlock_path_clicked')[0][1]).toEqual(jasmine.objectContaining({ path_id: 'story' }));
      expect(navigate).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('stays open when the sign-in ends behind it, and the page changes after it is closed', () => {
      const user = signal<{ accessTier: string } | null>(null);
      TestBed.overrideProvider(AuthService, { useValue: { user, isLoggedIn: () => !!user() } });
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      (fixture.componentInstance as any).applyResolvedQuestion({ ...toastRadioQuestion(), access: 'premium' });
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      const story = fixture.debugElement.query(By.directive(StoryComponent)).componentInstance;
      story.open({ button: host, picture: host });
      user.set({ accessTier: 'premium' });
      fixture.detectChanges();
      expect(host.querySelector('.locked-card')).not.toBeNull();

      story.visit.set(null);
      fixture.detectChanges();
      expect(host.querySelector('.locked-card')).toBeNull();
      expect(waysIn(host)).toContain('story-link-R');
      fixture.destroy();
    });
  });

  describe('question sources', () => {
    const sources = [{
      label: 'Taro: Waymo senior frontend interview experience, May 2026',
      url: 'https://www.jointaro.com/interviews/companies/waymo/experiences/senior-frontend-engineer/',
      publisher: 'Taro',
      date: '2026-05',
      note: 'One self-reported senior loop.',
    }];

    it('lists public interview reports after the sections and cites them in the Article schema', () => {
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      const component = fixture.componentInstance;
      component.q.set({ ...toastRadioQuestion(), sources } as any);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      const block = host.querySelector('[data-testid="question-sources"]') as HTMLElement;
      expect(block).not.toBeNull();
      expect(block.textContent).toContain('Public interview reports');
      expect(block.textContent).toContain('Taro, May 2026');
      const link = block.querySelector('a') as HTMLAnchorElement;
      expect(link.getAttribute('href')).toBe(sources[0].url);
      expect(link.getAttribute('rel')).toBe('noopener noreferrer nofollow');
      expect(host.querySelector('[data-testid="question-sources-compact"]')).toBeNull();

      (component as any).updateSeo({ ...toastRadioQuestion(), sources });
      const payload = seo.updateTags.calls.mostRecent().args[0] as any;
      const article = payload.jsonLd.find((entry: any) => entry['@type'] === 'Article');
      expect(article.citation).toEqual([jasmine.objectContaining({ '@type': 'CreativeWork', url: sources[0].url })]);
    });

    it('renders nothing and adds no citation when a case has no sources', () => {
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      const component = fixture.componentInstance;
      component.q.set(toastRadioQuestion() as any);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      expect(host.querySelector('[data-testid="question-sources"]')).toBeNull();
      expect(host.querySelector('[data-testid="question-sources-compact"]')).toBeNull();
      (component as any).updateSeo(toastRadioQuestion());
      const article = (seo.updateTags.calls.mostRecent().args[0] as any).jsonLd
        .find((entry: any) => entry['@type'] === 'Article');
      expect(article.citation).toBeUndefined();
    });

    it('shows a compact sources line in the locked premium view without leaking the note', () => {
      const fixture = TestBed.createComponent(SystemDesignDetailComponent);
      const component = fixture.componentInstance;
      component.q.set({
        ...toastRadioQuestion(),
        id: 'premium-with-sources',
        access: 'premium',
        contentSchemaVersion: 2,
        practice: {
          targetLevel: 'mid',
          timeboxMinutes: 15,
          candidatePrompt: 'Design the toast prompt.',
          constraints: ['Keep one queue.'],
          expectedDecisions: ['Queue.', 'Dismiss.', 'Focus.'],
          prerequisites: ['State'],
          coreSkills: ['Queues'],
          guidedMock: false,
          evaluationSpine: {
            mustCover: ['One.', 'Two.'],
            strongSignals: ['One.', 'Two.'],
            expertStretch: 'Stretch.',
            redFlag: 'Flag.',
          },
        },
        sources,
      } as any);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      expect(component.locked()).toBeTrue();
      const compact = host.querySelector('[data-testid="question-sources-compact"]') as HTMLElement;
      expect(compact).not.toBeNull();
      expect(compact.textContent).toContain('Taro (May 2026)');
      expect(host.querySelector('[data-testid="question-sources"]')).toBeNull();
      expect(host.textContent).not.toContain('One self-reported senior loop.');
    });
  });
});
