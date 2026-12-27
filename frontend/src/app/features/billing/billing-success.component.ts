import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnDestroy, OnInit, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription, of, timer } from 'rxjs';
import { catchError, switchMap, timeout } from 'rxjs/operators';
import { planCompanyNames } from '../company/company-plan/company-plan.format';
import { CompanyPlanService } from '../company/company-plan/company-plan.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { isSprintOfferVersion } from '../../core/utils/offer-version.util';
import { AuthService, User } from '../../core/services/auth.service';
import {
  BillingCheckoutService,
  CheckoutAttemptStatus,
  CheckoutAttemptStatusResult,
} from '../../core/services/billing-checkout.service';
import { isProActive } from '../../core/utils/entitlements.util';
import { sanitizeRedirectTarget } from '../../core/utils/redirect.util';
import { CheckoutIntentService } from '../../core/services/checkout-intent.service';

type BillingSuccessState = 'syncing' | 'ready' | 'timeout' | 'error' | 'login-required' | 'pending-user-match';

/** Checkout sends buyers here, but old links, another account and failed payments end here too. */
const TITLES: Record<BillingSuccessState, string> = {
  syncing: 'Confirming your payment',
  ready: 'Premium access is ready',
  timeout: 'Still confirming your payment',
  error: 'Payment not confirmed',
  'login-required': 'Sign in to finish',
  'pending-user-match': 'Payment received',
};

@Component({
    selector: 'app-billing-success',
    imports: [CommonModule, RouterModule],
    templateUrl: './billing-success.component.html',
    styleUrls: ['./billing-success.component.css']
})
export class BillingSuccessComponent implements OnInit, OnDestroy {
  private static readonly CHECKOUT_PLAN_KEY = 'fa:checkout:last_plan_id';
  private static readonly CHECKOUT_SOURCE_KEY = 'fa:checkout:last_source';
  private static readonly ACCOUNT_REFRESH_TIMEOUT_MS = 8000;

  state = signal<BillingSuccessState>('syncing');
  readonly title = computed(() => TITLES[this.state()]);
  errorMessage = signal<string | null>(null);
  attempts = signal(0);
  attemptId = signal<string | null>(null);
  attemptStatus = signal<CheckoutAttemptStatus | null>(null);
  loginRedirectTo = signal('/billing/success');

  private pollSub?: Subscription;
  private refreshSub?: Subscription;
  private readonly pollConfig = this.resolvePollConfig();
  private checkoutPlanId: string | null = null;
  private checkoutSource: string | null = null;
  private checkoutSurface: string | null = null;
  private checkoutVerifiedTracked = false;
  private premiumChallengeTracked = false;

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly plans = inject(CompanyPlanService);
  /** A company plan waits on the account or on this browser, so the payment opens it. */
  readonly hasPlan = computed(() => Boolean(this.plans.answers()));
  /** The plan's companies, once the plan data has loaded: "ElevenLabs". */
  readonly planName = signal('');
  /** "ElevenLabs plan", or just "plan" until the name is known. */
  readonly planLabel = computed(() => (this.planName() ? `${this.planName()} plan` : 'plan'));
  private planNameRequested = false;
  private planOpened = false;

  private readonly namePlan = effect(() => {
    const answers = this.plans.answers();
    if (!answers || this.planNameRequested) return;
    this.planNameRequested = true;
    untracked(() => this.plans.loadData().subscribe((data) => {
      if (data) this.planName.set(planCompanyNames(data, answers));
    }));
  });

  // The account may load after the payment is confirmed, so the plan opens whenever both are known.
  private readonly openPlanWhenReady = effect(() => {
    if (this.state() !== 'ready' || !this.hasPlan() || this.planOpened) return;
    this.planOpened = true;
    untracked(() => this.openPlan());
  });

  constructor(
    private auth: AuthService,
    private billingCheckout: BillingCheckoutService,
    private router: Router,
    private route: ActivatedRoute,
    private analytics: AnalyticsService,
    private checkoutIntent: CheckoutIntentService,
  ) { }

  ngOnInit(): void {
    this.hydrateCheckoutContext();
    // This page is prerendered, with no visitor and no session. A check run there ends in
    // login-required, and that markup lands in the static HTML. Hydration removes unclaimed
    // server markup only once the app is stable, so a buyer whose session was fine could see
    // "You are signed out" beside "Premium access is ready". The server render stays on
    // the neutral syncing state; every check runs in the browser.
    if (!this.isBrowser) return;

    const attemptId = this.attemptId();
    if (attemptId) {
      this.billingCheckout.recordAttemptClientState(attemptId, 'success_redirected').subscribe({
        error: () => undefined,
      });
    }
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
    this.refreshSub?.unsubscribe();
  }

