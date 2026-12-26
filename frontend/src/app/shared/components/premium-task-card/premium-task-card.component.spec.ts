import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PREMIUM_CODING_TASK_COUNT, PremiumTaskCardComponent, PremiumTaskCardPlans } from './premium-task-card.component';

@Component({
  imports: [PremiumTaskCardComponent],
  template: `
    <app-premium-task-card
      [checks]="checks"
      [explainFailure]="explainFailure"
      [approaches]="approaches"
      [followUp]="followUp"
      [priceLine]="priceLine"
      [plans]="plans"
      [pricingQueryParams]="query"
      (unlock)="unlocks = unlocks + 1"
      (comparePlans)="compares = compares + 1"></app-premium-task-card>
  `,
})
class HostComponent {
  checks: string[] = [];
  explainFailure = true;
  approaches: string[] = [];
  followUp: string | null = null;
  priceLine: string | null = null;
  plans: PremiumTaskCardPlans | null = null;
  query = { src: 'coding_locked_javascript' };
  unlocks = 0;
  compares = 0;
}

const THROTTLE_CHECKS = [
  'executes immediately and ignores rapid calls',
  'maintains correct interval spacing',
  'passes arguments correctly',
  'calls fn with the this value of the call',
  'drops calls made during the interval instead of running them later',
];

/** The text a reader sees: screen-reader-only notes are left out. */
const text = (element: Element | null) => {
  if (!element) return '';
  const clone = element.cloneNode(true) as Element;
  clone.querySelectorAll('.premium-task-card__sr').forEach((node) => node.remove());
  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
};

