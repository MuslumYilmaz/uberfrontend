import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Params, RouterModule } from '@angular/router';
import { take } from 'rxjs';
import {
  DashboardAchievement,
  DashboardAchievements,
  DashboardCoverageGap,
  DashboardGamificationResponse,
  DashboardPrepDrill,
  DashboardPrepFeedbackSignal,
  DashboardPrepGoalLevel,
  DashboardPrepGoalTech,
  DashboardPrepLoop,
  DashboardReadinessComponent,
} from '../../core/models/gamification.model';
import { ActivityService } from '../../core/services/activity.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { AuthService } from '../../core/services/auth.service';
import { GamificationService } from '../../core/services/gamification.service';
import { UserProgressService } from '../../core/services/user-progress.service';
import { OfflineBannerComponent } from '../../shared/components/offline-banner/offline-banner';
import { FaButtonComponent } from '../../shared/ui/button/fa-button.component';
import { FaCardComponent } from '../../shared/ui/card/fa-card.component';
import { FaDialogComponent } from '../../shared/ui/dialog/fa-dialog.component';
import { FaGlyphComponent } from '../../shared/ui/icon/fa-glyph.component';
import { StripInlineMarkupPipe } from '../../shared/ui/inline-code/strip-inline-markup.pipe';

/** A signed-in reader moves from the launch-first layout to progress and recommendations after this many solves. */
const ESTABLISHED_AFTER_SOLVES = 3;

type DailyChallengeTech = 'auto' | 'javascript' | 'react' | 'angular' | 'vue' | 'html' | 'css';
type DashboardMode = 'guest' | 'novice' | 'established';

type HeroCta = {
  actionId: string;
  label: string;
  route: string | any[];
  queryParams?: Params;
};

type DashboardLinkDestination =
  | 'interview_blueprint'
  | 'essential_60'
  | 'question_library'
  | 'sprints'
  | 'companies'
  | 'tech_lanes'
  | 'framework_prep'
  | 'system_design'
  | 'coding_questions'
  | 'concept_questions'
  | 'debug_scenarios'
  | 'architecture_tradeoffs'
  | 'behavioral'
  | 'focus_areas';

type DashboardLink = {
  title: string;
  subtitle?: string;
  route: any[];
  queryParams?: Params;
  destination: DashboardLinkDestination;
  fitHint?: string;
};