  private resolvePollConfig(): { maxAttempts: number; intervalMs: number } {
    if (typeof window !== 'undefined') {
      const config = (window as any).__billingPollConfig;
      if (config && typeof config === 'object') {
        const maxAttempts = Number(config.maxAttempts);
        const intervalMs = Number(config.intervalMs);
        if (Number.isFinite(maxAttempts) && Number.isFinite(intervalMs)) {
          return { maxAttempts, intervalMs };
        }
      }
    }
    return { maxAttempts: 15, intervalMs: 2000 };
  }

  private hydrateCheckoutContext(): void {
    const attemptId = this.route.snapshot.queryParamMap.get('attempt');
    if (attemptId) {
      this.attemptId.set(attemptId);
    }
    this.loginRedirectTo.set(this.resolveLoginRedirectTarget(attemptId));

    const intent = this.checkoutIntent.load();
    if (intent) {
      this.checkoutPlanId = intent.planId;
      this.checkoutSource = intent.src;
      this.checkoutSurface = intent.surface;
    }

    if (typeof window !== 'undefined') {
      try {
        const planId = sessionStorage.getItem(BillingSuccessComponent.CHECKOUT_PLAN_KEY);
        const source = sessionStorage.getItem(BillingSuccessComponent.CHECKOUT_SOURCE_KEY);
        if (!this.checkoutPlanId && this.isPlanId(planId)) this.checkoutPlanId = planId;
        if (!this.checkoutSource && source && /^[a-z0-9_-]{1,64}$/i.test(source)) {
          this.checkoutSource = source.toLowerCase();
        }
      } catch { }
    }
  }

  private resolveLoginRedirectTarget(attemptId: string | null): string {
    const fallback = attemptId
      ? `/billing/success?attempt=${encodeURIComponent(attemptId)}`
      : '/billing/success';
    const currentUrl = String(this.router.url || '').trim();
    if (!currentUrl || currentUrl === '/') {
      return fallback;
    }
    return sanitizeRedirectTarget(currentUrl, fallback);
  }

  startPolling(): void {
    this.pollSub?.unsubscribe();
    this.state.set('syncing');
    this.errorMessage.set(null);
    this.attempts.set(0);
    this.attemptStatus.set(null);
    let tries = 0;
    const attemptId = this.attemptId();

    this.pollSub = timer(0, this.pollConfig.intervalMs)
      .pipe(
        switchMap(() =>
          attemptId
            ? this.billingCheckout.fetchAttemptStatus(attemptId).pipe(
              catchError(() => {
                this.errorMessage.set('Unable to verify payment yet. Retrying...');
                return of({ attempt: null, status: 0 } satisfies CheckoutAttemptStatusResult);
              })
            )
            : this.auth.fetchMeStatus().pipe(
              catchError(() => {
                this.errorMessage.set('Unable to refresh your session. Retrying...');
                return of({ user: null, status: 0 });
              })
            )
        )
      )
      .subscribe((result) => {
        tries += 1;
        this.attempts.set(tries);
        // "Retrying..." stands only between a failed check and the next one.
        if (result.status !== 0 || tries >= this.pollConfig.maxAttempts) this.errorMessage.set(null);

        if (attemptId) {
          this.handleAttemptPollingResult(result as CheckoutAttemptStatusResult, tries);
          return;
        }

        this.handleLegacyPollingResult(result as { user: User | null; status: number }, tries);
      });
  }

  private handleAttemptPollingResult(result: CheckoutAttemptStatusResult, tries: number): void {
    if (result.status === 401 || result.status === 403) {
      this.state.set('login-required');
      this.pollSub?.unsubscribe();
      return;
    }

    if (result.status === 404) {
      this.state.set('error');
      this.errorMessage.set('We could not find this checkout attempt. Please contact support if you were charged.');
      this.pollSub?.unsubscribe();
      return;
    }

    if (result.attempt) {
      this.attemptStatus.set(result.attempt);

      if (result.attempt.state === 'applied' && result.attempt.entitlementActive) {
        this.trackCheckoutVerified(result.attempt);
        // Polling stops here, so no later status answer starts a second account read.
        this.pollSub?.unsubscribe();
        const attempt = result.attempt;
        this.refreshAccountThen(() => this.finishPolling(attempt));
        return;
      }

      if (result.attempt.state === 'pending_user_match') {
        this.state.set('pending-user-match');
        this.pollSub?.unsubscribe();
        return;
      }

      if (result.attempt.state === 'failed' || result.attempt.state === 'expired') {
        this.state.set('error');
        this.errorMessage.set(result.attempt.lastErrorMessage || null);
        this.pollSub?.unsubscribe();
        return;
      }
    }

    if (tries >= this.pollConfig.maxAttempts) {
      console.warn('[billing] checkout attempt still awaiting webhook after polling', {
        attemptId: this.attemptId(),
      });
      this.state.set('timeout');
      this.pollSub?.unsubscribe();
    }
  }

