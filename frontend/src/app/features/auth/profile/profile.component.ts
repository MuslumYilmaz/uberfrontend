import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal, DestroyRef, Injector } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { DialogModule } from 'primeng/dialog';
import { FaDialogFocusDirective } from '../../../shared/ui/dialog/fa-dialog-focus.directive';
import {
  DashboardAchievement,
  DashboardAchievements,
  DashboardGamificationResponse,
  DashboardProgress,
} from '../../../core/models/gamification.model';
import { AuthService, User } from '../../../core/services/auth.service';
import { AuthSessionAuthorityService } from '../../../core/services/auth-session-authority.service';
import { GamificationService } from '../../../core/services/gamification.service';
import { UserProgressService } from '../../../core/services/user-progress.service';
import { SolvedQuestion, SolvedQuestionsService } from '../../../core/services/solved-questions.service';
import { filter, take } from 'rxjs';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { environment } from '../../../../environments/environment';
import { getManageSubscriptionErrorMessage } from '../../../core/utils/billing-ux.util';
import {
  navigateReservedExternalWindow,
  releaseExternalWindowReservation,
  reserveExternalWindow,
} from '../../../core/utils/external-window.util';
import { ConfiguredPaymentsProvider, resolvePaymentsProvider } from '../../../core/utils/payments-provider.util';
import { isProActive } from '../../../core/utils/entitlements.util';
import { FaGlyphComponent } from '../../../shared/ui/icon/fa-glyph.component';
import { FaButtonComponent } from '../../../shared/ui/button/fa-button.component';

type ProfileTab = 'activity' | 'account' | 'billing' | 'security';
type ProfileShelfBadge = DashboardAchievement & {
  shelfState: 'earned' | 'in-progress';
  shelfLabel: 'Earned' | 'In progress';
};

