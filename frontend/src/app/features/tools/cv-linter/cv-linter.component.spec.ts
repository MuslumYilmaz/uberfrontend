import { DOCUMENT } from '@angular/core';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { CvAnalyzeResponse, CvIssue } from '../../../core/models/cv-linter.model';
import { CvLinterComponent } from './cv-linter.component';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

function makeIssue(overrides: Partial<CvIssue> = {}): CvIssue {
  return {
    id: 'missing_linkedin',
    severity: 'warn',
    category: 'ats',
    scoreDelta: -3,
    title: 'Missing LinkedIn profile',
    message: 'No LinkedIn URL was detected.',
    explanation: 'No LinkedIn URL was detected.',
    why: 'For senior roles, LinkedIn helps validate seniority and history quickly.',
    fix: 'Add a LinkedIn profile URL in your contact block.',
    ...overrides,
  };
}

function makeResponse(overrides: Partial<CvAnalyzeResponse> = {}): CvAnalyzeResponse {
  const issues = overrides.issues || [makeIssue()];
  return {
    scores: {
      overall: 77,
      ats: 19,
      structure: 15,
      impact: 21,
      consistency: 11,
      keywords: 11,
    },
    breakdown: [
      { id: 'ats', label: 'ATS & Readability', score: 19, max: 25 },
      { id: 'structure', label: 'Structure & Completeness', score: 15, max: 20 },
      { id: 'impact', label: 'Impact & Evidence', score: 21, max: 25 },
      { id: 'consistency', label: 'Consistency & Hygiene', score: 11, max: 15 },
      { id: 'keywords', label: 'Keyword Coverage', score: 11, max: 15 },
    ],
    issues,
    keywordCoverage: {
      role: 'senior_frontend_angular',
      roleLabel: 'Senior Frontend (Angular)',
      total: 12,
      found: ['rxjs'],
      missing: ['ngrx'],
      missingCritical: ['change detection'],
      skillsOnly: [],
      foundInExperienceCount: 1,
      coveragePct: 8,
    },
    textPreview: 'Preview text',
    meta: {
      source: 'text',
      extractionStatus: 'text_input',
      textLength: 1200,
      fallbackRecommended: false,
      role: 'senior_frontend_angular',
      timingsMs: {
        validation: 0,
        extraction: 0,
        scoring: 0,
        total: 0,
      },
    },
    ...overrides,
  };
}

