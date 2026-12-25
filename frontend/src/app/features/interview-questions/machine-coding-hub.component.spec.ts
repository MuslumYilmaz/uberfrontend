import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { SeoService } from '../../core/services/seo.service';
import { SHOWCASE_STATS } from '../../generated/content-metadata';
import { PREMIUM_QUESTION_ROUTES } from '../../generated/premium-question-routes';
import { MachineCodingHubComponent } from './machine-coding-hub.component';
import { MACHINE_CODING_ROUNDS } from './machine-coding-rounds';

describe('MachineCodingHubComponent', () => {
  let fixture: ComponentFixture<MachineCodingHubComponent>;
  let seo: jasmine.SpyObj<SeoService>;

  beforeEach(async () => {
    seo = jasmine.createSpyObj<SeoService>('SeoService', ['updateTags', 'buildCanonicalUrl']);
    seo.buildCanonicalUrl.and.callFake((value: string) => {
      const raw = String(value || '').trim();
      if (!raw) return 'https://frontendatlas.com/';
      return raw.startsWith('/')
        ? `https://frontendatlas.com${raw}`
        : `https://frontendatlas.com/${raw}`;
    });

    await TestBed.configureTestingModule({
      imports: [MachineCodingHubComponent, RouterTestingModule],
      providers: [{ provide: SeoService, useValue: seo }],
    }).compileComponents();

    fixture = TestBed.createComponent(MachineCodingHubComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('renders a frontend machine-coding hub with start-plan entry points', () => {
    const host = fixture.nativeElement as HTMLElement;
    const text = host.textContent || '';
    const primaryCta = host.querySelector('[data-testid="machine-coding-primary-cta"]') as HTMLAnchorElement | null;
    const planCta = host.querySelector('[data-testid="machine-coding-plan-cta"]') as HTMLAnchorElement | null;

    expect(text).toContain('Frontend Machine Coding Interview Questions');
    expect(text).toContain('Practice frontend machine coding questions with React UI prompts');
    expect(text).toContain('Most asked frontend machine coding questions');
    expect(text).toContain('JavaScript utility rounds');
    expect(text).toContain('React machine coding');
    expect(text).toContain('CSS Flexbox responsive navbar interview prompt');
    expect(text).toContain('Responsive card grid interview prompt');
    expect(text).toContain('System design follow-up');
    expect(text).toContain('30-day guided plan');
    expect(primaryCta?.getAttribute('href') || '').toContain('/coding?view=formats&category=ui');
    expect(planCta?.getAttribute('href') || '').toContain('/tracks/foundations-30d/preview');
    expect(host.querySelector('a[href="/css/coding/css-flexbox-navbar"]')?.textContent || '').toContain(
      'CSS Flexbox responsive navbar interview prompt'
    );
    expect(host.querySelector('a[href="/css/coding/css-grid-card-gallery"]')?.textContent || '').toContain(
      'Responsive card grid interview prompt'
    );
  });

  it('answers what the round is before the lists, open to every reader', () => {
    const host = fixture.nativeElement as HTMLElement;
    const definition = host.querySelector('[data-testid="machine-definition"]') as HTMLElement;
    const lists = ['machine-rounds', 'machine-featured-questions'].map((id) => host.querySelector(`[data-testid="${id}"]`)!);

    expect(definition.querySelector('h2')?.textContent).toBe('What is a machine coding round?');
    expect(definition.querySelector('.machine-definition')?.textContent?.trim()).toMatch(/^A machine coding round is a timed interview/);
    expect(definition.closest('details')).toBeNull();
    expect(definition.querySelector('details')).toBeNull();
    for (const list of lists) {
      expect(definition.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(Array.from(definition.querySelectorAll('dt'), (term) => term.textContent)).toEqual(['Time', 'Task', 'Tools', 'After']);
  });

  it('lists every reported company, the first six open and the rest one click away', () => {
    const host = fixture.nativeElement as HTMLElement;
    const section = host.querySelector('[data-testid="machine-rounds"]') as HTMLElement;
    const rows = Array.from(section.querySelectorAll<HTMLElement>('[data-testid="machine-round"]'));
    const more = section.querySelector('[data-testid="machine-rounds-more"]') as HTMLDetailsElement;

    expect(rows.map((row) => row.querySelector('h3')?.textContent)).toEqual(MACHINE_CODING_ROUNDS.map((round) => round.company));
    expect(rows.filter((row) => !more.contains(row)).length).toBe(6);
    expect(more.open).toBeFalse();
    expect(more.querySelector('summary')?.textContent).toContain('13 more companies');
    expect(section.textContent).toContain('From 30 candidate reports at 19 companies, 2023 to 2026, 7 of them from one candidate.');
    // By number of reports: the company a reader most likely has a round at comes first.
    MACHINE_CODING_ROUNDS.reduce((previous, round) => {
      expect(round.reports).withContext(round.company).toBeLessThanOrEqual(previous.reports);
      return round;
    });
  });

  it('keeps companies with a guide of ours out of the open list and links those guides instead', () => {
    const guides = Object.keys(SHOWCASE_STATS.companyCounts);
    const slug = (company: string) => company.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const linked = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.machine-rounds__notes a'), (link) => link.getAttribute('href'));

    // A guide keeps most of its reported questions for Premium; a row here would give them away.
    expect(MACHINE_CODING_ROUNDS.filter((round) => guides.includes(slug(round.company)))).toEqual([]);
    expect(linked.length).toBe(5);
    for (const href of linked) expect(guides).toContain(String(href).split('/')[2]);
  });

  it('renders the core machine-coding prompt inventory with practice links', () => {
    const host = fixture.nativeElement as HTMLElement;
    const text = host.textContent || '';
    const questionCards = host.querySelectorAll('.machine-question-card');
    const autocomplete = host.querySelector('[data-testid="machine-question-3"]') as HTMLAnchorElement | null;
    const nestedCheckbox = host.querySelector('[data-testid="machine-question-5"]') as HTMLAnchorElement | null;
    const dataTable = host.querySelector('[data-testid="machine-question-6"]') as HTMLAnchorElement | null;
    const transferList = host.querySelector('[data-testid="machine-question-12"]') as HTMLAnchorElement | null;

    expect(questionCards.length).toBe(16);
    expect(text).toContain('React Autocomplete Interview Question');
    expect(text).toContain('React Nested Checkbox Tree');
    expect(text).toContain('React Paginated Data Table');
    expect(text).toContain('React Transfer List');
    expect(text).toContain('Sync one parent checkbox with its children, and show it as indeterminate when only some are checked.');
    expect(text).toContain('Show five users per page, label the current page, and disable Previous and Next at the ends.');
    expect(autocomplete?.getAttribute('href') || '').toContain('/react/coding/react-autocomplete-search-starter');
    expect(nestedCheckbox?.getAttribute('href') || '').toContain('/react/coding/react-nested-checkboxes');
    expect(dataTable?.getAttribute('href') || '').toContain('/react/coding/react-pagination-table');
    expect(transferList?.getAttribute('href') || '').toContain('/react/coding/react-transfer-list');
  });

  it('marks every Premium prompt before the click, from the generated Premium routes', () => {
    const host = fixture.nativeElement as HTMLElement;
    const cards = Array.from(host.querySelectorAll<HTMLAnchorElement>('.machine-question-card'));
    const marked = cards.filter((card) => card.querySelector('[data-testid="machine-question-premium"]'));
    const premium = cards.filter((card) => PREMIUM_QUESTION_ROUTES.includes(card.getAttribute('href') || ''));

    expect(premium.length).toBeGreaterThan(0);
    expect(marked).toEqual(premium);
    // The free autocomplete stays unmarked, so the list still shows where to start without paying.
    expect(host.querySelector('[data-testid="machine-question-3"] [data-testid="machine-question-premium"]')).toBeNull();
  });

  it('marks every exercise in the company list as free or Premium before the click, from the generated Premium routes', () => {
    const host = fixture.nativeElement as HTMLElement;
    const exercises = Array.from(host.querySelectorAll('.machine-round__exercise'), (item) => ({ link: item.querySelector('a')!, holder: item }));
    const free = exercises.filter(({ link }) => !PREMIUM_QUESTION_ROUTES.includes(link.getAttribute('href') || ''));

    expect(exercises.length).toBeGreaterThan(19);
    expect(free.length).toBeGreaterThan(0);
    expect(free.length).toBeLessThan(exercises.length);
    for (const { link, holder } of exercises) {
      const premium = PREMIUM_QUESTION_ROUTES.includes(link.getAttribute('href') || '');
      const marks = Array.from(holder.querySelectorAll('.machine-access'), (mark) => mark.textContent?.trim());
      expect(marks).withContext(link.getAttribute('href') || '').toEqual([premium ? 'Premium' : 'Free']);
    }
  });

  it('sends the framework links to exercises, not to concept questions', () => {
    const links = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.machine-focus-link'));
    const target = (label: string) => links.find((link) => link.textContent?.includes(label))?.getAttribute('href');

    expect(target('React machine coding')).toBe('/coding?tech=react');
    expect(target('Angular machine coding')).toBe('/coding?tech=angular');
    expect(target('Vue machine coding')).toBe('/coding?tech=vue');
  });

  it('jumps to each section in place, without a navigation that would count as another page view', () => {
    const host = fixture.nativeElement as HTMLElement;
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    const replace = spyOn(history, 'replaceState');
    const links = Array.from(host.querySelectorAll<HTMLAnchorElement>('[data-testid="machine-toc"] a'));

    expect(links.length).toBe(7);
    for (const link of links) {
      const [path, id] = link.getAttribute('href')!.split('#');
      const heading = host.querySelector(`[id="${id}"]`) as HTMLElement;
      const scroll = spyOn(heading, 'scrollIntoView');
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
      link.dispatchEvent(event);

      expect(path).toBe('/machine-coding');
      expect(heading.tagName).withContext(id).toBe('H2');
      expect(scroll).toHaveBeenCalledOnceWith({ block: 'start' });
      expect(event.defaultPrevented).toBeTrue();
      expect(replace.calls.mostRecent().args[2]).toMatch(new RegExp(`#${id}$`));
    }
    expect(navigate).not.toHaveBeenCalled();
  });

  it('renders rubric, timebox, worked example, and FAQ sections', () => {
    const host = fixture.nativeElement as HTMLElement;
    const text = host.textContent || '';

    expect(host.querySelector('[data-testid="machine-rubric-section"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="machine-timebox-section"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="machine-worked-example"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="machine-faq-section"]')).not.toBeNull();
    expect(text).toContain('How interviewers evaluate machine coding rounds');
    expect(text).toContain('60-minute machine coding strategy');
    expect(text).toContain('Worked example: React autocomplete search bar interview question');
    expect(text).toContain('Frontend machine coding FAQ');
    expect(text).toContain('State ownership');
    expect(text).toContain('0-10 min');
    expect(text).toContain('Support keyboard navigation, selection, loading, no-results, and error states.');
    expect(text).toContain('What is a frontend machine coding round?');
    expect(text).toContain('How are frontend UI coding interviews evaluated?');
    expect(text).toContain('How should I prepare for a 60-minute machine coding round?');
  });

  it('publishes CollectionPage schema for machine-coding intent', () => {
    expect(seo.updateTags).toHaveBeenCalled();
    const payload = seo.updateTags.calls.mostRecent().args[0] as any;
    const graph = Array.isArray(payload.jsonLd) ? payload.jsonLd : [];
    const collection = graph.find((entry: any) => entry?.['@type'] === 'CollectionPage');
    const itemList = graph.find((entry: any) => entry?.['@type'] === 'ItemList');
    const faqPage = graph.find((entry: any) => entry?.['@type'] === 'FAQPage');

    expect(payload.title).toBe('Frontend Machine Coding Interview Questions');
    expect(payload.description).toContain('UI coding interview questions with React, Angular, Vue');
    expect(payload.canonical).toBe('/machine-coding');
    expect(payload.keywords).toContain('frontend machine coding questions');
    expect(payload.keywords).toContain('frontend UI coding interview questions');
    expect(payload.keywords).toContain('React UI coding interview questions');
    expect(payload.keywords).toContain('frontend coding interview practice with tests');
    expect(collection).toBeTruthy();
    expect(collection?.about?.some((entry: any) => entry?.name === 'frontend machine coding questions')).toBeTrue();
    expect(collection?.about?.some((entry: any) => entry?.name === 'UI component coding interview questions')).toBeTrue();
    expect(collection?.mentions?.some((entry: any) => entry?.name === '30-day guided plan')).toBeTrue();
    expect(new Set(collection?.mentions?.map((entry: any) => entry.url)).size).toBe(collection?.mentions?.length);
    expect(itemList?.numberOfItems).toBe(16);
    expect(itemList?.itemListElement?.some((entry: any) => entry?.name === 'React Autocomplete Interview Question')).toBeTrue();
    expect(faqPage?.mainEntity?.some((entry: any) => entry?.name === 'What is a frontend machine coding round?')).toBeTrue();
    expect(faqPage?.mainEntity?.some((entry: any) => entry?.name === 'How should I prepare for a 60-minute machine coding round?')).toBeTrue();
  });
});