@Component({
    selector: 'app-dashboard',
    imports: [CommonModule, RouterModule, OfflineBannerComponent, FaButtonComponent, FaCardComponent, FaDialogComponent, FaGlyphComponent, StripInlineMarkupPipe],
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private readonly authService = inject(AuthService);
  private readonly progress = inject(UserProgressService);
  private readonly activity = inject(ActivityService);
  private readonly gamification = inject(GamificationService);
  private readonly analytics = inject(AnalyticsService);
  private readonly destroyRef = inject(DestroyRef);

  private dashboardTracked = false;
  private lastDailyChallengeTrackedKey: string | null = null;

  readonly auth = this.authService;
  readonly continueCta = {
    label: 'Open Essential 60',
    route: ['/interview-questions', 'essential'] as any[],
  };
  readonly guestFeaturedRoute: DashboardLink = {
    title: 'FrontendAtlas Essential 60',
    subtitle: 'Practice JavaScript, UI coding, system design, and concepts in one focused set.',
    route: ['/interview-questions', 'essential'],
    destination: 'essential_60',
    fitHint: 'Recommended start',
  };
  readonly guestSecondaryRoutes: DashboardLink[] = [
    {
      title: 'Frontend interview preparation guide',
      subtitle: 'Use this first if you want to understand the interview flow before practicing.',
      route: ['/guides', 'interview-blueprint', 'intro'],
      destination: 'interview_blueprint',
      fitHint: 'Read first if unsure',
    },
    {
      title: 'Study plans',
      subtitle: 'Use a weekly path when you do not want to choose each question yourself.',
      route: ['/tracks'],
      destination: 'sprints',
      fitHint: 'Structured path',
    },
    {
      title: 'Final-round prep',
      subtitle: 'Add this when system design, behavioral, or company-style follow-ups matter.',
      route: ['/system-design'],
      destination: 'system_design',
      fitHint: 'Final rounds',
    },
  ];
  readonly guestPracticeModes: DashboardLink[] = [
    {
      title: 'Coding questions',
      subtitle: 'Jump straight into implementation drills.',
      route: ['/coding'],
      queryParams: { kind: 'coding' },
      destination: 'coding_questions',
      fitHint: 'Implementation drill',
    },
    {
      title: 'Concept questions',
      subtitle: 'Practice concise interview explanations without opening the full hub first.',
      route: ['/coding'],
      queryParams: { kind: 'trivia' },
      destination: 'concept_questions',
      fitHint: 'Verbal practice',
    },
    {
      title: 'Debug scenarios',
      subtitle: 'Diagnose broken UI and failing tests under pressure.',
      route: ['/incidents'],
      destination: 'debug_scenarios',
      fitHint: 'Debug practice',
    },
    {
      title: 'Architecture tradeoffs',
      subtitle: 'Compare solutions when there is no single perfect answer.',
      route: ['/tradeoffs'],
      destination: 'architecture_tradeoffs',
      fitHint: 'Senior practice',
    },
  ];
  readonly guestRelatedPrepLinks: DashboardLink[] = [
    {
      title: 'Behavioral Prep',
      route: ['/guides/behavioral'],
      destination: 'behavioral',
    },
    {
      title: 'Company Prep',
      route: ['/companies'],
      destination: 'companies',
    },
    {
      title: 'Focus Areas',
      route: ['/focus-areas'],
      destination: 'focus_areas',
    },
  ];
  readonly libraryLinks: DashboardLink[] = [
    {
      title: 'FrontendAtlas Essential 60',
      subtitle: 'Start with the strongest default interview practice set.',
      route: ['/interview-questions', 'essential'],
      destination: 'essential_60',
      fitHint: 'Start here',
    },
    {
      title: 'Question Library',
      subtitle: 'Use the full library for more filters, topics, and formats.',
      route: ['/coding'],
      destination: 'question_library',
      fitHint: 'Full library',
    },
    {
      title: 'Study Plans',
      subtitle: 'Follow a structured path when you want momentum.',
      route: ['/tracks'],
      destination: 'sprints',
      fitHint: 'Structured path',
    },
    {
      title: 'Company Prep',
      subtitle: 'Practice for a specific company style.',
      route: ['/companies'],
      destination: 'companies',
      fitHint: 'Targeted prep',
    },
    {
      title: 'Focus Areas',
      subtitle: 'Focus on one stack at a time.',
      route: ['/focus-areas'],
      destination: 'tech_lanes',
      fitHint: 'Weak spot focus',
    },
  ];

  readonly solvedTotal = computed(() => this.progress.solvedIds().length);
  readonly streakCurrent = computed(() => {
    const liveStreak = this.activity.summarySig()?.streak?.current;
    if (typeof liveStreak === 'number') return liveStreak;
    return this.authService.user()?.stats?.streak?.current ?? 0;
  });
  readonly gamificationState = signal<DashboardGamificationResponse | null>(null);
  readonly gamificationLoading = signal(false);
  readonly gamificationError = signal<string | null>(null);
  readonly settingsSaving = signal(false);
  readonly dailyCompletePending = signal(false);
  readonly dailyCompleteMessage = signal<string | null>(null);
  readonly dailyCompleteError = signal<string | null>(null);
  readonly isManageProgressOpen = signal(false);

  readonly weeklyGoalEnabled = signal(true);
  readonly weeklyGoalTarget = signal(10);
  readonly showStreakWidget = signal(true);
  readonly dailyChallengeTech = signal<DailyChallengeTech>('auto');
  readonly prepGoalTech = signal<DashboardPrepGoalTech>('javascript');
  readonly prepGoalLevel = signal<DashboardPrepGoalLevel>('intermediate');
  readonly prepGoalSaving = signal(false);
  readonly prepGoalMessage = signal<string | null>(null);
  readonly prepGoalError = signal<string | null>(null);
  readonly prepCoverageExpanded = signal(false);
  readonly selectedPrepCoverageGapId = signal<string | null>(null);
  readonly prepFeedbackExpanded = signal(false);
  readonly prepBreakdownExpanded = signal(false);
  readonly prepTargetSettingsExpanded = signal(false);

  readonly prepGoalLevelOptions: Array<{ value: DashboardPrepGoalLevel; label: string }> = [
    { value: 'foundation', label: 'Foundation' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'senior', label: 'Senior' },
  ];

  readonly nextBestAction = computed(() => {
    const payload = this.gamificationState();
    return (
      payload?.nextBestAction ?? {
        id: 'fallback_continue',
        title: 'Keep practicing',
        description: 'Take one focused coding drill, then review what changed.',
        route: '/coding',
        cta: 'Start practice',
      }
    );
  });
  readonly dailyChallenge = computed(() => this.gamificationState()?.dailyChallenge ?? null);
  /** Today's item exists and is not done yet. */
  readonly dailyChallengeOpen = computed(() => {
    const daily = this.dailyChallenge();
    return this.authService.isLoggedIn() && !!daily && !daily.completed && daily.available !== false;
  });
  /** Solving it today completes the day; an item solved on another day is only marked. */
  readonly dailyChallengeSolved = computed(() => this.progress.solvedIds().includes(this.dailyChallenge()?.questionId ?? ''));
  readonly weeklyGoal = computed(() => this.gamificationState()?.weeklyGoal ?? null);
  readonly prepLoop = computed(() => this.gamificationState()?.prepLoop ?? null);
  readonly prepCoverageGaps = computed<DashboardCoverageGap[]>(() => this.prepLoop()?.coverageGaps ?? []);
  readonly prepWeakFeedbackSignals = computed<DashboardPrepFeedbackSignal[]>(() =>
    (this.prepLoop()?.feedback?.weakSignals ?? []).slice(0, 2)
  );
  readonly visiblePrepCoverageGaps = computed<DashboardCoverageGap[]>(() => {
    const gaps = this.prepCoverageGaps();
    return this.prepCoverageExpanded() ? gaps : gaps.slice(0, 3);
  });
  readonly selectedPrepCoverageGap = computed<DashboardCoverageGap | null>(() => {
    const selectedId = this.selectedPrepCoverageGapId();
    if (!selectedId) return null;
    return this.prepCoverageGaps().find((gap) => gap.id === selectedId) ?? null;
  });
  readonly hiddenPrepCoverageGapCount = computed(() => Math.max(0, this.prepCoverageGaps().length - 3));
  readonly hasUnsavedPrepGoalChange = computed(() => {
    const goal = this.prepLoop()?.goal;
    if (!goal) return false;
    return this.prepGoalLevel() !== goal.level;
  });
  readonly prepTargetSettingsVisible = computed(() =>
    this.prepTargetSettingsExpanded()
    || this.hasUnsavedPrepGoalChange()
    || this.prepGoalSaving()
  );
  readonly progressSummary = computed(() => this.gamificationState()?.progress ?? null);
  readonly achievements = computed<DashboardAchievements | null>(() => this.gamificationState()?.achievements ?? null);
  readonly visibleUnlockedBadges = computed<DashboardAchievement[]>(() =>
    (this.achievements()?.unlocked ?? []).slice(0, 3)
  );
  readonly nextBadge = computed<DashboardAchievement | null>(() => this.achievements()?.next?.[0] ?? null);
  readonly dashboardMode = computed<DashboardMode>(() => {
    if (!this.authService.isLoggedIn()) return 'guest';

    return this.completedSoFar() >= ESTABLISHED_AFTER_SOLVES ? 'established' : 'novice';
  });
  /** Completed practice so far, from the progress summary or the solved list, whichever counts more. */
  private readonly completedSoFar = computed(() =>
    Math.max(Number(this.progressSummary()?.practice?.completedCount ?? 0), this.solvedTotal()));
  readonly heroPrimaryCta = computed<HeroCta>(() => {
    if (this.dashboardMode() === 'established') {
      const action = this.nextBestAction();
      return {
        actionId: action.id,
        label: action.cta || 'Continue',
        route: action.route,
      };
    }

    if (this.dashboardMode() === 'guest') {
      return {
        actionId: 'guest_essential_60',
        label: 'Open Essential 60',
        route: this.guestFeaturedRoute.route,
        queryParams: this.guestFeaturedRoute.queryParams,
      };
    }

    return {
      actionId: 'novice_essential_60',
      label: this.continueCta.label,
      route: this.continueCta.route,
    };
  });
  readonly heroHeading = computed(() => {
    if (this.dashboardMode() === 'novice') {
      return this.completedSoFar() > 0 ? 'Keep your practice going' : 'Start your first focused practice';
    }
    return 'Choose one clear next move';
  });
  readonly heroCopy = computed(() => {
    switch (this.dashboardMode()) {
      case 'established':
        return 'Your next practice item is ready. Use the library only when you need a different format.';
      case 'novice': {
        const done = this.completedSoFar();
        if (done === 0) {
          return 'Start with one Essential 60 question. After a few completed items, the dashboard will show badges, streaks, and recommendations.';
        }
        const left = ESTABLISHED_AFTER_SOLVES - done;
        return `You have solved ${done} question${done === 1 ? '' : 's'}. Solve ${left} more and the dashboard starts showing your streak, badges, and recommendations.`;
      }
      default:
        return 'Start with one question. Sign in when you want to save streaks, weekly goals, badges, and history.';
    }
  });
  readonly heroSupportCopy = computed(() => {
    if (this.dashboardMode() === 'guest') {
      return 'Guest mode stays open. Sign in when you want your progress to follow you.';
    }
    if (this.dashboardMode() === 'novice') {
      return 'Progress and badges move lower in the dashboard until you have enough completed practice to make them useful.';
    }
    return '';
  });
  readonly shouldShowSnapshot = computed(() => this.dashboardMode() === 'established');
  readonly shouldShowStreak = computed(() => this.showStreakWidget());

  constructor() {
    effect(() => {
      const isLoggedIn = this.authService.isLoggedIn();
      if (!isLoggedIn) {
        this.gamificationState.set(null);
        this.gamificationLoading.set(false);
        this.gamificationError.set(null);
        this.weeklyGoalEnabled.set(true);
        this.weeklyGoalTarget.set(10);
        this.showStreakWidget.set(true);
        this.dailyChallengeTech.set('auto');
        this.prepGoalTech.set('javascript');
        this.prepGoalLevel.set('intermediate');
        this.prepGoalSaving.set(false);
        this.prepGoalMessage.set(null);
        this.prepGoalError.set(null);
        this.prepCoverageExpanded.set(false);
        this.selectedPrepCoverageGapId.set(null);
        this.prepFeedbackExpanded.set(false);
        this.prepBreakdownExpanded.set(false);
        this.prepTargetSettingsExpanded.set(false);
        this.isManageProgressOpen.set(false);
        this.dashboardTracked = false;
        this.lastDailyChallengeTrackedKey = null;
        return;
      }

      this.activity.getSummary().pipe(take(1), takeUntilDestroyed(this.destroyRef)).subscribe();
      this.loadGamification(false);
    }, { allowSignalWrites: true });

    this.activity.activityCompleted$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.loadGamification(true);
      });
  }

  trackPrimaryCtaClick(): void {
    const cta = this.heroPrimaryCta();
    const action = this.nextBestAction();
    this.analytics.track('dashboard_primary_cta_clicked', {
      mode: this.dashboardMode(),
      action_id: cta.actionId,
      route: this.serializeRoute(cta.route),
      recommended_title: this.dashboardMode() === 'established' ? action.title : null,
    });
  }

  trackDailyChallengeOpened(questionId?: string, dayKey?: string): void {
    this.analytics.track('daily_challenge_opened', {
      question_id: questionId || 'unknown',
      day_key: dayKey || 'unknown',
    });
  }

  trackGuestProgressPromptClick(destination: 'login' | 'signup'): void {
    this.analytics.track('guest_progress_prompt_clicked', {
      destination,
      surface: 'dashboard',
    });
  }

  trackDashboardLinkClick(link: DashboardLink, section: 'guest_secondary' | 'practice_modes' | 'related_prep' | 'library'): void {
    this.analytics.track('dashboard_library_link_clicked', {
      destination: link.destination,
      route: this.serializeRoute(link.route),
      mode: this.dashboardMode(),
      section,
    });
  }

  trackProgressSnapshotClick(): void {
    this.analytics.track('dashboard_progress_snapshot_clicked', {
      mode: this.dashboardMode(),
      destination: 'profile',
    });
  }

  openManageProgress(): void {
    if (!this.authService.isLoggedIn()) return;
    this.isManageProgressOpen.set(true);
    this.analytics.track('progress_manage_opened', { surface: 'dashboard' });
  }

  closeManageProgress(): void {
    this.isManageProgressOpen.set(false);
  }

  onManageProgressVisibleChange(visible: boolean): void {
    this.isManageProgressOpen.set(Boolean(visible));
  }

  markDailyChallengeComplete(): void {
    const daily = this.dailyChallenge();
    if (!daily || daily.available === false || this.dailyCompletePending()) return;

    this.dailyCompletePending.set(true);
    this.dailyCompleteError.set(null);
    this.dailyCompleteMessage.set(null);

    this.gamification
      .completeDailyChallenge(daily.questionId)
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.dailyCompletePending.set(false);
          this.dailyCompleteMessage.set(
            res.alreadyCompleted ? 'Already completed for today.' : 'Today’s practice completed.'
          );
          this.analytics.track('daily_challenge_completed', {
            day_key: res.dayKey,
            question_id: daily.questionId,
            already_completed: Boolean(res.alreadyCompleted),
          });
          if (res.streakIncremented) this.analytics.track('streak_incremented', { day_key: res.dayKey });
          if (res.streakBroken) this.analytics.track('streak_broken', { day_key: res.dayKey });
          if (res.weeklyGoal?.completed >= 0) {
            this.analytics.track('weekly_goal_progressed', {
              completed: res.weeklyGoal.completed,
              target: res.weeklyGoal.target,
            });
          }
          if (res.weeklyGoal?.reached) {
            this.analytics.track('weekly_goal_completed', {
              completed: res.weeklyGoal.completed,
              target: res.weeklyGoal.target,
            });
          }
          if ((res.xpAwarded || 0) > 0) {
            this.analytics.track('xp_awarded', {
              reward_source: 'daily_challenge',
              xp: res.xpAwarded,
            });
          }
          if (res.levelUp) this.analytics.track('level_up', { reward_source: 'daily_challenge' });
          this.loadGamification(true, { preserveDailyCompleteFeedback: true });
        },
        error: (err) => {
          this.dailyCompletePending.set(false);
          this.dailyCompleteError.set(
            err?.error?.error || 'Complete the practice item first, then mark it complete.'
          );
        },
      });
  }

  saveGamificationSettings(): void {
    if (!this.authService.isLoggedIn() || this.settingsSaving()) return;
    this.settingsSaving.set(true);
    this.gamificationError.set(null);

    const payload = {
      enabled: this.weeklyGoalEnabled(),
      target: this.weeklyGoalTarget(),
      showStreakWidget: this.showStreakWidget(),
      dailyChallengeTech: this.dailyChallengeTech(),
    };

    this.gamification
      .updateWeeklyGoal(payload)
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.settingsSaving.set(false);
          this.analytics.track('weekly_goal_set', {
            enabled: payload.enabled,
            target: payload.target,
            daily_tech: payload.dailyChallengeTech,
          });
          this.analytics.track('weekly_goal_progressed', {
            completed: res.weeklyGoal.completed,
            target: res.weeklyGoal.target,
          });
          if (res.weeklyGoal.completed >= res.weeklyGoal.target) {
            this.analytics.track('weekly_goal_completed', {
              completed: res.weeklyGoal.completed,
              target: res.weeklyGoal.target,
            });
          }
          this.isManageProgressOpen.set(false);
          this.loadGamification(true);
        },
        error: () => {
          this.settingsSaving.set(false);
          this.gamificationError.set('Could not save your practice settings.');
        },
      });
  }

  onWeeklyGoalEnabledChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.weeklyGoalEnabled.set(Boolean(target?.checked));
  }

  onShowStreakWidgetChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.showStreakWidget.set(Boolean(target?.checked));
  }

  onWeeklyGoalTargetChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    const value = Number(target?.value || this.weeklyGoalTarget());
    this.weeklyGoalTarget.set(Number.isFinite(value) ? value : 10);
  }

  onDailyChallengeTechChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    const value = String(target?.value || 'auto').toLowerCase() as DailyChallengeTech;
    const allowed: DailyChallengeTech[] = ['auto', 'javascript', 'react', 'angular', 'vue', 'html', 'css'];
    this.dailyChallengeTech.set(allowed.includes(value) ? value : 'auto');
  }

  onPrepGoalLevelChange(event: Event): void {
    if (this.prepGoalSaving()) return;
    const target = event.target as HTMLSelectElement | null;
    const value = String(target?.value || 'intermediate').toLowerCase() as DashboardPrepGoalLevel;
    const allowed = this.prepGoalLevelOptions.map((option) => option.value);
    this.prepGoalLevel.set(allowed.includes(value) ? value : 'intermediate');
    this.prepGoalMessage.set(null);
    this.prepGoalError.set(null);
  }

  savePrepGoal(): void {
    if (!this.authService.isLoggedIn() || this.prepGoalSaving()) return;
    const level = this.prepGoalLevel();
    this.prepGoalSaving.set(true);
    this.prepGoalMessage.set(null);
    this.prepGoalError.set(null);

    this.gamification
      .updatePrepGoal({ level })
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.prepGoalSaving.set(false);
          this.prepGoalMessage.set(`Target saved. Readiness recalculated for ${this.prepGoalLevelLabel(level)} expectations.`);
          this.analytics.track('prep_goal_saved', { tech: 'javascript', level, surface: 'dashboard' });
          this.loadGamification(true);
        },
        error: () => {
          this.prepGoalSaving.set(false);
          this.prepGoalError.set('Could not save prep goal.');
        },
      });
  }

  trackPrepNextDrill(drill: DashboardPrepDrill): void {
    this.analytics.track('prep_next_drill_clicked', {
      family: drill.family,
      route: drill.route,
      title: drill.title,
      goal_tech: this.prepGoalTech(),
      goal_level: this.prepGoalLevel(),
    });
  }

  selectPrepCoverageGap(gap: DashboardCoverageGap): void {
    const nextId = this.selectedPrepCoverageGapId() === gap.id ? null : gap.id;
    this.selectedPrepCoverageGapId.set(nextId);
    if (nextId) {
      this.analytics.track('prep_coverage_gap_selected', {
        gap_id: gap.id,
        kind: gap.kind,
        gap_source: gap.source || 'catalog',
        goal_tech: this.prepGoalTech(),
        goal_level: this.prepGoalLevel(),
      });
    }
  }

  togglePrepCoverageExpanded(): void {
    const next = !this.prepCoverageExpanded();
    this.prepCoverageExpanded.set(next);
    this.analytics.track('prep_coverage_gaps_toggled', {
      expanded: next,
      visible_count: this.visiblePrepCoverageGaps().length,
      total_count: this.prepCoverageGaps().length,
    });
  }

  togglePrepFeedbackExpanded(): void {
    this.prepFeedbackExpanded.set(!this.prepFeedbackExpanded());
  }

  togglePrepBreakdownExpanded(): void {
    this.prepBreakdownExpanded.set(!this.prepBreakdownExpanded());
  }

  togglePrepTargetSettingsExpanded(): void {
    this.prepTargetSettingsExpanded.set(!this.prepTargetSettingsExpanded());
  }

  coverageGapProgressLabel(gap: DashboardCoverageGap): string {
    return `${this.formatProgressCount(gap.solved)} / ${this.formatProgressCount(gap.target)} counted`;
  }

  questionImportanceLabel(question: { essentialRank?: number; importanceScore?: number }): string | null {
    if (question.essentialRank) return `Essential #${question.essentialRank}`;
    if (question.importanceScore) return `${question.importanceScore}/100 importance`;
    return null;
  }

  isPremiumCoverageQuestion(question: { access?: string }): boolean {
    return String(question.access || '').toLowerCase() === 'premium';
  }

  feedbackSignalMeta(signal: DashboardPrepFeedbackSignal): string {
    const failRuns = Number(signal.failRuns || 0);
    const pieces = [
      this.feedbackSourceLabel(signal.lang),
      `${this.formatPercentLabel(Number(signal.passRate || 0) * 100)} pass rate`,
      `${failRuns} failed ${failRuns === 1 ? 'run' : 'runs'}`,
    ].filter(Boolean);
    if (signal.accessible === false) pieces.push('Premium');
    if (signal.category) pieces.push(this.failureCategoryLabel(signal.category));
    return pieces.join(' · ');
  }

  questionFeedbackLabel(question: { feedback?: { status?: string; attempts?: number; passRate?: number } }): string | null {
    const feedback = question.feedback;
    if (!feedback) return null;
    const status = String(feedback.status || '');
    if (status === 'needs-review') return 'Needs review';
    if (status === 'passed-recently') return 'Passed recently';
    if (status === 'not-tried') return 'Not tried';
    return status ? this.failureCategoryLabel(status) : null;
  }

  questionFeedbackMeta(question: { feedback?: { attempts?: number; passRate?: number; category?: string; lang?: string } }): string | null {
    const feedback = question.feedback;
    if (!feedback || !feedback.attempts) return null;
    const parts = [
      this.feedbackSourceLabel(feedback.lang),
      `${feedback.attempts} recent ${feedback.attempts === 1 ? 'run' : 'runs'}`,
      `${this.formatPercentLabel(Number(feedback.passRate || 0) * 100)} pass rate`,
    ].filter(Boolean);
    if (feedback.category) parts.push(this.failureCategoryLabel(feedback.category));
    return parts.join(' · ');
  }

  componentProgressValue(component: DashboardReadinessComponent): number {
    return component.effectiveCurrent ?? component.current;
  }

  componentProgressLabel(component: DashboardReadinessComponent): string {
    return this.formatProgressCount(this.componentProgressValue(component));
  }

  hasEffectiveProgressCap(component: DashboardReadinessComponent): boolean {
    return component.effectiveCurrent !== undefined && component.effectiveCurrent !== component.current;
  }

  componentProgressDetail(component: DashboardReadinessComponent): string | null {
    if (!this.hasEffectiveProgressCap(component)) return null;
    return `${this.formatProgressCount(component.current)} solved · ${this.formatCountedProgress(component.effectiveCurrent)} counted`;
  }

  prepScoreReason(prep: DashboardPrepLoop | null | undefined): string | null {
    if (!prep || prep.readiness.score >= 40) return null;
    const emptyLabels = prep.readiness.components
      .filter((component) => component.current <= 0 && this.componentProgressValue(component) <= 0)
      .map((component) => this.emptyComponentLabel(component))
      .filter((label): label is string => Boolean(label));
    if (!emptyLabels.length) return null;
    return `Score is low because ${this.formatReadableList(emptyLabels)} ${emptyLabels.length === 1 ? 'is' : 'are'} empty.`;
  }

  prepFreshnessReason(prep: DashboardPrepLoop | null | undefined): string | null {
    if (!prep) return null;
    const staleComponents = prep.readiness.components.filter((component) => {
      const stale = Number(component.freshness?.stale || 0);
      return stale > 0 && component.current > this.componentProgressValue(component);
    });
    if (!staleComponents.length) return null;
    const hasPartiallyCountedEvidence = staleComponents.some((component) => this.componentProgressValue(component) > 0);
    return hasPartiallyCountedEvidence
      ? 'Older practice is partially counted. Refresh it to verify readiness.'
      : 'Refresh older practice to verify readiness.';
  }

  isConceptOnlyPrepGoal(prep: DashboardPrepLoop | null | undefined): boolean {
    const tech = prep?.goal?.tech;
    return tech === 'html' || tech === 'css';
  }

  formatPercentLabel(value: number | null | undefined): string {
    const numeric = Number(value ?? 0);
    if (!Number.isFinite(numeric) || numeric <= 0) return '0%';
    const rounded = Math.round(numeric * 100) / 100;
    if (Number.isInteger(rounded)) return `${rounded}%`;
    return `${rounded.toFixed(2).replace(/\.?0+$/, '')}%`;
  }

  private failureCategoryLabel(value: string): string {
    return String(value || 'unknown')
      .split(/[\s-_]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  private feedbackSourceLabel(value: string | null | undefined): string | null {
    const lang = String(value || '').toLowerCase();
    if (lang === 'js') return 'JS tests';
    if (lang === 'ts') return 'TS tests';
    if (lang === 'web') return 'DOM tests';
    if (lang === 'react') return 'React checks';
    if (lang === 'angular') return 'Angular checks';
    if (lang === 'vue') return 'Vue checks';
    return null;
  }

  private loadGamification(force = false, opts?: { preserveDailyCompleteFeedback?: boolean }): void {
    if (!this.authService.isLoggedIn()) return;
    this.gamificationLoading.set(true);
    this.gamificationError.set(null);
    const preserveDailyCompleteFeedback = opts?.preserveDailyCompleteFeedback === true;

    this.gamification
      .getDashboard({ force })
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (payload) => {
          this.gamificationLoading.set(false);
          this.gamificationState.set(payload);
          this.weeklyGoalEnabled.set(payload?.settings?.weeklyGoalEnabled ?? payload?.weeklyGoal?.enabled !== false);
          this.weeklyGoalTarget.set(payload?.settings?.weeklyGoalTarget || payload?.weeklyGoal?.target || 10);
          this.showStreakWidget.set(payload?.settings?.showStreakWidget !== false);
          this.dailyChallengeTech.set((payload?.settings?.dailyChallengeTech as DailyChallengeTech) || 'auto');
          this.syncPrepGoalFromPayload(payload);
          this.syncPrepCoverageFromPayload(payload);
          if (!preserveDailyCompleteFeedback) {
            this.dailyCompleteMessage.set(null);
            this.dailyCompleteError.set(null);
          }

          if (!this.dashboardTracked) {
            this.analytics.track('dashboard_viewed', {
              has_auth: true,
              has_daily: Boolean(payload?.dailyChallenge),
              mode: this.dashboardMode(),
            });
            this.dashboardTracked = true;
          }

          const dayKey = payload?.dailyChallenge?.dayKey || null;
          if (dayKey && this.lastDailyChallengeTrackedKey !== dayKey) {
            this.analytics.track('daily_challenge_viewed', {
              day_key: dayKey,
              question_id: payload?.dailyChallenge?.questionId,
              completed: payload?.dailyChallenge?.completed,
            });
            this.lastDailyChallengeTrackedKey = dayKey;
          }
        },
        error: () => {
          this.gamificationLoading.set(false);
          this.gamificationError.set('Unable to load dashboard practice widgets right now.');
        },
      });
  }

  private serializeRoute(route: string | any[]): string {
    return typeof route === 'string' ? route : route.join('/');
  }

  private syncPrepCoverageFromPayload(payload: DashboardGamificationResponse | null | undefined): void {
    const gaps = payload?.prepLoop?.coverageGaps ?? [];
    const selectedId = this.selectedPrepCoverageGapId();
    if (selectedId && !gaps.some((gap) => gap.id === selectedId)) {
      this.selectedPrepCoverageGapId.set(null);
    }
    if (gaps.length <= 3) this.prepCoverageExpanded.set(false);
    if (!(payload?.prepLoop?.feedback?.weakSignals?.length)) this.prepFeedbackExpanded.set(false);
  }

  private formatProgressCount(value: number | null | undefined): string {
    const numeric = Number(value ?? 0);
    if (!Number.isFinite(numeric)) return '0';
    return `${Math.round(numeric)}`;
  }

  private formatCountedProgress(value: number | null | undefined): string {
    const numeric = Number(value ?? 0);
    if (!Number.isFinite(numeric)) return '0';
    const rounded = Math.round(numeric);
    return Number.isInteger(numeric) ? `${rounded}` : `about ${rounded}`;
  }

  private prepGoalLevelLabel(level: DashboardPrepGoalLevel): string {
    return this.prepGoalLevelOptions.find((option) => option.value === level)?.label || 'Intermediate';
  }

  private emptyComponentLabel(component: DashboardReadinessComponent): string | null {
    switch (component.id) {
      case 'coding':
        return 'coding';
      case 'concepts':
        return 'concepts';
      case 'debug':
        return 'debug';
      case 'tradeoffs':
        return 'tradeoffs';
      case 'consistency':
        return 'weekly consistency';
      default:
        return null;
    }
  }

  private formatReadableList(items: string[]): string {
    if (items.length <= 1) return items[0] || '';
    if (items.length === 2) return `${items[0]} and ${items[1]}`;
    return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
  }

  private syncPrepGoalFromPayload(payload: DashboardGamificationResponse | null): void {
    const goal = payload?.prepLoop?.goal;
    if (!goal) return;
    const levelAllowed = this.prepGoalLevelOptions.some((option) => option.value === goal.level);
    this.prepGoalTech.set('javascript');
    if (levelAllowed) this.prepGoalLevel.set(goal.level);
  }
}
