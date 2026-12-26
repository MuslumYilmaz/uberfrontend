import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink, type Params } from '@angular/router';
import { CANCEL_ANYTIME_COPY, FIRST_PURCHASE_REFUND_COPY, REFUND_POLICY_ROUTE } from '../../../core/content/pricing-copy';
import { PUBLIC_EDITORIAL_FACTS } from '../../../core/content/public-editorial-facts';
import { formatPlanDollars } from '../../../core/utils/plan-price.util';
import { joinNames, numberWord } from '../../../core/utils/task-evidence.util';
import { PRICING_COUNTS } from '../../../generated/pricing-counts';
import { FaButtonComponent } from '../../ui/button/fa-button.component';

/** The longer plans' prices in cents, regional once the checkout config names them; a missing plan is left unsaid. */
export type PremiumTaskCardPlans = { quarterly?: number | null; annual?: number | null };

/** The Premium coding library the pricing page counts: every coding area's Premium tasks, the debugging set aside. */
export const PREMIUM_CODING_TASK_COUNT = (['javascript', 'react', 'angular', 'vue', 'htmlCss'] as const)
  .reduce((sum, area) => sum + PRICING_COUNTS.areas[area].premium, 0);
export const PREMIUM_SYSTEM_DESIGN_COUNT = PRICING_COUNTS.areas.systemDesign.premium;
export const PREMIUM_LIBRARY_LINE =
  `Every plan opens the same library: the ${PREMIUM_CODING_TASK_COUNT} Premium coding tasks with guided solutions, `
  + `the ${PREMIUM_SYSTEM_DESIGN_COUNT} system design walkthroughs and the company-round rehearsals.`;

const FRAGMENT_WORDS = 3;
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * "What Premium opens on this task": the lock page's card, every line derived from the task itself. It names the
 * checks by count and first name (the rest blurred inside `data-nosnippet`), the solution approaches by title and
 * the interview follow-up by its guide's title; it never carries starter code, a check body or a solution.
 */