@Component({
    selector: 'app-profile',
    imports: [CommonModule, FormsModule, DialogModule, FaDialogFocusDirective, RouterModule, FaGlyphComponent, FaButtonComponent],
    styleUrls: ['./profile.component.css'],
    template: `
    <div class="profile-layout" data-clarity-mask="true" *ngIf="user(); else loadingTpl">
      <!-- Sidebar -->
      <aside class="profile-sidebar">
        <div class="profile-header">
          <div class="avatar">{{ initials() }}</div>
          <div>
            <h2 class="name">
              {{ user()!.username }}
              <span *ngIf="isPro()" class="badge-premium">⭐ Premium</span>
            </h2>
            <p class="email">{{ user()!.email }}</p>
          </div>
        </div>

        <ul class="profile-info">
          <li><i class="pi pi-id-card"></i> <span>ID: {{ user()!._id | slice:0:8 }}</span></li>
          <li><i class="pi pi-calendar"></i> <span>Joined: {{ user()!.createdAt | date:'dd.MM.yyyy' }}</span></li>
        </ul>

        <a *ngIf="user()!.companyPlan" class="profile-plan" routerLink="/companies/plan" data-testid="profile-company-plan">
          <i class="pi pi-compass" aria-hidden="true"></i>
          <span>Your plan</span>
        </a>
      </aside>

      <!-- Main -->
      <main class="profile-main">
        <nav class="tabs">
          <button [class.active]="tab() === 'activity'" (click)="tab.set('activity')">Activity</button>
          <button [class.active]="tab() === 'account'" (click)="tab.set('account')">Account</button>
          <button [class.active]="tab() === 'billing'" (click)="tab.set('billing')">Billing</button>
          <button [class.active]="tab() === 'security'" (click)="tab.set('security')">Security</button>
        </nav>

        <!-- Activity (solved questions) -->
        <section *ngIf="tab() === 'activity'" class="panel">
          <div class="section" data-testid="profile-badges-section">
            <div class="badge-header">
              <div class="section-head section-head--stack badge-title-block">
                <h3>Badges</h3>
                <p class="muted">Earned milestones from your saved practice progress.</p>
              </div>

              <div class="badge-summary-pill" data-testid="profile-badge-summary" *ngIf="achievements() as badgeState">
                <strong>{{ badgeState.summary.unlockedCount }} / {{ badgeState.summary.totalCount }}</strong>
                <span>unlocked</span>
              </div>
            </div>

            <ng-container *ngIf="achievements() as badgeState; else badgesUnavailable">
              <p class="badge-context">Current-catalog practice, weekly goals, and streaks count toward badge progress.</p>

              <div class="badge-shelf badge-shelf--awards" data-testid="profile-award-shelf" *ngIf="profileShelfBadges().length; else noProfileBadges">
                <article
                  class="badge-medallion"
                  [class.badge-medallion--earned]="badge.shelfState === 'earned'"
                  [class.badge-medallion--next]="badge.shelfState === 'in-progress'"
                  data-testid="profile-award-shelf-medallion"
                  *ngFor="let badge of profileShelfBadges()"
                  [attr.data-theme]="badge.theme"
                  [attr.data-badge-id]="badge.id"
                  [attr.data-badge-state]="badge.shelfState"
                  [style.--badge-progress]="badge.shelfState === 'in-progress' ? ((badge.progress * 100) + '%') : null"
                  role="img"
                  [attr.aria-label]="badge.title + ' badge, ' + badge.shelfLabel + ', ' + badge.current + ' of ' + badge.target + '. Criteria: ' + badge.reason"
                >
                  <span class="badge-medallion__state">{{ badge.shelfLabel }}</span>
                  <div class="badge-medallion__disc">
                    <div class="badge-medallion__face">
                      <span class="badge-medallion__motif" aria-hidden="true"></span>
                      <app-fa-glyph class="badge-medallion__icon" [icon]="badge.icon" size="34" [strokeWidth]="1.75"></app-fa-glyph>
                    </div>
                  </div>
                  <h4 class="badge-medallion__title">{{ badge.title }}</h4>
                  <p class="badge-medallion__meta">{{ badge.current }} / {{ badge.target }}</p>
                  <p class="badge-medallion__criterion">{{ badge.reason }}</p>
                </article>
              </div>
              <ng-template #noProfileBadges>
                <div class="badge-shelf badge-shelf--awards">
                  <article class="badge-medallion badge-medallion--locked" data-theme="gold" data-badge-id="first-steps" role="img" aria-label="First badge locked. Criteria: Complete 3 practice units.">
                    <span class="badge-medallion__state">Locked</span>
                    <div class="badge-medallion__disc">
                      <div class="badge-medallion__face">
                        <span class="badge-medallion__motif" aria-hidden="true"></span>
                        <app-fa-glyph class="badge-medallion__icon" icon="flag" size="34" [strokeWidth]="1.75"></app-fa-glyph>
                      </div>
                    </div>
                    <h4 class="badge-medallion__title">First badge</h4>
                    <p class="badge-medallion__meta">0 / 3</p>
                    <p class="badge-medallion__criterion">Complete 3 practice units.</p>
                  </article>
                </div>
              </ng-template>

              <article class="badge-next-detail" data-testid="profile-next-badge-detail" *ngIf="profileNextBadge() as badge">
                <div
                  class="badge-medallion badge-medallion--next badge-medallion--detail"
                  [attr.data-theme]="badge.theme"
                  [attr.data-badge-id]="badge.id"
                  [style.--badge-progress]="(badge.progress * 100) + '%'"
                  aria-hidden="true"
                >
                  <div class="badge-medallion__disc">
                    <div class="badge-medallion__face">
                      <span class="badge-medallion__motif" aria-hidden="true"></span>
                      <app-fa-glyph class="badge-medallion__icon" [icon]="badge.icon" size="28" [strokeWidth]="1.75"></app-fa-glyph>
                    </div>
                  </div>
                </div>
                <div class="badge-next-detail__body">
                  <p class="detail-kicker">How to earn next badge</p>
                  <h4>{{ badge.title }}</h4>
                  <p>{{ badge.reason }}</p>
                </div>
                <div class="badge-next-detail__progress">
                  <strong>{{ badge.current }} / {{ badge.target }}</strong>
                  <div class="badge-next-bar" role="presentation">
                    <span [style.width.%]="badge.progress * 100"></span>
                  </div>
                </div>
              </article>
            </ng-container>
            <ng-template #badgesUnavailable>
              <p class="muted">We could not load badge progress right now.</p>
            </ng-template>
          </div>

          <div class="section">
            <div class="section-head section-head--stack">
              <h3>Progress details</h3>
              <p class="muted">Detailed dashboard activity widgets are available here.</p>
            </div>

            <div class="activity-details-grid">
              <article class="activity-detail-card">
                <p class="detail-kicker">Next best action</p>
                <h4>{{ nextBestAction().title }}</h4>
                <p class="muted">{{ nextBestAction().description }}</p>
                <a class="detail-link" [routerLink]="nextBestAction().route">{{ nextBestAction().cta }} →</a>
              </article>

              <article class="activity-detail-card" *ngIf="weeklyGoal() as weekly; else weeklyDetailFallback">
                <p class="detail-kicker">Weekly goal</p>
                <h4>{{ weekly.completed }} / {{ weekly.target }} completed</h4>
                <div class="detail-bar" role="presentation">
                  <span [style.width.%]="weekly.progress * 100"></span>
                </div>
                <p class="muted">Bonus: +{{ weekly.bonusXp }} XP when completed.</p>
              </article>
              <ng-template #weeklyDetailFallback>
                <article class="activity-detail-card">
                  <p class="detail-kicker">Weekly goal</p>
                  <h4>Unavailable</h4>
                  <p class="muted">We could not load your weekly goal right now.</p>
                </article>
              </ng-template>

              <article class="activity-detail-card" *ngIf="progressSummary() as progress; else progressDetailFallback">
                <p class="detail-kicker">Question coverage</p>
                <h4>{{ formatPercentLabel(overallSolvedPercent(progress)) }}</h4>
                <div class="detail-bar" role="presentation">
                  <span [style.width.%]="overallSolvedPercent(progress)"></span>
                </div>
                <p class="muted">{{ progress.questions.solvedCount }} solved out of {{ progress.questions.totalCount }} total questions.</p>
              </article>
              <ng-template #progressDetailFallback>
                <article class="activity-detail-card">
                  <p class="detail-kicker">Question coverage</p>
                  <h4>Unavailable</h4>
                  <p class="muted">We could not load question coverage right now.</p>
                </article>
              </ng-template>

              <article class="activity-detail-card" *ngIf="progressSummary() as progress; else incidentProgressFallback">
                <p class="detail-kicker">Debug scenarios</p>
                <h4>{{ progress.incidents.passedCount }} passed</h4>
                <div class="detail-bar" role="presentation">
                  <span [style.width.%]="progress.incidents.passedPercent"></span>
                </div>
                <p class="muted">{{ progress.incidents.totalCount }} total scenarios in the catalog.</p>
              </article>
              <ng-template #incidentProgressFallback>
                <article class="activity-detail-card">
                  <p class="detail-kicker">Debug scenarios</p>
                  <h4>Unavailable</h4>
                  <p class="muted">We could not load incident passes right now.</p>
                </article>
              </ng-template>

              <article class="activity-detail-card" *ngIf="progressSummary() as progress; else practiceProgressFallback">
                <p class="detail-kicker">Practice completed</p>
                <h4>{{ formatPercentLabel(practiceCompletedPercent(progress)) }}</h4>
                <div class="detail-bar" role="presentation">
                  <span [style.width.%]="practiceCompletedPercent(progress)"></span>
                </div>
                <p class="muted">{{ progress.practice.completedCount }} completed out of {{ progress.practice.totalCount }} total practice units.</p>
              </article>
              <ng-template #practiceProgressFallback>
                <article class="activity-detail-card">
                  <p class="detail-kicker">Practice completed</p>
                  <h4>Unavailable</h4>
                  <p class="muted">We could not load total practice progress right now.</p>
                </article>
              </ng-template>

              <article class="activity-detail-card" *ngIf="xpLevel() as xp; else xpDetailFallback">
                <p class="detail-kicker">XP + level</p>
                <h4>Level {{ xp.level }} · {{ xp.totalXp }} XP</h4>
                <div class="detail-bar" role="presentation">
                  <span [style.width.%]="xp.progress * 100"></span>
                </div>
                <p class="muted">{{ xp.nextLevelXp - xp.totalXp }} XP to next level.</p>
              </article>
              <ng-template #xpDetailFallback>
                <article class="activity-detail-card">
                  <p class="detail-kicker">XP + level</p>
                  <h4>Unavailable</h4>
                  <p class="muted">We could not load your XP details right now.</p>
                </article>
              </ng-template>
            </div>

            <p class="muted" *ngIf="activityDetailsLoading()">Refreshing progress details…</p>
            <p class="error" *ngIf="activityDetailsError()">{{ activityDetailsError() }}</p>
          </div>

          <div class="section">
            <div class="section-head">
              <h3>Solved questions</h3>
              <span class="muted" *ngIf="solved().length">{{ solved().length }} total</span>
            </div>

            <ng-container *ngIf="!solvedLoading(); else loadingSolved">
              <ul class="activity-list" *ngIf="solved().length; else noSolved">
                <li *ngFor="let row of solved()">
                  <span class="chip kind" [attr.data-kind]="row.kind">{{ formatKind(row.kind) }}</span>
                  <span class="chip tech">{{ formatTech(row.tech) }}</span>
                  <span class="label">{{ row.title }}</span>
                </li>
              </ul>
            </ng-container>

            <ng-template #loadingSolved>
              <p class="muted">Loading solved questions…</p>
            </ng-template>
            <ng-template #noSolved>
              <p class="muted">No solved questions yet. Start a coding or trivia problem to see it here.</p>
            </ng-template>
          </div>
        </section>

        <!-- Account -->
        <section *ngIf="tab() === 'account'" class="panel">
          <div class="account-card">
            <h4>Name</h4>
            <p class="desc" id="profile-name-hint">
              Shown on your profile. When you sign in with a password, you can use this name in place of your email. 3 to 32 characters.
            </p>
            <input
              [(ngModel)]="form.username"
              (ngModelChange)="nameMessage.set(null)"
              maxlength="32"
              aria-label="Name"
              aria-describedby="profile-name-hint"
              [attr.aria-invalid]="nameMessage()?.failed ? 'true' : null"
              data-testid="profile-name"
            />
            <div class="helper">{{ form.username.length || 0 }}/32</div>
            <p
              *ngIf="nameMessage() as message"
              [class]="message.failed ? 'field-error' : 'field-success'"
              [attr.role]="message.failed ? 'alert' : 'status'"
              data-testid="profile-name-message"
            >
              {{ message.text }}
            </p>
            <button class="btn-save" [disabled]="saving() || !dirty()" (click)="save()">Save changes</button>
          </div>

          <div class="account-card">
            <h4>Email</h4>
            <p class="desc">
              {{ user()!.emailVerified ? 'Verified email' : 'Verify this email before using email-based purchases.' }}
            </p>
            <input [(ngModel)]="form.email" type="email" autocomplete="email" />
            <p class="desc" *ngIf="user()!.pendingEmail" data-testid="profile-pending-email">
              Waiting for confirmation: {{ user()!.pendingEmail }}
            </p>
            <p class="field-success" *ngIf="emailVerificationMessage()" data-testid="profile-email-verification-success">
              {{ emailVerificationMessage() }}
            </p>
            <p class="field-error" *ngIf="emailVerificationError()" data-testid="profile-email-verification-error">
              {{ emailVerificationError() }}
            </p>
            <button
              faButton
              variant="primary"
              size="sm"
              data-testid="profile-request-email-verification"
              [loading]="emailVerificationLoading()"
              [disabled]="!canRequestEmailVerification()"
              (click)="requestEmailVerification()"
            >
              {{ emailVerificationButtonLabel() }}
            </button>
          </div>
        </section>

        <!-- Billing -->
        <section *ngIf="tab() === 'billing'" class="panel">
          <div class="account-card">
            <h4>FrontendAtlas Premium</h4>
            <p class="desc" *ngIf="isLifetimeEntitlement()" data-testid="profile-lifetime-access">
              Your <b>Lifetime</b> Premium access is active.
            </p>
            <p class="desc" *ngIf="isPro() && proStartDate()" data-testid="pro-start-date">
              Started on {{ proStartDate() | date:'mediumDate' }}.
            </p>
            <p class="desc" *ngIf="isPro() && proEndDate()" data-testid="pro-end-date">
              {{ proEndLabel() }} {{ proEndDate() | date:'mediumDate' }}.
            </p>
            <p class="desc" *ngIf="isPro() && !isLifetimeEntitlement() && !proStartDate() && !proEndDate()">
              Your Premium access is active.
            </p>
            <p class="desc" *ngIf="!isPro()">
              You are not subscribed.
              <a [routerLink]="['/pricing']">View subscription plans</a>
            </p>
            <div class="promo" *ngIf="!isPro()">
              <strong>Upgrade to FrontendAtlas Pro</strong>
              <p>Get access to premium challenges, guides, and exclusive tracks.</p>
            </div>
            <div class="promo" *ngIf="isPro()">
              <strong>You’re a Premium member</strong>
              <p>Thanks for supporting FrontendAtlas. Premium content is unlocked.</p>
            </div>
          </div>

          <div class="account-card" *ngIf="showManageSubscription()">
            <h4>Manage subscription</h4>
            <p class="desc">
              Manage your subscription and payment methods via {{ manageProviderLabel() }}.
            </p>
            <p class="desc" *ngIf="manageError()">{{ manageError() }}</p>
            <button
              class="btn-save"
              data-testid="profile-manage-subscription"
              [disabled]="manageLoading()"
              (click)="openManageSubscription()"
            >
              {{ manageLoading() ? 'Loading…' : 'Manage on ' + manageProviderLabel() }}
            </button>
          </div>
        </section>

        <!-- Security -->
        <section *ngIf="tab() === 'security'" class="panel">
          <div class="account-card" data-testid="profile-connected-accounts">
            <h4>Connected accounts</h4>
            <p class="desc">Providers are linked only when you start the connection from this signed-in account.</p>
            <div class="connected-account-row" *ngFor="let provider of oauthProviders">
              <div>
                <strong>{{ provider.label }}</strong>
                <p class="desc">{{ isProviderLinked(provider.id) ? 'Connected' : 'Not connected' }}</p>
              </div>
              <button
                faButton
                variant="neutral"
                size="sm"
                [attr.data-testid]="'profile-link-' + provider.id"
                [disabled]="isProviderLinked(provider.id)"
                (click)="linkProvider(provider.id)"
              >
                {{ isProviderLinked(provider.id) ? 'Connected' : 'Connect' }}
              </button>
            </div>
          </div>

          <div class="account-card">
            <h4>Change password</h4>
            <p class="desc">Update your password to keep your account secure.</p>
            <button
              class="btn-save"
              type="button"
              data-testid="profile-change-password-open"
              (click)="openChangePassword()"
            >
              Change password
            </button>
          </div>
        </section>

      </main>
    </div>

    <ng-template #loadingTpl>
      <div class="panel" style="margin:24px">Loading profile…</div>
    </ng-template>

    <p-dialog
      [visible]="changePasswordOpen()"
      [faDialogVisible]="changePasswordOpen()"
      (visibleChange)="changePasswordOpen.set($event)"
      [modal]="true"
      [dismissableMask]="true"
      [draggable]="false"
      [resizable]="false"
      header="Change password"
      styleClass="profile-password-dialog"
      (onShow)="currentPasswordInput.focus()"
      (onHide)="resetChangePassword()"
    >
      <div class="password-form" data-testid="profile-change-password-form">
        <label>
          Current password
          <input
            #currentPasswordInput
            type="password"
            autocomplete="current-password"
            data-testid="profile-change-password-current"
            [(ngModel)]="changePasswordForm.currentPassword"
          />
        </label>
        <label>
          Confirm current password
          <input
            type="password"
            autocomplete="current-password"
            data-testid="profile-change-password-current-confirm"
            [(ngModel)]="changePasswordForm.currentPasswordConfirm"
          />
        </label>
        <label>
          New password
          <input
            type="password"
            autocomplete="new-password"
            data-testid="profile-change-password-new"
            [(ngModel)]="changePasswordForm.newPassword"
          />
        </label>
        <p class="field-error" *ngIf="changePasswordError()" data-testid="profile-change-password-error">
          {{ changePasswordError() }}
        </p>
        <p class="field-success" *ngIf="changePasswordSuccess()" data-testid="profile-change-password-success">
          Password updated.
        </p>
      </div>
      <ng-template pTemplate="footer">
        <button
          class="btn-secondary"
          type="button"
          data-testid="profile-change-password-close"
          (click)="closeChangePassword()"
        >
          Close
        </button>
        <button
          class="btn-save"
          type="button"
          data-testid="profile-change-password-save"
          [disabled]="changePasswordSaving() || !canSubmitChangePassword()"
          (click)="submitChangePassword()"
        >
          Save password
        </button>
      </ng-template>
    </p-dialog>
  `
})
export class ProfileComponent implements OnInit {
  tab = signal<ProfileTab>('activity');
  private readonly availableTabs: readonly ProfileTab[] = ['activity', 'account', 'billing', 'security'];