  private handleLegacyPollingResult(
    result: { user: User | null; status: number },
    tries: number
  ): void {
    if (result.status === 401 || result.status === 403) {
      this.state.set('login-required');
      this.pollSub?.unsubscribe();
      return;
    }

    if (result.user && isProActive(result.user)) {
      this.trackCheckoutVerified();
      this.finishPolling();
      return;
    }

    if (tries >= this.pollConfig.maxAttempts) {
      console.warn('[billing] entitlements still inactive after polling');
      this.state.set('timeout');
      this.pollSub?.unsubscribe();
    }
  }

  private trackCheckoutVerified(attempt?: CheckoutAttemptStatus): void {
    if (this.checkoutVerifiedTracked) return;
    this.checkoutVerifiedTracked = true;
    this.analytics.track('checkout_verified', {
      src: this.checkoutSource || attempt?.purchase?.source || 'billing_success',
      surface: this.checkoutSurface || 'billing_success',
      plan_id: this.checkoutPlanId || attempt?.planId || null,
      provider: attempt?.provider || 'unknown',
      checkout_mode: attempt?.mode || 'unknown',
      entitlement_applied: true,
      ...this.serverOfferAnalytics(attempt),
    });
  }

  trackPremiumChallengeStarted(): void {
    if (this.premiumChallengeTracked || this.state() !== 'ready') return;
    this.premiumChallengeTracked = true;
    const attempt = this.attemptStatus();
    this.analytics.track('premium_challenge_started', {
      src: 'billing_success',
      surface: 'billing_success',
      entry_point: 'post_purchase_primary_cta',
      plan_id: attempt?.planId || this.checkoutPlanId,
      provider: attempt?.provider || 'unknown',
      entitlement_applied: true,
      ...this.serverOfferAnalytics(attempt || undefined),
    });
  }

  private serverOfferAnalytics(attempt?: CheckoutAttemptStatus): Record<string, string> {
    if (!attempt) return {};
    const campaignId = this.normalizeOfferToken(attempt.campaignId);
    const offerVersion = this.normalizeOfferToken(attempt.offerVersion);
    const checkoutSurface = attempt.checkoutSurface === 'overlay'
      ? 'overlay'
      : attempt.checkoutSurface === 'hosted_new_tab'
        ? 'hosted_new_tab'
        : null;
    return {
      ...(campaignId ? { offer_campaign_id: campaignId } : {}),
      ...(offerVersion ? { offer_version: offerVersion } : {}),
      ...(checkoutSurface ? { checkout_surface: checkoutSurface } : {}),
    };
  }

  private normalizeOfferToken(value: unknown): string | null {
    const normalized = String(value || '').trim().toLowerCase();
    return /^[a-z0-9][a-z0-9_-]{0,63}$/.test(normalized) ? normalized : null;
  }

  /**
   * The account in memory was read when the page opened, often before the webhook applied the payment, and Premium
   * pages decide their lock from it. fetchMeStatus sends a new request that outranks a read still in flight, where
   * fetchMe would share that older read. A failed or slow read still moves on: the payment is real.
   */
  private refreshAccountThen(next: () => void): void {
    this.refreshSub?.unsubscribe();
    this.refreshSub = this.auth.fetchMeStatus().pipe(
      timeout(BillingSuccessComponent.ACCOUNT_REFRESH_TIMEOUT_MS),
      catchError(() => of({ user: null, status: 0 })),
    ).subscribe(({ status }) => {
      if (status === 401 || status === 403) {
        this.state.set('login-required');
        return;
      }
      next();
    });
  }

  private finishPolling(attempt?: CheckoutAttemptStatus): void {
    this.clearCheckoutContext();
    this.pollSub?.unsubscribe();
    if (this.hasPlan() || isSprintOfferVersion(attempt?.offerVersion)) {
      this.state.set('ready');
      this.errorMessage.set(null);
      return;
    }
    this.router.navigateByUrl('/profile').catch(() => void 0);
  }

  /**
   * The account in memory was read before the payment and the plan page is Premium only, so the account is read again
   * first. The billing page leaves the history, so Back does not land on it and open the plan a second time.
   */
  openPlan(): void {
    this.auth.fetchMe().pipe(catchError(() => of(null))).subscribe(() => {
      this.router.navigateByUrl('/companies/plan', { replaceUrl: true }).catch(() => void 0);
    });
  }

  private clearCheckoutContext(): void {
    this.checkoutIntent.clear();
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.removeItem(BillingSuccessComponent.CHECKOUT_PLAN_KEY);
      sessionStorage.removeItem(BillingSuccessComponent.CHECKOUT_SOURCE_KEY);
    } catch { }
  }

  private isPlanId(value: string | null): value is 'monthly' | 'quarterly' | 'annual' | 'lifetime' {
    return value === 'monthly' || value === 'quarterly' || value === 'annual' || value === 'lifetime';
  }
}
