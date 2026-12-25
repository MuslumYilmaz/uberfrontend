import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { TaskEvidence, TaskEvidenceCompany } from '../../../core/models/task-evidence.model';
import { CompanyStripComponent, CompanyStripMode } from './company-strip.component';

@Component({
  imports: [CompanyStripComponent],
  template: `
    <app-company-strip
      [evidence]="evidence"
      [mode]="mode"
      [expanded]="expanded"
      [priceLine]="priceLine"
      (toggle)="requested.push($event)">
      <button companyStripCta type="button" data-testid="host-cta">Unlock with Premium</button>
    </app-company-strip>
  `,
})
class HostComponent {
  evidence: TaskEvidence | null | undefined = null;
  mode: CompanyStripMode = 'visitor';
  expanded = false;
  priceLine: string | null = '$24 for a month · first purchase: full refund within 14 days';
  requested: boolean[] = [];
}

const report = (publisher: string, date: string, url: string, note?: string) => ({
  label: `${publisher}: report, ${date}`,
  url,
  publisher,
  date,
  ...(note ? { note } : {}),
});

const google: TaskEvidenceCompany = {
  slug: 'google',
  reports: [
    report('Blind', '2020-12', 'https://www.teamblind.com/post/google-thread', 'The thread lists a Google prompt to return a version of a function that runs on a timeout.'),
    report('LeetCode Discuss', '2019-07', 'https://leetcode.com/discuss/post/342364/', 'One Google onsite account describes an API that takes a function and a duration.'),
  ],
  round: 'Interview loop',
  followUp: { id: 'debounce-cancel-flush', title: 'Implement debounce with cancel and flush' },
  set: { total: 35 },
};
const netflix: TaskEvidenceCompany = {
  slug: 'netflix',
  reports: [report('Taro', '2024-11', 'https://www.jointaro.com/netflix', 'One senior Netflix account describes a search-input problem where the interviewer discussed a 200 millisecond debounce.')],
  set: { total: 17 },
};
const apple: TaskEvidenceCompany = { slug: 'apple', reports: [], set: { total: 71 } };
const meta: TaskEvidenceCompany = { slug: 'meta', reports: [], set: { total: 37 } };
const waymo: TaskEvidenceCompany = {
  slug: 'waymo',
  reports: [report('Candidate', '2026-05', 'https://prachub.com/waymo', 'One self-reported senior loop describes an onsite exercise to build an autocomplete with debouncing.')],
  set: { total: 9 },
};
const zalando: TaskEvidenceCompany = {
  slug: 'zalando',
  reports: [report('LeetCode Discuss', '2024-07', 'https://leetcode.com/discuss/post/zalando/', 'One senior account lists the question after a search-box take-home.')],
  set: { total: 14 },
};
const booking: TaskEvidenceCompany = {
  slug: 'booking-com',
  reports: [report('Candidate', '2023-05', 'https://enginebogie.com/booking', 'One account lists debounce or throttle as a required part of a typeahead round.')],
  set: { total: 9 },
};

const debounce: TaskEvidence = {
  checks: { count: 4, first: 'does not call synchronously and runs after delay' },
  approaches: ['Timeout-based debounce (canonical)'],
  companies: [google, netflix, apple, meta, waymo, zalando, booking],
  reportCount: 6,
  range: { from: '2019-07', to: '2026-05' },
};