  user = computed(() => this.auth.user());
  billing = computed(() => this.auth.user()?.billing);
  paymentsProvider = resolvePaymentsProvider(environment);
  manageLoading = signal(false);
  manageError = signal<string | null>(null);
  /** The portal belongs to the provider holding this account's subscription, not to the one configured for new checkouts. */
  manageProviderLabel(): string {
    const providers = this.user()?.billing?.providers;
    if (providers?.polar?.subscriptionId || providers?.polar?.customerId) return this.providerLabel('polar');
    if (providers?.lemonsqueezy?.subscriptionId || providers?.lemonsqueezy?.customerId) return this.providerLabel('lemonsqueezy');
    return this.providerLabel(this.paymentsProvider);
  }
  activityDetails = signal<DashboardGamificationResponse | null>(null);
  activityDetailsLoading = signal(false);
  activityDetailsError = signal<string | null>(null);
  nextBestAction = computed(() => {
    const payload = this.activityDetails();
    return (
      payload?.nextBestAction ?? {
        id: 'fallback_continue',
        title: 'Keep your preparation momentum',
        description: 'Continue with one focused coding question and build consistency.',
        route: '/coding',
        cta: 'Continue practice',
      }
    );
  });
  weeklyGoal = computed(() => this.activityDetails()?.weeklyGoal ?? null);
  xpLevel = computed(() => this.activityDetails()?.xpLevel ?? null);
  progressSummary = computed(() => this.activityDetails()?.progress ?? null);
  achievements = computed<DashboardAchievements | null>(() => this.activityDetails()?.achievements ?? null);
  profileUnlockedBadges = computed<DashboardAchievement[]>(() => this.achievements()?.unlocked ?? []);
  profileNextBadges = computed<DashboardAchievement[]>(() => this.achievements()?.next ?? []);
  profileNextBadge = computed<DashboardAchievement | null>(() => this.profileNextBadges()[0] ?? null);
  profileShelfBadges = computed<ProfileShelfBadge[]>(() => [
    ...this.profileUnlockedBadges().map((badge) => ({
      ...badge,
      shelfState: 'earned' as const,
      shelfLabel: 'Earned' as const,
    })),
    ...this.profileNextBadges().map((badge) => ({
      ...badge,
      shelfState: 'in-progress' as const,
      shelfLabel: 'In progress' as const,
    })),
  ]);

