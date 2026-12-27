import { PLATFORM_ID, WritableSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import type { CompanyPlanAnswers } from '../../core/models/company-plan.model';
import { AnalyticsService } from '../../core/services/analytics.service';
import { AuthService } from '../../core/services/auth.service';
import { BillingCheckoutService } from '../../core/services/billing-checkout.service';
import { CompanyPlanService } from '../company/company-plan/company-plan.service';
import { BillingSuccessComponent } from './billing-success.component';

describe('BillingSuccessComponent', () => {
  let fixture: ComponentFixture<BillingSuccessComponent>;
  let component: BillingSuccessComponent;
  let router: Router;
  let billingCheckoutStub: jasmine.SpyObj<BillingCheckoutService>;
  let authStub: jasmine.SpyObj<AuthService>;
  let analyticsStub: jasmine.SpyObj<AnalyticsService>;
  let plansStub: { answers: WritableSignal<CompanyPlanAnswers | null>; loadData: jasmine.Spy };
  const premiumUser = {
    _id: 'user_billing_success',
    accessTierEffective: 'premium',
    effectiveProActive: true,
    entitlements: { pro: { status: 'active', validUntil: null }, projects: { status: 'none', validUntil: null } },
  } as any;

  beforeEach(async () => {
    (window as any).__billingPollConfig = { maxAttempts: 3, intervalMs: 25 };
    sessionStorage.removeItem('fa:checkout:intent:v1');
    sessionStorage.removeItem('fa:checkout:last_plan_id');
    sessionStorage.removeItem('fa:checkout:last_source');

    billingCheckoutStub = jasmine.createSpyObj<BillingCheckoutService>('BillingCheckoutService', [
      'fetchAttemptStatus',
      'recordAttemptClientState',
    ]);
    billingCheckoutStub.recordAttemptClientState.and.returnValue(of({} as any));
    authStub = jasmine.createSpyObj<AuthService>('AuthService', ['fetchMeStatus', 'fetchMe']);
    authStub.fetchMe.and.returnValue(of(null));
    authStub.fetchMeStatus.and.returnValue(of({ user: premiumUser, status: 200 }));
    analyticsStub = jasmine.createSpyObj<AnalyticsService>('AnalyticsService', ['track']);
    plansStub = { answers: signal(null), loadData: jasmine.createSpy('loadData').and.returnValue(of(null)) };

    await TestBed.configureTestingModule({
      imports: [BillingSuccessComponent],
      providers: [
        provideRouter([]),
        { provide: BillingCheckoutService, useValue: billingCheckoutStub },
        { provide: AuthService, useValue: authStub },
        { provide: CompanyPlanService, useValue: plansStub },
        {
          provide: AnalyticsService,
          useValue: analyticsStub,
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({ attempt: 'chk_success_123' }),
            },
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
  });

  afterEach(() => {
    delete (window as any).__billingPollConfig;
    sessionStorage.removeItem('fa:checkout:intent:v1');
    sessionStorage.removeItem('fa:checkout:last_plan_id');
    sessionStorage.removeItem('fa:checkout:last_source');
  });

  it('polls attempt status until checkout is applied, then redirects to profile', fakeAsync(() => {
    sessionStorage.setItem('fa:checkout:last_plan_id', 'monthly');
    sessionStorage.setItem('fa:checkout:last_source', 'legacy_pricing');
    let pollCount = 0;
    billingCheckoutStub.fetchAttemptStatus.and.callFake(() => {
      pollCount += 1;
      return of({
        attempt: pollCount === 1 ? {
          attemptId: 'chk_success_123',
          provider: 'lemonsqueezy',
          planId: 'monthly',
          mode: 'test',
          state: 'awaiting_webhook',
          rawStatus: 'created',
          entitlementActive: false,
          accessTierEffective: 'free',
          billingEventId: null,
          lastErrorCode: null,
          lastErrorMessage: null,
          purchase: null,
        } : {
          attemptId: 'chk_success_123',
          provider: 'lemonsqueezy',
          planId: 'monthly',
          mode: 'test',
          state: 'applied',
          rawStatus: 'applied',
          entitlementActive: true,
          accessTierEffective: 'premium',
          billingEventId: 'test:event_123',
          lastErrorCode: null,
          lastErrorMessage: null,
          purchase: null,
        },
        status: 200,
      });
    });

    fixture = TestBed.createComponent(BillingSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    tick(25);

    expect(billingCheckoutStub.fetchAttemptStatus).toHaveBeenCalledWith('chk_success_123');
    expect(pollCount).toBe(2);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/profile');
    expect(component.state()).toBe('syncing');
    expect(analyticsStub.track).toHaveBeenCalledWith('checkout_verified', jasmine.objectContaining({
      src: 'legacy_pricing',
      surface: 'billing_success',
      plan_id: 'monthly',
      checkout_mode: 'test',
      entitlement_applied: true,
    }));
    expect(sessionStorage.getItem('fa:checkout:last_plan_id')).toBeNull();
    expect(sessionStorage.getItem('fa:checkout:last_source')).toBeNull();
    expect(analyticsStub.track).not.toHaveBeenCalledWith('purchase', jasmine.anything());
    expect(analyticsStub.track).not.toHaveBeenCalledWith('checkout_completed', jasmine.anything());
  }));

  it('says that it retries only while the last check failed', fakeAsync(() => {
    const waiting = of({ attempt: { attemptId: 'chk_success_123', state: 'awaiting_webhook' } as any, status: 200 });
    const failed = throwError(() => new Error('offline'));
    billingCheckoutStub.fetchAttemptStatus.and.returnValues(failed, waiting, failed);
    fixture = TestBed.createComponent(BillingSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    expect(component.errorMessage()).toBe('Unable to verify payment yet. Retrying...');
    tick(25);
    expect([component.state(), component.errorMessage()]).toEqual(['syncing', null]);
    tick(25);
    expect([component.state(), component.errorMessage()]).toEqual(['timeout', null]);
  }));

  it('keeps checkout_verified but never emits a browser purchase event', fakeAsync(() => {
    sessionStorage.setItem('fa:checkout:intent:v1', JSON.stringify({
      version: 1,
      planId: 'annual',
      src: 'showcase_hero',
      surface: 'showcase_pricing',
      returnUrl: '/pricing',
      createdAt: Date.now(),
    }));
    sessionStorage.setItem('fa:checkout:last_plan_id', 'monthly');
    sessionStorage.setItem('fa:checkout:last_source', 'legacy_pricing');
    const liveAttempt = {
      attemptId: 'chk_success_123',
      provider: 'lemonsqueezy' as const,
      planId: 'annual' as const,
      mode: 'live' as const,
      state: 'applied' as const,
      rawStatus: 'applied',
      entitlementActive: true,
      accessTierEffective: 'premium' as const,
      billingEventId: 'live:subscription_created:sub_123',
      lastErrorCode: null,
      lastErrorMessage: null,
      purchase: {
        transactionId: 'order_live_123',
        currency: 'USD',
        value: 69,
        tax: 12.42,
        total: 81.42,
        items: [{
          item_id: 'frontendatlas_annual',
          item_name: 'Annual Premium',
          price: 69,
          quantity: 1,
        }],
        source: 'pricing_page',
        verifiedAt: '2026-08-05T10:00:00.000Z',
      },
    };
    billingCheckoutStub.fetchAttemptStatus.and.returnValue(of({ attempt: liveAttempt, status: 200 }));

    fixture = TestBed.createComponent(BillingSuccessComponent);
    fixture.detectChanges();
    tick();

    expect(analyticsStub.track).not.toHaveBeenCalledWith('purchase', jasmine.anything());
    expect(analyticsStub.track).toHaveBeenCalledWith('checkout_verified', jasmine.objectContaining({
      src: 'showcase_hero',
      surface: 'showcase_pricing',
      plan_id: 'annual',
    }));
    expect(sessionStorage.getItem('fa:checkout:intent:v1')).toBeNull();
    expect(sessionStorage.getItem('fa:checkout:last_plan_id')).toBeNull();
    expect(sessionStorage.getItem('fa:checkout:last_source')).toBeNull();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/profile');
  }));

  it('keeps a verified v2 buyer on the success page with a Premium challenge primary action', fakeAsync(() => {
    billingCheckoutStub.fetchAttemptStatus.and.returnValue(of({
      attempt: {
        attemptId: 'chk_success_123',
        provider: 'lemonsqueezy',
        planId: 'quarterly',
        mode: 'live',
        state: 'applied',
        rawStatus: 'applied',
        entitlementActive: true,
        accessTierEffective: 'premium',
        billingEventId: 'live:subscription_created:sub_v2',
        lastErrorCode: null,
        lastErrorMessage: null,
        campaignId: 'interview_august',
        offerVersion: 'interview_sprint_v2',
        checkoutSurface: 'overlay',
        purchase: null,
      },
      status: 200,
    }));

    fixture = TestBed.createComponent(BillingSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(component.state()).toBe('ready');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    const ready = fixture.nativeElement.querySelector('[data-testid="billing-ready-state"]') as HTMLElement;
    const primary = fixture.nativeElement.querySelector('[data-testid="billing-start-premium"]') as HTMLAnchorElement;
    expect(ready.textContent || '').toContain('Premium access has been applied');
    const receiptNote = ready.querySelector('[data-testid="billing-receipt-note"]') as HTMLElement;
    expect(receiptNote.textContent || '').toContain('Polar issues a receipt and a PDF invoice for every paid order');
    expect(receiptNote.textContent || '').toContain('learning budget');
    expect(primary.textContent || '').toContain('Start your first Premium challenge');
    expect(primary.getAttribute('href') || '').toContain('/react/coding/react-contact-form-starter');
    expect(analyticsStub.track).toHaveBeenCalledWith('checkout_verified', jasmine.objectContaining({
      plan_id: 'quarterly',
      entitlement_applied: true,
      offer_campaign_id: 'interview_august',
      offer_version: 'interview_sprint_v2',
      checkout_surface: 'overlay',
    }));
    primary.click();
    expect(analyticsStub.track).toHaveBeenCalledWith('premium_challenge_started', jasmine.objectContaining({
      entry_point: 'post_purchase_primary_cta',
      plan_id: 'quarterly',
      offer_campaign_id: 'interview_august',
      offer_version: 'interview_sprint_v2',
      checkout_surface: 'overlay',
    }));
    expect(analyticsStub.track).not.toHaveBeenCalledWith('purchase', jasmine.anything());
  }));

  it('keeps a verified interview_sprint_v3 buyer on the success page as well', fakeAsync(() => {
    billingCheckoutStub.fetchAttemptStatus.and.returnValue(of({
      attempt: {
        attemptId: 'chk_success_123',
        provider: 'lemonsqueezy',
        planId: 'annual',
        mode: 'live',
        state: 'applied',
        rawStatus: 'applied',
        entitlementActive: true,
        accessTierEffective: 'premium',
        billingEventId: 'live:subscription_created:sub_v3',
        lastErrorCode: null,
        lastErrorMessage: null,
        campaignId: null,
        offerVersion: 'interview_sprint_v3',
        checkoutSurface: 'hosted_new_tab',
        purchase: null,
      },
      status: 200,
    }));

    fixture = TestBed.createComponent(BillingSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(component.state()).toBe('ready');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[data-testid="billing-start-premium"]')).toBeTruthy();
  }));

  it('shows a pending-user-match state when the payment cannot be safely linked', fakeAsync(() => {
    billingCheckoutStub.fetchAttemptStatus.and.returnValue(
      of({
        attempt: {
          attemptId: 'chk_success_123',
          provider: 'lemonsqueezy',
          planId: 'monthly',
          mode: 'test',
          state: 'pending_user_match',
          rawStatus: 'pending_user_match',
          entitlementActive: false,
          accessTierEffective: 'free',
          billingEventId: 'test:event_456',
          lastErrorCode: null,
          lastErrorMessage: null,
          purchase: null,
        },
        status: 200,
      })
    );

    fixture = TestBed.createComponent(BillingSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(component.state()).toBe('pending-user-match');
    const element = fixture.nativeElement.querySelector('[data-testid="billing-pending-user-match"]');
    expect(element).toBeTruthy();
    expect(element.textContent).toContain('could not safely match it to this account');
  }));

  it('says the payment is not confirmed when the attempt is unknown', fakeAsync(() => {
    const heading = () => fixture.nativeElement.querySelector('h1').textContent.trim();
    billingCheckoutStub.fetchAttemptStatus.and.returnValue(of({ attempt: null, status: 404 }));

    fixture = TestBed.createComponent(BillingSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(heading()).toBe('Confirming your payment');
    tick(0);
    fixture.detectChanges();

    expect(component.state()).toBe('error');
    expect(heading()).toBe('Payment not confirmed');
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('We could not find this checkout attempt.');
    expect(text).not.toContain('Payment received');
    expect(text).not.toContain('This usually takes a few seconds');
  }));

  it('preserves the success attempt as redirectTo when sign-in is required', fakeAsync(() => {
    sessionStorage.setItem('fa:checkout:intent:v1', JSON.stringify({
      version: 1,
      planId: 'quarterly',
      src: 'marketing_header',
      surface: 'pricing_page',
      returnUrl: '/pricing',
      createdAt: Date.now(),
    }));
    billingCheckoutStub.fetchAttemptStatus.and.returnValue(
      of({
        attempt: null,
        status: 401,
        code: 'AUTH_INVALID',
      })
    );

    fixture = TestBed.createComponent(BillingSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(component.state()).toBe('login-required');
    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe('Sign in to finish');
    expect(fixture.nativeElement.textContent).not.toContain('Payment received');
    expect(component.loginRedirectTo()).toBe('/billing/success?attempt=chk_success_123');
    expect(sessionStorage.getItem('fa:checkout:intent:v1')).not.toBeNull();

    const link = fixture.nativeElement.querySelector('.timeout .btn') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toContain('/auth/login');
    expect(decodeURIComponent(link.getAttribute('href') || '')).toContain('redirectTo=/billing/success?attempt=chk_success_123');
  }));

  // The page is prerendered with no session. A server-side check ends in login-required, and that
  // markup stayed in the static HTML next to the browser's "Premium access is ready", so a buyer
  // with a valid session could be asked to sign in again.
  it('renders only the syncing state on the server and runs no payment or session check there', fakeAsync(async () => {
    TestBed.resetTestingModule();

    billingCheckoutStub = jasmine.createSpyObj<BillingCheckoutService>('BillingCheckoutService', [
      'fetchAttemptStatus',
      'recordAttemptClientState',
    ]);
    billingCheckoutStub.fetchAttemptStatus.and.returnValue(of({ attempt: null, status: 401, code: 'AUTH_INVALID' }));
    billingCheckoutStub.recordAttemptClientState.and.returnValue(of({} as any));
    authStub = jasmine.createSpyObj<AuthService>('AuthService', ['fetchMeStatus', 'fetchMe']);
    authStub.fetchMeStatus.and.returnValue(of({ user: null, status: 401 }));

    await TestBed.configureTestingModule({
      imports: [BillingSuccessComponent],
      providers: [
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: BillingCheckoutService, useValue: billingCheckoutStub },
        { provide: AuthService, useValue: authStub },
        { provide: CompanyPlanService, useValue: plansStub },
        { provide: AnalyticsService, useValue: analyticsStub },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              // The prerendered route carries no attempt.
              queryParamMap: convertToParamMap({}),
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BillingSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    expect(authStub.fetchMeStatus).not.toHaveBeenCalled();
    expect(billingCheckoutStub.fetchAttemptStatus).not.toHaveBeenCalled();
    expect(billingCheckoutStub.recordAttemptClientState).not.toHaveBeenCalled();
    expect(component.state()).toBe('syncing');

    const text = (fixture.nativeElement as HTMLElement).textContent || '';
    expect(text).toContain('syncing access');
    expect(text).not.toContain('Payment received');
    expect(text).not.toContain('You are signed out');
    expect(fixture.nativeElement.querySelector('.timeout')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href*="/auth/login"]')).toBeNull();
  }));

  it('uses the legacy entitlement-only polling fallback when there is no attempt id', fakeAsync(async () => {
    TestBed.resetTestingModule();

    billingCheckoutStub = jasmine.createSpyObj<BillingCheckoutService>('BillingCheckoutService', [
      'fetchAttemptStatus',
      'recordAttemptClientState',
    ]);
    billingCheckoutStub.recordAttemptClientState.and.returnValue(of({} as any));
    authStub = jasmine.createSpyObj<AuthService>('AuthService', ['fetchMeStatus']);
    authStub.fetchMeStatus.and.returnValue(
      of({
        user: {
          _id: 'user_legacy_billing',
          username: 'legacy_user',
          email: 'legacy@example.com',
          role: 'user',
          createdAt: new Date().toISOString(),
          prefs: {
            tz: 'Europe/Istanbul',
            theme: 'system',
            defaultTech: 'javascript',
            keyboard: 'default',
            marketingEmails: false,
          },
          effectiveProActive: true,
          accessTierEffective: 'premium',
          entitlements: {
            pro: { status: 'active', validUntil: null },
            projects: { status: 'none', validUntil: null },
          },
        } as any,
        status: 200,
      })
    );

    await TestBed.configureTestingModule({
      imports: [BillingSuccessComponent],
      providers: [
        provideRouter([]),
        { provide: BillingCheckoutService, useValue: billingCheckoutStub },
        { provide: AuthService, useValue: authStub },
        { provide: CompanyPlanService, useValue: plansStub },
        {
          provide: AnalyticsService,
          useValue: jasmine.createSpyObj('AnalyticsService', ['track']),
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({}),
            },
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);

    fixture = TestBed.createComponent(BillingSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();

    expect(authStub.fetchMeStatus).toHaveBeenCalled();
    expect(billingCheckoutStub.fetchAttemptStatus).not.toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/profile');
  }));

  describe('once the payment is applied', () => {
    // The account in memory was read when the page opened, often before the webhook applied the payment, and Premium
    // pages decide their lock from it. The page reads the account again before it offers the next step.
    const applied = (offerVersion: string | null) => ({
      attempt: {
        attemptId: 'chk_success_123',
        provider: 'polar',
        planId: 'quarterly',
        mode: 'live',
        state: 'applied',
        rawStatus: 'applied',
        entitlementActive: true,
        accessTierEffective: 'premium',
        billingEventId: 'live:order.paid:ord_123',
        lastErrorCode: null,
        lastErrorMessage: null,
        campaignId: null,
        offerVersion,
        checkoutSurface: 'overlay',
        purchase: null,
      },
      status: 200,
    }) as any;
    let account$: Subject<{ user: any; status: number }>;

    const render = () => {
      fixture = TestBed.createComponent(BillingSuccessComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
    };
    const answerAccount = (status: number) => {
      account$.next({ user: status === 200 ? premiumUser : null, status });
      account$.complete();
      fixture.detectChanges();
    };

    beforeEach(() => {
      account$ = new Subject();
      authStub.fetchMeStatus.and.returnValue(account$);
    });

    it('keeps a sprint buyer on syncing until the account is read again, then offers the first Premium task', fakeAsync(() => {
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(applied('interview_sprint_v3')));
      render();

      expect(analyticsStub.track).toHaveBeenCalledWith('checkout_verified', jasmine.anything());
      expect(authStub.fetchMeStatus).toHaveBeenCalledTimes(1);
      expect(component.state()).toBe('syncing');
      expect(fixture.nativeElement.querySelector('[data-testid="billing-start-premium"]')).toBeNull();

      answerAccount(200);
      expect(component.state()).toBe('ready');
      expect(fixture.nativeElement.querySelector('[data-testid="billing-start-premium"]')).toBeTruthy();
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    }));

    it('sends a buyer without a plan to the profile only after the account is read again', fakeAsync(() => {
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(applied(null)));
      render();
      expect(authStub.fetchMeStatus).toHaveBeenCalledTimes(1);
      expect(router.navigateByUrl).not.toHaveBeenCalled();

      answerAccount(200);
      expect(router.navigateByUrl).toHaveBeenCalledOnceWith('/profile');
    }));

    it('asks for no second payment status while the account is read', fakeAsync(() => {
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(applied('interview_sprint_v3')));
      render();
      tick(100);

      expect(billingCheckoutStub.fetchAttemptStatus).toHaveBeenCalledTimes(1);
      answerAccount(200);
      expect(component.state()).toBe('ready');
    }));

    it('still shows the ready state when the account read fails', fakeAsync(() => {
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(applied('interview_sprint_v3')));
      render();
      expect(authStub.fetchMeStatus).toHaveBeenCalledTimes(1);

      account$.error(new Error('network down'));
      fixture.detectChanges();
      expect(component.state()).toBe('ready');
    }));

    it('stops waiting for the account after eight seconds', fakeAsync(() => {
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(applied('interview_sprint_v3')));
      render();

      tick(7999);
      expect(component.state()).toBe('syncing');
      tick(1);
      expect(component.state()).toBe('ready');
    }));

    it('asks the buyer to sign in again, back to this payment, when the account read finds no session', fakeAsync(() => {
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(applied('interview_sprint_v3')));
      render();
      answerAccount(401);

      expect(component.state()).toBe('login-required');
      const signIn = fixture.nativeElement.querySelector('a[href^="/auth/login"]') as HTMLAnchorElement | null;
      expect(signIn?.getAttribute('href')).toBe('/auth/login?redirectTo=%2Fbilling%2Fsuccess%3Fattempt%3Dchk_success_123');
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    }));

    it('does not navigate when the buyer leaves while the account is read', fakeAsync(() => {
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(applied(null)));
      render();
      fixture.destroy();

      expect(account$.observed).toBeFalse();
      account$.next({ user: premiumUser, status: 200 });
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    }));
  });

  describe('with a company plan waiting', () => {
    const attempt = (state: string, entitlementActive: boolean) => ({
      attempt: {
        attemptId: 'chk_success_123',
        provider: 'lemonsqueezy',
        planId: 'quarterly',
        mode: 'live',
        state,
        rawStatus: state,
        entitlementActive,
        accessTierEffective: entitlementActive ? 'premium' : 'free',
        billingEventId: null,
        lastErrorCode: null,
        lastErrorMessage: null,
        purchase: null,
      },
      status: 200,
    }) as any;

    const render = () => {
      fixture = TestBed.createComponent(BillingSuccessComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
    };
    const text = (selector: string) => (fixture.nativeElement.querySelector(selector)?.textContent ?? '').replace(/\s+/g, ' ').trim();

    beforeEach(() => {
      plansStub.answers.set({ companies: [{ slug: 'elevenlabs' }], when: 'next-week', level: 'senior' });
      plansStub.loadData.and.returnValue(of({ companies: { elevenlabs: { name: 'ElevenLabs' } } }));
    });

    it('opens the plan once the payment is verified, after reading the account again', fakeAsync(() => {
      // No sprint offer version: without a plan this buyer would go to the profile.
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(attempt('applied', true)));
      render();

      expect(component.state()).toBe('ready');
      expect(analyticsStub.track).toHaveBeenCalledWith('checkout_verified', jasmine.anything());
      expect(analyticsStub.track).toHaveBeenCalledBefore(authStub.fetchMe);
      expect(authStub.fetchMe).toHaveBeenCalledBefore(router.navigateByUrl as jasmine.Spy);
      expect(router.navigateByUrl).toHaveBeenCalledOnceWith('/companies/plan', { replaceUrl: true });
      expect(text('.lead')).toBe('Opening your ElevenLabs plan.');
      expect(fixture.nativeElement.querySelector('[data-testid="billing-open-plan"]')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('[data-testid="billing-start-premium"]')).toBeNull();
    }));

    it('says the plan is saved while the payment syncs and after the wait runs out', fakeAsync(() => {
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(attempt('awaiting_webhook', false)));
      render();
      expect(text('p.muted')).toBe('This usually takes a few seconds. Your ElevenLabs plan is saved and opens as soon as access is ready.');

      tick(50);
      fixture.detectChanges();
      expect(component.state()).toBe('timeout');
      expect(text('[data-testid="billing-plan-saved"]')).toBe('Your plan is saved. It opens when payment is confirmed.');
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    }));

    it('says the plan is saved when the payment waits for a match', fakeAsync(() => {
      billingCheckoutStub.fetchAttemptStatus.and.returnValue(of(attempt('pending_user_match', false)));
      render();
      expect(component.state()).toBe('pending-user-match');
      expect(text('[data-testid="billing-plan-saved"]')).toBe('Your plan is saved. It opens when payment is confirmed.');
      expect(router.navigateByUrl).not.toHaveBeenCalled();
    }));
  });
});