describe('CompanyStripComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideRouter([])] }).compileComponents();
  });

  function render(evidence: TaskEvidence | null | undefined, options: Partial<Pick<HostComponent, 'mode' | 'expanded' | 'priceLine'>> = {}) {
    const fixture = TestBed.createComponent(HostComponent);
    Object.assign(fixture.componentInstance, { evidence, ...options });
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement, component: fixture.componentInstance };
  }

  const text = (element: Element | null) => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const strip = (host: HTMLElement) => host.querySelector('[data-testid="company-strip"]') as HTMLElement | null;

  it('renders nothing without evidence or without a company', () => {
    expect(strip(render(null).host)).toBeNull();
    expect(strip(render(undefined).host)).toBeNull();
    expect(strip(render({ companies: [], reportCount: 0 }).host)).toBeNull();
  });

  it('closed, a visitor reads the open company, how many more were reported, the report count and range, and the lock', () => {
    const { host } = render(debounce);
    const section = strip(host)!;
    expect(section.getAttribute('data-mode')).toBe('visitor');
    expect(text(section.querySelector('[data-testid="company-strip-lead"]'))).toBe('Reported in interviews at Google and 4 more companies');
    expect(text(section.querySelector('.company-strip__meta'))).toContain('6 public reports, 2019 to May 2026');
    expect(text(section.querySelector('.company-strip__meta'))).toContain('the other four companies: Premium');
    expect(text(section.querySelector('[data-testid="company-strip-toggle"]'))).toBe('See where it was asked');
    expect(section.querySelector('[data-testid="company-strip-rows"]')).toBeNull();
    // Five reported companies in the stack: the open mark clear, the four locked ones blurred.
    const marks = Array.from(section.querySelectorAll('.company-strip__stack .company-strip__mark'));
    expect(marks.length).toBe(5);
    expect(marks.filter((mark) => mark.classList.contains('company-strip__mark--locked')).length).toBe(4);
    // The one link of the closed strip is the open company's guide, in the server-rendered line, so search still
    // reaches the guide from the task; no locked company gets a link.
    const links = Array.from(section.querySelectorAll('a'));
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/companies/google/preview']);
    expect(text(section.querySelector('[data-testid="company-strip-guide"]'))).toBe('Google frontend interview questions');
  });

  it('open, a visitor gets the first company in full and the others as blurred, inert rows without links, then the lock card', () => {
    const { host } = render(debounce, { expanded: true });
    const section = strip(host)!;
    const rows = Array.from(section.querySelectorAll('[data-testid^="company-strip-row-"]'));
    expect(rows.map((row) => row.getAttribute('data-testid'))).toEqual([
      'company-strip-row-google', 'company-strip-row-netflix', 'company-strip-row-waymo', 'company-strip-row-zalando', 'company-strip-row-booking-com',
    ]);
    const open = rows[0];
    expect(open.hasAttribute('inert')).toBeFalse();
    expect(text(open.querySelector('.company-strip__row-head'))).toBe('Google · Interview loop · Dec 2020 · Blind');
    expect(text(open.querySelector('.company-strip__text'))).toContain('runs on a timeout');
    const openLinks = Array.from(open.querySelectorAll('a'));
    expect(openLinks.map((link) => text(link))).toEqual(['Blind, Dec 2020 ↗', 'LeetCode Discuss, Jul 2019 ↗', 'Google set, 35 questions →']);
    for (const link of openLinks.slice(0, 2)) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer nofollow');
    }
    expect(openLinks[2].getAttribute('href')).toBe('/companies/google/preview');
    expect(text(open.querySelector('[data-testid="company-strip-follow-up-locked"]'))).toBe('Follow-up guide, Implement debounce with cancel and flush: Premium');

    for (const row of rows.slice(1)) {
      expect(row.hasAttribute('inert')).toBeTrue();
      expect(row.querySelectorAll('a').length).toBe(0);
      const name = row.querySelector('.company-strip__name')!;
      expect(name.classList.contains('premium-locked')).toBeTrue();
      expect(name.hasAttribute('data-nosnippet')).toBeTrue();
      expect(name.getAttribute('aria-hidden')).toBe('true');
      const blurred = row.querySelector('.company-strip__text .premium-locked')!;
      expect(blurred.hasAttribute('data-nosnippet')).toBeTrue();
      expect(text(row.querySelector('.company-strip__sr'))).toBe('Premium company.');
    }
    // The real text stays in the HTML, blurred, so the page keeps its words; the first words read.
    const netflixRow = rows[1];
    expect(text(netflixRow.querySelector('.company-strip__name'))).toBe('Netflix');
    expect(text(netflixRow.querySelector('.company-strip__where'))).toBe('· Nov 2024 · Taro');
    // A note that names its company stops reading before the name, or the first words would unlock the row.
    expect(text(netflixRow.querySelector('.company-strip__text span:first-child'))).toBe('One senior');
    expect(text(netflixRow.querySelector('.company-strip__text .premium-locked'))).toMatch(/^Netflix account .*200 millisecond debounce/);
    for (const row of rows.slice(1)) {
      const readable = text(row.querySelector('.company-strip__text span:first-child')).toLowerCase();
      const name = text(row.querySelector('.company-strip__name')).toLowerCase();
      expect(readable).not.toContain(name.split(/\s+/)[0]);
    }
    expect(text(rows[2].querySelector('.company-strip__text span:first-child'))).toBe('One self-reported senior');

    const card = section.querySelector('[data-testid="company-strip-lock"]')!;
    expect(text(card.querySelector('.company-strip__card-title'))).toBe('Premium shows the other four companies');
    expect(Array.from(card.querySelectorAll('li')).map(text)).toEqual([
      'The four companies, the round and the wording each interviewer used, with the report links',
      'The Google follow-up guide: Implement debounce with cancel and flush',
      "Each company's full question list, 9 to 71 questions",
    ]);
    expect(card.querySelector('[data-testid="host-cta"]')).not.toBeNull();
    expect(text(card.querySelector('[data-testid="company-strip-price"]'))).toBe('$24 for a month · first purchase: full refund within 14 days');
    expect(text(card.querySelector('.company-strip__note'))).toBe('Self-reported accounts; the task is modelled on them, not copied.');
    expect(section.querySelector('[data-testid="company-strip-footer"]')).toBeNull();
    expect(text(section.querySelector('[data-testid="company-strip-toggle"]'))).toBe('Hide');
  });

  it('a member reads every reported company by name, every row open with its links, and the set-only companies in the footer', () => {
    const { host } = render(debounce, { mode: 'member' });
    const closed = strip(host)!;
    expect(text(closed.querySelector('[data-testid="company-strip-lead"]'))).toBe('Reported in interviews at Google, Netflix, Waymo, Zalando and Booking.com');
    expect(text(closed.querySelector('.company-strip__meta'))).toContain('also in our Apple and Meta sets');
    expect(text(closed.querySelector('[data-testid="company-strip-toggle"]'))).toBe('How it was asked');
    expect(closed.querySelector('[data-testid="company-strip-guide"]')?.getAttribute('href')).toBe('/companies/google/preview');

    const { host: openHost } = render(debounce, { mode: 'member', expanded: true });
    const section = strip(openHost)!;
    expect(text(section.querySelector('.company-strip__meta'))).not.toContain('also in our');
    const rows = Array.from(section.querySelectorAll('[data-testid^="company-strip-row-"]'));
    expect(rows.length).toBe(5);
    expect(rows.some((row) => row.hasAttribute('inert'))).toBeFalse();
    expect(section.querySelectorAll('.premium-locked, [data-nosnippet]').length).toBe(0);
    const googleLinks = Array.from(rows[0].querySelectorAll('a'));
    expect(googleLinks.map(text)).toEqual([
      'Blind, Dec 2020 ↗', 'LeetCode Discuss, Jul 2019 ↗', 'Follow-up guide: Implement debounce with cancel and flush', 'Google set, 35 questions →',
    ]);
    expect(googleLinks[2].getAttribute('href')).toBe('/companies/google/preview');
    expect(text(rows[1].querySelector('.company-strip__text'))).toContain('200 millisecond debounce');
    expect(section.querySelector('[data-testid="company-strip-lock"]')).toBeNull();
    const footer = section.querySelector('[data-testid="company-strip-footer"]')!;
    expect(text(footer)).toContain('Apple and Meta list this task in their sets; no public report names it there.');
    expect(Array.from(footer.querySelectorAll('a')).map(text)).toEqual(['Apple set, 71', 'Meta set, 37']);
    expect(text(footer)).toContain('they are not official questions');
  });

  it('names a competing prep site\'s report without linking to it', () => {
    const { host } = render(debounce, { mode: 'member', expanded: true });
    const waymoRow = strip(host)!.querySelector('[data-testid="company-strip-row-waymo"]')!;
    expect(waymoRow.querySelector('a[href^="https://prachub.com"]')).toBeNull();
    expect(text(waymoRow.querySelector('.company-strip__report'))).toBe('Candidate, May 2026');
  });

  it('names six reports of a long list, the ones with a link among them, and counts the rest', () => {
    const candidate = (month: number) => report('Candidate', `2025-${String(month).padStart(2, '0')}`, `https://prachub.com/meta-${month}`);
    const reports = [
      ...[12, 11, 10, 9, 8, 7, 6, 5].map(candidate),
      report('Taro', '2024-03', 'https://www.jointaro.com/meta', 'One 2024 account names it as one of two problems.'),
      report('Candidate', '2023-12', 'https://prachub.com/meta-old', 'An older note.'),
    ];
    const evidence: TaskEvidence = { companies: [{ slug: 'meta', reports, round: 'Phone screen' }], reportCount: 10, range: { from: '2023-12', to: '2025-12' } };
    const { host } = render(evidence, { expanded: true });
    const section = strip(host)!;
    expect(text(section.querySelector('[data-testid="company-strip-lead"]'))).toBe('Reported in interviews at Meta');
    const row = section.querySelector('[data-testid="company-strip-row-meta"]')!;
    expect(text(row.querySelector('.company-strip__row-head'))).toBe('Meta · Phone screen · Dec 2025 · Candidate');
    // The newest report has no note, so the row takes it from the newest one that has, and names that report.
    expect(text(row.querySelector('.company-strip__text'))).toBe('Taro, Mar 2024: One 2024 account names it as one of two problems.');
    expect(Array.from(row.querySelectorAll('.company-strip__links > *')).map(text)).toEqual([
      'Candidate, Dec 2025', 'Candidate, Nov 2025', 'Candidate, Oct 2025', 'Candidate, Sep 2025', 'Candidate, Aug 2025', 'Taro, Mar 2024 ↗', '4 more accounts',
    ]);

    const six = render({ ...evidence, companies: [{ slug: 'meta', reports: reports.slice(0, 6) }] }, { expanded: true });
    expect(strip(six.host)!.querySelector('[data-testid="company-strip-more"]')).toBeNull();
  });

  it('a logo renders as an image and a company without one as its monogram', () => {
    const { host } = render(debounce, { mode: 'member', expanded: true });
    const googleMark = host.querySelector('[data-testid="company-strip-row-google"] .company-strip__mark')!;
    expect(googleMark.querySelector('img')?.getAttribute('src')).toBe('/assets/images/company-logos/google.svg');
    const waymoMark = host.querySelector('[data-testid="company-strip-row-waymo"] .company-strip__mark')!;
    expect(waymoMark.querySelector('img')).toBeNull();
    expect(text(waymoMark.querySelector('.company-strip__monogram'))).toBe('W');
  });

  it('the toggle asks the parent for the other state instead of switching itself', () => {
    const { host, component, fixture } = render(debounce);
    (host.querySelector('[data-testid="company-strip-toggle"]') as HTMLButtonElement).click();
    expect(component.requested).toEqual([true]);
    expect(strip(host)!.querySelector('[data-testid="company-strip-rows"]')).toBeNull();
    component.expanded = true;
    fixture.detectChanges();
    (host.querySelector('[data-testid="company-strip-toggle"]') as HTMLButtonElement).click();
    expect(component.requested).toEqual([true, false]);
  });

  it('one reported company reads as a single interview and locks nothing', () => {
    const one: TaskEvidence = { companies: [netflix], reportCount: 1, range: { from: '2024-11', to: '2024-11' } };
    const { host } = render(one, { expanded: true });
    const section = strip(host)!;
    expect(text(section.querySelector('[data-testid="company-strip-lead"]'))).toBe('Reported in an interview at Netflix');
    expect(text(section.querySelector('.company-strip__meta'))).toContain('One public report, Nov 2024');
    expect(text(section.querySelector('.company-strip__meta'))).not.toContain('Premium');
    expect(section.querySelectorAll('[data-testid^="company-strip-row-"]').length).toBe(1);
    expect(section.querySelector('[data-testid="company-strip-lock"]')).toBeNull();
    expect(section.querySelectorAll('.premium-locked').length).toBe(0);
  });

  it('an open company without a public report is asked, not reported, and its row says so', () => {
    const evidence: TaskEvidence = { companies: [apple, netflix, waymo], reportCount: 2, range: { from: '2024-11', to: '2026-05' } };
    const { host } = render(evidence, { expanded: true });
    const section = strip(host)!;
    expect(text(section.querySelector('[data-testid="company-strip-lead"]'))).toBe('Asked at Apple, with interview reports from 2 other companies');
    expect(text(section.querySelector('.company-strip__meta'))).toContain('the other two companies: Premium');
    const appleRow = section.querySelector('[data-testid="company-strip-row-apple"]')!;
    expect(text(appleRow.querySelector('.company-strip__text'))).toBe('No public report quotes it.');
    expect(Array.from(appleRow.querySelectorAll('a')).map(text)).toEqual(['Apple set, 71 questions →']);
    expect(text(section.querySelector('.company-strip__card-title'))).toBe('Premium shows the other two companies');

    const { host: memberHost } = render(evidence, { mode: 'member' });
    expect(text(strip(memberHost)!.querySelector('[data-testid="company-strip-lead"]'))).toBe('Asked at Apple; reported in interviews at Netflix and Waymo');
  });

  it('a single company nobody reported is one static line with its set link and no toggle', () => {
    const { host } = render({ companies: [apple], reportCount: 0 });
    const section = strip(host)!;
    expect(text(section.querySelector('[data-testid="company-strip-lead"]'))).toBe('Asked at Apple');
    expect(section.querySelector('[data-testid="company-strip-toggle"]')).toBeNull();
    const set = section.querySelector('[data-testid="company-strip-set"]')!;
    expect(text(set)).toBe('Apple set, 71 questions →');
    expect(set.getAttribute('href')).toBe('/companies/apple/preview');
    // The set link already leads to the guide, so the static line carries no second link to it.
    expect(section.querySelector('[data-testid="company-strip-guide"]')).toBeNull();
    expect(section.querySelectorAll('.company-strip__stack .company-strip__mark').length).toBe(1);
  });

  it('tags without any report still open to the sets, and the lock card sells the sets', () => {
    const { host } = render({ companies: [apple, meta], reportCount: 0 }, { expanded: true });
    const section = strip(host)!;
    expect(text(section.querySelector('[data-testid="company-strip-lead"]'))).toBe('Asked at Apple and 1 more company');
    expect(text(section.querySelector('.company-strip__meta'))).toContain('In two company question sets');
    expect(section.querySelectorAll('[data-testid^="company-strip-row-"]').length).toBe(1);
    const card = section.querySelector('[data-testid="company-strip-lock"]')!;
    expect(text(card.querySelector('.company-strip__card-title'))).toBe('Premium opens the company question sets');
    expect(Array.from(card.querySelectorAll('li')).map(text)).toEqual(["Each company's full question list, 37 to 71 questions"]);
    const { host: memberHost } = render({ companies: [apple, meta], reportCount: 0 }, { mode: 'member' });
    expect(text(strip(memberHost)!.querySelector('[data-testid="company-strip-lead"]'))).toBe('Asked at Apple and Meta');
    expect(text(strip(memberHost)!.querySelector('.company-strip__meta'))).toContain('In our Apple and Meta question sets');
  });

  it('shows no price line when the parent gives none', () => {
    const { host } = render(debounce, { expanded: true, priceLine: null });
    expect(host.querySelector('[data-testid="company-strip-price"]')).toBeNull();
    expect(host.querySelector('[data-testid="host-cta"]')).not.toBeNull();
  });
});
