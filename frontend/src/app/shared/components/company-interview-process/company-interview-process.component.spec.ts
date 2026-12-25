import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterLink, provideRouter } from '@angular/router';
import { AuthService, User } from '../../../core/services/auth.service';
import { CompanyInterviewProcessComponent } from './company-interview-process.component';
import type { CompanyInterviewProcess } from '../../company-previews/company-interview-processes';

const FIXTURE: CompanyInterviewProcess = {
  summary: 'An assessment, a screen and a final loop.',
  caveat: 'Loops differ by team and level.',
  checkedAt: '2026-10-20',
  variants: [
    {
      title: 'Experienced hires',
      note: 'Two reports describe the same order.',
      stages: [
        {
          stage: 'Online assessment',
          format: 'Coding in a browser IDE.',
          appliesTo: 'All levels',
          sources: [{ label: 'Acme hiring guide', url: 'https://jobs.acme.example/guide', kind: 'official', date: '2026-10' }],
          practice: { label: 'Debounce', path: '/javascript/coding/js-debounce' },
        },
        {
          stage: 'System design',
          format: 'A frontend design round.',
          appliesTo: 'Senior roles',
          sources: [
            { label: 'Taro, Sunnyvale', url: 'https://reports.example/one', kind: 'report', date: '2023-04' },
            { label: 'Blind, US', url: 'https://reports.example/two', kind: 'report', date: '2025-01' },
          ],
        },
      ],
    },
    {
      title: 'Internships',
      stages: [
        {
          stage: 'Technical round',
          format: 'React fundamentals.',
          appliesTo: 'Interns',
          sources: [{ label: 'Taro, Fremont', url: 'https://reports.example/three', kind: 'report', date: '2025-03' }],
        },
      ],
    },
  ],
};