describe('PremiumTaskCardComponent', () => {
  async function render(state: Partial<HostComponent>) {
    await TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(HostComponent);
    Object.assign(fixture.componentInstance, state);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement, state: fixture.componentInstance };
  }
  const byTestId = (host: HTMLElement, id: string) => host.querySelector(`[data-testid="${id}"]`);

  it('names the checks by count and first name, the approaches by title and the follow-up by its guide', async () => {
    const { host, state } = await render({
      checks: THROTTLE_CHECKS,
      approaches: ['Timestamp-based throttle (simple and effective)', 'Timer-based throttle (cooldown flag)'],
      followUp: 'Throttle: which calls of a burst run',
      priceLine: 'Premium is $24 a month or $99 a year, less in many countries.',
      plans: { quarterly: 4900, annual: 9900 },
    });

    expect(text(host.querySelector('h2'))).toBe('What Premium opens on this task');
    const checks = byTestId(host, 'premium-task-card-checks')!;
    expect(text(checks)).toBe(
      '5 checks that run on your code: “executes immediately and ignores rapid calls” and four more '
      + 'maintains correct interval · passes arguments correctly · calls fn with · drops calls made',
    );
    // The other checks' first words are blurred, hidden from readers and snippets, and never the whole name.
    const blurred = checks.querySelector('[data-nosnippet]')!;
    expect(blurred.getAttribute('aria-hidden')).toBe('true');
    expect(Array.from(blurred.querySelectorAll('.premium-locked'), (span) => span.textContent)).toEqual([
      'maintains correct interval', 'passes arguments correctly', 'calls fn with', 'drops calls made',
    ]);
    expect(blurred.textContent).not.toContain('executes immediately');
    expect(checks.querySelector('.premium-task-card__sr')?.textContent).toBe('Premium checks.');
    expect(text(byTestId(host, 'premium-task-card-explain'))).toBe('Explain failure on every red check: why it failed and what to change');
    expect(text(byTestId(host, 'premium-task-card-approaches'))).toBe(
      'Two solution walkthroughs: Timestamp-based throttle (simple and effective) and Timer-based throttle (cooldown flag), with the trade-offs',
    );
    expect(text(byTestId(host, 'premium-task-card-follow-up'))).toBe('The interview follow-up: Throttle: which calls of a burst run');

    expect(text(byTestId(host, 'premium-task-card-price'))).toBe('Premium is $24 a month or $99 a year, less in many countries.');
    expect(text(byTestId(host, 'premium-task-card-refund'))).toBe('First purchase: full refund within 14 days');
    expect(byTestId(host, 'premium-task-card-refund')!.getAttribute('href')).toBe('/legal/refund');
    // The two promises the pricing page makes, in the pricing page's words, before the plan line.
    expect(text(host.querySelector('.premium-task-card__terms'))).toBe(
      'First purchase: full refund within 14 days · Cancel anytime. '
      + 'Interview this month? Monthly covers it. Preparing longer: Quarterly $49, Annual $99. Compare plans',
    );
    expect(text(byTestId(host, 'premium-task-card-plans'))).toBe('Interview this month? Monthly covers it. Preparing longer: Quarterly $49, Annual $99.');
    expect(byTestId(host, 'premium-task-card-compare')!.getAttribute('href')).toBe('/pricing?src=coding_locked_javascript');
    expect(text(byTestId(host, 'premium-task-card-library'))).toContain(`the ${PREMIUM_CODING_TASK_COUNT} Premium coding tasks with guided solutions`);
    // The person behind the checks, with the public record of the work, in a new tab and without a referrer handle.
    const maintainer = byTestId(host, 'premium-task-card-maintainer')!;
    expect(text(maintainer)).toBe('Checks and walkthroughs maintained by Müslüm Yılmaz, senior frontend engineer · GitHub ↗');
    expect(maintainer.querySelector('a')?.getAttribute('href')).toBe('https://github.com/MuslumYilmaz');
    expect(maintainer.querySelector('a')?.getAttribute('rel')).toBe('author noopener');
    expect(maintainer.querySelector('a')?.getAttribute('target')).toBe('_blank');
    // The card never holds the task's code or a check's body.
    expect(host.textContent).not.toMatch(/function|=>|expect\(/);

    (byTestId(host, 'premium-task-card-cta') as HTMLButtonElement).click();
    expect(state.unlocks).toBe(1);
    expect(text(byTestId(host, 'premium-task-card-cta'))).toBe('Unlock with Premium');
  });

  it('speaks in the singular for one check and one approach, and leaves out the follow-up the task does not have', async () => {
    const { host } = await render({ checks: ['renders three tabs'], approaches: ['Signal-driven tabs'], plans: { quarterly: 4900, annual: 9900 } });
    expect(text(byTestId(host, 'premium-task-card-checks'))).toBe('1 check that runs on your code: “renders three tabs”');
    expect(host.querySelectorAll('.premium-locked').length).toBe(0);
    expect(text(byTestId(host, 'premium-task-card-approaches'))).toBe('A solution walkthrough: Signal-driven tabs');
    expect(byTestId(host, 'premium-task-card-follow-up')).toBeNull();
    expect(byTestId(host, 'premium-task-card-price')).toBeNull();
  });

  it('keeps the fixed Explain failure line for a task without named checks or approaches', async () => {
    const { host } = await render({});
    expect(host.querySelectorAll('.premium-task-card__row').length).toBe(1);
    expect(text(byTestId(host, 'premium-task-card-explain'))).toContain('Explain failure');
    expect(text(byTestId(host, 'premium-task-card-plans'))).toBe('Interview this month? Monthly covers it.');
  });

  it('does not sell Explain failure on a task whose editor has none', async () => {
    const { host } = await render({ checks: THROTTLE_CHECKS, explainFailure: false });
    expect(byTestId(host, 'premium-task-card-explain')).toBeNull();
    expect(host.textContent).not.toContain('Explain failure');
    expect(text(byTestId(host, 'premium-task-card-checks'))).toContain('5 checks that run on your code');
  });

  it('leaves out a longer plan the pricing does not name and formats regional cents', async () => {
    const { host } = await render({ checks: THROTTLE_CHECKS.slice(0, 2), plans: { annual: 3960 } });
    expect(text(byTestId(host, 'premium-task-card-plans'))).toBe('Interview this month? Monthly covers it. Preparing longer: Annual $39.60.');
    expect(text(byTestId(host, 'premium-task-card-checks'))).toBe(
      '2 checks that run on your code: “executes immediately and ignores rapid calls” and one more maintains correct interval',
    );
  });
});