  // Form state (editable subset)
  form: { username: string; email: string } = {
    username: '',
    email: '',
  };

  solved = signal<SolvedQuestion[]>([]);
  solvedLoading = signal(false);
  saving = signal(false);
  nameMessage = signal<{ text: string; failed: boolean } | null>(null);
  emailVerificationLoading = signal(false);
  emailVerificationMessage = signal<string | null>(null);
  emailVerificationError = signal<string | null>(null);
  readonly oauthProviders: ReadonlyArray<{ id: 'google' | 'github'; label: string }> = [
    { id: 'google', label: 'Google' },
    { id: 'github', label: 'GitHub' },
  ];
  changePasswordOpen = signal(false);
  changePasswordSaving = signal(false);
  changePasswordError = signal<string | null>(null);
  changePasswordSuccess = signal(false);
  changePasswordForm = {
    currentPassword: '',
    currentPasswordConfirm: '',
    newPassword: '',
  };

  constructor(
    private auth: AuthService,
    private solvedSvc: SolvedQuestionsService,
    private progress: UserProgressService,
    private route: ActivatedRoute,
    private router: Router,
    private gamification: GamificationService,
    private destroyRef: DestroyRef,
    private injector: Injector
  ) { }

  /** Only a signed-in reader has a profile. When the session ends here, the sign-in page brings them back to this tab. */
  private readonly leaveWhenSignedOut = inject(AuthSessionAuthorityService).events$
    .pipe(filter((event) => event.type !== 'login'), takeUntilDestroyed())
    .subscribe((event) => void this.router.navigate(['/auth/login'], {
      queryParams: {
        redirectTo: `/profile?tab=${this.tab()}`,
        ...(event.type === 'session_expired' ? { ended: 1 } : {}),
      },
      replaceUrl: true,
    }));

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const tab = params.get('tab');
        // The legacy coupons view was not connected to provider checkout.
        // Keep old bookmarks useful without exposing coupon codes in account UI.
        if (tab === 'coupons') {
          this.tab.set('billing');
          return;
        }
        if (this.isProfileTab(tab)) this.tab.set(tab);
      });

    toObservable(this.progress.solvedIds, { injector: this.injector })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((ids) => this.refreshSolved(ids));

    this.loadActivityDetails(false);

    // Load profile
    this.auth.ensureMe().pipe(take(1)).subscribe((u) => {
      if (u) this.resetForm(u);
      this.refreshSolved(Array.isArray(u?.solvedQuestionIds) ? u!.solvedQuestionIds : undefined);
      this.loadActivityDetails(true);
    });
  }

  initials() {
    const u = this.user();
    const s = (u?.username || 'U').trim();
    return s ? s.charAt(0).toUpperCase() : 'U';
  }

  isPro(): boolean {
    return isProActive(this.user());
  }

  isLifetimeEntitlement(): boolean {
    return this.user()?.entitlements?.pro?.status === 'lifetime';
  }

  proStartDate(): Date | null {
    const providers = (this.billing() as any)?.providers || {};
    const startedAt = providers?.polar?.startedAt || providers?.lemonsqueezy?.startedAt;
    if (startedAt) return new Date(startedAt);
    return null;
  }

  proEndDate(): Date | null {
    const status = (this.user() as any)?.entitlements?.pro?.status;
    if (status === 'lifetime') return null;
    const entValidUntil = (this.user() as any)?.entitlements?.pro?.validUntil;
    if (entValidUntil) return new Date(entValidUntil);
    return null;
  }

  proEndLabel(): string {
    const status = (this.user() as any)?.entitlements?.pro?.status;
    if (status === 'cancelled' || status === 'canceled') return 'Access until';
    return 'Renews on';
  }

  overallSolvedPercent(progress: DashboardProgress | null | undefined): number {
    const solvedCount = Number(progress?.questions?.solvedCount ?? 0);
    const totalCount = Number(progress?.questions?.totalCount ?? 0);
    if (Number.isFinite(totalCount) && totalCount > 0 && Number.isFinite(solvedCount) && solvedCount >= 0) {
      const precise = (solvedCount / totalCount) * 100;
      return Math.max(0, Math.min(100, precise));
    }
    const fallback = Number(progress?.questions?.solvedPercent ?? 0);
    if (!Number.isFinite(fallback)) return 0;
    return Math.max(0, Math.min(100, fallback));
  }

  practiceCompletedPercent(progress: DashboardProgress | null | undefined): number {
    const completedCount = Number(progress?.practice?.completedCount ?? 0);
    const totalCount = Number(progress?.practice?.totalCount ?? 0);
    if (Number.isFinite(totalCount) && totalCount > 0 && Number.isFinite(completedCount) && completedCount >= 0) {
      const precise = (completedCount / totalCount) * 100;
      return Math.max(0, Math.min(100, precise));
    }
    const fallback = Number(progress?.practice?.completedPercent ?? 0);
    if (!Number.isFinite(fallback)) return 0;
    return Math.max(0, Math.min(100, fallback));
  }

  formatPercentLabel(value: number | null | undefined): string {
    const numeric = Number(value ?? 0);
    if (!Number.isFinite(numeric) || numeric <= 0) return '0%';
    const rounded = Math.round(numeric * 100) / 100;
    if (Number.isInteger(rounded)) return `${rounded}%`;
    return `${rounded.toFixed(2).replace(/\.?0+$/, '')}%`;
  }

  openChangePassword(): void {
    this.resetChangePassword();
    this.changePasswordOpen.set(true);
  }

  closeChangePassword(): void {
    this.changePasswordOpen.set(false);
  }

  resetChangePassword(): void {
    this.changePasswordForm = {
      currentPassword: '',
      currentPasswordConfirm: '',
      newPassword: '',
    };
    this.changePasswordError.set(null);
    this.changePasswordSuccess.set(false);
    this.changePasswordSaving.set(false);
  }

  canSubmitChangePassword(): boolean {
    const { currentPassword, currentPasswordConfirm, newPassword } = this.changePasswordForm;
    return !!currentPassword && !!currentPasswordConfirm && !!newPassword;
  }

  submitChangePassword(): void {
    const { currentPassword, currentPasswordConfirm, newPassword } = this.changePasswordForm;
    this.changePasswordError.set(null);
    this.changePasswordSuccess.set(false);

    if (!currentPassword || !currentPasswordConfirm || !newPassword) {
      this.changePasswordError.set('All fields are required.');
      return;
    }
    if (currentPassword !== currentPasswordConfirm) {
      this.changePasswordError.set('Current passwords do not match.');
      return;
    }
    if (!this.isStrongPassword(newPassword)) {
      this.changePasswordError.set('Password must be at least 8 characters and include a letter and a number.');
      return;
    }

    this.changePasswordSaving.set(true);
    this.auth.changePassword(currentPassword, currentPasswordConfirm, newPassword).subscribe({
      next: () => {
        this.changePasswordSaving.set(false);
        this.changePasswordSuccess.set(true);
        this.changePasswordForm = {
          currentPassword: '',
          currentPasswordConfirm: '',
          newPassword: '',
        };
      },
      error: (err) => {
        this.changePasswordSaving.set(false);
        this.changePasswordError.set(err?.error?.error || 'Failed to change password.');
      },
    });
  }

  showManageSubscription(): boolean {
    if (this.isLifetimeEntitlement()) return false;
    // The portal belongs to the provider that holds this account's subscription,
    // whichever provider is configured for new checkouts.
    const providers = this.user()?.billing?.providers;
    const candidates = [providers?.polar, providers?.lemonsqueezy];
    return candidates.some((meta) => !!(meta?.subscriptionId || meta?.customerId));
  }

  openManageSubscription(): void {
    if (this.manageLoading()) return;
    const reservation = reserveExternalWindow();
    this.manageError.set(null);
    this.manageLoading.set(true);

    this.auth.getManageSubscriptionUrl().subscribe({
      next: ({ url }) => {
        this.manageLoading.set(false);
        if (!url) {
          releaseExternalWindowReservation(reservation);
          this.manageError.set(
            'We could not open the billing portal automatically right now. Contact support@frontendatlas.com for help.'
          );
          return;
        }
        const openResult = navigateReservedExternalWindow(reservation, url);
        if (openResult === 'blocked') {
          this.manageError.set('Your browser blocked the billing portal. Allow popups and try again.');
          return;
        }
      },
      error: (err) => {
        releaseExternalWindowReservation(reservation);
        this.manageLoading.set(false);
        this.manageError.set(getManageSubscriptionErrorMessage(err));
      },
    });
  }

  private isProfileTab(value: string | null): value is ProfileTab {
    if (!value) return false;
    return (this.availableTabs as readonly string[]).includes(value);
  }

  private loadActivityDetails(force = false): void {
    if (!this.auth.isLoggedIn()) {
      this.activityDetails.set(null);
      this.activityDetailsLoading.set(false);
      this.activityDetailsError.set(null);
      return;
    }

    this.activityDetailsLoading.set(true);
    this.activityDetailsError.set(null);

    this.gamification
      .getDashboard({ force })
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (payload) => {
          this.activityDetails.set(payload);
          this.activityDetailsLoading.set(false);
        },
        error: () => {
          this.activityDetails.set(null);
          this.activityDetailsLoading.set(false);
          this.activityDetailsError.set('Unable to load activity details right now.');
        },
      });
  }

  private providerLabel(provider: ConfiguredPaymentsProvider): string {
    switch (provider) {
      case 'gumroad':
        return 'Gumroad';
      case 'lemonsqueezy':
        return 'LemonSqueezy';
      case 'polar':
        return 'Polar';
      case 'stripe':
        return 'Stripe';
      default:
        return 'Provider';
    }
  }

  private isStrongPassword(value: string): boolean {
    return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(value || '');
  }

  private resetForm(u: User) {
    this.form = {
      username: u.username,
      email: u.email,
    };
  }

  /** Has anything changed? */
  dirty(): boolean {
    const u = this.user();
    if (!u) return false;
    return u.username !== this.form.username;
  }

  canRequestEmailVerification(): boolean {
    const u = this.user();
    const email = this.form.email.trim().toLowerCase();
    if (!u || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
    return !u.emailVerified || email !== u.email.toLowerCase();
  }

  emailVerificationButtonLabel(): string {
    const u = this.user();
    if (!u) return 'Send verification email';
    return this.form.email.trim().toLowerCase() === u.email.toLowerCase()
      ? 'Send verification email'
      : 'Confirm new email';
  }

  requestEmailVerification(): void {
    if (!this.canRequestEmailVerification()) return;
    this.emailVerificationLoading.set(true);
    this.emailVerificationMessage.set(null);
    this.emailVerificationError.set(null);
    this.auth.requestEmailVerification(this.form.email.trim()).pipe(take(1)).subscribe({
      next: ({ purpose }) => {
        this.emailVerificationLoading.set(false);
        this.emailVerificationMessage.set(
          purpose === 'change_email'
            ? 'Check your new inbox to confirm the email change.'
            : 'Check your inbox to verify your email.',
        );
        this.auth.fetchMe().pipe(take(1)).subscribe();
      },
      error: (error) => {
        this.emailVerificationLoading.set(false);
        this.emailVerificationError.set(error?.error?.error || 'We could not send the verification email.');
      },
    });
  }

  isProviderLinked(provider: 'google' | 'github'): boolean {
    return this.user()?.linkedProviders?.includes(provider) === true;
  }

  linkProvider(provider: 'google' | 'github'): void {
    if (this.isProviderLinked(provider)) return;
    this.auth.oauthStart(provider, 'link', '/profile?tab=security', 'profile_security');
  }

  formatTech(t: string): string {
    if (t === 'system-design') return 'System design';
    if (t === 'unknown') return 'Unknown';
    return t.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
  }

  formatKind(k: string): string {
    if (k === 'system-design') return 'System design';
    if (k === 'coding') return 'Coding';
    if (k === 'trivia') return 'Trivia';
    if (k === 'debug') return 'Debug';
    return 'Unknown';
  }

  save() {
    const u = this.user();
    if (!u || !this.dirty()) return;
    const username = this.form.username.trim();
    if (username.length < 3) {
      this.nameMessage.set({ text: 'Use at least 3 characters.', failed: true });
      return;
    }
    this.nameMessage.set(null);
    this.saving.set(true);
    this.auth
      .updateProfile(u._id, { username })
      .subscribe({
        next: (updated) => {
          // An email that waits in its own field stays there.
          this.form.username = updated.username;
          this.saving.set(false);
          this.nameMessage.set({ text: 'Saved.', failed: false });
        },
        error: (error) => {
          this.saving.set(false);
          const refusal = error?.status === 400 || error?.status === 409 ? error?.error?.error : null;
          this.nameMessage.set({ text: refusal || 'Your name could not be saved. Please try again.', failed: true });
        },
      });
  }

  private refreshSolved(ids?: string[]) {
    this.solvedLoading.set(true);
    const resolvedIds = ids ?? this.progress.solvedIds();

    this.solvedSvc.resolved(resolvedIds)
      .pipe(take(1))
      .subscribe({
        next: (rows) => {
          this.solved.set(rows || []);
          this.solvedLoading.set(false);
        },
        error: () => {
          this.solved.set([]);
          this.solvedLoading.set(false);
        },
      });
  }
}