describe('CompanyInterviewProcessComponent', () => {
  async function render(process: CompanyInterviewProcess | null) {
    await TestBed.configureTestingModule({
      imports: [CompanyInterviewProcessComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(CompanyInterviewProcessComponent);
    fixture.componentRef.setInput('slug', 'acme');
    fixture.componentRef.setInput('companyLabel', 'Acme');
    fixture.componentRef.setInput('process', process);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders one labelled table per variant with a row per stage', async () => {
    const host = await render(FIXTURE);
    const section = host.querySelector('[data-testid="company-interview-process"]');
    expect(section?.getAttribute('aria-labelledby')).toBe('acme-interview-process');
    expect(host.querySelector('#acme-interview-process')?.textContent?.trim()).toBe('Acme frontend interview process');
    expect(host.textContent).toContain('Sources last checked Oct 2026.');

    const tables = Array.from(host.querySelectorAll('table'));
    expect(tables.map((table) => table.getAttribute('aria-labelledby'))).toEqual([
      'acme-interview-process-1',
      'acme-interview-process-2',
    ]);
    expect(host.querySelector('#acme-interview-process-1')?.textContent?.trim()).toBe('Experienced hires');
    expect(tables.map((table) => table.querySelectorAll('tbody tr').length)).toEqual([2, 1]);
    expect(tables[0].querySelector('tbody th[scope="row"]')?.textContent?.trim()).toBe('Online assessment');
    expect(tables[0].querySelector('tbody tr')?.id).toBe('acme-interview-process-1-stage-online-assessment');
  });

  it('labels evidence strength and keeps report links nofollow while official pages stay followed', async () => {
    const host = await render(FIXTURE);
    const strengths = Array.from(host.querySelectorAll('.interview-process__strength')).map((node) => node.textContent?.trim());
    expect(strengths).toEqual(['Official page', '2 public reports, 2023–2025', 'One public report, 2025']);

    const official = host.querySelector('a[href="https://jobs.acme.example/guide"]');
    expect(official?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(official?.getAttribute('target')).toBe('_blank');
    const report = host.querySelector('a[href="https://reports.example/one"]');
    expect(report?.getAttribute('rel')).toBe('noopener noreferrer nofollow');
    expect(report?.parentElement?.textContent).toContain('Apr 2023');
  });

  it('keeps each source list behind a toggle for stacked rows, open on request', async () => {
    await TestBed.configureTestingModule({ imports: [CompanyInterviewProcessComponent], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(CompanyInterviewProcessComponent);
    fixture.componentRef.setInput('slug', 'acme');
    fixture.componentRef.setInput('companyLabel', 'Acme');
    fixture.componentRef.setInput('process', FIXTURE);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const rows = Array.from(host.querySelectorAll('tbody tr')) as HTMLElement[];
    const toggle = (row: HTMLElement) => row.querySelector('.interview-process__toggle') as HTMLButtonElement;
    const list = (row: HTMLElement) => row.querySelector('.interview-process__sources') as HTMLElement;

    // Every row starts closed, with its links still in the page.
    expect(toggle(rows[0]).textContent?.trim()).toBe('Show the sources');
    expect(toggle(rows[0]).getAttribute('aria-expanded')).toBe('false');
    expect(list(rows[0]).classList).toContain('interview-process__sources--collapsed');
    expect(list(rows[0]).querySelectorAll('a').length).toBeGreaterThan(0);

    // A tap opens that row alone; a second tap closes it.
    toggle(rows[0]).click();
    fixture.detectChanges();
    expect(toggle(rows[0]).textContent?.trim()).toBe('Hide the sources');
    expect(toggle(rows[0]).getAttribute('aria-expanded')).toBe('true');
    expect(list(rows[0]).classList).not.toContain('interview-process__sources--collapsed');
    expect(list(rows[1]).classList).toContain('interview-process__sources--collapsed');
    toggle(rows[0]).click();
    fixture.detectChanges();
    expect(list(rows[0]).classList).toContain('interview-process__sources--collapsed');
  });

  it('links the matching practice page through the router', async () => {
    const host = await render(FIXTURE);
    const practice = host.querySelector('.interview-process__practice a');
    expect(practice?.getAttribute('href')).toBe('/javascript/coding/js-debounce');
    expect(practice?.textContent?.trim()).toBe('Debounce');
  });

  it('sends a practice link with the way back the guide hands it, so a locked task page can return', async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyInterviewProcessComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(CompanyInterviewProcessComponent);
    const returnState = { returnToUrl: '/companies/acme/preview', returnLabel: 'Back to the Acme guide' };
    fixture.componentRef.setInput('slug', 'acme');
    fixture.componentRef.setInput('companyLabel', 'Acme');
    fixture.componentRef.setInput('process', FIXTURE);
    fixture.componentRef.setInput('returnState', returnState);
    fixture.detectChanges();
    const practice = fixture.debugElement.query(By.css('.interview-process__practice a'));
    expect(practice.injector.get(RouterLink).state).toEqual(returnState);
    expect(practice.nativeElement.getAttribute('href')).toBe('/javascript/coding/js-debounce');
  });

  it('links a section of the company guide when the round is answered on the page itself', async () => {
    const [experienced, ...rest] = FIXTURE.variants;
    const [assessment, design] = experienced.stages;
    const host = await render({
      ...FIXTURE,
      variants: [
        { ...experienced, stages: [assessment, { ...design, practice: { label: 'Acme values questions', path: '/companies/acme/preview', fragment: 'acme-values' } }] },
        ...rest,
      ],
    });
    const links = [...host.querySelectorAll('.interview-process__practice a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/javascript/coding/js-debounce', '/companies/acme/preview#acme-values']);
  });

  it('names the timed rehearsal of a round as an open link with a Premium tag, for a visitor too, with the way back', async () => {
    const [experienced, ...rest] = FIXTURE.variants;
    const [assessment, design] = experienced.stages;
    const rehearsal = { label: 'Acme coding round, 2 problems in 40 minutes', path: '/javascript/coding/js-debounce' };
    await TestBed.configureTestingModule({ imports: [CompanyInterviewProcessComponent], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(CompanyInterviewProcessComponent);
    const returnState = { returnToUrl: '/companies/acme/preview', returnLabel: 'Back to the Acme guide' };
    fixture.componentRef.setInput('slug', 'acme');
    fixture.componentRef.setInput('process', { ...FIXTURE, variants: [{ ...experienced, stages: [{ ...assessment, rehearsal }, design] }, ...rest] });
    fixture.componentRef.setInput('lockPremium', true);
    fixture.componentRef.setInput('returnState', returnState);
    fixture.detectChanges();

    const lines = fixture.debugElement.queryAll(By.css('[data-testid="company-interview-process-rehearsal"]'));
    expect(lines.length).toBe(1);
    expect(lines[0].nativeElement.textContent.trim()).toMatch(/^Timed rehearsal: /);
    expect(lines[0].query(By.css('.interview-process__tag')).nativeElement.textContent).toBe('Premium');
    const link = lines[0].query(By.css('a'));
    expect(link.nativeElement.textContent).toBe('Acme coding round, 2 problems in 40 minutes');
    // The rehearsal names no Premium task, so it stays readable and followable for a visitor.
    expect(link.nativeElement.getAttribute('href')).toBe('/javascript/coding/js-debounce');
    expect(link.nativeElement.hasAttribute('inert')).toBeFalse();
    expect(link.query(By.css('.premium-locked'))).toBeNull();
    expect(link.injector.get(RouterLink).state).toEqual(returnState);

    // A rehearsal that opens on a Premium page keeps its name but loses its link for a visitor, who reads no link
    // to a Premium page by name; an account follows it.
    const premiumStart = { label: 'Acme coding interview, 2 problems in 45 minutes', path: '/javascript/coding/js-add-strings' };
    fixture.componentRef.setInput('process', { ...FIXTURE, variants: [{ ...experienced, stages: [{ ...assessment, rehearsal: premiumStart }, design] }, ...rest] });
    fixture.detectChanges();
    const plain = fixture.debugElement.query(By.css('[data-testid="company-interview-process-rehearsal"]'));
    expect(plain.query(By.css('a'))).toBeNull();
    expect(plain.nativeElement.textContent).toContain('Timed rehearsal: Acme coding interview, 2 problems in 45 minutes');
    fixture.componentRef.setInput('lockPremium', false);
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('[data-testid="company-interview-process-rehearsal"] a')).nativeElement.getAttribute('href'))
      .toBe('/javascript/coding/js-add-strings');
  });

  it('uses the title override when the company names the role', async () => {
    const host = await render({ ...FIXTURE, title: 'Acme Front End Engineer interview process' });
    expect(host.querySelector('#acme-interview-process')?.textContent?.trim()).toBe('Acme Front End Engineer interview process');
  });

  it('renders nothing for a company without a process entry', async () => {
    const host = await render(null);
    expect(host.querySelector('[data-testid="company-interview-process"]')).toBeNull();
    expect(host.textContent?.trim()).toBe('');
  });

  it('keeps the name of a Premium practice page under a blur for a viewer without Premium, and free ones open', async () => {
    const premium: CompanyInterviewProcess = {
      ...FIXTURE,
      variants: [{
        ...FIXTURE.variants[0],
        stages: [
          { ...FIXTURE.variants[0].stages[0], practice: { label: 'Chips input in React', path: '/react/coding/react-chips-input-autocomplete' } },
          { ...FIXTURE.variants[0].stages[1], practice: { label: 'Closures', path: '/javascript/trivia/js-closures' } },
        ],
      }],
    };
    await TestBed.configureTestingModule({ imports: [CompanyInterviewProcessComponent], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(CompanyInterviewProcessComponent);
    fixture.componentRef.setInput('slug', 'acme');
    fixture.componentRef.setInput('process', premium);
    fixture.componentRef.setInput('lockPremium', true);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    const locked = host.querySelector('.interview-process__locked') as HTMLAnchorElement;
    expect(locked.textContent?.trim()).toBe('Chips input in React');
    expect(locked.hasAttribute('inert')).toBeTrue();
    expect(locked.querySelector('.premium-locked')?.hasAttribute('data-nosnippet')).toBeTrue();
    expect(host.querySelector('.interview-process__tag')?.textContent).toBe('Premium task for this round');
    expect(host.querySelectorAll('.interview-process__locked').length).toBe(1);

    fixture.componentRef.setInput('lockPremium', false);
    fixture.detectChanges();
    expect(host.querySelector('.interview-process__locked')).toBeNull();
    expect(Array.from(host.querySelectorAll('.interview-process__practice a')).map((link) => link.textContent?.trim()))
      .toEqual(['Chips input in React', 'Closures']);
  });

  it('keeps the Premium tag beside a Premium name a free account reads, and drops it for a member', async () => {
    const premium: CompanyInterviewProcess = {
      ...FIXTURE,
      variants: [{
        ...FIXTURE.variants[0],
        stages: [
          { ...FIXTURE.variants[0].stages[0], practice: { label: 'Chips input in React', path: '/react/coding/react-chips-input-autocomplete' } },
          { ...FIXTURE.variants[0].stages[1], practice: { label: 'Closures', path: '/javascript/trivia/js-closures' } },
        ],
      }],
    };
    await TestBed.configureTestingModule({ imports: [CompanyInterviewProcessComponent], providers: [provideRouter([])] }).compileComponents();
    const auth = TestBed.inject(AuthService);
    const user = { _id: 'free-user', username: 'free_user', email: 'free@example.com', role: 'user', accessTier: 'free' } as unknown as User;
    auth.user.set(user);
    const fixture = TestBed.createComponent(CompanyInterviewProcessComponent);
    fixture.componentRef.setInput('slug', 'acme');
    fixture.componentRef.setInput('process', premium);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('.interview-process__locked')).toBeNull();
    const cells = Array.from(host.querySelectorAll('.interview-process__practice'));
    expect(cells.map((cell) => cell.querySelector('a')?.textContent?.trim())).toEqual(['Chips input in React', 'Closures']);
    expect(cells.map((cell) => cell.querySelector('.interview-process__tag')?.textContent ?? null)).toEqual(['Premium task for this round', null]);

    auth.user.set({ ...user, accessTier: 'premium' } as unknown as User);
    fixture.detectChanges();
    expect(host.querySelectorAll('.interview-process__tag').length).toBe(0);
  });

  describe('with the sources at the end of the guide', () => {
    async function renderReportedBy() {
      await TestBed.configureTestingModule({ imports: [CompanyInterviewProcessComponent], providers: [provideRouter([])] }).compileComponents();
      const fixture = TestBed.createComponent(CompanyInterviewProcessComponent);
      fixture.componentRef.setInput('slug', 'acme');
      fixture.componentRef.setInput('companyLabel', 'Acme');
      fixture.componentRef.setInput('process', {
        ...FIXTURE,
        variants: [{
          ...FIXTURE.variants[0],
          stages: [FIXTURE.variants[0].stages[0], {
            ...FIXTURE.variants[0].stages[1],
            sources: [
              ...FIXTURE.variants[0].stages[1].sources,
              { label: 'Aced', url: 'https://reports.example/four', kind: 'report', date: '2025-09', role: 'Senior frontend engineer', location: 'Canada' },
            ],
          }],
        }],
      });
      fixture.componentRef.setInput('reportedBy', true);
      fixture.componentRef.setInput('questionCounts', { 'System design': 2 });
      fixture.componentRef.setInput('roundNotStated', 1);
      fixture.componentRef.setInput('questionsAnchor', 'acme-questions');
      fixture.componentRef.setInput('tryNow', { stage: 'Online assessment', label: 'Debounce', path: '/javascript/coding/js-debounce' });
      fixture.detectChanges();
      return fixture.nativeElement as HTMLElement;
    }

    it('says who reported each round and when, with no link to the report', async () => {
      const host = await renderReportedBy();
      expect(host.querySelectorAll('a[href^="http"]').length).toBe(0);
      expect(host.querySelector('thead')?.textContent).toContain('Reported by');
      const reporters = Array.from(host.querySelectorAll('[data-testid="company-interview-process-reporter"]')).map((el) => el.textContent?.trim());
      // An official page names itself; a round with accounts names its newest one.
      expect(reporters).toEqual(['Acme hiring guide', 'Newest: Senior frontend engineer, Canada · Sep 2025']);
    });

    it('names no reporter, site or link on a guide that names no source, only how strong a round\'s evidence is and when', async () => {
      await TestBed.configureTestingModule({ imports: [CompanyInterviewProcessComponent], providers: [provideRouter([])] }).compileComponents();
      const fixture = TestBed.createComponent(CompanyInterviewProcessComponent);
      fixture.componentRef.setInput('slug', 'acme');
      fixture.componentRef.setInput('companyLabel', 'Acme');
      fixture.componentRef.setInput('process', { ...FIXTURE, sourceDisplay: 'year' });
      fixture.componentRef.setInput('reportedBy', true);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      expect(host.querySelector('thead')?.textContent).toContain('Evidence');
      expect(host.querySelector('thead')?.textContent).not.toContain('Reported by');
      expect(host.querySelectorAll('[data-testid="company-interview-process-reporter"]').length).toBe(0);
      expect(host.querySelectorAll('.interview-process__sources, .interview-process__toggle, a[href^="http"]').length).toBe(0);
      const evidence = Array.from(host.querySelectorAll('.interview-process__strength')).map((el) => el.textContent?.trim());
      expect(evidence).toEqual(['Official page', '2 public reports, 2023–2025', 'One public report, 2025']);
      expect(host.textContent).not.toMatch(/Taro|Blind|Sunnyvale|Fremont/);
    });

    it('counts the reported questions of a round and those of no round, each linking to the list', async () => {
      const host = await renderReportedBy();
      const count = host.querySelector('[data-testid="company-interview-process-question-count"]') as HTMLAnchorElement;
      expect(count.textContent?.replace(/\s+/g, ' ').trim()).toBe('2 reported questions');
      expect(count.getAttribute('href')).toBe('#acme-questions');
      expect(count.closest('tr')?.querySelector('th')?.textContent).toContain('System design');
      expect(host.querySelector('[data-testid="company-interview-process-unplaced"]')?.textContent?.replace(/\s+/g, ' ').trim())
        .toBe('1 more reported question comes from sources that do not name the round.');
    });

    it('leads each round\'s count to its first question, and locks only a count with a locked question', async () => {
      await TestBed.configureTestingModule({ imports: [CompanyInterviewProcessComponent], providers: [provideRouter([])] }).compileComponents();
      const fixture = TestBed.createComponent(CompanyInterviewProcessComponent);
      const report = { label: 'Taro', url: 'https://reports.example/one', kind: 'report' as const, date: '2026-01' };
      fixture.componentRef.setInput('slug', 'acme');
      fixture.componentRef.setInput('companyLabel', 'Acme');
      fixture.componentRef.setInput('process', {
        ...FIXTURE,
        // The list's first question is open and the online assessment holds only that one; the technical round holds
        // only a row marked open; system design holds a row marked open and a locked one.
        questions: [
          { id: 'first', round: 'Online assessment', kind: 'Algorithm', topic: 'First', question: 'First?', sources: [report] },
          { id: 'second', round: 'System design', kind: 'Frontend system design', topic: 'Second', question: 'Second?', open: true, sources: [report] },
          { id: 'third', round: 'System design', kind: 'Frontend system design', topic: 'Third', question: 'Third?', sources: [report] },
          { id: 'fourth', round: 'Technical round', kind: 'React concepts', topic: 'Fourth', question: 'Fourth?', open: true, sources: [report] },
          { id: 'unplaced', kind: 'Algorithm', topic: 'Unplaced', question: 'Where?', sources: [report] },
        ],
      });
      fixture.componentRef.setInput('reportedBy', true);
      fixture.componentRef.setInput('questionCounts', { 'Online assessment': 1, 'System design': 2, 'Technical round': 1 });
      fixture.componentRef.setInput('roundNotStated', 1);
      fixture.componentRef.setInput('questionsAnchor', 'acme-questions');
      fixture.componentRef.setInput('questionsLocked', true);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      const counts = () => Array.from(host.querySelectorAll<HTMLAnchorElement>('[data-testid="company-interview-process-question-count"]'))
        .map((link) => [link.getAttribute('href'), Boolean(link.querySelector('svg'))]);
      expect(counts()).toEqual([['#acme-question-first', false], ['#acme-question-second', true], ['#acme-question-fourth', false]]);
      expect(host.querySelector('[data-testid="company-interview-process-unplaced"] a')?.getAttribute('href')).toBe('#acme-question-unplaced');
      // A member reads every question: no count shows a lock.
      fixture.componentRef.setInput('questionsLocked', false);
      fixture.detectChanges();
      expect(counts()).toEqual([['#acme-question-first', false], ['#acme-question-second', false], ['#acme-question-fourth', false]]);
    });

    it('offers the first technical round\'s free task to try at once', async () => {
      const host = await renderReportedBy();
      const box = host.querySelector('[data-testid="company-interview-process-try"]') as HTMLElement;
      expect(box.textContent?.replace(/\s+/g, ' ')).toContain('Online assessment: try Debounce now, a free task we picked for this round.');
      expect(box.querySelector('a')?.getAttribute('href')).toBe('/javascript/coding/js-debounce');
    });

    it('names a pick that is not a task for what it is', async () => {
      await TestBed.configureTestingModule({ imports: [CompanyInterviewProcessComponent], providers: [provideRouter([])] }).compileComponents();
      const component = TestBed.createComponent(CompanyInterviewProcessComponent).componentInstance;
      expect(['/guides/interview-blueprint/quiz', '/guides/framework-prep/react-prep-path', '/javascript/trivia/js-event-loop',
        '/system-design/ai-chat-textarea-design', '/javascript/coding/js-debounce'].map((path) => component.tryNowKind(path)))
        .toEqual(['a free quiz', 'a free guide to read', 'a free concept question', 'a free system design walkthrough', 'a free task']);
      expect(['/guides/interview-blueprint/quiz', '/guides/framework-prep/react-prep-path', '/javascript/trivia/js-event-loop',
        '/system-design/ai-chat-textarea-design', '/javascript/coding/js-debounce'].map((path) => component.tryNowAction(path)))
        .toEqual(['Take the free quiz', 'Read the free guide', 'Open the free question', 'Open the free walkthrough', 'Start the free task']);
    });
  });
});