@Component({
  selector: 'app-premium-task-card',
  imports: [RouterLink, FaButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="premium-task-card" data-testid="premium-task-card" aria-labelledby="premium-task-card-title">
      <h2 class="premium-task-card__title" id="premium-task-card-title">What Premium opens on this task</h2>
      <ul class="premium-task-card__list">
        @if (checks().length) {
          <li class="premium-task-card__row" data-testid="premium-task-card-checks">
            <svg class="premium-task-card__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>
            <span class="premium-task-card__text"><b>{{ checkCount() }}</b> that {{ checks().length === 1 ? 'runs' : 'run' }} on your code: “{{ checks()[0] }}”@if (moreChecks().length) { and {{ moreChecksWord() }} more <span class="premium-task-card__sr">Premium checks.</span><span class="premium-task-card__blur" data-nosnippet aria-hidden="true">@for (fragment of moreChecks(); track $index; let last = $last) {<span class="premium-locked">{{ fragment }}</span>@if (!last) {<span class="premium-task-card__dot"> · </span>}}</span>}</span>
          </li>
        }
        @if (explainFailure()) {
          <li class="premium-task-card__row" data-testid="premium-task-card-explain">
            <svg class="premium-task-card__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>
            <span class="premium-task-card__text"><b>Explain failure</b> on every red check: why it failed and what to change</span>
          </li>
        }
        @if (approaches().length) {
          <li class="premium-task-card__row" data-testid="premium-task-card-approaches">
            <svg class="premium-task-card__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>
            <span class="premium-task-card__text"><b>{{ approachesLabel() }}</b>: {{ approachesText() }}</span>
          </li>
        }
        @if (followUp(); as title) {
          <li class="premium-task-card__row" data-testid="premium-task-card-follow-up">
            <svg class="premium-task-card__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>
            <span class="premium-task-card__text"><b>The interview follow-up</b>: {{ title }}</span>
          </li>
        }
      </ul>
      <div class="premium-task-card__cta">
        <button faButton variant="primary" type="button" data-testid="premium-task-card-cta" (click)="unlock.emit()">Unlock with Premium</button>
        @if (priceLine(); as price) {<span class="premium-task-card__price" data-testid="premium-task-card-price">{{ price }}</span>}
      </div>
      <p class="premium-task-card__terms">
        <a class="premium-task-card__link" [routerLink]="refundRoute" data-testid="premium-task-card-refund">{{ refundCopy }}</a> · <span data-testid="premium-task-card-cancel">{{ cancelCopy }}</span>.
        <span data-testid="premium-task-card-plans">{{ planLine() }}</span>&ngsp;
        <a class="premium-task-card__link" [routerLink]="['/pricing']" [queryParams]="pricingQueryParams()" data-testid="premium-task-card-compare" (click)="comparePlans.emit()">Compare plans</a>
      </p>
      <p class="premium-task-card__library" data-testid="premium-task-card-library">{{ libraryLine }}</p>
      <p class="premium-task-card__maintainer" data-testid="premium-task-card-maintainer">
        Checks and walkthroughs maintained by <b>{{ maintainer.name }}</b>, {{ maintainer.title }} ·
        <a class="premium-task-card__link" [href]="maintainer.url" target="_blank" rel="author noopener">GitHub ↗</a>
      </p>
    </section>
  `,
  styleUrls: ['./premium-task-card.component.css'],
})
export class PremiumTaskCardComponent {
  /** Every check's name, in run order; only the first is shown in clear. */
  readonly checks = input<readonly string[]>([]);
  /** Whether the task's editor has Explain failure; only the JavaScript editor does. */
  readonly explainFailure = input(true);
  /** Solution approach titles, without their numbering. */
  readonly approaches = input<readonly string[]>([]);
  /** The follow-up guide's title at the company a visitor sees open, when its guide has one. */
  readonly followUp = input<string | null | undefined>(null);
  /** The regional Premium price line; the parent owns pricing. */
  readonly priceLine = input<string | null | undefined>(null);
  readonly plans = input<PremiumTaskCardPlans | null | undefined>(null);
  /** Where "Compare plans" leads: the pricing page with the lock page's source. */
  readonly pricingQueryParams = input<Params | null>(null);

  readonly unlock = output<void>();
  readonly comparePlans = output<void>();

  readonly refundCopy = FIRST_PURCHASE_REFUND_COPY;
  readonly cancelCopy = CANCEL_ANYTIME_COPY;
  readonly refundRoute = REFUND_POLICY_ROUTE;
  readonly libraryLine = PREMIUM_LIBRARY_LINE;
  /** Who keeps the checks and walkthroughs: named here, where a visitor decides, with the public record of the work. */
  readonly maintainer = PUBLIC_EDITORIAL_FACTS.maintainer;

  readonly checkCount = computed(() => `${this.checks().length} ${this.checks().length === 1 ? 'check' : 'checks'}`);
  /** The other checks' first words, enough to show they exist and not enough to read them. */
  readonly moreChecks = computed(() => this.checks().slice(1).map((name) => name.split(/\s+/).slice(0, FRAGMENT_WORDS).join(' ')));
  readonly moreChecksWord = computed(() => numberWord(this.moreChecks().length));
  readonly approachesLabel = computed(() => {
    const count = this.approaches().length;
    return count === 1 ? 'A solution walkthrough' : `${capitalize(numberWord(count))} solution walkthroughs`;
  });
  readonly approachesText = computed(() => {
    const titles = this.approaches();
    return titles.length > 1 ? `${joinNames(titles)}, with the trade-offs` : titles[0] ?? '';
  });
  readonly planLine = computed(() => {
    const plans = this.plans();
    const longer: string[] = [];
    if (plans?.quarterly) longer.push(`Quarterly ${formatPlanDollars(plans.quarterly)}`);
    if (plans?.annual) longer.push(`Annual ${formatPlanDollars(plans.annual)}`);
    return longer.length
      ? `Interview this month? Monthly covers it. Preparing longer: ${longer.join(', ')}.`
      : 'Interview this month? Monthly covers it.';
  });
}