describe('CvLinterComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [CvLinterComponent],
    providers: [provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()]
}).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function setValidFile(component: CvLinterComponent): void {
    component.selectedFile = new File(['cv'], 'resume.pdf', { type: 'application/pdf' });
  }

  function runTextAnalysis(fixture: any, response: CvAnalyzeResponse = makeResponse(), text = 'Sample pasted CV'): void {
    const component = fixture.componentInstance as CvLinterComponent;
    component.pasteText = text;
    component.analyzePastedText();
    const req = httpMock.expectOne('/api/tools/cv/analyze');
    expect(req.request.method).toBe('POST');
    req.flush(response);
    fixture.detectChanges();
  }

  function runFileAnalysis(fixture: any, response: CvAnalyzeResponse = makeResponse()): void {
    const component = fixture.componentInstance as CvLinterComponent;
    setValidFile(component);
    fixture.detectChanges();
    component.analyzeFile();
    const req = httpMock.expectOne('/api/tools/cv/analyze');
    expect(req.request.method).toBe('POST');
    req.flush(response);
    fixture.detectChanges();
  }

  function currentSeoGraph(): Array<Record<string, any>> {
    const doc = TestBed.inject(DOCUMENT);
    const script = doc.head.querySelector<HTMLScriptElement>('script#seo-jsonld');
    const payload = JSON.parse(script?.textContent || '{}');
    return Array.isArray(payload?.['@graph']) ? payload['@graph'] : [];
  }

  it('renders answer-first copy near the header', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const intro = fixture.nativeElement.querySelector('[data-testid="cv-answer-first-copy"]');
    const text = intro?.textContent || '';

    expect(intro).toBeTruthy();
    expect(text).toContain('Upload or paste your resume');
    expect(text).toContain('100-point ATS-style score');
    expect(text).toContain('Files are processed to text and not stored.');
  });

  it('renders a concise checks summary before the upload card', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const checksCard = fixture.nativeElement.querySelector('[data-testid="cv-checks-card"]');
    const uploadCard = fixture.nativeElement.querySelector('[data-testid="cv-upload-card"]');
    const heading = checksCard?.querySelector('h2');
    const items = Array.from(checksCard?.querySelectorAll('li') || []) as HTMLElement[];
    const text = checksCard?.textContent || '';

    expect(checksCard).toBeTruthy();
    expect(uploadCard).toBeTruthy();
    expect(checksCard.compareDocumentPosition(uploadCard) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(heading?.textContent || '').toContain('What this CV checker reviews');
    expect(items.length).toBe(4);
    expect(text).toContain('ATS structure');
    expect(text).toContain('Keyword coverage');
    expect(text).toContain('junior, mid-level, and senior');
    expect(text).not.toContain('senior FE targets');
    expect(text).toContain('Readability');
    expect(text).toContain('Impact/evidence');
  });

  it('renders the score methodology with backend category weights', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const section = fixture.nativeElement.querySelector('[data-testid="cv-score-methodology"]');
    const text = section?.textContent || '';

    expect(section).toBeTruthy();
    expect(text).toContain('How the 100-point CV score works');
    expect(text).toContain('ATS & Readability');
    expect(text).toContain('25 pts');
    expect(text).toContain('Structure & Completeness');
    expect(text).toContain('20 pts');
    expect(text).toContain('Impact & Evidence');
    expect(text).toContain('Consistency & Hygiene');
    expect(text).toContain('Keyword Coverage');
    expect((text.match(/15 pts/g) || []).length).toBe(2);
  });

  it('renders frontend-specific signals for Angular, React, and general frontend roles', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const section = fixture.nativeElement.querySelector('[data-testid="cv-frontend-signals"]');
    const text = section?.textContent || '';

    expect(section).toBeTruthy();
    expect(text).toContain('Frontend-specific signals');
    expect(text).toContain('Angular target');
    expect(text).toContain('React target');
    expect(text).toContain('General frontend target');
    expect(text).toContain('Level target');
    expect(text).toContain('accessibility');
    expect(text).toContain('performance');
    expect(text).toContain('CI/CD');
    expect(text).toContain('observability');
  });

  it('renders deterministic-vs-AI trust copy', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const trustSection = fixture.nativeElement.querySelector('[data-testid="cv-deterministic-vs-ai"]');
    const trustText = trustSection?.textContent || '';

    expect(trustSection).toBeTruthy();
    expect(trustText).toContain('Deterministic checks vs AI resume rewriting');
    expect(trustText).toContain('No AI rewriting');
    expect(trustText).toContain('not stored');
    expect(trustText).toContain('Parsing confidence');
  });

  it('renders a static sample frontend CV report preview with score, evidence, and keywords', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const section = fixture.nativeElement.querySelector('[data-testid="cv-sample-report"]');
    const heading = section?.querySelector('h2');
    const text = section?.textContent || '';

    expect(section).toBeTruthy();
    expect(heading?.textContent || '').toContain('Sample frontend CV report');
    expect(text).toContain('Static sample, not your uploaded CV');
    expect(text).toContain('Senior Frontend (Angular)');
    expect(text).toContain('77/100');
    expect(text).toContain('High');
    expect(text).toContain('ATS & Readability');
    expect(text).toContain('20/25');
    expect(text).toContain('Structure & Completeness');
    expect(text).toContain('16/20');
    expect(text).toContain('Impact & Evidence');
    expect(text).toContain('17/25');
    expect(text).toContain('Consistency & Hygiene');
    expect(text).toContain('12/15');
    expect(text).toContain('Keyword Coverage');
    expect(text).toContain('Move Angular performance evidence from Skills into Experience bullets.');
    expect(text).toContain('Found in experience');
    expect(text).toContain('Angular, RxJS, SSR, accessibility, web vitals');
    expect(text).toContain('Missing measurable impact');
    expect(text).toContain('Built reusable dashboard components for checkout analytics.');
    expect(text).toContain('Keyword only appears in Skills');
    expect(text).toContain('Skills: Angular, NgRx, RxJS, accessibility, SSR, testing.');
    expect(text).toContain('PDF bullets may be merged');
    expect(text).toContain('Weak action verbs');
  });

  it('publishes CV tool structured data with FAQPage schema matching visible FAQ', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const graph = currentSeoGraph();
    const typeNames = graph.map((node) => node['@type']);
    const app = graph.find((node) => node['@type'] === 'WebApplication');
    const howTo = graph.find((node) => node['@type'] === 'HowTo');
    const breadcrumb = graph.find((node) => node['@type'] === 'BreadcrumbList');
    const faqPage = graph.find((node) => node['@type'] === 'FAQPage');
    const visibleQuestions = Array.from(
      fixture.nativeElement.querySelectorAll('[data-testid="cv-faq-item"] h3'),
    ).map((element: any) => (element.textContent || '').trim());
    const schemaQuestions = (faqPage?.['mainEntity'] || []).map((item: any) => item.name);

    expect(typeNames).toContain('WebApplication');
    expect(typeNames).toContain('HowTo');
    expect(typeNames).toContain('BreadcrumbList');
    expect(typeNames).toContain('FAQPage');
    expect(app?.['name']).toBe('CV Linter: ATS Resume Score & Fixes');
    expect(app?.['url']).toContain('/tools/cv');
    expect(app?.['offers']).toEqual({ '@type': 'Offer', price: 0, priceCurrency: 'USD' });
    expect(app?.['featureList']?.length).toBe(5);
    expect(app?.['featureList']).toContain(
      'Static sample frontend CV report preview with category scores, quick wins, evidence snippets, and keyword coverage.',
    );
    expect(howTo?.['step']?.length).toBe(2);
    expect(breadcrumb?.['itemListElement']?.map((item: any) => item.name)).toEqual(['FrontendAtlas', 'CV Linter']);
    expect(visibleQuestions).toEqual([
      'Does this simulate a real ATS?',
      'What is a good CV score?',
      'Is my CV stored?',
      'PDF or DOCX?',
      'Does it rewrite my resume with AI?',
    ]);
    expect(schemaQuestions).toEqual(visibleQuestions);
  });

  it('shows Step 2 placeholder before any analysis', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const placeholder = fixture.nativeElement.querySelector('[data-testid="cv-results-placeholder"]');
    const text = placeholder?.textContent || '';
    expect(placeholder).toBeTruthy();
    expect(text).toContain('Upload a CV to see your report here.');
  });

  it('disables Analyze until a file is selected', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const analyzeBtnBefore = fixture.nativeElement.querySelector('[data-testid="cv-analyze-file"]') as HTMLButtonElement;
    expect(analyzeBtnBefore.disabled).toBeTrue();

    setValidFile(component);
    fixture.detectChanges();

    const analyzeBtnAfter = fixture.nativeElement.querySelector('[data-testid="cv-analyze-file"]') as HTMLButtonElement;
    expect(analyzeBtnAfter.disabled).toBeFalse();
  });

  it('defaults to Mid Frontend (General FE) and renders all target roles', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    const component = fixture.componentInstance as CvLinterComponent;
    fixture.detectChanges();

    const levelButtons = Array.from(
      fixture.nativeElement.querySelectorAll('button[data-testid^="cv-role-level-"]'),
    ) as HTMLButtonElement[];
    const stackButtons = Array.from(
      fixture.nativeElement.querySelectorAll('button[data-testid^="cv-role-stack-"]'),
    ) as HTMLButtonElement[];

    expect(component.selectedRole).toBe('mid_frontend_general');
    expect(component.selectedLevel).toBe('mid');
    expect(component.selectedStack).toBe('general');
    expect(component.selectedRoleLabel).toBe('Mid Frontend (General FE)');
    expect(fixture.nativeElement.querySelector('[data-testid="cv-role-select"]')).toBeNull();
    expect(levelButtons.map((button) => (button.textContent || '').trim())).toEqual(['Junior', 'Mid', 'Senior']);
    expect(stackButtons.map((button) => (button.textContent || '').trim())).toEqual(['General FE', 'Angular', 'React']);
    expect(levelButtons[1].getAttribute('aria-pressed')).toBe('true');
    expect(stackButtons[0].getAttribute('aria-pressed')).toBe('true');

    component.selectedRole = 'senior_frontend_angular';
    expect(component.selectedLevel).toBe('senior');
    expect(component.selectedStack).toBe('angular');
    expect(component.selectedRoleLabel).toBe('Senior Frontend (Angular)');
  });

  it('sends the selected new role ID when analyzing pasted text', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    const component = fixture.componentInstance as CvLinterComponent;
    fixture.detectChanges();

    const juniorButton = fixture.nativeElement.querySelector('[data-testid="cv-role-level-junior"]') as HTMLButtonElement;
    const reactButton = fixture.nativeElement.querySelector('[data-testid="cv-role-stack-react"]') as HTMLButtonElement;
    juniorButton.click();
    reactButton.click();
    fixture.detectChanges();

    expect(component.selectedRole).toBe('junior_frontend_react');
    component.pasteText = 'Junior React CV text with projects and JavaScript.';
    component.analyzePastedText();

    const req = httpMock.expectOne('/api/tools/cv/analyze');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.targetRole).toBe('junior_frontend_react');
    req.flush(makeResponse({
      keywordCoverage: {
        ...makeResponse().keywordCoverage,
        role: 'junior_frontend_react',
        roleLabel: 'Junior Frontend (React)',
      },
      meta: {
        ...makeResponse().meta,
        role: 'junior_frontend_react',
      },
    }));
    fixture.detectChanges();
  });

  it('shows loading state and disables uploader controls during analyze', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    const component = fixture.componentInstance;
    setValidFile(component);
    fixture.detectChanges();

    component.analyzeFile();
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/tools/cv/analyze');
    expect(req.request.method).toBe('POST');
    expect((req.request.body as FormData).get('targetRole')).toBe('mid_frontend_general');

    const analyzeBtn = fixture.nativeElement.querySelector('[data-testid="cv-analyze-file"]') as HTMLButtonElement;
    const roleButtons = Array.from(
      fixture.nativeElement.querySelectorAll('button[data-testid^="cv-role-level-"], button[data-testid^="cv-role-stack-"]'),
    ) as HTMLButtonElement[];
    const sampleBtn = fixture.nativeElement.querySelector('[data-testid="cv-use-sample"]') as HTMLButtonElement;
    const dropzone = fixture.nativeElement.querySelector('[data-testid="cv-dropzone"]');

    expect(analyzeBtn.disabled).toBeTrue();
    expect(analyzeBtn.textContent || '').toContain('Analyzing...');
    expect(roleButtons.every((button) => button.disabled)).toBeTrue();
    expect(sampleBtn.disabled).toBeTrue();
    expect(dropzone.classList.contains('is-disabled')).toBeTrue();

    req.flush(makeResponse());
    fixture.detectChanges();
  });

  it('allows switching to paste-text mode without sample/fallback', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const modeTextBtn = fixture.nativeElement.querySelector('[data-testid="cv-mode-text"]') as HTMLButtonElement;
    expect(modeTextBtn).toBeTruthy();
    modeTextBtn.click();
    fixture.detectChanges();

    const textarea = fixture.nativeElement.querySelector('[data-testid="cv-paste-text"]') as HTMLTextAreaElement;
    const analyzeTextBtn = fixture.nativeElement.querySelector('[data-testid="cv-analyze-text"]') as HTMLButtonElement;
    expect(textarea).toBeTruthy();
    expect(analyzeTextBtn).toBeTruthy();
    expect(analyzeTextBtn.disabled).toBeTrue();
  });

  it('shows Re-analyze and Clear after success', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    const component = fixture.componentInstance;
    setValidFile(component);
    fixture.detectChanges();

    component.analyzeFile();
    const req = httpMock.expectOne('/api/tools/cv/analyze');
    req.flush(makeResponse());
    fixture.detectChanges();

    const analyzeBtn = fixture.nativeElement.querySelector('[data-testid="cv-analyze-file"]');
    const clearBtn = fixture.nativeElement.querySelector('[data-testid="cv-clear-analysis"]');
    const toast = fixture.nativeElement.querySelector('[data-testid="cv-success-toast"]');

    expect(analyzeBtn?.textContent || '').toContain('Re-analyze');
    expect(clearBtn).toBeTruthy();
    expect(toast).toBeTruthy();
  });

  it('defaults to Issues tab when report has warning/critical items', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(fixture, makeResponse({ issues: [makeIssue({ severity: 'warn' })] }));

    const issuesTab = fixture.nativeElement.querySelector('[data-testid="cv-tab-issues"]');
    const issuesPanel = fixture.nativeElement.querySelector('[data-testid="cv-panel-issues"]');
    expect(issuesTab?.classList.contains('active')).toBeTrue();
    expect(issuesPanel).toBeTruthy();
  });

  it('defaults to Overview tab when report has only info items', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(fixture, makeResponse({ issues: [makeIssue({ severity: 'info', id: 'info_a' })] }));

    const overviewTab = fixture.nativeElement.querySelector('[data-testid="cv-tab-overview"]');
    const overviewPanel = fixture.nativeElement.querySelector('[data-testid="cv-panel-overview"]');
    expect(overviewTab?.classList.contains('active')).toBeTrue();
    expect(overviewPanel).toBeTruthy();
  });

  it('renders Top 3 quick wins in deterministic order', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        issues: [
          makeIssue({ id: 'a_warn_high', severity: 'warn', scoreDelta: -10, title: 'Warn high' }),
          makeIssue({ id: 'b_critical_low', severity: 'critical', scoreDelta: -4, title: 'Critical low' }),
          makeIssue({ id: 'c_info', severity: 'info', scoreDelta: -2, title: 'Info low' }),
          makeIssue({ id: 'd_critical_high', severity: 'critical', scoreDelta: -8, title: 'Critical high' }),
        ],
      }),
    );

    const quickWinButtons = Array.from(
      fixture.nativeElement.querySelectorAll('[data-testid^="cv-quick-win-view-"]'),
    ) as HTMLButtonElement[];
    const quickWinTitles = Array.from(
      fixture.nativeElement.querySelectorAll('.quick-win-copy strong'),
    ).map((element: any) => (element.textContent || '').trim());
    expect(quickWinButtons.length).toBe(3);
    expect(quickWinTitles).toEqual(['Critical high', 'Critical low', 'Warn high']);
    expect((fixture.nativeElement.textContent || '')).toContain('Top 3 quick wins');
  });

  it('View issue jumps to issues tab and highlights target card', fakeAsync(() => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        issues: [
          makeIssue({ id: 'weak_action_verbs', severity: 'warn', title: 'Weak action verbs' }),
          makeIssue({ id: 'missing_email', severity: 'critical', title: 'Missing email' }),
        ],
      }),
    );

    const viewButton = fixture.nativeElement.querySelector('[data-testid="cv-quick-win-view-0"]') as HTMLButtonElement;
    viewButton.click();
    tick(200);
    fixture.detectChanges();

    const component = fixture.componentInstance as CvLinterComponent;
    expect(component.activeResultsTab).toBe('issues');
    expect(component.highlightedIssueId).toBeTruthy();
    flush();
  }));

  it('keeps debug controls collapsed by default and reveals JSON action after expanding', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(fixture);

    expect(fixture.nativeElement.querySelector('[data-testid="cv-download-json"]')).toBeNull();

    const toggle = fixture.nativeElement.querySelector('[data-testid="cv-results-advanced-toggle"]') as HTMLButtonElement;
    toggle.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="cv-download-json"]')).toBeTruthy();
  });

  it('supports deterministic bullet tone variants', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    const component = fixture.componentInstance as CvLinterComponent;

    component.actionVerb = 'Optimized';
    component.whatBuilt = 'checkout rendering';
    component.tech = 'Angular';
    component.metric = 'LCP by 30%';
    component.scale = '850k monthly users';
    component.context = 'for mobile traffic';

    component.setTone('concise');
    expect(component.bulletTemplates[0]).toBe(
      'Optimized checkout rendering using Angular, improving LCP by 30% at 850k monthly users.',
    );

    component.setTone('impact');
    expect(component.bulletTemplates[0]).toBe(
      'Optimized checkout rendering using Angular, delivering LCP by 30% across 850k monthly users.',
    );

    component.setTone('ownership');
    expect(component.bulletTemplates[0]).toBe(
      'Optimized and owned checkout rendering using Angular, improving LCP by 30% at 850k monthly users.',
    );
  });

  it('shows copy feedback after copying a template', fakeAsync(() => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const advancedToggle = fixture.nativeElement.querySelector('[data-testid="cv-advanced-toggle"]') as HTMLButtonElement;
    advancedToggle.click();
    fixture.detectChanges();

    const clipboardSpy = jasmine.createSpy('writeText').and.returnValue(Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: clipboardSpy },
    });

    const copyBtn = fixture.nativeElement.querySelector('[data-testid="cv-copy-template-0"]') as HTMLButtonElement;
    copyBtn.click();
    tick();
    fixture.detectChanges();

    expect(clipboardSpy).toHaveBeenCalled();
    expect(copyBtn.textContent || '').toContain('Copied');
    flush();
  }));

  it('shows issue-linked Bullet Builder nudge and opens advanced tools on click', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        issues: [
          makeIssue({ id: 'low_numeric_density', severity: 'warn', title: 'Low numeric density' }),
        ],
      }),
    );

    const nudge = fixture.nativeElement.querySelector('[data-testid="cv-open-builder-nudge"]') as HTMLButtonElement;
    expect(nudge).toBeTruthy();

    nudge.click();
    fixture.detectChanges();

    const component = fixture.componentInstance as CvLinterComponent;
    expect(component.advancedToolsOpen).toBeTrue();
  });

  it('shows fallback panel for low_text responses', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runFileAnalysis(
      fixture,
      makeResponse({
        meta: {
          source: 'file',
          extractionStatus: 'low_text',
          textLength: 220,
          fallbackRecommended: true,
          role: 'senior_frontend_angular',
          timingsMs: { validation: 0, extraction: 0, scoring: 0, total: 0 },
        },
      }),
    );

    const warning = fixture.nativeElement.querySelector('[data-testid="cv-fallback-warning"]');
    const textarea = fixture.nativeElement.querySelector('[data-testid="cv-paste-text"]');
    const component = fixture.componentInstance as CvLinterComponent;
    expect(warning).toBeTruthy();
    expect(textarea).toBeTruthy();
    expect(component.inputMode).toBe('text');
  });

  it('renders evidence row and expands additional evidence entries', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        issues: [
          makeIssue({
            id: 'weak_action_verbs',
            severity: 'warn',
            evidence: [
              { snippet: 'Responsible for frontend updates.', reason: 'weak opening verb', lineStart: 14, lineEnd: 14 },
              { snippet: 'Worked on UI tasks.', reason: 'weak opening verb', lineStart: 15, lineEnd: 15 },
            ],
          }),
        ],
      }),
    );

    const evidenceRow = fixture.nativeElement.querySelector('[data-testid="cv-issue-evidence-weak_action_verbs"]');
    expect(evidenceRow).toBeTruthy();
    expect((evidenceRow.textContent || '')).toContain('Triggered by:');

    const toggle = fixture.nativeElement.querySelector('[data-testid="cv-evidence-toggle-weak_action_verbs"]') as HTMLButtonElement;
    expect(toggle).toBeTruthy();
    toggle.click();
    fixture.detectChanges();

    const expandedItems = evidenceRow.querySelectorAll('.evidence-list li');
    expect(expandedItems.length).toBe(2);
    expect((expandedItems[0].textContent || '')).toContain('Responsible for frontend updates.');
    expect((expandedItems[1].textContent || '')).toContain('Worked on UI tasks.');
  });

  it('shows DOCX CTA when merged bullets OR low extraction quality is present', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        issues: [makeIssue({ id: 'merged_bullets_suspected', severity: 'warn' })],
      }),
    );

    expect(fixture.nativeElement.querySelector('[data-testid="cv-docx-cta"]')).toBeTruthy();

    const fixtureLowExtraction = TestBed.createComponent(CvLinterComponent);
    fixtureLowExtraction.detectChanges();
    runTextAnalysis(
      fixtureLowExtraction,
      makeResponse({
        issues: [makeIssue({ id: 'missing_linkedin', severity: 'warn' })],
        debug: {
          extractionQuality: { level: 'low', score: 0.42 },
        },
      }),
    );

    expect(fixtureLowExtraction.nativeElement.querySelector('[data-testid="cv-docx-cta"]')).toBeTruthy();

    const fixtureWithoutSignal = TestBed.createComponent(CvLinterComponent);
    fixtureWithoutSignal.detectChanges();
    runTextAnalysis(
      fixtureWithoutSignal,
      makeResponse({
        issues: [makeIssue({ id: 'missing_linkedin', severity: 'warn' })],
        debug: {
          extractionQuality: { level: 'high', score: 0.88 },
        },
      }),
    );

    expect(fixtureWithoutSignal.nativeElement.querySelector('[data-testid="cv-docx-cta"]')).toBeNull();
  });

  it('shows keyword suggestion chips for keyword issues and copies suggestion', fakeAsync(() => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        issues: [
          makeIssue({
            id: 'keyword_missing',
            severity: 'warn',
            category: 'keywords',
            fix: 'Add role keywords naturally in experience bullets.',
          }),
        ],
        debug: {
          missingKeywords: {
            critical: ['accessibility', 'performance', 'change detection'],
            strong: ['ci/cd'],
          },
        },
      }),
    );

    const chips = fixture.nativeElement.querySelectorAll('[data-testid="cv-keyword-chip-keyword_missing"]');
    expect(chips.length).toBeGreaterThan(0);

    const clipboardSpy = jasmine.createSpy('writeText').and.returnValue(Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: clipboardSpy },
    });

    (chips[0] as HTMLButtonElement).click();
    tick();
    fixture.detectChanges();

    expect(clipboardSpy).toHaveBeenCalled();
    const toast = fixture.nativeElement.querySelector('[data-testid="cv-success-toast"]');
    expect((toast?.textContent || '')).toContain('Copied suggestion');
    flush();
  }));

  it('keeps copied suggestion toast visible when it replaces report generated toast', fakeAsync(() => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        issues: [
          makeIssue({
            id: 'keyword_missing',
            severity: 'warn',
            category: 'keywords',
            fix: 'Add role keywords naturally in experience bullets.',
          }),
        ],
        debug: {
          missingKeywords: {
            critical: ['accessibility', 'performance', 'change detection'],
            strong: ['ci/cd'],
          },
        },
      }),
    );

    tick(1000);
    fixture.detectChanges();

    const clipboardSpy = jasmine.createSpy('writeText').and.returnValue(Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: clipboardSpy },
    });

    const chip = fixture.nativeElement.querySelector('[data-testid="cv-keyword-chip-keyword_missing"]') as HTMLButtonElement;
    chip.click();
    tick();
    fixture.detectChanges();

    tick(801);
    fixture.detectChanges();

    const toast = fixture.nativeElement.querySelector('[data-testid="cv-success-toast"]');
    expect((toast?.textContent || '')).toContain('Copied suggestion');
    flush();
  }));

  it('shows low-confidence label for extraction-sensitive issues under low extraction quality', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        issues: [
          makeIssue({ id: 'keyword_missing', severity: 'warn', category: 'keywords' }),
          makeIssue({ id: 'low_extraction_quality', severity: 'info', scoreDelta: 0 }),
        ],
        debug: {
          extractionQuality: { level: 'low', score: 0.35 },
        },
      }),
    );

    const lowConfidence = fixture.nativeElement.querySelectorAll('[data-testid="cv-low-confidence"]');
    expect(lowConfidence.length).toBeGreaterThan(0);
    expect((fixture.nativeElement.textContent || '')).toContain('Scores may be undercounted due to PDF parsing');
  });

  it('renders analysis confidence summary with extraction quality details', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        debug: {
          extractionQuality: { level: 'low', score: 0.42 },
        },
      }),
    );

    const confidence = fixture.nativeElement.querySelector('[data-testid="cv-analysis-confidence-level"]');
    const copy = fixture.nativeElement.querySelector('[data-testid="cv-analysis-confidence-copy"]');
    expect((confidence?.textContent || '')).toContain('Low');
    expect((confidence?.textContent || '')).toContain('0.42');
    expect((copy?.textContent || '')).toContain('Parsing confidence affects');
  });

  it('shows adjusted penalty transparency when applied score differs from base score', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    runTextAnalysis(
      fixture,
      makeResponse({
        issues: [
          makeIssue({
            id: 'keyword_missing',
            category: 'keywords',
            scoreDelta: -6,
            appliedScoreDelta: -3.66,
            scoreAdjustment: 0.61,
          }),
        ],
      }),
    );

    const impact = fixture.nativeElement.querySelector('[data-testid="cv-issue-impact-keyword_missing"]');
    expect((impact?.textContent || '')).toContain('-6 original');
    expect((impact?.textContent || '')).toContain('-3.66');
  });

  it('shows explicit role-impact guidance near role selector', () => {
    const fixture = TestBed.createComponent(CvLinterComponent);
    fixture.detectChanges();

    const guidance = fixture.nativeElement.querySelector('[data-testid="cv-role-impact-guidance"]');
    expect(guidance).toBeTruthy();
    expect((guidance.textContent || '')).toContain('Level adjusts scoring expectations');
    expect((guidance.textContent || '')).toContain('stack tunes frontend keyword matching');
  });
});
