import { seoContentDateModified } from '../../../core/utils/seo-content-date.util';
// coding-detail.component.ts
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router, RouterModule } from '@angular/router';
import { Subject, Subscription, filter, firstValueFrom, map, of, switchMap, takeUntil } from 'rxjs';

import type { FrameworkTest, Question, QuestionFaqItem, StructuredDescription } from '../../../core/models/question.model';
import type {
  PressureModeProgressState,
  PressureModeRound,
  PressureModeScenario,
} from '../../../core/models/pressure-mode.model';
import { publicEditorialAuthorSchema, publicEditorialEditorSchema } from '../../../core/content/public-editorial-facts';
import { PREMIUM_LOCK_EXPLAIN_SAMPLE } from '../../../core/content/premium-lock-sample';
import { premiumPreviewForQuestion } from '../../../core/content/premium-preview-catalog';
import { AccessLevel, isQuestionLockedForTier } from '../../../core/models/question.model';
import { checkSelectors, frameworkCheckCoverage } from '../../../core/utils/framework-check-coverage.util';
import { readDraftIndex } from '../../../core/utils/versioned-drafts.util';
import { BillingCheckoutService, type RegionalPricing } from '../../../core/services/billing-checkout.service';
import type { PlanId } from '../../../core/utils/payments-provider.util';
import { premiumPlanCents, premiumPriceLine } from '../../../core/utils/plan-price.util';
import { PRERENDER_PLAN_DETAILS } from '../../../generated/pricing-defaults';
import {
  buildLockedPreviewForCoding,
  CodingLockedPreviewQuestion,
  LockedPreviewData,
  RelatedCandidate,
  freeSiblingLink,
  normalizeEditorialPlainText,
} from '../../../core/utils/locked-preview.util';
import {
  isContentAccessibleForFree,
  robotsForContentAccess,
} from '../../../core/utils/content-access-policy.util';
import { CompanyPlanReturnLink, planReturnLink, companyReturnLink } from '../../../core/utils/company-plan-return.util';
import { CodeStorageService } from '../../../core/services/code-storage.service';
import { QuestionService } from '../../../core/services/question.service';
import { MonacoEditorComponent } from '../../../monaco-editor.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { GithubStarCtaComponent } from '../../../shared/components/github-star-cta/github-star-cta.component';
import { publicQuestionHref } from '../../../core/utils/public-question-link.util';
import { practiceProgressText } from '../../../core/utils/practice-session.util';
import { splitterKeyRatio } from '../../../core/utils/splitter-keys.util';
import { sanitizeRedirectTarget } from '../../../core/utils/redirect.util';
import { CompanyStripComponent, type CompanyStripMode } from '../../../shared/components/company-strip/company-strip.component';
import { PremiumTaskCardComponent, type PremiumTaskCardPlans } from '../../../shared/components/premium-task-card/premium-task-card.component';
import { EditorialBylineComponent } from '../../../shared/components/editorial-byline/editorial-byline.component';
import type { TaskEvidence } from '../../../core/models/task-evidence.model';
import { TaskEvidenceService } from '../../../core/services/task-evidence.service';
import { checkNames } from '../../../core/utils/check-names.util';
import { numberWord } from '../../../core/utils/task-evidence.util';
import { buildQuestionSourceCitations } from '../../../core/utils/question-source-citations';
import { ConsoleEntry, ConsoleLoggerComponent, TestResult } from '../console-logger/console-logger.component';

import type { Tech } from '../../../core/models/user.model';
import { ActivityService } from '../../../core/services/activity.service';
import { AuthService, type User } from '../../../core/services/auth.service';
import { BugReportService } from '../../../core/services/bug-report.service';
import { DailyService } from '../../../core/services/daily.service';
import { QuestionDetailResolved, SolutionSnapshot } from '../../../core/resolvers/question-detail.resolver';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { LifecycleMilestoneId, LifecyclePromptService } from '../../../core/services/lifecycle-prompt.service';
import { SEO_SUPPRESS_TOKEN } from '../../../core/services/seo-context';
import { SeoService } from '../../../core/services/seo.service';
import { UserProgressService } from '../../../core/services/user-progress.service';
import { writeHtmlToIframe } from '../../../core/utils/iframe-preview.util';
import { isProActive } from '../../../core/utils/entitlements.util';
import {
  frameworkFromTech,
  freeChallengeForFramework,
  frameworkLabel,
  preferredFramework,
  timelineLabel,
} from '../../../core/utils/onboarding-personalization.util';
import { fetchSdkAsset, resolveSolutionFiles } from '../../../core/utils/solution-asset.util';
import { listQuestionFailureHints } from '../../../core/utils/failure-explain-rules';
import type { FailureHint } from '../../../core/models/editor-assist.model';
import { PreviewBuilderService } from '../../../core/services/preview-builder.service';
import { PressureModeProgressService } from '../../../core/services/pressure-mode-progress.service';
import { GuestSaveService } from '../../../core/services/guest-save.service';
import { PressureModeService } from '../../../core/services/pressure-mode.service';
import { ReviewModeService } from '../../../core/services/review-mode.service';
import type { ReviewModePhase, ReviewModeScenario, ReviewModeTech } from '../../../core/models/review-mode.model';
import { ReviewModePanelComponent, readReviewDraft } from '../review-mode/review-mode-panel.component';
import { RehearsalService } from '../../../core/services/rehearsal.service';
import type { RehearsalDefinition, RehearsalPhase } from '../../../core/models/rehearsal.model';
import { RehearsalPanelComponent, formatRehearsalClock, rehearsalHeading, rehearsalPhoneNote } from '../rehearsal/rehearsal-panel.component';
import { RehearsalOffersComponent } from '../rehearsal/rehearsal-offers.component';
import {
  AuthPromptContext,
  LoginRequiredDialogComponent,
} from '../../../shared/components/login-required-dialog/login-required-dialog.component';
import { FaButtonComponent } from '../../../shared/ui/button/fa-button.component';
import { FaDialogComponent } from '../../../shared/ui/dialog/fa-dialog.component';
import { FaGlyphComponent } from '../../../shared/ui/icon/fa-glyph.component';
import { CodingPostPassComponent, type PostPassCard, type PostPassReward } from './coding-post-pass/coding-post-pass.component';
import { InlineCodeComponent, stripInlineMarkup } from '../../../shared/ui/inline-code/inline-code.component';
import { StripInlineMarkupPipe } from '../../../shared/ui/inline-code/strip-inline-markup.pipe';
import { SafeHtmlPipe } from '../../../core/pipes/safe-html.pipe';
import { CodingFrameworkPanelComponent, FrameworkCheckRunEvent } from './coding-framework-panel/coding-framework-panel';
import { CodingJsPanelComponent, JsLang, JsTestSuite } from './coding-js-panel/coding-js-panel.component';
import { CodingWebPanelComponent } from './coding-web-panel/coding-web-panel.component';

type CourseNavState =
  | {
    breadcrumb?: { to: any[]; label: string };
    prev?: { to: any[]; label: string } | null;
    next?: { to: any[]; label: string } | null;
  }
  | null;

type Kind = 'coding' | 'debug';
type ChallengeWorkspaceType =
  | 'js_tests'
  | 'framework_checks'
  | 'framework_manual'
  | 'web_manual'
  | 'pressure_checks';
type ChallengeAccessState = 'available' | 'premium_locked' | 'mobile_blocked';
type ChallengeActionType = 'run_tests' | 'run_checks' | 'mark_complete';
type ChallengeOutcome = 'passed' | 'failed' | 'manual';
type ChallengeAuthState = 'guest' | 'free' | 'premium';
/** `access`: carried from the list, so Next can step over a Premium task in another tech's bank. */
type PracticeItem = { tech: Tech; kind: Kind | 'trivia'; id: string; access?: AccessLevel };
/** A list the task was opened from; `label` names the part of a plan it covers ("Day 1"). */
type PracticeSession = { items: PracticeItem[]; index: number; label?: string | null } | null;

type TreeNode =
  | { type: 'dir'; name: string; path: string; children: TreeNode[] }
  | { type: 'file'; name: string; path: string; crumb?: string };

// --- Solution (structured) ---
type FAApproach = {
  title: string;
  prose?: string;
  codeJs?: string;
  codeTs?: string;
  codeHtml?: string;
  codeCss?: string;
  decisionGraphAsset?: string;
  decisionGraphKey?: string;
};

type FAFollowUpRef = string | { id: string };
type FARelatedLink = { title: string; route: any[]; label?: string; id?: string };

type FASolutionBlock = {
  overview?: string;
  approaches?: FAApproach[];
  notes?: { pitfalls?: string[]; edgeCases?: string[]; techniques?: string[] };
  followUp?: string[];
  followUpQuestions?: FAFollowUpRef[];
  relatedLinks?: FARelatedLink[];
  curatedNextStepsOnly?: boolean;
  resources?: { title: string; url: string }[];
  explanation?: string;
  codeJs?: string;
  codeTs?: string;
};

/** `locked`: Premium for this visitor, so the link opens a lock page rather than the task. */
type FollowUpItem = { id: string; title: string; difficulty: string; to: any[]; label?: string; locked?: boolean };
type LockedPath = {
  id: string;
  label: string;
  route: any[];
  queryParams?: Record<string, string>;
};

/** Where on a lock page a Premium call to action was taken: the task card, the editor lock, the footer or the company strip. */
type LockedCtaPlacement = 'card' | 'overlay' | 'footer' | 'strip';
/** coding_companies: the company evidence on a task the visitor can open, whose other companies are Premium. */
type PremiumGateContext = 'coding_locked' | 'coding_rehearsal' | 'coding_companies';

const LOCKED_TECH_LABELS: Record<string, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  react: 'React',
  angular: 'Angular',
  vue: 'Vue',
  css: 'CSS',
  html: 'HTML',
};
/** From this width the lock page shows the workspace skeleton beside the description; the CSS grid agrees. */
const LOCKED_TWO_PANE_MIN_WIDTH = 1024;
/** Paywall markup for a Premium task page: its locked parts are the elements under .premium-locked. */
const PREMIUM_LOCKED_PART = { '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.premium-locked' };
const capitalizeWord = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const SEO_TITLE_MAX_LEN = 80;
const SEO_DESCRIPTION_MAX_LEN = 240;

@Component({
    selector: 'app-coding-detail',
    imports: [
        CommonModule, RouterModule,
        MonacoEditorComponent, ConsoleLoggerComponent, FooterComponent, GithubStarCtaComponent,
        CodingJsPanelComponent, CodingWebPanelComponent, CodingFrameworkPanelComponent,
        CompanyStripComponent,
        PremiumTaskCardComponent,
        EditorialBylineComponent,
        LoginRequiredDialogComponent,
        ReviewModePanelComponent,
        RehearsalPanelComponent,
        RehearsalOffersComponent,
        FaButtonComponent,
        FaDialogComponent,
        FaGlyphComponent,
        CodingPostPassComponent,
        InlineCodeComponent,
        StripInlineMarkupPipe,
        SafeHtmlPipe,
    ],
    templateUrl: './coding-detail.component.html',
    styleUrls: ['./coding-detail.component.css']
})
export class CodingDetailComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @Input() questionId: string | null = null;
  @Input() questionTech: Tech = 'javascript';
  @Input() demoMode = false;
  @Input() liteMode = false;
  @Input() storageKeyOverride: string | null = null;
  @Input() hideRestoreBanner = false;
  @Input() hideFooterBar = false;
  @Input() footerLinkLabel = 'Open in full workspace';
  @Input() footerLinkTo: any[] | string | null = null;
  @Input() disablePersistence = false;
  private readonly suppressSeo = inject(SEO_SUPPRESS_TOKEN);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly previewBuilder = inject(PreviewBuilderService);
  private readonly billingCheckout = inject(BillingCheckoutService);
  /** Premium's price on a lock page: the prerendered list price, then the visitor's regional one. */
  private readonly lockedPlanDetails = signal<Partial<Record<PlanId, { amountCents?: number }>>>(PRERENDER_PLAN_DETAILS);
  private readonly lockedRegionalPricing = signal<RegionalPricing | null>(null);
  private lockedPricingRequested = false;
  lockedPriceLine = computed(() => premiumPriceLine(this.lockedPlanDetails(), this.lockedRegionalPricing()));
  /** The longer plans' prices for the lock card, from the same figures as the price line. */
  lockedPlanPrices = computed<PremiumTaskCardPlans>(() => ({
    quarterly: premiumPlanCents(this.lockedPlanDetails(), this.lockedRegionalPricing(), 'quarterly'),
    annual: premiumPlanCents(this.lockedPlanDetails(), this.lockedRegionalPricing(), 'annual'),
  }));
  private readonly taskEvidence = inject(TaskEvidenceService);
  /** The companies behind a task: undefined while the record is on its way, null when no company tags it. */
  lockedEvidence = signal<TaskEvidence | null | undefined>(undefined);
  private lockedEvidenceSub?: Subscription;
  lockedStripExpanded = signal(false);
  /**
   * A task the reader can open shows its companies as the lock page does: a visitor sees the first company open and
   * the rest under the Premium lock, a Premium member sees them all. The server renders the visitor's view, so a
   * member's view arrives after hydration and the two trees never have to match.
   */
  companyStripMode = computed<CompanyStripMode>(() =>
    this.browserViewReady() && isProActive(this.auth.user()) ? 'member' : 'visitor');

  private lockedViewTrackedId: string | null = null;
  private readonly analytics = inject(AnalyticsService);

  tech!: Tech;
  kind: Kind = 'coding';
  question = signal<Question | null>(null);
  questionHeading = computed(() => {
    const q = this.question();
    return String(q?.seo?.h1 || q?.title || '').trim();
  });
  loadState = signal<'loading' | 'loaded' | 'notFound'>('loading');
  private dataLoaded = false;
  private loadQuestionSeq = 0;
  liteEditors = signal(false);
  litePreloadActive = signal(false);
  private liteUpgradeScheduled = false;
  private liteUpgradeTimer?: number;
  private liteReadyPollTimer?: number;
  private liteReadyAttempts = 0;
  private readonly MOBILE_WORKSPACE_BREAKPOINT = 768;
  private readonly COMPACT_WORKSPACE_BREAKPOINT = 980;
  isPhoneViewport = signal(false);
  isCompactWorkspace = signal(false);
  showMobileDesktopGuard = computed(
    () => this.isPhoneViewport() && !this.demoMode && !this.liteMode
  );
  readonly browserViewReady = signal(false);
  readonly workspaceAvailable = computed(
    () => (this.browserViewReady() || this.demoMode || this.liteMode) && !this.showMobileDesktopGuard()
  );

  // JS/TS editor + tests
  editorContent = signal<string>('');
  testCode = signal<string>('');
  frameworkEntryFile = '';

  private openDirs = signal<Set<string>>(new Set());

  // UI state
  topTab = signal<'code' | 'tests' | 'html' | 'css'>('code');
  activePanel = signal<number>(0);
  subTab = signal<'code' | 'tests' | 'console'>('tests');
  editorRatio = signal(0.6);
  horizontalRatio = signal(0.3);

  similarOpen = signal(true);

  currentJsLang = signal<'js' | 'ts'>('js');

  // Collapsible left column
  private readonly COLLAPSED_PX = 48;
  descCollapsed = signal(false);
  /** This task had been opened in this browser before the current visit (see collapsedByDefault). */
  private openedBefore = false;
  descriptionCollapsed = computed(() => this.descCollapsed() && !this.showMobileDesktopGuard());
  private lastAsideRatio = 0.3;
  asideFlex = computed(() => {
    if (this.showMobileDesktopGuard()) return '1 1 auto';
    if (this.descriptionCollapsed()) return `0 0 ${this.COLLAPSED_PX}px`;
    const ratio = this.isCompactWorkspace()
      ? this.compactAsideRatio(this.horizontalRatio())
      : this.horizontalRatio();
    return `0 0 ${ratio * 100}%`;
  });

  // Context flags + course bits
  isCourseContext = signal(false);
  copiedExamples = signal(false);
  isDraggingHorizontal = signal(false);
  isDraggingAside = signal(false);

  courseIdFromState: string | null = null;
  courseOutline: Array<{ id: string; title: string; lessons: any[] }> | null = null;
  leftDrawerLabel: string | null = null;
  currentCourseLessonId: string | null = null;

  editorMonacoOptions = {
    fontSize: 12,
    lineHeight: 18,
    minimap: { enabled: false },
    tabSize: 2,
    insertSpaces: true,          // ✅ force spaces
    detectIndentation: false,    // ✅ don't auto-guess
    wordWrap: 'on' as const,
    wordWrapColumn: 100,
    scrollBeyondLastColumn: 2,
    automaticLayout: true,
  };

  examplesMonacoOptions = {
    readOnly: true,
    fontSize: 12,
    lineHeight: 18,
    minimap: { enabled: false },
    lineNumbers: 'on' as const,
    folding: false,
    renderLineHighlight: 'none' as const,
    scrollBeyondLastLine: false,
    overviewRulerLanes: 0,
    scrollbar: {
      vertical: 'hidden' as const,
      horizontal: 'hidden' as const,
      useShadows: false,
      verticalScrollbarSize: 0,
      horizontalScrollbarSize: 0,
      alwaysConsumeMouseWheel: false,
    },
    tabSize: 2,
    insertSpaces: true,          // ✅ force spaces
    detectIndentation: false,    // ✅ don't auto-guess
    wordWrap: 'on' as const,
    automaticLayout: true,
  };

  // loading / reset / banner
  resetting = signal(false);
  showEditor = signal(true);

  private previewObjectUrl: string | null = null;
  private destroy$ = new Subject<void>();
  private lastPreviewHtml: string | null = null;
  private routeParamSub?: Subscription;
  private routeDataSub?: Subscription;

  /** The bank in practice order. Only the opened question is complete; the others carry what a list shows. */
  allQuestions: Question[] = [];
  currentIndex = 0;

  // Results + console
  testResults = signal<TestResult[]>([]);
  consoleEntries = signal<ConsoleEntry[]>([]);
  hasRunTests = false;

  // Course breadcrumb + nav
  courseNav = signal<CourseNavState>(null);
  returnLabel = signal<string | null>(null);
  private returnTo: any[] | null = null;      // old array-based navigation
  private returnToUrl: string | null = null;  // 🔹 new: full URL for global/company lists
  planReturn = signal<CompanyPlanReturnLink | null>(null);
  /** The way back from the locked view, which has no footer: the company plan or guide the task was opened from. */
  lockedReturn = signal<CompanyPlanReturnLink | null>(null);


  copiedIdx: number | null = null;
  private copyTimer?: any;
  private challengeSource = 'direct';
  private lastTrackedChallengeOpenKey: string | null = null;
  private challengeAttemptNumber = 0;
  /** Bumped per JS run, so a run that a newer one replaced reports no result. */
  private jsRunSequence = 0;
  private solutionViewedTracked = false;
  quickWinActive = signal(false);
  quickWinEngaged = signal(false);
  quickWinCompleted = signal(false);
  quickWinShowCompact = computed(() => this.quickWinActive() && !this.quickWinEngaged());
  quickWinShowExpanded = computed(
    () => this.quickWinActive() && this.quickWinEngaged() && !this.quickWinNextDismissed(),
  );
  private quickWinStartedTracked = false;
  private quickWinCompletedTracked = false;
  private quickWinQuestionId: string | null = null;
  quickWinNextDismissed = signal(false);
  private prepAnalyticsSessionId = 'ssr';
  private readonly prepAnalyticsSessionKey = 'fa:prep:session-id:v1';
  private readonly quickWinNextDismissedKey = 'fa:coding:quick-win-next-dismissed:v1';

  // Interview Pressure Mode
  pressureRequested = signal(false);
  pressureLoading = signal(false);
  pressureScenario = signal<PressureModeScenario | null>(null);
  pressureRoundIndex = signal(0);
  pressureClearedRounds = signal(0);
  pressureCompleted = signal(false);
  pressureCompletionError = signal<string | null>(null);
  pressureSolutionFilesMap = signal<Record<string, string>>({});
  pressureSolutionOpenPath = signal('');
  pressureActive = computed(() => this.pressureRequested() && !!this.pressureScenario());
  pressureSupported = computed(() => {
    const q = this.question();
    return !this.demoMode
      && this.kind === 'coding'
      && this.isFrameworkTech()
      && typeof q?.pressureModeAsset === 'string'
      && q.pressureModeAsset.trim().length > 0;
  });
  pressureAccessLabel = computed(() => this.question()?.access === 'free' ? 'Free' : 'Premium');
  pressureRounds = computed(() => this.pressureScenario()?.rounds || []);
  pressureCurrentRound = computed<PressureModeRound | null>(() => {
    const rounds = this.pressureRounds();
    return rounds[this.pressureRoundIndex()] || null;
  });
  pressureFrameworkTests = computed<FrameworkTest[]>(() =>
    this.pressureRounds()
      .slice(0, this.pressureRoundIndex() + 1)
      .flatMap((round) => round.frameworkTests)
      .slice(0, 6)
  );
  pressureReadyForNextRound = computed(() =>
    this.pressureActive()
    && !this.pressureCompleted()
    && this.pressureRoundIndex() < this.pressureRounds().length - 1
    && this.pressureClearedRounds() > this.pressureRoundIndex()
  );
  frameworkWorkspaceReady = computed(() => {
    const q = this.question();
    if (!this.isFrameworkTech() || !this.pressureRequested()) return true;
    if (!q?.pressureModeAsset) return true;
    return !this.pressureLoading() && this.pressureActive();
  });
  private pressureModeLoadSeq = 0;
  private pressureStartedAt = Date.now();
  /** The countdown from the scenario's minutes: its deadline while the rounds run in the browser, else null. */
  private readonly pressureDeadline = signal<number | null>(null);
  private readonly pressureNow = signal(Date.now());
  private pressureTicker: ReturnType<typeof setInterval> | null = null;
  private readonly pressureRemainingMs = computed(() => {
    const deadline = this.pressureDeadline();
    return deadline === null ? null : Math.max(0, deadline - this.pressureNow());
  });
  /** At zero the rounds stay open: the clock says the time is over, and nothing locks. */
  pressureTimeUp = computed(() => this.pressureRemainingMs() === 0);
  pressureClockLabel = computed(() => {
    const remaining = this.pressureRemainingMs();
    if (remaining === null) return null;
    return remaining > 0 ? `${formatRehearsalClock(remaining)} left` : "Time's up";
  });
  private pressureStartTrackedKey: string | null = null;
  private pressurePreviousCollapsed: boolean | null = null;
  private pressurePreviousAsideRatio: number | null = null;
  private pendingPressureExitReason: 'button' | 'navigation' | null = null;

  // Merge request review: the task opens as a change to review in writing, then to fix in the workspace.
  private readonly reviewModes = inject(ReviewModeService);
  reviewScenario = signal<ReviewModeScenario | null>(null);
  reviewOpen = signal(false);
  reviewSupported = computed(() => {
    const q = this.question();
    if (typeof q?.reviewModeAsset !== 'string' || !q.reviewModeAsset.trim()) return false;
    // A merge request review opens on a framework coding task; a find case opens on a plain JavaScript task too.
    return this.isFrameworkTech() ? this.kind === 'coding' : this.tech === 'javascript';
  });
  /** The step the review is on, as its panel reports it; a find case keeps the workspace read-only on the first. */
  reviewPhase = signal<ReviewModePhase>('review');
  /** A find case is open: it keeps its own clock, so timed practice is not offered beside it. */
  findCaseOpen = computed(() => this.reviewOpen() && this.reviewScenario()?.format === 'find');
  /** A find case asks for the bug without running the code, so the workspace and the solution wait for the comparison. */
  findLocked = computed(() => this.findCaseOpen() && this.reviewPhase() === 'review');
  /** While the case is read, its tests would name the bugs, so the workspace waits behind a note; the code is in the case. */
  findConcealedNote = computed(() => (this.findLocked() ? 'Read the code in the case. The workspace and its tests open after you compare with the sample answer.' : null));
  /** A merge request or an assistant's changes are judged in writing first: the workspace and its checks open after it. */
  reviewWritingLocked = computed(() => this.reviewOpen() && !this.findCaseOpen() && this.reviewPhase() === 'review');
  /** The workspace is read-only for a step of a mode, with the reason its pill shows. */
  workspaceLockLabel = computed(() => {
    if (this.findLocked()) return 'Find the bug first: the code runs after the comparison';
    if (this.reviewWritingLocked()) {
      return this.reviewScenario()?.format === 'changes'
        ? 'Judge the changes first'
        : 'Write the review first: fixes and checks open after it';
    }
    return this.rehearsalLockedLabel();
  });
  private reviewLoadSeq = 0;
  private reviewPreviousAsideRatio: number | null = null;

  // Timed rehearsal: the tasks of one round on one clock, each on its own page (see rehearsal.service.ts).
  readonly rehearsals = inject(RehearsalService);
  rehearsalOffers = signal<RehearsalDefinition[]>([]);
  rehearsalPhase = computed<RehearsalPhase | null>(() => {
    const q = this.question();
    // Pressure Mode owns a React task's page while it runs; the rehearsal's clock keeps going and its panel comes back.
    return q && this.rehearsals.includes(q.id) && !this.pressureActive() ? this.rehearsals.phase() : null;
  });
  rehearsalClockLabel = computed(() =>
    this.rehearsalPhase() === 'active' ? `${formatRehearsalClock(this.rehearsals.remainingMs())} left` : null
  );
  /**
   * A running rehearsal keeps its task as the round would: nothing beside the problem teaches its method, and the
   * footer leads to no other practice. Only once the browser view is ready, as the panel itself, so hydration matches
   * the server.
   */
  rehearsalRunning = computed(() => this.workspaceAvailable() && this.rehearsalPhase() === 'active');
  /**
   * The rehearsal's questions are on screen, in the panel: the problem waits behind them, as it does in the round,
   * so its description and code are out of sight and its editor read-only.
   */
  rehearsalAnswering = computed(() => this.rehearsalRunning() && this.rehearsals.answering());
  /** The rehearsal keeps the task read-only: its questions are on screen, or its review is. */
  rehearsalLocked = computed(() => this.rehearsalPhase() === 'review' || this.rehearsalAnswering());
  rehearsalLockedLabel = computed(() => (this.rehearsalAnswering() ? `${this.rehearsalClockLabel()}: questions first` : null));
  rehearsalConcealedNote = computed(() => (this.rehearsalAnswering() ? 'The problems open after the questions.' : null));
  rehearsalPhoneNote = computed(() => (this.showMobileDesktopGuard() ? rehearsalPhoneNote(this.rehearsalOffers()) : null));
  readonly rehearsalHeading = rehearsalHeading;

  /** The panels that keep a rehearsal's clock and record its runs serve plain JavaScript tasks and React tasks. */
  rehearsalSupported(): boolean {
    return this.tech === 'javascript' || this.tech === 'react';
  }
  rehearsalAccess = computed<'pending' | 'premium' | 'locked'>(() => {
    if (this.auth.authUiState() === 'pending') return 'pending';
    return isProActive(this.auth.user()) ? 'premium' : 'locked';
  });
  /** A rehearsal running on other tasks, which starting one here would end. */
  otherRehearsalTitle = computed(() => {
    const session = this.rehearsals.session();
    return session && this.rehearsals.phase() === 'active' && !this.rehearsalPhase() ? session.definition.title : null;
  });
  /** While a rehearsal runs or is reviewed, its tasks open on drafts of their own, from the starter code. */
  jsStorageKey = computed(() => {
    const q = this.question();
    if (this.rehearsalPhase()) return this.rehearsals.draftKey(q?.id);
    return this.storageKeyOverride || (this.demoMode ? this.demoStorageKey(q?.id) : null);
  });
  /** The workspace's timed practice, read from its panel so the Solution tab can close while it runs. */
  private readonly jsPanelQuery = viewChild(CodingJsPanelComponent);
  private readonly frameworkPanelQuery = viewChild(CodingFrameworkPanelComponent);
  timedPracticeActive = computed(() =>
    (this.jsPanelQuery()?.interviewModeEnabled() ?? false)
    || (this.frameworkPanelQuery()?.timedPractice.active() ?? false));
  /** Why the Solution tab is closed right now, as its label says it; null while it is open. */
  solutionLockReason = computed<string | null>(() => {
    if (this.pressureActive() && !this.pressureCompleted()) return 'Solution locked until all rounds pass';
    if (this.rehearsalPhase() === 'active') return 'Solution locked until the rehearsal ends';
    if (this.findLocked()) return 'Solution locked until you compare';
    // A merge request's fixes would be the solution's: it opens with the sample review.
    if (this.reviewOpen() && !this.findCaseOpen() && this.reviewPhase() !== 'compare') {
      return 'Solution locked until you compare with the sample review';
    }
    if (this.timedPracticeActive()) return 'Solution locked until timed practice ends';
    return null;
  });
  solutionLocked = computed(() => this.solutionLockReason() !== null);
  private rehearsalLoadSeq = 0;

  // Practice session
  private practice: PracticeSession = null;

  // Solution warning
  showSolutionWarning = signal(false);
  private readonly SOLUTION_WARN_SKIP_KEY = 'fa:coding:skipSolutionWarning';

  // Solved persistence
  solved = signal(false);
  locked = computed(() => {
    const q = this.question();
    const user = this.auth.user();
    return q ? isQuestionLockedForTier(q, user) : false;
  });
  lockedTitle = computed(() => this.questionHeading() || 'Premium question');
  lockedSummary = computed(() => {
    const q = this.question();
    if (!q) return '';
    const raw = this.descriptionText();
    const fallback = this.questionDescription(q);
    const normalized = this.normalizePreviewText(raw || fallback);
    return this.trimWords(normalized, 45);
  });
  lockedBullets = computed(() => {
    const requirements = this.descSpecs()?.requirements ?? [];
    return requirements
      .filter((item): item is string => Boolean(item))
      .map((item) => this.trimWords(this.normalizePreviewText(item), 12))
      .filter((item) => item.length > 0)
      .slice(0, 2);
  });
  lockedPreview = computed<LockedPreviewData | null>(() => {
    const q = this.question();
    if (!q) return null;
    const publicQuestion: CodingLockedPreviewQuestion = {
      id: q.id,
      title: q.title,
      description: q.description,
      tags: q.tags,
      difficulty: q.difficulty,
      premiumPreview: q.premiumPreview ?? premiumPreviewForQuestion(this.tech, 'coding', q.id),
      starterCode: q.starterCode,
      code: q.code,
      starterCodeTs: (q as Question & { starterCodeTs?: string }).starterCodeTs,
      pressureModeAsset: q.pressureModeAsset,
      reviewModeAsset: q.reviewModeAsset,
      reviewModeFormat: q.reviewModeFormat,
      previewSample: q.previewSample,
      // The unlock line promises only the checks the task has; the preview gets the coverage, never the checks.
      checkCoverage: this.isFrameworkTech() ? frameworkCheckCoverage(q) : undefined,
    };
    return buildLockedPreviewForCoding(publicQuestion, {
      candidates: this.relatedCandidates(),
      tech: this.tech,
      kind: 'coding',
    });
  });

  /** The public facts of every task in this bank, for related links; never a solution or a check. */
  private relatedCandidates(): RelatedCandidate[] {
    return this.allQuestions.map((candidate) => ({
      id: candidate.id,
      title: candidate.title,
      access: candidate.access,
      technology: candidate.technology,
      type: candidate.type,
      tags: candidate.tags,
      importance: candidate.importance,
    }));
  }

  /** Every check's name, from the task itself; the first is shown in clear, the rest blurred. */
  lockedChecks = computed(() => checkNames(this.question()));
  /** Approach titles come from the generated record: a locked task's solution block is never read on its page. */
  lockedApproaches = computed(() => this.lockedEvidence()?.approaches ?? []);
  lockedFollowUp = computed(() => this.lockedEvidence()?.companies[0]?.followUp?.title ?? null);
  /** The authored Premium summary, else the task's own first words: the task's shape, never its solution. */
  lockedSummaryText = computed(() => {
    const q = this.question();
    if (!q) return '';
    const preview = q.premiumPreview ?? premiumPreviewForQuestion(this.tech, 'coding', q.id);
    return normalizeEditorialPlainText(preview?.summary ?? '') || this.lockedSummary();
  });
  /** "Intermediate · 5 checks · JavaScript": the facts a task page shows before its description. */
  lockedFacts = computed(() => {
    const q = this.question();
    const count = this.lockedChecks().length;
    return [
      q?.difficulty ? capitalizeWord(q.difficulty) : '',
      count ? `${count} ${count === 1 ? 'check' : 'checks'}` : '',
      this.lockedTechLabel(),
    ].filter(Boolean);
  });
  /** The first free related task: the way out for a reader who is not buying today. */
  freeSibling = computed(() => {
    const q = this.question();
    return q ? freeSiblingLink(this.relatedCandidates(), q.tags ?? [], this.tech, q.id) : null;
  });
  /** Under the results frame: how many checks there are and what a red one says. */
  lockedResultsLine = computed(() => {
    const count = this.lockedChecks().length;
    const explain = this.hasExplainFailure()
      ? 'A failing check comes with Explain failure: why it failed and what to change.'
      : 'A failing check says what failed.';
    if (!count) return explain;
    if (count === 1) return `One check, shown above. ${explain}`;
    return `${capitalizeWord(numberWord(count))} checks, one shown. ${explain}`;
  });
  lockedOverlayLine = computed(() => {
    const count = this.lockedChecks().length;
    const red = this.hasExplainFailure() ? 'a red one explains itself' : 'a red one says what failed';
    if (!count) return `Your code runs against the checks; ${red}.`;
    return `Your code runs against the ${count === 1 ? 'check' : `${numberWord(count)} checks`}; ${red}.`;
  });

  // ✅ UI solved: only true when authenticated
  uiSolved = computed(() => this.auth.isLoggedIn() && this.solved());

  /** How much of this framework or HTML/CSS task its checks cover; only 'full' marks it solved on a passing run. */
  checkCoverage = computed(() => (this.isFrameworkTech() || this.isWebTech() ? frameworkCheckCoverage(this.question()) : 'none'));
  /** A smoke check passed on the code as it stands, so the footer offers to mark the task solved. */
  smokeChecksPassed = signal(false);
  /** What the checks find elements by, shown with the task so the markup can match them. */
  checkSelectorList = computed(() => (
    this.isFrameworkTech() || this.isWebTech() ? checkSelectors(this.question()?.frameworkTests) : []
  ));
  pressureRoundSelectors = computed(() => checkSelectors(this.pressureCurrentRound()?.frameworkTests));
  /** The requirements as the description shows them, for the list beside a passed smoke check. */
  smokeRequirements = computed(() => (this.descSpecs()?.requirements ?? []).map((item) => this.displayText(item)));

  descSpecs = computed(() => {
    const q = this.question();
    if (!q || !q.description || typeof q.description !== 'object') return null;

    const d = q.description as any;
    const specs = d.specs || null;

    if (!specs) return null;

    return {
      practice: specs.practice as string[] | undefined,
      requirements: specs.requirements as string[] | undefined,
      acceptanceCriteria: specs.acceptanceCriteria as string[] | undefined,
      expectedBehaviorIntro: specs.expectedBehaviorIntro as string | undefined,
      expectedBehavior: specs.expectedBehavior as string[] | undefined,
      implementationNotes: specs.implementationNotes as string[] | undefined,
      commonMistakes: specs.commonMistakes as string[] | undefined,
      interviewExplanation: specs.interviewExplanation as string | undefined,
      testingChecklist: specs.testingChecklist as string[] | undefined,
      techFocus: specs.techFocus as string[] | undefined,
      faq: specs.faq as QuestionFaqItem[] | undefined,
    };
  });

  // --- Solution files (read-only, GreatFrontEnd-style) ---
  solutionFilesMap = signal<Record<string, string>>({});
  solutionOpenPath = signal<string>('');
  private loadedSolutionAssetKey: string | null = null;
  private readonly solutionAssetLoads = new Map<string, Promise<void>>();
  activeSolutionFilesMap = computed(() =>
    this.pressureActive() && this.pressureCompleted()
      ? this.pressureSolutionFilesMap()
      : this.pressureRequested()
        ? {}
        : this.solutionFilesMap()
  );

  // sorted list of solution file paths
  solutionFileList = computed(() => {
    const files = this.activeSolutionFilesMap();
    return Object.keys(files).sort((a, b) => {
      const da = a.split('/').length, db = b.split('/').length;
      if (da !== db) return da - db;
      return a.localeCompare(b);
    });
  });

  solutionCurrentPath = computed(() => {
    const list = this.solutionFileList();
    if (!list.length) return '';
    const preferred = this.pressureActive() && this.pressureCompleted()
      ? this.pressureSolutionOpenPath()
      : this.solutionOpenPath();
    return preferred && list.includes(preferred) ? preferred : list[0];
  });

  solutionCurrentFileLabel = computed(() => this.solutionShortName(this.solutionCurrentPath()));

  copiedSolutionFile = signal(false);
  private previousBodyOverflow: string | null = null;
  private workspaceEpoch = 0;

  @ViewChild('splitContainer', { read: ElementRef }) splitContainer?: ElementRef<HTMLDivElement>;
  @ViewChild('codingLayout', { read: ElementRef }) codingLayout?: ElementRef<HTMLDivElement>;
  @ViewChild('descriptionScroll', { read: ElementRef }) descriptionScroll?: ElementRef<HTMLDivElement>;
  @ViewChild('previewFrame', { read: ElementRef }) previewFrame?: ElementRef<HTMLIFrameElement>;
  @ViewChild('previewSplit', { read: ElementRef }) previewSplit?: ElementRef<HTMLDivElement>;
  @ViewChild('jsPanel') jsPanel?: CodingJsPanelComponent;
  @ViewChild('webPanel') webPanel?: CodingWebPanelComponent;
  @ViewChild('frameworkPanel') frameworkPanel?: CodingFrameworkPanelComponent;

  // drag state
  private dragging = false;
  private startY = 0;
  private startRatio = 0;
  private asideDragAxis: 'x' | 'y' = 'x';
  private asideDragStart = 0;
  private startAsideRatio = 0;
  private sessionStart = Date.now();
  private recorded = false;

  // Preview dialog (Angular)
  previewVisible = false;
  previewOnlyUrl: SafeResourceUrl | null = null;
  previewOnlyLoading = signal(false);
  private previewCloseTimer?: ReturnType<typeof setTimeout>;
  loginPromptOpen = false;
  onboardingPromptOpen = false;
  /**
   * After a pass the results say what comes next, under the work instead of a dialog over it: a guest is asked to save
   * the result, an account without a plan is offered one, and everyone gets the next task.
   */
  readonly postPass = signal<PostPassCard | null>(null);
  /** The card heads the results of a run; a save finished after a sign-in has none yet and stands above the workspace. */
  readonly postPassPlace = signal<'results' | 'workspace'>('results');
  /** What the last recorded solve earned (XP, current streak), shown beside "Saved as solved". */
  readonly postPassReward = signal<PostPassReward | null>(null);
  lifecyclePromptOpen = false;
  lifecyclePromptMilestone: LifecycleMilestoneId | null = null;
  lifecyclePromptSolvedTotal = 0;
  private lifecyclePromptQuestionId: string | null = null;
  private onboardingPromptReason: 'first_pass' | 'save_prompt' = 'first_pass';
  loginPromptContext: AuthPromptContext = 'coding_submit';
  loginPromptTitle = 'Save this result';
  loginPromptBody = 'Create a free account to save solved status and continue with personalized next steps. Already have an account? Sign in.';
  loginPromptSignupLabel = 'Create free account';
  loginPromptLoginLabel = 'Sign in';
  /** The saved plan, named on the lock page only when it is this task's framework. */
  lockedPersonalizationLine = '';
  lockedPaths: LockedPath[] = [];
  /** One Explain failure hint from a free task, so the lock page shows the feature rather than naming it. */
  readonly explainSample = PREMIUM_LOCK_EXPLAIN_SAMPLE;

  // computed
  passedCount = computed(() => this.testResults().filter(r => r.passed).length);
  totalCount = computed(() => this.testResults().length);
  failedCount = computed(() => this.testResults().filter(r => !r.passed).length);
  allPassing = computed(() => this.totalCount() > 0 && this.failedCount() === 0);

  previewTopTab = signal<'preview' | 'testcode'>('preview');
  isPreviewTop = computed(() => this.previewTopTab() === 'preview');
  isTestCodeTop = computed(() => this.previewTopTab() === 'testcode');

  isTestsTab = computed(() => this.subTab() === 'tests');
  isConsoleTab = computed(() => this.subTab() === 'console');
  isTopCodeTab = computed(() => this.topTab() === 'code');
  isTopTestsTab = computed(() => this.topTab() === 'tests');
  hasAnyTests = computed(() => !!(this.testCode()?.trim()));

  submitLabel(): string {
    if (this.pressureActive()) {
      if (this.pressureCompleted()) return 'Run final checks again';
      return `Run round ${this.pressureRoundIndex() + 1} checks`;
    }
    if (this.isCompletionPending()) {
      return 'Syncing completion...';
    }
    const canSave = this.auth.isLoggedIn();
    const solved = canSave && this.solved();

    if (this.hasFrameworkStructuredChecks()) {
      // A smoke check only shows the core flow works; the visitor marks the task solved once it has passed.
      if (!solved && this.checkCoverage() === 'smoke' && this.smokeChecksPassed()) return 'Mark as solved';
      return solved ? 'Run checks again' : 'Run checks';
    }

    if (this.isFrameworkTech() || this.isWebTech()) {
      return solved ? 'Mark as incomplete' : 'Mark as complete';
    }
    return solved ? 'Mark as incomplete' : 'Submit';
  }

  isCompletionPending(): boolean {
    const q = this.question();
    if (!q) return false;
    return this.activity.isCompletionPending(this.kind, q.id);
  }

  /**
   * Framework questions with structured checks complete through the checks and
   * their footer button re-runs them, so they get a secondary way back to
   * "not solved"; the other workspaces toggle through the primary button.
   */
  footerSecondaryLabel(): string | null {
    if (this.isCourseContext() || this.pressureActive()) return null;
    if (!this.hasFrameworkStructuredChecks()) return null;
    if (!this.auth.isLoggedIn() || !this.solved()) return null;
    return 'Mark as incomplete';
  }

  async markIncompleteFromFooter(): Promise<void> {
    const q = this.question();
    if (!q || this.isCompletionPending()) return;
    if (!this.auth.isLoggedIn() || !this.solved()) return;
    await this.markIncomplete(q.id);
  }

  private async markIncomplete(itemId: string): Promise<void> {
    await firstValueFrom(this.activity.uncomplete({
      kind: this.kind,
      tech: this.tech,
      itemId,
    }));
    this.solved.set(false);
    this.postPass.set(null);
    // A later passing run must record again instead of trusting the stale flag.
    this.recorded = false;
  }

  ensureAuthenticated(context: AuthPromptContext = 'coding_submit'): boolean {
    if (this.auth.isLoggedIn()) return true;
    this.configureAuthPrompt(context);
    this.onboarding.markPending('save_prompt');
    // A pass in the JavaScript or framework workspace asks in its results; Pressure Mode and HTML/CSS keep the dialog.
    if (context === 'coding_submit' && !this.isWebTech()) {
      this.showPostPass('guest');
      return false;
    }
    this.loginPromptOpen = true;
    return false;
  }

  /** A guest who passed chose an account to save it: this tab keeps the task until they are back with one. */
  rememberGuestSave(): void {
    const q = this.question();
    // Pressure Mode keeps its own claim.
    if (q && this.loginPromptContext === 'coding_submit') this.guestSave.remember(this.kind, q.id);
  }

  /** Sends the save a guest asked for, once. A task the account has already solved needs none. */
  private async finishGuestSave(q: Question, user: User): Promise<void> {
    if (this.pressureRequested() || this.rehearsalPhase()) return;
    if (!this.guestSave.take(this.kind, q.id) || user.solvedQuestionIds?.includes(q.id)) return;
    const byChecks = this.hasFrameworkStructuredChecks(q) && this.checkCoverage() !== 'smoke';
    const saved = await this.recordCompletion(byChecks ? 'tests' : 'submit');
    if (!saved || this.question()?.id !== q.id) return;
    this.solved.set(true);
    this.postPassPlace.set('workspace');
    this.postPass.set('saved');
    this.creditDaily();
    // One dialog at a time: a new account is asked for its plan here first.
    if (!this.onboardingPromptOpen) this.maybePromptLifecycle('coding_submit', q.id);
  }

  /** The guest card's buttons: the same sign-up and sign-in pages the dialog opens, back to this task afterwards. */
  postPassAuth(action: 'sign_up' | 'login'): void {
    this.rememberGuestSave();
    this.analytics.track('auth_prompt_action', {
      prompt_context: 'coding_submit',
      src: 'coding_submit',
      primary_action: 'sign_up',
      auth_action: action,
      auth_state: 'guest',
      prompt_surface: 'post_pass_card',
    });
    this.router.navigate([action === 'sign_up' ? '/auth/signup' : '/auth/login'], {
      queryParams: { redirectTo: sanitizeRedirectTarget(this.router.url || '/'), src: 'coding_submit' },
    });
  }

  dismissPostPass(): void {
    this.postPass.set(null);
  }

  /**
   * "Next: Throttle", or a plain label when the next task belongs to another bank; "(Premium)" when it opens on a lock
   * page; none where Next has nowhere to go.
   */
  postPassNextLabel(): string | null {
    if (this.isCourseContext() || !this.hasNext()) return null;
    const index = this.stepIndex(1);
    const id = index === null ? null : (this.practice ? this.practice.items[index]?.id : this.allQuestions[index]?.id);
    const title = id ? this.findQuestionById(id)?.title : null;
    const premium = index !== null && this.lockedAt(index) ? ' (Premium)' : '';
    return title ? `Next: ${title}${premium}` : `Next task${premium}`;
  }

  private showPostPass(card: PostPassCard): void {
    const q = this.question();
    // Only the JavaScript and framework workspaces show the card; Pressure Mode and rehearsals end on their own screens.
    if (!q || this.isWebTech() || this.pressureActive() || this.rehearsalPhase()) return;
    this.postPassPlace.set('results');
    this.postPass.set(card);
    if (card === 'guest') {
      this.analytics.track('auth_prompt', {
        prompt_context: 'coding_submit',
        src: 'coding_submit',
        primary_action: 'sign_up',
        auth_state: 'guest',
        prompt_surface: 'post_pass_card',
      });
    } else if (card === 'personalize') {
      this.onboardingPromptReason = 'first_pass';
      this.analytics.track('onboarding_prompt_shown', {
        src: this.challengeSource,
        trigger: 'first_pass',
        question_id: q.id,
        tech: this.tech,
        kind: this.kind,
        prompt_surface: 'post_pass_card',
      });
    }
  }

  /** A saved pass offers the plan questions until the account has answered them. */
  private showSavedPostPass(): void {
    this.showPostPass(this.onboarding.isCompleted() ? 'saved' : 'personalize');
  }

  goToLogin() {
    this.loginPromptOpen = false;
    this.router.navigate(['/auth/login'], {
      queryParams: { redirectTo: this.router.url || '/', src: this.loginPromptContext },
    });
  }

  goToPricing(context: PremiumGateContext = 'coding_locked', placement: LockedCtaPlacement | null = null) {
    const profile = this.trackPremiumGate(context, placement, 'view_pricing');
    this.router.navigate(['/pricing'], {
      queryParams: {
        src: `${context}_${this.tech || 'javascript'}`,
        framework: profile?.framework ?? undefined,
        timeline: profile?.timeline ?? undefined,
      },
    });
  }

  /** The lock card's "Compare plans" link navigates itself; this records the path it took. */
  trackComparePlans() {
    this.trackPremiumGate('coding_locked', 'card', 'compare_plans');
  }

  /** Both gate events, with where on the page the step was taken; the pricing page reads the same `src`. */
  private trackPremiumGate(context: PremiumGateContext, placement: LockedCtaPlacement | null, action: 'view_pricing' | 'compare_plans') {
    const profile = this.onboarding.getProfile();
    const params = {
      action,
      context,
      placement,
      question_id: this.question()?.id ?? null,
      tech: this.tech,
      kind: this.kind,
      src: this.challengeSource,
      framework: profile?.framework ?? null,
      timeline: profile?.timeline ?? null,
    };
    this.analytics.track('premium_gate_path_clicked', params);
    this.analytics.track('premium_cta_click', params);
    return profile;
  }

  reportIssue() {
    const q = this.question();
    this.bugReport.open({
      source: 'coding_detail',
      url: typeof window !== 'undefined' ? window.location.href : this.router.url,
      route: this.router.url,
      tech: this.tech,
      questionId: q?.id,
      questionTitle: q?.title,
    });
  }

  reportAccessIssue() {
    const q = this.question();
    this.bugReport.open({
      source: 'coding_locked',
      url: typeof window !== 'undefined' ? window.location.href : this.router.url,
      route: this.router.url,
      tech: this.tech,
      questionId: q?.id,
      questionTitle: q?.title,
    });
  }

  lockedTechLabel(): string {
    return LOCKED_TECH_LABELS[(this.tech || '').toLowerCase()] ?? 'Frontend';
  }

  /** Where the lock card's "Compare plans" leads: the pricing page, with the lock page as its source. */
  lockedPricingQuery(): Record<string, string> {
    return { src: `coding_locked_${this.tech || 'javascript'}` };
  }

  // --- file explorer state for framework techs ---
  filesMap = signal<Record<string, string>>({});
  openPath = signal<string>('');

  fileList = computed(() =>
    Object.keys(this.filesMap()).sort((a, b) => {
      const da = a.split('/').length, db = b.split('/').length;
      if (da !== db) return da - db;
      return a.localeCompare(b);
    })
  );

  // Current path + short label for the header
  currentPath = computed(() => this.openPath() || this.frameworkEntryFile || '');
  currentFileLabel = computed(() => {
    const p = this.currentPath();
    if (!p) return 'Select a file';
    const i = p.lastIndexOf('/');
    return i >= 0 ? p.slice(i + 1) : p;
  });


  // --- state ---
  webColsRatio = signal(0.5);
  previewRatio = signal(0.7);

  // preview url
  private _previewUrl = signal<SafeResourceUrl | null>(null);
  previewUrl = () => this._previewUrl();

  // Framework-only: whether right preview is showing solution UI instead of user code
  showingFrameworkSolutionPreview = signal(false);

  isDraggingCols = signal(false);
  isDraggingRight = signal(false);
  showFileDrawer = signal(false);

  private draggingCols = false;
  private startXCols = 0;
  private startColsRatio = 0;

  private draggingPreview = false;
  private startYPreview = 0;
  private startPreviewRatio = 0;

  // backup before loading solution files so we can restore user code
  private userFilesBackup: Record<string, string> | null = null

  // Footer helpers
  get progressText() {
    if (this.pressureActive()) {
      return `Round ${this.pressureRoundIndex() + 1} of ${this.pressureRounds().length}`;
    }
    const rehearsal = this.rehearsalRunning() ? this.rehearsals.session() : null;
    if (rehearsal) {
      const items = rehearsal.definition.items;
      return `Problem ${items.findIndex((item) => item.questionId === this.question()?.id) + 1} of ${items.length}`;
    }
    if (this.practice) return practiceProgressText(this.practice);
    return `${this.currentIndex + 1} / ${this.allQuestions.length}`;
  }
  hasPrev(): boolean {
    if (this.pressureActive() || this.rehearsalRunning()) return false;
    return this.stepIndex(-1) !== null;
  }
  hasNext(): boolean {
    if (this.pressureActive() || this.rehearsalRunning()) return false;
    return this.stepIndex(1) !== null;
  }

  /** A visitor who would meet locks is told where Next goes: the next free task, or a Premium one once none is left. */
  footerNextLabel(): string {
    const index = this.stepIndex(1);
    if (index === null || !isQuestionLockedForTier({ access: 'premium' }, this.auth.user())) return 'Next';
    return this.lockedAt(index) ? 'Next Premium task' : 'Next free task';
  }

  prevHref(): string | null {
    return !this.isCourseContext() && this.hasPrev() ? publicQuestionHref(this.adjacentPracticeItem(-1)) : null;
  }

  nextHref(): string | null {
    return !this.isCourseContext() && this.hasNext() ? publicQuestionHref(this.adjacentPracticeItem(1)) : null;
  }

  /**
   * Where Prev or Next goes. A guest or a free account steps over Premium tasks to the nearest one they can open; once
   * none is left that way, the button opens the task right next door, lock page and price included, instead of going
   * dead (react-counter is the last free React task in this order).
   */
  private stepIndex(offset: 1 | -1): number | null {
    const from = this.practice ? this.practice.index : this.currentIndex;
    const length = this.practice ? this.practice.items.length : this.allQuestions.length;
    for (let index = from + offset; index >= 0 && index < length; index += offset) {
      if (!this.lockedAt(index)) return index;
    }
    const neighbor = from + offset;
    return neighbor >= 0 && neighbor < length ? neighbor : null;
  }

  /** Whether this visitor meets a lock on the list's task at that index. */
  private lockedAt(index: number): boolean {
    const id = this.practice ? this.practice.items[index]?.id : this.allQuestions[index]?.id;
    const access = this.practice
      ? this.practice.items[index]?.access ?? this.findQuestionById(id ?? '')?.access
      : this.allQuestions[index]?.access;
    return !!access && isQuestionLockedForTier({ access, id }, this.auth.user());
  }

  private adjacentPracticeItem(offset: 1 | -1) {
    const index = this.stepIndex(offset);
    if (index === null) return undefined;
    if (this.practice) return this.practice.items[index];
    const question = this.allQuestions[index];
    return question ? { tech: this.tech, kind: this.kind, id: question.id } : undefined;
  }

  frameworkStorageKey(): string | null {
    const q = this.question();
    const scenario = this.pressureScenario();
    if (this.pressureActive() && q && scenario) {
      return this.pressureProgress.itemId(scenario.id, q.id);
    }
    // While a rehearsal runs or is reviewed, its React tasks open on drafts of their own, as its JavaScript tasks do.
    if (this.rehearsalPhase()) return this.rehearsals.draftKey(q?.id);
    return this.storageKeyOverride || (this.demoMode ? this.demoStorageKey(q?.id) : null);
  }

  pressureRoundStatus(index: number): 'complete' | 'active' | 'locked' {
    if (this.pressureCompleted() || index < this.pressureClearedRounds()) return 'complete';
    if (index === this.pressureRoundIndex()) return 'active';
    return 'locked';
  }

  pressureExitQueryParams(): Record<string, string> {
    const params: Record<string, string> = {};
    this.route.snapshot.queryParamMap.keys.forEach((key) => {
      if (key === 'mode') return;
      const value = this.route.snapshot.queryParamMap.get(key);
      if (value !== null) params[key] = value;
    });
    return params;
  }

  descriptionText = computed(() => {
    const q = this.question();
    if (!q) return '';
    const d = q.description;
    if (typeof d === 'string') return this.displayText(d.trim());
    if (d && typeof d === 'object') {
      return this.displayText(d.summary?.trim() || d.text?.trim() || '');
    }
    return '';
  });

  descriptionExamples = computed(() => {
    const q = this.question();
    if (!q) return [] as string[];
    if (typeof q.description === 'object' && q.description !== null) {
      return ((q.description as StructuredDescription).examples || []) as string[];
    }
    return (q as any).examples || [];
  });

  combinedExamples = computed(() => {
    const exs = this.descriptionExamples();
    if (!exs || exs.length === 0) return '';

    return exs
      .map((ex: any) => {
        const raw = typeof ex === 'string' ? ex.trim() : String(ex);
        return this.unescapeJsLiterals(raw);   // ✅ use your helper
      })
      .join('\n\n');
  });

  examplesRenderStatic = computed(() => !this.browserViewReady() || this.liteEditors() || this.showMobileDesktopGuard());
  solutionRenderStatic = computed(() => this.activePanel() !== 1 || !this.browserViewReady() || this.liteEditors() || this.showMobileDesktopGuard());

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private qs: QuestionService,
    private sanitizer: DomSanitizer,
    private zone: NgZone,
    public codeStore: CodeStorageService,
    private daily: DailyService,
    private activity: ActivityService,
    private seo: SeoService,
    private http: HttpClient,
    private progress: UserProgressService,
    public auth: AuthService,
    private bugReport: BugReportService,
    private onboarding: OnboardingService,
    private lifecyclePrompts: LifecyclePromptService,
    private pressureModes: PressureModeService,
    private pressureProgress: PressureModeProgressService,
    private guestSave: GuestSaveService,
  ) {
    afterNextRender(() => {
      // Match the prerendered reading tree before applying browser-only layout and preferences.
      this.syncViewportState();
      this.browserViewReady.set(true);
      const q = this.question();
      if (q) this.loadCollapsePref(q);
      window.addEventListener('resize', this.onViewportResize, { passive: true });
    });

    effect(() => {
      const q = this.question();
      const solvedIds = this.progress.solvedIds();
      if (q) {
        this.solved.set(solvedIds.includes(q.id));
      }
    }, { allowSignalWrites: true });

    // Back from the sign-up or sign-in that was to save the pass. The account can arrive before or after the task.
    effect(() => {
      const q = this.question();
      const user = this.auth.user();
      if (q && user && this.isBrowser) untracked(() => void this.finishGuestSave(q, user));
    });

    // A lock that starts while the solution is open (timed practice, a review step) closes it.
    effect(() => {
      if (!this.solutionLocked() || untracked(() => this.activePanel()) !== 1) return;
      this.activePanel.set(0);
      this.showSolutionWarning.set(false);
    });

    // A lock page names Premium's price; the checkout config then brings the visitor's regional one.
    effect(() => {
      const visitorEvidence = this.companyStripMode() === 'visitor' && !!this.lockedEvidence()?.companies.length;
      if (!(this.locked() || visitorEvidence) || !this.isBrowser || this.lockedPricingRequested) return;
      this.lockedPricingRequested = true;
      void this.billingCheckout.getCheckoutConfig()
        .then((config) => {
          if (config?.planDetails) this.lockedPlanDetails.set(config.planDetails);
          this.lockedRegionalPricing.set(config?.pricing?.regional ?? null);
        })
        .catch(() => undefined);
    });

    // A lock page seen, once per task, with the companies the strip names: the funnel starts where the visitor did.
    effect(() => {
      const q = this.question();
      const evidence = this.lockedEvidence();
      if (!this.isBrowser || !q || !this.locked() || !this.browserViewReady() || evidence === undefined) return;
      if (this.lockedViewTrackedId === q.id) return;
      this.lockedViewTrackedId = q.id;
      const width = window.innerWidth;
      this.analytics.track('locked_view', {
        ...untracked(() => this.challengeEventParams(q)),
        companies: (evidence?.companies ?? []).map((company) => company.slug).join(',') || null,
        company_count: evidence?.companies.length ?? 0,
        report_count: evidence?.reportCount ?? 0,
        viewport: width < this.MOBILE_WORKSPACE_BREAKPOINT ? 'phone' : width < LOCKED_TWO_PANE_MIN_WIDTH ? 'tablet' : 'desktop',
      });
    });

    // A new task closes the review; a review left open on this device reopens where it was.
    effect(() => {
      const q = this.question();
      untracked(() => {
        if (this.reviewOpen()) this.exitReviewMode();
        this.reviewScenario.set(null);
        if (!q?.reviewModeAsset || !this.isBrowser || this.demoMode) return;
        if (readReviewDraft(q.id)?.open) void this.openReviewMode(q);
      });
    });

    // A task offers the rehearsals it belongs to; opening a task of the running rehearsal moves it on.
    effect(() => {
      const q = this.question();
      // The list is read where a rehearsal can start, a JavaScript or React task with the workspace open, and on a
      // phone, which names the rehearsals in place of their card.
      const listed = this.workspaceAvailable() || this.showMobileDesktopGuard();
      untracked(() => {
        this.rehearsalOffers.set([]);
        if (!q || !this.isBrowser || this.demoMode || !this.rehearsalSupported()) return;
        this.rehearsals.refresh();
        if (this.rehearsals.includes(q.id)) this.rehearsals.reach(q.id);
        if (listed) void this.loadRehearsalOffers(q);
      });
    });

    effect(() => {
      const q = this.question();
      const canAccessSolution = q ? this.canAccessQuestionSolution(q) : false;

      if (!q || !canAccessSolution) {
        this.loadedSolutionAssetKey = null;
        this.solutionFilesMap.set({});
        this.solutionOpenPath.set('');
        return;
      }

      if (this.isBrowser) {
        void this.loadAuthorizedSolutionAsset(q, this.loadQuestionSeq);
      }
    }, { allowSignalWrites: true });
  }

  // ---------- helpers ----------
  private static sortForPractice(a: Question, b: Question): number {
    const ia = Number((a as any).importance ?? 0);
    const ib = Number((b as any).importance ?? 0);
    if (ia !== ib) return ib - ia;
    return (a.title || '').localeCompare(b.title || '');
  }

  private collapseKey(q: Question) { return `fa:coding:descCollapsed:${this.tech}:${q.id}`; }
  private loadCollapsePref(q: Question) {
    if (!this.browserViewReady()) {
      this.descCollapsed.set(false);
      return;
    }
    try {
      const stored = localStorage.getItem(this.collapseKey(q));
      this.descCollapsed.set(stored === null ? this.collapsedByDefault() : !!JSON.parse(stored));
    } catch { this.descCollapsed.set(false); }
  }

  /**
   * On a laptop (768 to 1366 px wide) a framework task's editor and preview get the width once the visitor comes back
   * to it: a task opened before in this browser starts with its description collapsed. A first visit keeps it open,
   * since it says what to build; a choice made with the toggle wins either way.
   */
  private collapsedByDefault(): boolean {
    const width = window.innerWidth;
    return this.isFrameworkTech() && width >= 768 && width <= 1366 && this.openedBefore;
  }
  private saveCollapsePref(q: Question, v: boolean) {
    if (!this.isBrowser) return;
    try { localStorage.setItem(this.collapseKey(q), JSON.stringify(v)); } catch { }
  }
  toggleDescription() {
    if (this.showMobileDesktopGuard()) return;
    const q = this.question(); if (!q) return;
    if (this.descCollapsed()) {
      this.descCollapsed.set(false);
      this.horizontalRatio.set(this.lastAsideRatio || 0.3);
      this.saveCollapsePref(q, false);
    } else {
      this.lastAsideRatio = this.horizontalRatio();
      this.descCollapsed.set(true);
      this.saveCollapsePref(q, true);
    }
  }

  private setInitialAsideWidth() {
    const initialAside =
      this.isWebTech() ? 0.35 :               // HTML/CSS: ~35% aside, 65% editors
        this.tech === 'javascript' ? 0.5 :     // JS: a bit wider spec area
          0.37;                                   // Frameworks: compact aside
    this.horizontalRatio.set(initialAside);
    this.lastAsideRatio = initialAside;
  }

  private hydrateReturnInfo() {
    const navState = this.router.getCurrentNavigation()?.extras?.state as any | undefined;
    const s = (navState ?? (this.isBrowser ? history.state : null)) as any;

    this.courseNav.set(s?.courseNav ?? null);
    this.practice = (s?.session ?? null) as PracticeSession;

    // 🔹 always capture URL-based return target if provided
    this.returnToUrl = typeof s?.returnToUrl === 'string' ? s.returnToUrl : null;

    if (s?.courseNav?.breadcrumb) {
      // Course context (keeps existing behaviour)
      this.returnTo = s.courseNav.breadcrumb.to;
      this.returnLabel.set(s.courseNav.breadcrumb.label ?? 'Back to course');
    } else if (s?.returnTo) {
      // Old array-based navigation (still supported)
      this.returnTo = s.returnTo as any[];
      this.returnLabel.set(s.returnLabel ?? 'Back');
    } else if (this.returnToUrl) {
      // 🔹 New: URL-only navigation (e.g. /coding?view=formats, /companies/google/all)
      this.returnTo = null;
      this.returnLabel.set(s?.returnLabel ?? null);
    } else {
      this.returnTo = null;
      this.returnToUrl = null;
      this.returnLabel.set(null);
    }
    this.planReturn.set(planReturnLink(this.router, this.returnToUrl, this.returnLabel()));
    this.lockedReturn.set(companyReturnLink(this.router, this.returnToUrl, this.returnLabel()));

    this.courseIdFromState = s?.courseId ?? null;
    this.courseOutline = s?.outline ?? null;
    this.leftDrawerLabel = s?.leftCourseLabel ?? null;
    this.currentCourseLessonId = s?.currentLessonId ?? null;
  }

  onSelectFromFooter(ev: { topicId: string; lessonId: string }) {
    if (!this.courseIdFromState) return;
    this.router.navigate(['/courses', this.courseIdFromState, ev.topicId, ev.lessonId]);
  }

  // ---------- init ----------
  ngOnInit() {
    this.prepAnalyticsSessionId = this.resolvePrepAnalyticsSessionId();
    this.quickWinNextDismissed.set(this.readQuickWinNextDismissed());
    this.route.queryParamMap
      .pipe(takeUntil(this.destroy$), filter(() => !this.questionId))
      .subscribe(() => this.syncRouteContextsFromRoute());
    this.syncRouteContextsFromRoute();

    if (this.questionId) {
      this.initDirectQuestion();
    } else {
      const recompute = () => {
        this.hydrateReturnInfo();
        this.isCourseContext.set(this.computeIsCourseContext());
      };
      recompute();
      this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(recompute);

      // determine :tech and :kind
      this.routeDataSub = this.route.data.subscribe((data) => {
        const resolved = data['questionDetail'] as QuestionDetailResolved | undefined;
        if (resolved) {
          this.applyResolved(resolved);
          return;
        }

        if (this.routeParamSub) return;
        this.routeParamSub = this.route.paramMap.subscribe((pm) => {
          let p: ActivatedRoute | null = this.route;
          let tech: string | null = null;
          while (p && !tech) {
            tech = p.snapshot.paramMap.get('tech');
            p = p.parent!;
          }
          this.tech = ((tech || 'javascript') as Tech);

          const path = this.route.routeConfig?.path || '';
          this.kind = path.startsWith('debug') ? 'debug' : 'coding';

          this.daily.ensureTodaySet(this.tech as any);
          this.setInitialAsideWidth();

          const id = pm.get('id')!;
          this.qs.loadQuestions(this.tech, this.kind, { detailOf: id }).subscribe((list) => {
            this.allQuestions = [...list].sort(CodingDetailComponent.sortForPractice);
            this.dataLoaded = true;
            this.loadQuestion(id);
          });
        });
      });
    }

    this.syncBodyOverflow();

    this.configureLiteEditors();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['liteMode']) {
      this.configureLiteEditors();
    }
    if (changes['liteMode'] || changes['demoMode']) this.syncBodyOverflow();
  }

  private computeIsCourseContext(): boolean {
    if (this.courseNav()) return true;
    const url = this.router.url.split('?')[0];
    if (url.includes('/courses/')) return true;

    const inTree = this.route.pathFromRoot.some(r =>
      r.snapshot.url.some(s => s.path === 'courses') ||
      (r.snapshot.routeConfig?.path ?? '').includes('courses') ||
      !!r.snapshot.paramMap.get('course') ||
      !!r.snapshot.paramMap.get('courseSlug')
    );
    return inTree;
  }

  private initDirectQuestion() {
    this.tech = (this.questionTech || 'javascript') as Tech;
    this.kind = 'coding';
    this.daily.ensureTodaySet(this.tech as any);
    this.setInitialAsideWidth();

    const bankWith = (id: string) => this.qs.loadQuestions(this.tech, this.kind, { detailOf: id }).pipe(
      map((list) => [...list].sort(CodingDetailComponent.sortForPractice)),
    );
    const preferred = this.questionId!;
    bankWith(preferred).pipe(
      // Without a question of that id the first one opens, so that one has to be complete.
      switchMap((list) => (!list.length || list.some(q => q.id === preferred) ? of(list) : bankWith(list[0].id))),
    ).subscribe((list) => {
      this.allQuestions = list;
      this.dataLoaded = true;
      const fallback = this.allQuestions[0]?.id;
      const resolvedId = this.allQuestions.some(q => q.id === preferred) ? preferred : fallback;
      if (resolvedId) this.loadQuestion(resolvedId);
    });
  }

  private applyResolved(resolved: QuestionDetailResolved) {
    this.tech = resolved.tech;
    this.kind = resolved.kind === 'debug' ? 'debug' : 'coding';
    this.daily.ensureTodaySet(this.tech as any);
    this.setInitialAsideWidth();
    this.allQuestions = [...(resolved.list || [])].sort(CodingDetailComponent.sortForPractice);
    this.dataLoaded = true;
    if (resolved.id) {
      this.loadQuestion(resolved.id, resolved.solutionSnapshot);
    }
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;
    this.zone.runOutsideAngular(() => {
      window.addEventListener('pointermove', this.onPointerMove);
      window.addEventListener('pointerup', this.onPointerUp);
    });
  }

  ngOnDestroy() {
    this.workspaceEpoch += 1;
    this.loadQuestionSeq += 1;
    this.lockedEvidenceSub?.unsubscribe();
    this.pressureModeLoadSeq += 1;
    if (this.pressureActive()) {
      this.trackPressureExit('navigation');
      this.endPressureClock();
    }
    this.stopPressureTicker();
    this.routeParamSub?.unsubscribe();
    this.routeDataSub?.unsubscribe();
    if (this.isBrowser) {
      window.removeEventListener('resize', this.onViewportResize);
      window.removeEventListener('pointermove', this.onPointerMove);
      window.removeEventListener('pointerup', this.onPointerUp);
    }
    clearTimeout(this.copyTimer);
    if (this.liteUpgradeTimer) clearTimeout(this.liteUpgradeTimer);
    if (this.liteReadyPollTimer) clearInterval(this.liteReadyPollTimer);
    this.closePreview(true);

    this.destroy$.next();
    this.destroy$.complete();

    if (this.isBrowser && this.previousBodyOverflow !== null) {
      document.body.style.overflow = this.previousBodyOverflow;
    }

    if (this.demoMode || this.disablePersistence) {
      const key = this.storageKeyOverride || this.demoStorageKey(this.questionId || this.question()?.id || null);
      if (key) {
        if (this.isFrameworkTech()) {
          void this.codeStore.clearFrameworkAsync(this.tech as any, key);
        } else if (this.isWebTech()) {
          void this.codeStore.clearWebAsync(key);
        } else {
          void this.codeStore.clearJsAsync(key);
        }
      }
    }
  }

  private configureLiteEditors() {
    if (this.liteUpgradeTimer) {
      clearTimeout(this.liteUpgradeTimer);
      this.liteUpgradeTimer = undefined;
    }
    if (this.liteReadyPollTimer) {
      clearInterval(this.liteReadyPollTimer);
      this.liteReadyPollTimer = undefined;
    }
    this.liteUpgradeScheduled = false;

    if (!this.isBrowser || !this.liteMode) {
      this.liteEditors.set(false);
      this.litePreloadActive.set(false);
      return;
    }
    this.liteEditors.set(true);
    this.litePreloadActive.set(false);
    if (!this.demoMode) {
      this.scheduleLiteUpgrade();
    }
  }

  requestLiteUpgrade() {
    this.activateLiteUpgrade();
  }

  private onViewportResize = () => {
    this.syncViewportState();
  };

  private syncViewportState() {
    if (!this.isBrowser) return;
    const wasMobileReading = this.showMobileDesktopGuard();
    const viewportWidth = window.innerWidth;
    const compactWorkspace = viewportWidth <= this.COMPACT_WORKSPACE_BREAKPOINT;
    if (compactWorkspace !== this.isCompactWorkspace() && this.isDraggingAside()) {
      this.isDraggingAside.set(false);
    }
    this.isPhoneViewport.set(viewportWidth < this.MOBILE_WORKSPACE_BREAKPOINT);
    this.isCompactWorkspace.set(compactWorkspace);
    if (!wasMobileReading && this.showMobileDesktopGuard()) {
      this.workspaceEpoch += 1;
      this.onPointerUp();
      this.closePreview(true);
    }
    this.syncBodyOverflow();
  }

  private syncBodyOverflow(): void {
    if (!this.isBrowser) return;
    if (this.demoMode) {
      if (this.previousBodyOverflow !== null) {
        document.body.style.overflow = this.previousBodyOverflow;
        this.previousBodyOverflow = null;
      }
      return;
    }
    this.previousBodyOverflow ??= document.body.style.overflow;
    document.body.style.overflow = this.showMobileDesktopGuard() ? this.previousBodyOverflow : 'hidden';
  }

  private isCurrentWorkspaceRun(epoch: number, q: Question): boolean {
    return epoch === this.workspaceEpoch && !this.showMobileDesktopGuard() && this.question()?.id === q.id;
  }

  private scheduleLiteUpgrade() {
    if (!this.isBrowser || this.liteUpgradeScheduled) return;
    this.liteUpgradeScheduled = true;
    const upgrade = () => {
      this.activateLiteUpgrade();
    };
    if (typeof (window as any).requestIdleCallback === 'function') {
      (window as any).requestIdleCallback(upgrade, { timeout: 1200 });
    } else {
      this.liteUpgradeTimer = window.setTimeout(upgrade, 900);
    }
  }

  private activateLiteUpgrade() {
    if (!this.isBrowser || !this.liteMode || !this.liteEditors() || this.litePreloadActive()) return;
    if (this.liteUpgradeTimer) {
      clearTimeout(this.liteUpgradeTimer);
      this.liteUpgradeTimer = undefined;
    }
    this.litePreloadActive.set(true);
    this.startMonacoReadyPolling();
  }

  private startMonacoReadyPolling() {
    if (!this.isBrowser || this.liteReadyPollTimer) return;
    this.liteReadyAttempts = 0;
    this.liteReadyPollTimer = window.setInterval(() => {
      this.liteReadyAttempts += 1;
      if ((window as any).__faMonacoReady) {
        clearInterval(this.liteReadyPollTimer);
        this.liteReadyPollTimer = undefined;
        this.liteUpgradeScheduled = false;
        if (this.liteMode) {
          this.liteEditors.set(false);
          this.litePreloadActive.set(false);
        }
        return;
      }
      if (this.liteReadyAttempts > 80) {
        clearInterval(this.liteReadyPollTimer);
        this.liteReadyPollTimer = undefined;
        this.liteUpgradeScheduled = false;
      }
    }, 150);
  }

  // ---------- WEB (html/css) utilities ----------
  public prettifyCss(css: string): string {
    if (!css) return '';
    try {
      return css
        .replace(/\s*{\s*/g, ' {\n  ')
        .replace(/;\s*/g, ';\n  ')
        .replace(/\s*}\s*/g, '\n}\n')
        .replace(/\n\s*\n/g, '\n')
        .trim();
    } catch { return css; }
  }

  private questionDescription(q: Question): string {
    const raw = typeof q.description === 'string'
      ? q.description
      : q.description?.summary?.trim() || q.description?.text?.trim() || '';

    const plain = normalizeEditorialPlainText(raw);
    if (plain) return plain;

    const tech = (q as any).tech ?? (q as any).technology ?? this.tech;
    return `Front-end ${this.kind} question for ${tech}.`;
  }

  private normalizePreviewText(text: string): string {
    return normalizeEditorialPlainText(text);
  }

  private trimWords(text: string, maxWords: number): string {
    if (!text) return '';
    const words = text.split(/\s+/);
    if (words.length <= maxWords) return text;
    return `${words.slice(0, maxWords).join(' ')}…`;
  }

  private trimWordBoundary(value: string, maxLen: number): string {
    if (value.length <= maxLen) return value;
    const sliced = value.slice(0, Math.max(0, maxLen)).trimEnd();
    const minSoftBreak = Math.floor(maxLen * 0.65);
    const breakAt = sliced.lastIndexOf(' ');
    const clipped = breakAt >= minSoftBreak ? sliced.slice(0, breakAt) : sliced;
    return clipped.replace(/[\s,;:/-]+$/g, '').trim();
  }

  private sanitizeSeoText(input: string, maxLen: number): string {
    const normalized = this.trimWordBoundary(normalizeEditorialPlainText(input), maxLen);
    return normalized;
  }

  private seoTitle(q: Question): string {
    const explicit = this.sanitizeSeoText(String(q?.seo?.title || ''), SEO_TITLE_MAX_LEN);
    if (explicit) return explicit;

    const fallback = this.sanitizeSeoText(String(q?.title || ''), SEO_TITLE_MAX_LEN);
    return fallback || 'Front-end coding interview question';
  }

  private seoDescription(q: Question): string {
    // Debug prompts carry the repair constraints; keep the whole description.
    const normalizeDescription = (input: string): string => this.kind === 'debug'
      ? normalizeEditorialPlainText(input)
      : this.sanitizeSeoText(input, SEO_DESCRIPTION_MAX_LEN);
    const explicit = normalizeDescription(String(q?.seo?.description || ''));
    if (explicit) return explicit;

    let description = this.questionDescription(q);
    const modifier = this.frameworkSeoModifier();
    if (modifier && !description.toLowerCase().includes(modifier.toLowerCase())) {
      description = `${description} ${modifier}`;
    }

    return (
      normalizeDescription(description)
      || normalizeDescription(
        `Front-end ${this.kind} interview challenge with solution strategy and edge cases.`
      )
    );
  }

  private questionKeywords(q: Question): string[] {
    const tags = Array.isArray(q.tags) ? q.tags : [];
    const base = [
      'front end interview',
      `${this.tech} interview question`,
      `${this.kind} interview challenge`,
    ];

    return Array.from(
      new Set([...base, ...tags, ...this.frameworkSeoKeywords()].map(k => String(k || '').trim()).filter(Boolean))
    );
  }

  private frameworkSeoModifier(): string | null {
    switch ((this.tech || '').toLowerCase()) {
      case 'react':
        return 'React-focused: hooks (useState/useEffect), props-driven components, and immutable updates.';
      case 'vue':
        return 'Vue-focused: refs/reactive state, computed/watch, and v-if/v-for directives.';
      case 'angular':
        return 'Angular-focused: standalone components, template bindings, and @Input/@Output patterns.';
      default:
        return null;
    }
  }

  private frameworkSeoKeywords(): string[] {
    switch ((this.tech || '').toLowerCase()) {
      case 'react':
        return ['react hooks', 'jsx components', 'react state'];
      case 'vue':
        return ['vue composition api', 'vue reactivity', 'single-file components'];
      case 'angular':
        return ['angular standalone components', 'rxjs', 'dependency injection'];
      default:
        return [];
    }
  }

  private resolveUpdatedIso(q: Question): string | null {
    const raw = (q as any).updatedAt;
    if (!raw) return null;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return null;
    return d.toISOString();
  }

  private resolvePublishedIso(dateModified: string | null): string {
    return dateModified || '2025-01-01T00:00:00.000Z';
  }

  private structuredDataImageUrl(): string {
    return this.seo.buildCanonicalUrl('/assets/images/frontend-atlas-logo.png');
  }

  private estimateHowToTotalTime(q: Question): string {
    const raw = Number(
      (q as any).estimatedMinutes
      ?? (q as any).durationMin
      ?? (q as any).durationMinutes
    );
    const byDifficulty = q.difficulty === 'hard'
      ? 45
      : q.difficulty === 'intermediate'
        ? 30
        : 20;
    const minutes = Number.isFinite(raw) && raw > 0 ? Math.max(5, Math.round(raw)) : byDifficulty;
    return `PT${minutes}M`;
  }

  updatedLabel(q?: Question | null): string | null {
    if (!q) return null;
    const iso = this.resolveDisplayedUpdatedIso(q);
    if (!iso) return null;
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  /** The visible "Updated" date follows the sitemap lastmod and the JSON-LD dateModified; the catalog updatedAt is only the fallback. */
  private resolveDisplayedUpdatedIso(q: Question): string | null {
    const canonical = this.seo.buildCanonicalUrl(`/${this.tech}/${this.kind}/${q.id}`);
    return seoContentDateModified(canonical) ?? this.resolveUpdatedIso(q);
  }

  demoStorageKey(id?: string | null): string | null {
    if (!id) return null;
    return `showcase-demo:${id}`;
  }

  private updateSeoForQuestion(q: Question): void {
    if (this.demoMode || this.suppressSeo) return;
    const canonical = this.seo.buildCanonicalUrl(`/${this.tech}/${this.kind}/${q.id}`);
    const seoTitle = this.seoTitle(q);
    const description = this.seoDescription(q);
    const keywords = this.questionKeywords(q);
    const dateModified = seoContentDateModified(canonical);
    const datePublished = this.resolvePublishedIso(this.resolveUpdatedIso(q));
    const imageUrl = this.structuredDataImageUrl();
    const interviewHubUrl = this.seo.buildCanonicalUrl(this.interviewQuestionsHubPath());
    const interviewHubLabel = this.interviewQuestionsHubLabel();
    const codingHubUrl = this.seo.buildCanonicalUrl('/coding');
    const codingHubLabel = this.codingChallengeBreadcrumbLabel();
    const studyPlanUrl = this.seo.buildCanonicalUrl(this.studyPlanPath());
    const companiesUrl = this.seo.buildCanonicalUrl('/companies');
    const frameworkPrepUrl = this.hasFrameworkPrepPath()
      ? this.seo.buildCanonicalUrl(this.frameworkPrepPath())
      : null;
    const accessibleForFree = isContentAccessibleForFree(q.access);
    // Premium coding pages of a technology open to search take the default robots; the rest stay noindex,follow.
    const robots = robotsForContentAccess(q.access, { kind: this.kind, technology: q.technology || this.tech });

    const structuredName = this.structuredDataQuestionName(q);
    const breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: this.seo.buildCanonicalUrl('/'),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: interviewHubLabel,
          item: interviewHubUrl,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: codingHubLabel,
          item: codingHubUrl,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: this.questionBreadcrumbLabel(q),
          item: canonical,
        },
      ],
    };

    const citation = buildQuestionSourceCitations(q.sources);
    const article = {
      '@type': 'TechArticle',
      '@id': canonical,
      headline: structuredName,
      description,
      url: canonical,
      image: [imageUrl],
      datePublished,
      mainEntityOfPage: canonical,
      inLanguage: 'en',
      author: publicEditorialAuthorSchema(),
      editor: publicEditorialEditorSchema(),
      publisher: {
        '@type': 'Organization',
        name: 'FrontendAtlas',
        logo: {
          '@type': 'ImageObject',
          url: imageUrl,
        },
      },
      isPartOf: {
        '@type': 'CollectionPage',
        '@id': interviewHubUrl,
        url: interviewHubUrl,
        name: interviewHubLabel,
      },
      about: [
        { '@type': 'Thing', name: `${interviewHubLabel} practice` },
        { '@type': 'Thing', name: 'Frontend interview preparation' },
      ],
      mentions: [
        { '@type': 'WebPage', name: interviewHubLabel, url: interviewHubUrl },
        { '@type': 'WebPage', name: this.studyPlanLabel(), url: studyPlanUrl },
        { '@type': 'WebPage', name: 'Company frontend interview sets', url: companiesUrl },
        ...(frameworkPrepUrl
          ? [{ '@type': 'WebPage', name: `${this.frameworkPrepLabel()} prep path`, url: frameworkPrepUrl }]
          : []),
      ],
      isAccessibleForFree: accessibleForFree,
      ...(accessibleForFree ? {} : { hasPart: [PREMIUM_LOCKED_PART] }),
      keywords: keywords.join(', '),
      ...(dateModified ? { dateModified } : {}),
      ...(citation.length ? { citation } : {}),
    };

    const howTo = accessibleForFree ? this.buildHowToSchema(q, canonical) : null;
    const faqPage = accessibleForFree ? this.buildFaqSchema(q, canonical) : null;
    const jsonLd: Array<Record<string, any>> = [breadcrumb, article];
    if (howTo) jsonLd.push(howTo);
    if (faqPage) jsonLd.push(faqPage);

    this.seo.updateTags({
      title: seoTitle,
      description,
      keywords,
      robots,
      canonical,
      ogType: 'article',
      jsonLd,
    });
  }

  private buildHowToSchema(q: Question, canonical: string): Record<string, any> | null {
    // Avoid exposing premium solutions; keep steps derived from prompt-level fields only.
    const steps = this.buildHowToSteps(q);
    if (!steps.length) return null;

    return {
      '@type': 'HowTo',
      '@id': `${canonical}#howto`,
      name: this.structuredDataQuestionName(q),
      description: this.seoDescription(q),
      image: [this.structuredDataImageUrl()],
      totalTime: this.estimateHowToTotalTime(q),
      inLanguage: 'en',
      step: steps.map((text, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: this.trimWords(text, 12),
        text,
      })),
    };
  }

  private buildFaqSchema(q: Question, canonical: string): Record<string, any> | null {
    const rawItems = typeof q.description === 'object'
      ? ((q.description as any)?.specs?.faq as QuestionFaqItem[] | undefined)
      : undefined;
    if (!Array.isArray(rawItems)) return null;

    const mainEntity = rawItems
      .map((item) => ({
        question: this.normalizePreviewText(item?.question || ''),
        answer: this.normalizePreviewText(item?.answer || ''),
      }))
      .filter((item) => item.question && item.answer)
      .map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      }));

    if (!mainEntity.length) return null;

    return {
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      url: canonical,
      name: `${this.structuredDataQuestionName(q)} FAQ`,
      mainEntity,
    };
  }

  private structuredDataQuestionName(q: Question): string {
    return (
      this.sanitizeSeoText(String(q?.seo?.h1 || q?.title || ''), SEO_TITLE_MAX_LEN)
      || 'Frontend coding interview question'
    );
  }

  private buildHowToSteps(q: Question): string[] {
    const steps: string[] = [];
    const desc = q.description as any;
    const add = (value?: string) => {
      const normalized = this.normalizePreviewText(value || '');
      if (normalized) steps.push(normalized);
    };

    const summary = typeof desc === 'string'
      ? desc
      : (desc && typeof desc === 'object' ? (desc as StructuredDescription).summary || '' : '');
    add(summary);

    const specs = (desc && typeof desc === 'object') ? (desc as any).specs : null;
      if (specs) {
        const pushList = (items?: string[]) => {
          if (!Array.isArray(items)) return;
          items.forEach((item) => add(item));
        };
        pushList(specs.requirements);
        pushList(specs.expectedBehavior);
        pushList(specs.implementationNotes);
        pushList(specs.acceptanceCriteria);
        pushList(specs.testingChecklist);
      } else if (desc && typeof desc === 'object') {
      const args = (desc as StructuredDescription).arguments || [];
      if (args.length) {
        add(`Inputs: ${args.map((a) => a.name).join(', ')}`);
      }
      const returns = (desc as StructuredDescription).returns;
      if (returns?.desc || returns?.type) {
        add(`Return: ${returns?.desc || returns?.type}`);
      }
    }

    const unique: string[] = [];
    const seen = new Set<string>();
    for (const s of steps) {
      const key = s.toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      unique.push(this.trimWords(s, 22));
    }

    return unique.slice(0, 8);
  }

  // ---------- Load question ----------
  private async loadQuestion(id: string, solutionSnapshot?: SolutionSnapshot) {
    const loadSeq = ++this.loadQuestionSeq;
    this.loadState.set('loading');
    const idx = this.allQuestions.findIndex(q => q.id === id);
    if (idx < 0) {
      if (this.questionId && this.allQuestions.length) {
        const fallback = this.allQuestions[0].id;
        if (fallback && fallback !== id) {
          await this.loadQuestion(fallback);
          return;
        }
      } else if (this.isBrowser && this.dataLoaded && this.isActiveLoad(loadSeq)) {
        this.loadState.set('notFound');
        // Only a loaded list without this id proves the address is wrong; an empty list is a failed load.
        if (this.allQuestions.length) this.router.navigateByUrl('/404', { state: { from: this.router.url } });
      }
      return;
    }

    this.currentIndex = idx;
    const q = this.allQuestions[idx];
    const routeRequestsPressure = !this.questionId
      && String(this.route.snapshot.queryParamMap.get('mode') || '').trim().toLowerCase() === 'pressure';
    if (this.pressureActive()) {
      this.trackPressureExit('navigation');
      this.endPressureClock();
    }
    this.clearPressureModeState(true);
    this.pressureRequested.set(routeRequestsPressure);
    this.pressureLoading.set(routeRequestsPressure && !!q.pressureModeAsset);
    this.question.set(q);
    this.loadLockedEvidence(q, loadSeq);
    this.postPass.set(null);
    this.loadState.set('loaded');
    this.challengeSource = this.readChallengeSource();
    this.syncQuickWinContextFromRoute();
    if (this.quickWinActive() && this.quickWinQuestionId !== q.id) {
      this.quickWinStartedTracked = false;
      this.quickWinCompletedTracked = false;
      this.quickWinEngaged.set(false);
      this.quickWinCompleted.set(false);
      this.quickWinQuestionId = null;
    }
    this.trackQuickWinStarted(q.id);
    this.challengeAttemptNumber = 0;
    this.solutionViewedTracked = false;
    this.trackChallengeViewed(q);
    this.maybePromptOnboardingFromPending(q.id);
    this.refreshLockedPersonalization();
    this.updateSeoForQuestion(q);

    // reset solution files for new question before loading
    this.solutionFilesMap.set({});
    this.solutionOpenPath.set('');
    this.loadedSolutionAssetKey = null;

    // Seed the same public solution tree for prerender and initial hydration.
    // Premium and pressure solutions continue through their existing access gates.
    if (q.access === 'free' && this.isFrameworkTech() && !routeRequestsPressure
      && solutionSnapshot && Object.keys(solutionSnapshot.files).length) {
      this.solutionFilesMap.set(solutionSnapshot.files);
      this.solutionOpenPath.set(solutionSnapshot.initialPath);
      this.loadedSolutionAssetKey = `${loadSeq}:${q.id}`;
    }

    if (!this.isBrowser) return;

    this.solved.set(this.progress.isSolved(q.id));
    // Read before the workspace records this visit in the draft index.
    this.openedBefore = !!readDraftIndex(q.id);
    this.loadCollapsePref(q);

    await Promise.all([
      this.loadAuthorizedSolutionAsset(q, loadSeq),
      routeRequestsPressure ? this.activatePressureMode(q) : Promise.resolve(),
    ]);
    if (!this.isActiveQuestionLoad(loadSeq, q)) return;

    // ---------- Frameworks (Angular/React/Vue) ----------
    if (this.isFrameworkTech()) {
      // Reset shared UI bits
      this.activePanel.set(this.pressureActive() && this.pressureCompleted() ? 1 : 0);
      this.subTab.set('tests');
      this.hasRunTests = false;
      this.testResults.set([]);
      this.consoleEntries.set([]);
      this.sessionStart = Date.now();
      this.recorded = false;

      // The dedicated panel bootstraps from its input changes.
      return;
    }

    // ---------- HTML / CSS ----------
    if (this.isWebTech()) {
      const preferred = 0.28;
      this.horizontalRatio.set(preferred);
      this.lastAsideRatio = preferred;

      // Reset common UI
      this.topTab.set('tests'); // parent doesn't own HTML/CSS editors anymore
      this.activePanel.set(0);
      this.subTab.set('tests');
      this.hasRunTests = false;
      this.testResults.set([]);
      this.consoleEntries.set([]);
      this.sessionStart = Date.now();
      this.recorded = false;

      // The child initializes from input changes and owns starters, storage, preview, and tests.
      return;
    }

    // ---------- Plain JS / TS ----------
    // Parent no longer touches starters/tests; the child panel + CodeStorageService own it.
    // Decide which language tab shell should show while the child initializes from input changes.
    const svcSaved = await this.codeStore.getJsAsync(q.id);
    if (!this.isActiveQuestionLoad(loadSeq, q)) return;
    const hinted = (q as any)?.defaultLang;
    const resolvedLang: JsLang =
      (svcSaved?.language === 'ts' || svcSaved?.language === 'js')
        ? svcSaved.language
        : (hinted === 'ts' ? 'ts' : 'js');

    this.currentJsLang.set(resolvedLang);

    // UI/reset; banner is handled by the child if it wants one.
    this.activePanel.set(0);
    this.topTab.set('code');
    this.subTab.set('tests');
    this.hasRunTests = false;
    this.testResults.set([]);
    this.consoleEntries.set([]);
    this.sessionStart = Date.now();
    this.recorded = false;

    // The child initializes from input changes and pulls starters, tests, and baselines itself.
  }

  private isActiveLoad(seq: number): boolean {
    return seq === this.loadQuestionSeq;
  }

  private isActiveQuestionLoad(seq: number, q: Question): boolean {
    return this.isActiveLoad(seq) && this.question()?.id === q.id;
  }

  private canAccessQuestionSolution(q: Question): boolean {
    return !isQuestionLockedForTier(q, this.auth.user());
  }

  private async loadAuthorizedSolutionAsset(q: Question, loadSeq: number): Promise<void> {
    if (!this.isBrowser || !this.isActiveQuestionLoad(loadSeq, q) || !this.canAccessQuestionSolution(q)) {
      return;
    }

    const loadKey = `${loadSeq}:${q.id}`;
    if (this.loadedSolutionAssetKey === loadKey) return;

    const existing = this.solutionAssetLoads.get(loadKey);
    if (existing) {
      await existing;
      return;
    }

    const load = (async () => {
      const solutionAsset = await this.resolveSolutionAsset(q);
      if (!this.isActiveQuestionLoad(loadSeq, q) || !this.canAccessQuestionSolution(q)) return;

      this.solutionFilesMap.set(solutionAsset.files);
      this.solutionOpenPath.set(solutionAsset.initialPath);
      this.loadedSolutionAssetKey = loadKey;
    })();

    this.solutionAssetLoads.set(loadKey, load);
    try {
      await load;
    } finally {
      if (this.solutionAssetLoads.get(loadKey) === load) {
        this.solutionAssetLoads.delete(loadKey);
      }
    }
  }

  private async resolveSolutionAsset(q: Question): Promise<{ files: Record<string, string>; initialPath: string }> {
    // Check entitlement before reading solutionAsset. This ordering matters for locked
    // records backed by lazy/protected solution properties.
    if (!this.canAccessQuestionSolution(q)) {
      return { files: {}, initialPath: '' };
    }

    const assetPath = (q as any).solutionAsset as string | undefined;

    if (!assetPath) {
      return { files: {}, initialPath: '' };
    }

    try {
      const raw = await fetchSdkAsset(this.http, assetPath);
      const { files, initialPath } = resolveSolutionFiles(raw);

      if (!Object.keys(files).length) {
        return { files: {}, initialPath: '' };
      }

      return { files, initialPath };
    } catch (err) {
      return { files: {}, initialPath: '' };
    }
  }

  private getActiveJsLang(): 'js' | 'ts' {
    const fromChild = this.jsPanel?.['jsLang']?.();
    return (fromChild === 'ts' || fromChild === 'js') ? fromChild : this.currentJsLang();
  }

  private defaultEntry(): string {
    if (this.tech === 'angular') return 'src/app/app.component.ts';
    if (this.tech === 'react') return 'src/App.tsx';
    return 'src/App.ts';
  }


  private pickFirstOpen(files: Record<string, string>): string {
    const dflt = this.defaultEntry();
    if (files[dflt]) return dflt;
    const candidates = [
      'src/main.tsx', 'src/main.ts', 'src/index.tsx', 'src/index.ts',
      'src/App.tsx', 'src/App.ts', 'src/App.js', 'src/App.vue',
      'src/app/app.component.ts'
    ];
    const found = candidates.find(f => f in files);
    if (found) return found;
    const [first] = Object.keys(files);
    return (first || dflt).replace(/^\/+/, '');
  }

  private shouldWarnForSolution(): boolean {
    return this.isCourseContext() && localStorage.getItem(this.SOLUTION_WARN_SKIP_KEY) !== 'true';
  }

  showSolution() {
    const q = this.question();
    if (!q) return;

    if (this.shouldWarnForSolution()) {
      this.showSolutionWarning.set(true);
      return;
    }
    this.loadSolutionCode();
  }

  // ---------- navigation helpers ----------
  private navToPracticeIndex(newIndex: number) {
    if (!this.practice) return;

    const max = this.practice.items.length - 1;
    const clamped = Math.max(0, Math.min(max, newIndex));

    // 🔹 Local state'i güncelle ki progressText değişsin
    this.practice = {
      ...this.practice,
      index: clamped,
    };

    const it = this.practice.items[clamped];
    if (!it) return;

    this.router.navigate(['/', it.tech, it.kind, it.id], {
      state: {
        session: this.practice,
        returnTo: this.returnTo ?? undefined,
        returnToUrl: this.returnToUrl ?? undefined,
        returnLabel: this.returnLabel() ?? undefined,
      },
    });
  }

  prev() {
    this.stepTo(-1);
  }
  next() {
    this.stepTo(1);
  }

  /** Opens the task Prev or Next points at (stepIndex). */
  private stepTo(offset: 1 | -1) {
    const index = this.stepIndex(offset);
    if (index === null) return;
    if (this.practice) {
      this.navToPracticeIndex(index);
      return;
    }
    const item = this.adjacentPracticeItem(offset);
    if (item) this.router.navigate(['/', item.tech, item.kind, item.id]);
  }

  // ---------- course navigations ----------
  goCoursePrev() {
    const c = this.courseNav();
    if (c?.prev) this.router.navigate(c.prev.to);
    else this.backToReturn();
  }
  goCourseNext() {
    const c = this.courseNav();
    if (c?.next) this.router.navigate(c.next.to);
  }

  backToReturn() {
    if (this.courseNav()?.breadcrumb?.to) {
      // Course context
      this.router.navigate(this.courseNav()!.breadcrumb!.to);
    } else if (this.returnTo) {
      // Old array-based navigation
      this.router.navigate(this.returnTo);
    } else if (this.returnToUrl) {
      // 🔹 New: go back to the exact URL we came from
      this.router.navigateByUrl(this.returnToUrl);
    } else if (window.history.length > 1) {
      // Fallback: normal browser history
      window.history.back();
    } else {
      // Final fallback (rare)
      this.router.navigate(['/coding']);
    }
  }

  // ---------- run tests (JS/TS) ----------
  /** Run practises against the Test cases tab; Submit passes `suite: 'shipped'` to grade with the task's own tests. */
  async runTests(options: { suite?: JsTestSuite } = {}): Promise<boolean> {
    const q = this.question();
    if (!q || this.showMobileDesktopGuard()) return false;
    const epoch = this.workspaceEpoch;

    if (this.isFrameworkTech() || this.isWebTech()) return false;
    this.markQuickWinEngaged('run_tests');
    const attemptNumber = this.trackChallengeAttemptStarted('run_tests');

    // Plain JS/TS -> delegate to child panel
    const run = ++this.jsRunSequence;
    this.postPass.set(null);
    this.subTab.set('console');
    this.hasRunTests = false;
    this.testResults.set([]);
    this.consoleEntries.set([]);
    await this.jsPanel?.runTests(options);
    if (run !== this.jsRunSequence || !this.isCurrentWorkspaceRun(epoch, q)) return false;
    this.hasRunTests = true;

    const passing = this.allPassing();
    this.trackChallengeAttemptResult(
      'run_tests',
      passing ? 'passed' : 'failed',
      attemptNumber,
      this.passedCount(),
      this.totalCount(),
    );

    if (passing) {
      this.trackQuickWinCompleted(q.id, 'first_pass');
    }

    this.subTab.set('tests');
    return passing;
  }

  // ---------- submit ----------
  async submitCode(): Promise<void> {
    if (this.showMobileDesktopGuard() || this.isCompletionPending()) {
      return;
    }

    const q = this.question();
    if (!q) return;
    // While a rehearsal, a find case or a review being written keeps the task read-only, there is nothing to submit.
    if (this.rehearsalLocked() || this.findLocked() || this.reviewWritingLocked()) return;
    const epoch = this.workspaceEpoch;
    this.postPass.set(null);
    if (this.pressureActive()) {
      const results = await this.frameworkPanel?.runFrameworkChecks({ emitCompletion: false }) || [];
      if (!this.isCurrentWorkspaceRun(epoch, q)) return;
      const event: FrameworkCheckRunEvent = {
        questionId: q.id,
        passed: results.length > 0 && results.every((result) => result.passed),
        results,
      };
      await this.handlePressureFrameworkCheckRun(event);
      return;
    }
    this.markQuickWinEngaged('submit');

    // The smoke check already passed on this code: the visitor has compared it with the requirements and marks it.
    if (this.checkCoverage() === 'smoke' && this.smokeChecksPassed() && !(this.auth.isLoggedIn() && this.solved())) {
      await this.markSolvedByHand(q);
      return;
    }

    if (this.hasFrameworkStructuredChecks(q)) {
      const results = (this.isWebTech()
        ? await this.webPanel?.runWebChecks({ emitCompletion: false })
        : await this.frameworkPanel?.runFrameworkChecks({ emitCompletion: false })) || [];
      if (!this.isCurrentWorkspaceRun(epoch, q)) return;
      this.recordRehearsalChecks(q.id, results);
      const event = {
        questionId: q.id,
        passed: results.length > 0 && results.every((result) => result.passed),
        results,
      };
      this.trackFrameworkCheckAnalytics(event);
      await this.completeFrameworkCheckRun(event);
      return;
    }

    // Toggle off if already completed
    if (this.auth.isLoggedIn() && this.solved()) {
      await this.markIncomplete(q.id);
      return;
    }

    // Angular/framework preview submissions are manual-complete.
    if (this.isFrameworkTech() || this.isWebTech()) {
      await this.markSolvedByHand(q);
      return;
    }

    // JS/TS: always run tests (delegates to the panel).
    // The task's own tests decide a submission: edits in the Test cases tab only shape practice runs.
    const passing = await this.runTests({ suite: 'shipped' });
    if (!this.isCurrentWorkspaceRun(epoch, q)) return;
    this.solved.set(passing);

    if (!passing) {
      return;
    }

    if (!this.ensureAuthenticated()) {
      this.solved.set(false);
      return;
    }

    const completed = await this.recordCompletion('submit');
    if (!completed) {
      this.solved.set(false);
      return;
    }
    this.solved.set(true);
    this.trackQuickWinCompleted(q.id, 'submit');
    this.showSavedPostPass();
    this.maybePromptLifecycle('coding_submit', q.id);
    this.creditDaily();
    await this.celebrate('submit');
  }

  /** A framework or an HTML/CSS task with checks: they run on its preview, and complete it when they all pass. */
  hasFrameworkStructuredChecks(q: Question | null = this.question()): boolean {
    return (this.isFrameworkTech() || this.isWebTech())
      && Array.isArray((q as any)?.frameworkTests)
      && (q as any).frameworkTests.length > 0;
  }

  async onFrameworkCheckRun(event: FrameworkCheckRunEvent): Promise<void> {
    if (this.showMobileDesktopGuard()) return;
    if (this.pressureActive()) {
      await this.handlePressureFrameworkCheckRun(event);
      return;
    }
    const q = this.question();
    if (q && event.questionId === q.id) {
      this.recordRehearsalChecks(q.id, event.results);
      this.postPass.set(null);
    }
    this.trackFrameworkCheckAnalytics(event);
    await this.completeFrameworkCheckRun(event);
  }

  /** A React task's check run counts toward a running rehearsal, from the panel's button or the footer's. */
  private recordRehearsalChecks(questionId: string, results: readonly TestResult[] | undefined): void {
    const list = Array.isArray(results) ? results : [];
    if (this.rehearsalPhase() !== 'active' || !list.length) return;
    this.rehearsals.record(questionId, list.filter((result) => result.passed).length, list.length);
  }

  private async handlePressureFrameworkCheckRun(event: FrameworkCheckRunEvent): Promise<void> {
    const q = this.question();
    const scenario = this.pressureScenario();
    const round = this.pressureCurrentRound();
    if (!q || !scenario || !round || event.questionId !== q.id) return;

    const results = Array.isArray(event.results) ? event.results : [];
    const passCount = results.filter((result) => result.passed).length;
    const attemptNumber = this.trackChallengeAttemptStarted('run_checks');
    this.trackChallengeAttemptResult(
      'run_checks',
      event.passed ? 'passed' : 'failed',
      attemptNumber,
      passCount,
      results.length,
    );
    this.analytics.track('pressure_round_checks_run', {
      scenario_id: scenario.id,
      question_id: q.id,
      tech: this.tech,
      round_id: round.id,
      round_number: this.pressureRoundIndex() + 1,
      pass_count: passCount,
      total_count: results.length,
      passed: event.passed,
    });

    if (!event.passed || this.pressureCompleted()) return;

    const roundNumber = this.pressureRoundIndex() + 1;
    const newlyCleared = this.pressureClearedRounds() < roundNumber;
    if (newlyCleared) {
      this.pressureClearedRounds.set(roundNumber);
      this.pressureCompletionError.set(null);
      this.analytics.track('pressure_round_cleared', {
        scenario_id: scenario.id,
        question_id: q.id,
        tech: this.tech,
        round_id: round.id,
        round_number: roundNumber,
        total_rounds: scenario.rounds.length,
        elapsed_sec: Math.max(0, Math.round((Date.now() - this.pressureStartedAt) / 1000)),
      });
    }

    const isFinalRound = roundNumber === scenario.rounds.length;
    if (!isFinalRound) {
      if (newlyCleared) {
        this.pressureProgress.markRoundCleared(
          scenario.id,
          q.id,
          this.currentPressureProgressState(),
        );
      }
      return;
    }

    if (!this.auth.isLoggedIn()) {
      this.pressureCompleted.set(true);
      this.pressureProgress.markRoundCleared(
        scenario.id,
        q.id,
        this.currentPressureProgressState(),
      );
      this.pressureProgress.markPendingCompletion(
        scenario.id,
        q.id,
        this.currentPressureProgressState(),
      );
      this.activePanel.set(1);
      this.trackPressureCompleted(false);
      this.endPressureClock();
      this.ensureAuthenticated('coding_pressure');
      return;
    }

    if (newlyCleared) {
      this.pressureProgress.markRoundCleared(
        scenario.id,
        q.id,
        this.currentPressureProgressState(),
      );
    }

    const completed = await this.recordCompletion('tests');
    if (!completed) {
      this.pressureCompletionError.set(
        'Final checks passed, but completion could not be synced. Run the final checks again to retry.',
      );
      return;
    }

    this.pressureCompleted.set(true);
    this.pressureProgress.markRoundCleared(
      scenario.id,
      q.id,
      this.currentPressureProgressState(),
    );
    this.pressureProgress.clearPendingCompletion(scenario.id, q.id);
    this.solved.set(true);
    this.activePanel.set(1);
    this.trackPressureCompleted(true);
    this.endPressureClock();
    this.maybePromptLifecycle('coding_submit', q.id);
    this.creditDaily();
    await this.celebrate('tests');
  }

  private trackPressureCompleted(saved: boolean): void {
    const scenario = this.pressureScenario();
    const q = this.question();
    if (!scenario || !q) return;
    this.analytics.track('pressure_mode_completed', {
      scenario_id: scenario.id,
      question_id: q.id,
      tech: this.tech,
      total_rounds: scenario.rounds.length,
      saved,
      elapsed_sec: Math.max(0, Math.round((Date.now() - this.pressureStartedAt) / 1000)),
    });
  }

  private trackFrameworkCheckAnalytics(event: FrameworkCheckRunEvent): void {
    const q = this.question();
    if (!q || event.questionId !== q.id) return;

    const results = Array.isArray(event.results) ? event.results : [];
    const passCount = results.filter((result) => result.passed).length;
    const totalCount = results.length;
    const attemptNumber = this.trackChallengeAttemptStarted('run_checks');
    this.trackChallengeAttemptResult(
      'run_checks',
      event.passed ? 'passed' : 'failed',
      attemptNumber,
      passCount,
      totalCount,
    );
  }

  /** Marks a task solved without a check deciding it: no checks at all, or a smoke check that has passed. */
  private async markSolvedByHand(q: Question): Promise<void> {
    const attemptNumber = this.trackChallengeAttemptStarted('mark_complete');
    this.trackChallengeAttemptResult('mark_complete', 'manual', attemptNumber);
    if (!this.ensureAuthenticated()) {
      return;
    }
    const completed = await this.recordCompletion('submit');
    if (!completed) {
      this.solved.set(false);
      return;
    }
    this.solved.set(true);
    this.trackQuickWinCompleted(q.id, 'submit');
    this.showSavedPostPass();
    this.maybePromptLifecycle('coding_submit', q.id);
    this.creditDaily();
    await this.celebrate('submit');
  }

  /** An edit makes an earlier pass stale: the smoke check has to pass on the new code before it can be marked. */
  onFrameworkFilesChanged(): void {
    this.smokeChecksPassed.set(false);
  }

  private async completeFrameworkCheckRun(event: FrameworkCheckRunEvent): Promise<void> {
    const q = this.question();
    if (!q || event.questionId !== q.id) return;
    // One check covers the core flow, not the requirements: a pass offers "Mark as solved" instead of solving it.
    if (this.checkCoverage() === 'smoke') {
      this.smokeChecksPassed.set(event.passed);
      return;
    }
    if (!event.passed) {
      return;
    }

    if (!this.ensureAuthenticated()) {
      return;
    }

    const completed = await this.recordCompletion('tests');
    if (!completed) {
      this.solved.set(false);
      return;
    }

    this.solved.set(true);
    this.trackQuickWinCompleted(q.id, 'first_pass');
    this.showSavedPostPass();
    this.maybePromptLifecycle('coding_submit', q.id);
    this.creditDaily();
    await this.celebrate('tests');
  }


  // --- handlers (reuse your global pointer listeners) ---
  startWebColumnDrag = (ev: PointerEvent) => {
    ev.preventDefault();
    this.draggingCols = true;
    this.isDraggingCols.set(true);
    this.startXCols = ev.clientX;
    this.startColsRatio = this.webColsRatio();
    (ev.target as HTMLElement).setPointerCapture(ev.pointerId);
    const stop = () => { this.draggingCols = false; this.isDraggingCols.set(false); document.removeEventListener('pointerup', stop); };
    document.addEventListener('pointerup', stop);
  };

  private onPointerMoveCols = (ev: PointerEvent) => {
    if (!this.draggingCols) return;
    const delta = ev.clientX - this.startXCols;
    let r = this.startColsRatio + delta / window.innerWidth;
    r = Math.max(0.25, Math.min(0.75, r));
    this.zone.run(() => this.webColsRatio.set(r));
  };

  startPreviewDrag = (ev: PointerEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    this.draggingPreview = true;
    this.isDraggingRight.set(true);
    this.startYPreview = ev.clientY;
    this.startPreviewRatio = this.previewRatio();
    (ev.target as HTMLElement).setPointerCapture(ev.pointerId);
    const stop = () => { this.draggingPreview = false; this.isDraggingRight.set(false); document.removeEventListener('pointerup', stop); };
    document.addEventListener('pointerup', stop);
  };

  private onPointerMovePreview = (ev: PointerEvent) => {
    if (!this.draggingPreview || !this.previewSplit) return;
    const rect = this.previewSplit.nativeElement.getBoundingClientRect();
    const delta = ev.clientY - this.startYPreview;
    let r = (rect.height * this.startPreviewRatio + delta) / rect.height;
    r = Math.max(0.2, Math.min(0.9, r));
    this.zone.run(() => this.previewRatio.set(r));
  };

  // ---------- splitters ----------
  startDrag = (ev: PointerEvent) => {
    ev.preventDefault();
    this.dragging = true;
    this.isDraggingHorizontal.set(true);
    this.startY = ev.clientY;
    this.startRatio = this.editorRatio();
    (ev.target as HTMLElement).setPointerCapture(ev.pointerId);
    const stop = () => { this.dragging = false; this.isDraggingHorizontal.set(false); document.removeEventListener('pointerup', stop); };
    document.addEventListener('pointerup', stop);
  };
  private onPointerMove = (ev: PointerEvent) => {
    if (this.isDraggingAside()) { this.onPointerMoveHorizontal(ev); return; } // description/workspace splitter
    if (this.draggingCols) { this.onPointerMoveCols(ev); return; } // middle splitter
    if (this.draggingPreview) { this.onPointerMovePreview(ev); return; } // right splitter

    // HTML ↔ CSS splitter
    if (!this.dragging || !this.splitContainer) return;
    const rect = this.splitContainer.nativeElement.getBoundingClientRect();
    const delta = ev.clientY - this.startY;
    const newEditorPx = rect.height * this.startRatio + delta;
    let newRatio = newEditorPx / rect.height;
    newRatio = Math.max(0.2, Math.min(0.9, newRatio));
    this.zone.run(() => this.editorRatio.set(newRatio));
  };

  private readChallengeSource(): string {
    const raw = String(this.route.snapshot.queryParamMap.get('src') || '').trim().toLowerCase();
    if (!raw) return 'direct';
    if (!/^[a-z0-9_-]{1,64}$/.test(raw)) return 'direct';
    return raw;
  }

  private syncQuickWinContextFromRoute(): void {
    const qp = this.route.snapshot.queryParamMap;
    const entry = String(qp.get('entry') || '').trim().toLowerCase();
    const quickWinFlag = qp.get('quick_win');
    const active = entry === 'dashboard_launcher' && quickWinFlag === '1';

    this.quickWinActive.set(active);
    if (!active) {
      this.quickWinEngaged.set(false);
      this.quickWinCompleted.set(false);
      this.quickWinStartedTracked = false;
      this.quickWinCompletedTracked = false;
      this.quickWinQuestionId = null;
    }
  }

  private syncRouteContextsFromRoute(): void {
    this.syncQuickWinContextFromRoute();
    const requested = String(
      this.route.snapshot.queryParamMap.get('mode') || '',
    ).trim().toLowerCase() === 'pressure';
    const wasActive = this.pressureActive();
    const wasRequested = this.pressureRequested();

    this.pressureRequested.set(requested);
    if (!requested) {
      if (wasActive || wasRequested) {
        this.trackPressureExit(this.pendingPressureExitReason || 'navigation');
        this.endPressureClock();
        this.clearPressureModeState(true);
      }
      this.pendingPressureExitReason = null;
      return;
    }

    const q = this.question();
    if (!q || this.demoMode) return;
    if (
      this.pressureActive()
      && this.pressureScenario()?.supportedQuestions[this.tech as 'react' | 'angular' | 'vue'] === q.id
    ) {
      return;
    }
    if (q.pressureModeAsset) this.pressureLoading.set(true);
    void this.activatePressureMode(q);
  }

  startReviewMode(): void {
    const q = this.question();
    if (!q || this.showMobileDesktopGuard() || !this.reviewSupported()) return;
    void this.openReviewMode(q);
  }

  exitReviewMode(): void {
    this.reviewOpen.set(false);
    if (this.reviewPreviousAsideRatio !== null) {
      this.horizontalRatio.set(this.reviewPreviousAsideRatio);
      this.lastAsideRatio = this.reviewPreviousAsideRatio;
    }
    this.reviewPreviousAsideRatio = null;
  }

  /** Each step of a review reads from its top, wherever the reader had scrolled to in the one before it. */
  onReviewPhase(phase: ReviewModePhase): void {
    this.reviewPhase.set(phase);
    this.scrollDescriptionToTop();
  }

  private scrollDescriptionToTop(): void {
    const content = this.descriptionScroll?.nativeElement;
    if (content) content.scrollTop = 0;
  }

  private async openReviewMode(q: Question): Promise<void> {
    const loadSeq = ++this.reviewLoadSeq;
    const scenario = await firstValueFrom(this.reviewModes.load(String(q.reviewModeAsset || '')));
    // A later task or a second click wins; a scenario for another task never opens here.
    if (loadSeq !== this.reviewLoadSeq || this.question()?.id !== q.id) return;
    if (!scenario || scenario.supportedQuestions[this.tech as ReviewModeTech] !== q.id) return;
    // On a phone the workspace is closed, so a draft left open waits for a wider screen.
    if (this.showMobileDesktopGuard()) return;
    this.reviewScenario.set(scenario);
    // The panel opens on the step its draft left, and reports each move after that.
    this.reviewPhase.set(readReviewDraft(q.id)?.phase ?? 'review');
    this.reviewOpen.set(true);
    this.scrollDescriptionToTop();
    // The diff needs room to read; the workspace keeps the rest.
    if (this.reviewPreviousAsideRatio === null) this.reviewPreviousAsideRatio = this.horizontalRatio();
    this.descCollapsed.set(false);
    this.activePanel.set(0);
    this.horizontalRatio.set(Math.max(0.42, this.horizontalRatio()));
  }

  private async loadRehearsalOffers(q: Question): Promise<void> {
    const loadSeq = ++this.rehearsalLoadSeq;
    const offers = await firstValueFrom(this.rehearsals.forTask(`/${this.tech}/${this.kind}/${q.id}`));
    if (loadSeq !== this.rehearsalLoadSeq || this.question()?.id !== q.id) return;
    this.rehearsalOffers.set(offers);
  }

  startRehearsal(definition: RehearsalDefinition): void {
    const q = this.question();
    if (!q || this.showMobileDesktopGuard() || this.rehearsalAccess() !== 'premium') return;
    this.rehearsals.start(definition, q.id);
    this.showSolutionWarning.set(false);
    this.activePanel.set(0);
    const first = definition.items[0];
    // A sequential rehearsal starts at its first problem, as the interviewer would.
    if (definition.order === 'sequential' && first.questionId !== q.id) {
      void this.router.navigateByUrl(first.path);
    } else {
      this.rehearsals.reach(q.id);
    }
  }

  endRehearsal(): void {
    this.rehearsals.end();
  }

  closeRehearsalReview(): void {
    this.rehearsals.close();
  }

  onJsTestResults(results: TestResult[]): void {
    this.testResults.set(results);
    const q = this.question();
    if (q && results.length && this.rehearsalPhase() === 'active') {
      this.rehearsals.record(q.id, results.filter((result) => result.passed).length, results.length);
    }
  }

  startPressureMode(): void {
    if (this.showMobileDesktopGuard() || !this.pressureSupported()) return;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode: 'pressure' },
      queryParamsHandling: 'merge',
    });
  }

  exitPressureMode(): void {
    if (!this.pressureRequested()) return;
    this.pendingPressureExitReason = 'button';
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  revealNextPressureRound(): void {
    if (this.showMobileDesktopGuard()) return;
    const scenario = this.pressureScenario();
    const q = this.question();
    if (!scenario || !q || !this.pressureReadyForNextRound()) return;

    const nextIndex = Math.min(
      this.pressureRoundIndex() + 1,
      scenario.rounds.length - 1,
    );
    this.pressureRoundIndex.set(nextIndex);
    this.pressureCompletionError.set(null);
    this.pressureProgress.revealRound(
      scenario.id,
      q.id,
      this.currentPressureProgressState(),
    );
    this.analytics.track('pressure_constraint_revealed', {
      scenario_id: scenario.id,
      question_id: q.id,
      tech: this.tech,
      round_id: scenario.rounds[nextIndex]?.id ?? null,
      round_number: nextIndex + 1,
      total_rounds: scenario.rounds.length,
    });
  }

  private async activatePressureMode(q: Question): Promise<void> {
    if (!this.pressureRequested()) return;
    const assetPath = String(q.pressureModeAsset || '').trim();
    if (!assetPath || !this.isFrameworkTech()) {
      this.fallbackFromPressureMode();
      return;
    }

    const loadSeq = ++this.pressureModeLoadSeq;
    this.pressureLoading.set(true);
    const scenario = await firstValueFrom(this.pressureModes.load(assetPath));
    if (
      loadSeq !== this.pressureModeLoadSeq
      || !this.pressureRequested()
      || this.question()?.id !== q.id
    ) {
      return;
    }

    const framework = this.tech as 'react' | 'angular' | 'vue';
    if (!scenario || scenario.supportedQuestions[framework] !== q.id) {
      this.fallbackFromPressureMode();
      return;
    }

    const state = this.pressureProgress.read(
      scenario.id,
      q.id,
      scenario.rounds.length,
    );
    this.pressureScenario.set(scenario);
    this.pressureRoundIndex.set(state.activeRoundIndex);
    this.pressureClearedRounds.set(state.clearedRounds);
    this.pressureCompleted.set(state.completed);
    this.pressureCompletionError.set(null);
    this.pressureLoading.set(false);
    if (state.completed) {
      this.pressureStartedAt = Date.now();
    } else {
      this.pressureStartedAt = this.pressureAttemptStart(scenario.id, q.id);
      this.startPressureClock(scenario.estimatedMinutes);
    }
    this.expandPressureDescription();
    this.activePanel.set(state.completed ? 1 : 0);
    this.pressureProgress.start(scenario.id, q.id, state);

    const startKey = `${scenario.id}:${q.id}:${framework}`;
    if (this.pressureStartTrackedKey !== startKey) {
      this.pressureStartTrackedKey = startKey;
      this.analytics.track('pressure_mode_started', {
        scenario_id: scenario.id,
        question_id: q.id,
        tech: framework,
        access: q.access,
        total_rounds: scenario.rounds.length,
      });
    }

    void this.loadPressureSolutionAsset(scenario, framework, loadSeq);
    if (
      state.completed
      && this.auth.isLoggedIn()
      && this.pressureProgress.hasPendingCompletion(scenario.id, q.id)
    ) {
      void this.claimPendingPressureCompletion(scenario, q, loadSeq);
    }
  }

  private async claimPendingPressureCompletion(
    scenario: PressureModeScenario,
    q: Question,
    loadSeq: number,
  ): Promise<void> {
    const completed = await this.recordCompletion('tests');
    if (
      loadSeq !== this.pressureModeLoadSeq
      || !this.pressureActive()
      || this.question()?.id !== q.id
      || this.pressureScenario()?.id !== scenario.id
    ) {
      return;
    }
    if (!completed) {
      this.pressureCompletionError.set(
        'Your completed interview was restored, but completion could not be synced. Run the final checks again to retry.',
      );
      return;
    }

    this.pressureProgress.markRoundCleared(
      scenario.id,
      q.id,
      this.currentPressureProgressState(),
    );
    this.pressureProgress.clearPendingCompletion(scenario.id, q.id);
    this.solved.set(true);
    this.trackPressureCompleted(true);
    this.maybePromptLifecycle('coding_submit', q.id);
    this.creditDaily();
    await this.celebrate('tests');
  }

  private async loadPressureSolutionAsset(
    scenario: PressureModeScenario,
    framework: 'react' | 'angular' | 'vue',
    loadSeq: number,
  ): Promise<void> {
    const assetPath = scenario.solutionAssets[framework];
    if (!assetPath) return;
    try {
      const raw = await fetchSdkAsset(this.http, assetPath);
      const { files, initialPath } = resolveSolutionFiles(raw);
      if (
        loadSeq !== this.pressureModeLoadSeq
        || !this.pressureActive()
        || this.pressureScenario()?.id !== scenario.id
      ) {
        return;
      }
      this.pressureSolutionFilesMap.set(files);
      this.pressureSolutionOpenPath.set(initialPath);
    } catch {
      if (loadSeq !== this.pressureModeLoadSeq) return;
      this.pressureSolutionFilesMap.set({});
      this.pressureSolutionOpenPath.set('');
    }
  }

  private fallbackFromPressureMode(): void {
    this.pressureRequested.set(false);
    this.clearPressureModeState(true);
    if (!this.isBrowser) return;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private clearPressureModeState(restoreLayout: boolean): void {
    this.pressureModeLoadSeq += 1;
    this.stopPressureClock();
    this.pressureLoading.set(false);
    this.pressureScenario.set(null);
    this.pressureRoundIndex.set(0);
    this.pressureClearedRounds.set(0);
    this.pressureCompleted.set(false);
    this.pressureCompletionError.set(null);
    this.pressureSolutionFilesMap.set({});
    this.pressureSolutionOpenPath.set('');
    this.pressureStartTrackedKey = null;
    this.activePanel.set(0);
    if (this.loginPromptContext === 'coding_pressure') {
      this.configureAuthPrompt('coding_submit');
    }

    if (restoreLayout) {
      if (this.pressurePreviousCollapsed !== null) {
        this.descCollapsed.set(this.pressurePreviousCollapsed);
      }
      if (this.pressurePreviousAsideRatio !== null) {
        this.horizontalRatio.set(this.pressurePreviousAsideRatio);
        this.lastAsideRatio = this.pressurePreviousAsideRatio;
      }
    }
    this.pressurePreviousCollapsed = null;
    this.pressurePreviousAsideRatio = null;
  }

  private pressureClockKey(scenarioId: string, questionId: string): string {
    return `fa:pressure:clock:v1:${this.pressureProgress.itemId(scenarioId, questionId)}`;
  }

  /** When this attempt started, kept for the tab's session: a reload keeps the clock, and Exit lets the next start over. */
  private pressureAttemptStart(scenarioId: string, questionId: string): number {
    const now = Date.now();
    if (!this.isBrowser) return now;
    try {
      const key = this.pressureClockKey(scenarioId, questionId);
      const stored = Number(sessionStorage.getItem(key));
      if (Number.isFinite(stored) && stored > 0 && stored <= now) return stored;
      sessionStorage.setItem(key, String(now));
    } catch {
      // Storage blocked: the clock starts with the page.
    }
    return now;
  }

  private startPressureClock(minutes: number): void {
    this.stopPressureClock();
    if (!this.isBrowser || !(minutes > 0)) return;
    this.pressureNow.set(Date.now());
    this.pressureDeadline.set(this.pressureStartedAt + minutes * 60_000);
    if (this.pressureTimeUp()) return;
    // Outside the zone, as the rehearsal's clock: the signals still schedule change detection, and an hour of
    // countdown does not keep the app from turning stable.
    this.pressureTicker = this.zone.runOutsideAngular(() => setInterval(() => {
      this.pressureNow.set(Date.now());
      if (this.pressureTimeUp()) this.stopPressureTicker();
    }, 1000));
  }

  private stopPressureTicker(): void {
    if (this.pressureTicker === null) return;
    clearInterval(this.pressureTicker);
    this.pressureTicker = null;
  }

  private stopPressureClock(): void {
    this.stopPressureTicker();
    this.pressureDeadline.set(null);
  }

  /** Exit, another task, or every round passed: the countdown stops, and the next attempt starts a clock of its own. */
  private endPressureClock(): void {
    const scenario = this.pressureScenario();
    const q = this.question();
    this.stopPressureClock();
    if (!scenario || !q || !this.isBrowser) return;
    try {
      sessionStorage.removeItem(this.pressureClockKey(scenario.id, q.id));
    } catch {
      // Storage blocked: nothing was kept.
    }
  }

  private expandPressureDescription(): void {
    if (this.pressurePreviousCollapsed === null) {
      this.pressurePreviousCollapsed = this.descCollapsed();
      this.pressurePreviousAsideRatio = this.horizontalRatio();
    }
    this.descCollapsed.set(false);
    this.horizontalRatio.set(Math.max(0.32, this.horizontalRatio()));
  }

  private currentPressureProgressState(): PressureModeProgressState {
    return {
      activeRoundIndex: this.pressureRoundIndex(),
      clearedRounds: this.pressureClearedRounds(),
      completed: this.pressureCompleted(),
    };
  }

  private trackPressureExit(reason: 'button' | 'navigation'): void {
    const scenario = this.pressureScenario();
    const q = this.question();
    if (!scenario || !q) return;
    this.analytics.track('pressure_mode_exited', {
      scenario_id: scenario.id,
      question_id: q.id,
      tech: this.tech,
      round_number: this.pressureRoundIndex() + 1,
      cleared_rounds: this.pressureClearedRounds(),
      completed: this.pressureCompleted(),
      reason,
      elapsed_sec: Math.max(0, Math.round((Date.now() - this.pressureStartedAt) / 1000)),
    });
  }

  dismissQuickWinNextStep(event?: Event): void {
    event?.stopPropagation();
    this.quickWinNextDismissed.set(true);
    this.persistQuickWinNextDismissed(true);
  }

  private markQuickWinEngaged(via: 'run_tests' | 'submit' | 'reveal_solution'): void {
    if (!this.quickWinActive() || this.quickWinEngaged()) return;
    this.quickWinEngaged.set(true);
    this.analytics.track('quick_win_progressed', {
      surface: 'coding_detail',
      selected_intent: 'solve_now',
      is_logged_in: this.auth.isLoggedIn(),
      entry_route: '/dashboard',
      session_id: this.prepAnalyticsSessionId,
      question_id: this.quickWinQuestionId,
      via,
      tech: this.tech,
      kind: this.kind,
    });
  }

  private trackQuickWinStarted(questionId: string): void {
    if (!this.quickWinActive() || this.quickWinStartedTracked) return;
    this.quickWinQuestionId = questionId;
    this.quickWinStartedTracked = true;
    this.analytics.track('quick_win_started', {
      surface: 'coding_detail',
      selected_intent: 'solve_now',
      is_logged_in: this.auth.isLoggedIn(),
      entry_route: '/dashboard',
      session_id: this.prepAnalyticsSessionId,
      question_id: questionId,
      tech: this.tech,
      kind: this.kind,
    });
  }

  private trackQuickWinCompleted(questionId: string, via: 'first_pass' | 'submit'): void {
    if (!this.quickWinActive() || this.quickWinCompletedTracked) return;
    if (this.quickWinQuestionId && this.quickWinQuestionId !== questionId) return;
    this.quickWinCompletedTracked = true;
    this.quickWinCompleted.set(true);
    this.analytics.track('quick_win_completed', {
      surface: 'coding_detail',
      selected_intent: 'solve_now',
      is_logged_in: this.auth.isLoggedIn(),
      entry_route: '/dashboard',
      session_id: this.prepAnalyticsSessionId,
      question_id: questionId,
      via,
      tech: this.tech,
      kind: this.kind,
    });
  }

  continueQuickWinWithTrivia(): void {
    this.analytics.track('next_step_clicked', {
      surface: 'coding_detail',
      selected_intent: 'solve_now',
      is_logged_in: this.auth.isLoggedIn(),
      entry_route: '/dashboard',
      session_id: this.prepAnalyticsSessionId,
      action: 'trivia_explanation',
      question_id: this.quickWinQuestionId,
    });
    this.router.navigate(['/coding'], {
      queryParams: {
        tech: 'javascript',
        kind: 'trivia',
        imp: 'high',
        reset: 1,
        entry: 'dashboard_launcher',
        src: 'dashboard_launcher',
      },
    });
  }

  continueQuickWinWithTrack(): void {
    this.analytics.track('next_step_clicked', {
      surface: 'coding_detail',
      selected_intent: 'solve_now',
      is_logged_in: this.auth.isLoggedIn(),
      entry_route: '/dashboard',
      session_id: this.prepAnalyticsSessionId,
      action: 'guided_plan',
      question_id: this.quickWinQuestionId,
    });
    this.router.navigate(this.studyPlanRoute(), {
      queryParams: { entry: 'dashboard_launcher' },
    });
  }

  private resolvePrepAnalyticsSessionId(): string {
    if (!this.isBrowser) return 'ssr';
    try {
      const existing = sessionStorage.getItem(this.prepAnalyticsSessionKey);
      if (existing) return existing;
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      const next = `prep_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
      sessionStorage.setItem(this.prepAnalyticsSessionKey, next);
      return next;
    } catch {
      return 'browser';
    }
  }

  private readQuickWinNextDismissed(): boolean {
    if (!this.isBrowser) return false;
    try {
      return sessionStorage.getItem(this.quickWinNextDismissedKey) === '1';
    } catch {
      return false;
    }
  }

  private persistQuickWinNextDismissed(value: boolean): void {
    if (!this.isBrowser) return;
    try {
      if (value) sessionStorage.setItem(this.quickWinNextDismissedKey, '1');
      else sessionStorage.removeItem(this.quickWinNextDismissedKey);
    } catch {
      // ignore storage failures
    }
  }

  /**
   * The companies behind a task, for the strip and the lock card. A locked task always asks, since its record also
   * carries the facts the lock page shows; an open task asks only when a company tags it.
   */
  private loadLockedEvidence(q: Question, loadSeq: number): void {
    this.lockedEvidenceSub?.unsubscribe();
    this.lockedEvidenceSub = undefined;
    this.lockedStripExpanded.set(false);
    if (!isQuestionLockedForTier(q, this.auth.user()) && (this.demoMode || !q.companies?.length)) {
      this.lockedEvidence.set(null);
      return;
    }
    this.lockedEvidence.set(undefined);
    this.lockedEvidenceSub = this.taskEvidence.load(this.tech, q.id).subscribe((evidence) => {
      if (this.isActiveLoad(loadSeq)) this.lockedEvidence.set(evidence);
    });
  }

  private trackChallengeViewed(q: Question): void {
    const workspaceType = this.challengeWorkspaceType(q);
    const accessState = this.challengeAccessState(q);
    const key = `${q.id}|${this.challengeSource}|${this.kind}|${workspaceType}|${accessState}`;
    if (this.lastTrackedChallengeOpenKey === key) return;
    this.lastTrackedChallengeOpenKey = key;
    this.analytics.track('challenge_viewed', {
      ...this.challengeEventParams(q),
      workspace_type: workspaceType,
      access_state: accessState,
    });
  }

  private trackChallengeAttemptStarted(actionType: ChallengeActionType): number {
    const q = this.question();
    if (!q) return 0;
    const attemptNumber = ++this.challengeAttemptNumber;
    this.analytics.track('challenge_attempt_started', {
      ...this.challengeEventParams(q),
      workspace_type: this.challengeWorkspaceType(q),
      access_state: this.challengeAccessState(q),
      action_type: actionType,
      attempt_number: attemptNumber,
    });
    return attemptNumber;
  }

  private trackChallengeAttemptResult(
    actionType: ChallengeActionType,
    outcome: ChallengeOutcome,
    attemptNumber: number,
    passCount?: number,
    totalCount?: number,
  ): void {
    const q = this.question();
    if (!q) return;
    this.analytics.track('challenge_attempt_result', {
      ...this.challengeEventParams(q),
      workspace_type: this.challengeWorkspaceType(q),
      access_state: this.challengeAccessState(q),
      action_type: actionType,
      outcome,
      attempt_number: attemptNumber,
      ...(typeof passCount === 'number' ? { pass_count: passCount } : {}),
      ...(typeof totalCount === 'number' ? { total_count: totalCount } : {}),
      elapsed_sec: Math.max(0, Math.round((Date.now() - this.sessionStart) / 1000)),
    });
  }

  private challengeEventParams(q: Question): Record<string, unknown> {
    return {
      question_id: q.id,
      tech: this.tech,
      kind: this.kind,
      src: this.challengeSource,
      auth_state: this.challengeAuthState(),
    };
  }

  private challengeWorkspaceType(q: Question): ChallengeWorkspaceType {
    if (this.pressureRequested()) return 'pressure_checks';
    if (!this.isFrameworkTech() && !this.isWebTech()) return 'js_tests';
    if (this.hasFrameworkStructuredChecks(q)) return 'framework_checks';
    if (this.isFrameworkTech()) return 'framework_manual';
    return 'web_manual';
  }

  private challengeAccessState(q: Question): ChallengeAccessState {
    if (isQuestionLockedForTier(q, this.auth.user())) return 'premium_locked';
    if (this.showMobileDesktopGuard()) return 'mobile_blocked';
    return 'available';
  }

  private challengeAuthState(): ChallengeAuthState {
    const user = this.auth.user();
    if (!user || !this.auth.isLoggedIn()) return 'guest';
    return isProActive(user) ? 'premium' : 'free';
  }

  private configureAuthPrompt(context: AuthPromptContext): void {
    this.loginPromptContext = context;
    this.loginPromptSignupLabel = context === 'coding_pressure'
      ? 'Create account and save'
      : 'Create free account';
    this.loginPromptLoginLabel = context === 'coding_pressure' ? 'Sign in and save' : 'Sign in';
    this.loginPromptTitle = context === 'coding_pressure' ? 'Save Pressure Mode' : 'Save this result';
    const pressureRoundCount = this.pressureScenario()?.rounds.length ?? 0;
    this.loginPromptBody = context === 'coding_pressure'
      ? `Your final checks passed. Create a free account or sign in to save all ${pressureRoundCount} rounds and claim the completion.`
      : 'Create a free account to save solved status and continue with personalized next steps. Already have an account? Sign in.';
  }

  private refreshLockedPersonalization() {
    const profile = this.onboarding.getProfile();
    const framework = preferredFramework(profile, this.tech);
    const free = freeChallengeForFramework(framework);
    // The saved plan is named only under a task of its own framework: a React plan on an Angular task reads as a mix-up.
    this.lockedPersonalizationLine = profile && profile.framework === frameworkFromTech(this.tech)
      ? `Selected path: ${frameworkLabel(framework)} · ${timelineLabel(profile.timeline)}.`
      : '';
    this.lockedPaths = [
      {
        id: 'free_challenge',
        label: free.label,
        route: free.route,
        queryParams: { src: `coding_locked_${this.tech || 'javascript'}` },
      },
      {
        id: 'tracks_preview',
        label: 'Open track previews',
        route: ['/tracks'],
        queryParams: { src: `coding_locked_${this.tech || 'javascript'}` },
      },
      {
        id: 'companies_preview',
        label: 'Browse company previews',
        route: ['/companies'],
        queryParams: { src: `coding_locked_${this.tech || 'javascript'}` },
      },
    ];
  }

  lifecyclePromptTitle(): string {
    if (!this.lifecyclePromptMilestone) return 'Keep your momentum';
    const target = this.lifecyclePrompts.thresholdFor(this.lifecyclePromptMilestone);
    return `${target} solved. Keep momentum while signal is high.`;
  }

  lifecyclePromptBody(): string {
    const profile = this.onboarding.getProfile();
    const framework = preferredFramework(profile, this.tech);
    if (profile) {
      return `You’re progressing on ${frameworkLabel(framework)} with a ${timelineLabel(profile.timeline)}. Pick your next step before context fades.`;
    }
    return 'Capture your progress with a focused next action while this question context is still fresh.';
  }

  dismissLifecyclePrompt() {
    if (this.lifecyclePromptMilestone) {
      this.lifecyclePrompts.markDismissed(this.lifecyclePromptMilestone);
      this.analytics.track('lifecycle_prompt_dismissed', {
        milestone_id: this.lifecyclePromptMilestone,
        solved_total: this.lifecyclePromptSolvedTotal,
        question_id: this.lifecyclePromptQuestionId,
        tech: this.tech,
        kind: this.kind,
        src: this.challengeSource,
      });
    }
    this.lifecyclePromptOpen = false;
  }

  openLifecycleOnboarding() {
    const profile = this.onboarding.getProfile();
    const q = this.question();
    if (this.lifecyclePromptMilestone) {
      this.lifecyclePrompts.markAccepted(this.lifecyclePromptMilestone);
      this.analytics.track('lifecycle_prompt_cta_clicked', {
        action: 'next_actions',
        milestone_id: this.lifecyclePromptMilestone,
        solved_total: this.lifecyclePromptSolvedTotal,
        question_id: q?.id ?? null,
        tech: this.tech,
        kind: this.kind,
        src: this.challengeSource,
        framework: profile?.framework ?? null,
        timeline: profile?.timeline ?? null,
      });
    }
    this.lifecyclePromptOpen = false;
    this.router.navigate(['/onboarding/quick-start'], {
      queryParams: {
        src: 'lifecycle_prompt',
        trigger: 'first_pass',
        tech: this.tech,
        view: profile ? 'next' : undefined,
        question_id: q?.id || undefined,
        difficulty: q?.difficulty || undefined,
      },
    });
  }

  openLifecyclePricing() {
    const profile = this.onboarding.getProfile();
    if (this.lifecyclePromptMilestone) {
      this.lifecyclePrompts.markAccepted(this.lifecyclePromptMilestone);
      this.analytics.track('lifecycle_prompt_cta_clicked', {
        action: 'view_pricing',
        milestone_id: this.lifecyclePromptMilestone,
        solved_total: this.lifecyclePromptSolvedTotal,
        question_id: this.lifecyclePromptQuestionId,
        tech: this.tech,
        kind: this.kind,
        src: this.challengeSource,
        framework: profile?.framework ?? null,
        timeline: profile?.timeline ?? null,
      });
    }
    this.lifecyclePromptOpen = false;
    this.router.navigate(['/pricing'], {
      queryParams: {
        src: 'lifecycle_prompt',
        framework: profile?.framework ?? undefined,
        timeline: profile?.timeline ?? undefined,
      },
    });
  }

  trackLockedPathClick(pathId: string) {
    const profile = this.onboarding.getProfile();
    const q = this.question();
    this.analytics.track('premium_unlock_path_clicked', {
      path_id: pathId,
      context: 'coding_locked',
      question_id: q?.id ?? null,
      tech: this.tech,
      kind: this.kind,
      src: this.challengeSource,
      framework: profile?.framework ?? null,
      timeline: profile?.timeline ?? null,
    });
  }

  private maybePromptLifecycle(source: string, questionId: string) {
    if (!this.auth.isLoggedIn()) return;
    const solvedTotal = this.progress.solvedIds().length;
    const milestone = this.lifecyclePrompts.nextMilestone(solvedTotal);
    if (!milestone) return;

    this.lifecyclePrompts.markShown(milestone);
    this.lifecyclePromptMilestone = milestone;
    this.lifecyclePromptSolvedTotal = solvedTotal;
    this.lifecyclePromptQuestionId = questionId;
    this.lifecyclePromptOpen = true;

    const profile = this.onboarding.getProfile();
    this.analytics.track('lifecycle_prompt_shown', {
      source,
      milestone_id: milestone,
      solved_total: solvedTotal,
      question_id: questionId,
      tech: this.tech,
      kind: this.kind,
      src: this.challengeSource,
      framework: profile?.framework ?? null,
      timeline: profile?.timeline ?? null,
    });
  }

  private maybePromptOnboardingFromPending(questionId: string) {
    if (!this.auth.isLoggedIn() || this.onboarding.isCompleted()) return;
    const trigger = this.onboarding.consumePendingTrigger();
    if (!trigger) return;
    this.maybePromptOnboarding(trigger, questionId);
  }

  private maybePromptOnboarding(reason: 'first_pass' | 'save_prompt', questionId: string) {
    if (!this.auth.isLoggedIn() || this.onboarding.isCompleted()) return;
    this.onboardingPromptReason = reason;
    this.onboardingPromptOpen = true;
    this.analytics.track('onboarding_prompt_shown', {
      src: this.challengeSource,
      trigger: reason,
      question_id: questionId,
      tech: this.tech,
      kind: this.kind,
    });
  }

  dismissOnboardingPrompt() {
    this.onboardingPromptOpen = false;
  }

  openOnboardingQuickStart() {
    const q = this.question();
    this.onboardingPromptOpen = false;
    this.analytics.track('onboarding_started', {
      src: this.challengeSource,
      trigger: this.onboardingPromptReason,
      method: 'coding_prompt',
      question_id: q?.id ?? null,
      tech: this.tech,
      kind: this.kind,
    });
    this.router.navigate(['/onboarding/quick-start'], {
      queryParams: {
        src: this.challengeSource,
        trigger: this.onboardingPromptReason,
        tech: this.tech,
        question_id: q?.id ?? '',
        difficulty: q?.difficulty || undefined,
      },
    });
  }

  private onPointerUp = () => {
    if (this.dragging) this.dragging = false;
    if (this.isDraggingAside()) {
      this.zone.run(() => this.isDraggingAside.set(false));
    }
    if (this.draggingCols) this.draggingCols = false;
    if (this.draggingPreview) this.draggingPreview = false;
  };

  startHorizontalDrag = (ev: PointerEvent) => {
    if (this.showMobileDesktopGuard()) return;
    ev.preventDefault();
    this.asideDragAxis = this.isCompactWorkspace() ? 'y' : 'x';
    this.asideDragStart = this.asideDragAxis === 'y' ? ev.clientY : ev.clientX;
    this.startAsideRatio = this.asideDragAxis === 'y'
      ? this.compactAsideRatio(this.horizontalRatio())
      : this.horizontalRatio();
    this.isDraggingAside.set(true);

    const stop = () => {
      this.isDraggingAside.set(false);
      document.removeEventListener('pointerup', stop);
    };
    (ev.target as HTMLElement).setPointerCapture(ev.pointerId);
    document.addEventListener('pointerup', stop);
  };


  private onPointerMoveHorizontal = (ev: PointerEvent) => {
    if (!this.isDraggingAside()) return;
    const layoutRect = this.codingLayout?.nativeElement.getBoundingClientRect();
    if (!layoutRect) return;

    const currentPointer = this.asideDragAxis === 'y' ? ev.clientY : ev.clientX;
    const layoutExtent = this.asideDragAxis === 'y' ? layoutRect.height : layoutRect.width;
    if (layoutExtent <= 0) return;

    const delta = currentPointer - this.asideDragStart;
    const { min, max } = this.asideRatioBounds(this.asideDragAxis);
    const newRatio = Math.max(min, Math.min(max, this.startAsideRatio + delta / layoutExtent));
    this.zone.run(() => this.horizontalRatio.set(newRatio));
  };

  /**
   * The description's share of the layout. Compact workspaces split into rows, so they keep enough height for both
   * the description and the editor; desktop keeps the width bounds.
   */
  private asideRatioBounds(axis: 'x' | 'y'): { min: number; max: number } {
    if (axis === 'y') return { min: 0.22, max: 0.45 };
    return this.isWebTech() ? { min: 0.18, max: 0.45 } : { min: 0.2, max: 0.8 };
  }

  /** The description splitter's value and limits in percent, for its separator role. */
  asideSplitterAria(): { now: number; min: number; max: number } {
    const axis = this.isCompactWorkspace() ? 'y' : 'x';
    const { min, max } = this.asideRatioBounds(axis);
    const ratio = axis === 'y' ? this.compactAsideRatio(this.horizontalRatio()) : this.horizontalRatio();
    return { now: Math.round(ratio * 100), min: Math.round(min * 100), max: Math.round(max * 100) };
  }

  /** Arrow keys move the description splitter as dragging does. */
  onAsideSplitterKey(ev: KeyboardEvent): void {
    if (this.showMobileDesktopGuard()) return;
    const axis = this.isCompactWorkspace() ? 'y' : 'x';
    const current = axis === 'y' ? this.compactAsideRatio(this.horizontalRatio()) : this.horizontalRatio();
    const next = splitterKeyRatio(ev.key, current, this.asideRatioBounds(axis), axis);
    if (next === null) return;
    ev.preventDefault();
    this.horizontalRatio.set(next);
  }

  private compactAsideRatio(ratio: number): number {
    return Math.max(0.22, Math.min(0.45, ratio));
  }

  closePreview(immediate = false) {
    if (this.previewCloseTimer) clearTimeout(this.previewCloseTimer);
    this.previewVisible = false;
    this.previewOnlyLoading.set(false);
    const release = () => {
      try { if (this.previewObjectUrl) URL.revokeObjectURL(this.previewObjectUrl); } catch { }
      this.previewObjectUrl = null;
      this.previewOnlyUrl = null;
      this.previewCloseTimer = undefined;
    };
    if (immediate) release();
    else this.previewCloseTimer = setTimeout(release, 200);
  }

  openPreview() {
    if (this.showMobileDesktopGuard() || !this.lastPreviewHtml) return;
    if (this.previewCloseTimer) clearTimeout(this.previewCloseTimer);
    this.previewOnlyLoading.set(true);
    try { if (this.previewObjectUrl) URL.revokeObjectURL(this.previewObjectUrl); } catch { }
    const blob = new Blob([this.lastPreviewHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    this.previewObjectUrl = url;
    this.previewOnlyUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    this.previewVisible = true;
  }

  onPreviewIframeLoad() {
    this.previewOnlyLoading.set(false);
  }

  onPreviewIframeError() {
    this.previewOnlyLoading.set(false);
  }

  // Replace the right preview with the official solution (no modal)
  openSolutionPreview() {
    if (this.showMobileDesktopGuard()) return;
    this.webPanel?.openSolutionPreview();
  }

  // Go back to the user’s code in the right preview
  closeSolutionPreview() { this.webPanel?.closeSolutionPreview?.(); }

  private exitFrameworkSolutionPreview() {
    if (!this.showingFrameworkSolutionPreview()) return;
    this.showingFrameworkSolutionPreview.set(false);
  }

  openFrameworkSolutionPreview() {
    if (this.showMobileDesktopGuard()) return;
    void this.frameworkPanel?.openSolutionPreview();
  }

  async closeFrameworkSolutionPreview() {
    await this.frameworkPanel?.closeSolutionPreview();
  }

  // ---------- reset ----------
  async resetQuestion() {
    if (this.showMobileDesktopGuard()) return;
    const q = this.question();
    if (!q || this.resetting()) return;

    this.resetting.set(true);
    try {
      // --- common preview cleanup (blob URLs, modal, solution flag) ---
      try { if (this.previewObjectUrl) URL.revokeObjectURL(this.previewObjectUrl); } catch { /* noop */ }
      this.previewObjectUrl = null;
      this.previewVisible = false;
      this.previewOnlyUrl = null;
      this.previewOnlyLoading.set(false);
      // clear right-side iframe immediately to avoid “stale” page
      this.setPreviewHtml(null);

      if (this.isFrameworkTech()) {
        this.frameworkPanel?.resetToStarter();
      } else if (this.isWebTech()) {
        this.webPanel?.externalResetToDefault?.();
        // Parent does not manage web preview or storage anymore
        this.topTab.set('tests');
        this.subTab.set('tests');
      }
      else {
        // Plain JS/TS
        this.jsPanel?.resetToDefault?.();
        this.jsPanel?.initFromQuestion();
        this.topTab.set('code');
        this.subTab.set('tests');
      }

      // --- common cleanup / flags ---
      this.consoleEntries.set([]);
      this.testResults.set([]);
      this.hasRunTests = false;
      if (!this.pressureActive()) {
        this.solved.set(false);
        try { await this.progress.unmarkSolved(q.id); } catch { }
      }
    } finally {
      this.resetting.set(false);
    }
  }

  copyExamples() {
    const examples = this.combinedExamples();
    if (!examples) return;
    navigator.clipboard
      .writeText(examples)
      .then(() => {
        this.copiedExamples.set(true);
        setTimeout(() => this.copiedExamples.set(false), 1200);
      })
      .catch(() => { });
  }

  copySolutionCode() {
    const code = this.solutionCodeFor(this.getActiveJsLang()) || '';
    if (!code.trim()) {
      return;
    }
    navigator.clipboard
      .writeText(code)
      .then(() => {
        this.copiedExamples.set(true);
        setTimeout(() => this.copiedExamples.set(false), 1200);
      })
      .catch(() => { });
  }

  goToCustomTests(e?: Event) { if (e) e.preventDefault(); this.topTab.set('tests'); this.subTab.set('tests'); }

  loadSolutionCode() {
    if (this.showMobileDesktopGuard()) return;
    const q = this.question();
    if (!q) return;

    // --- Framework techs: use solutionAsset files, not inline snippets ---
    if (this.isFrameworkTech()) {
      const sol = this.activeSolutionFilesMap();
      if (Object.keys(sol || {}).length) {
        this.frameworkPanel?.applySolutionFiles();
        return;
      }
      // If no solutionAsset, fall through to legacy snippet behavior.
    }

    // --- Non-framework (JS/TS, etc.): keep existing behavior ---
    if (this.isWebTech()) return; // web panel handles its own solution

    const lang = this.getActiveJsLang();
    const s = this.structuredSolution();
    const first = s?.approaches?.[0];

    let value = '';

    if (first) {
      value = (lang === 'ts')
        ? (first.codeTs ?? '')
        : (first.codeJs ?? '');
    }

    if (!value?.trim()) {
      const block = this.solutionInfo();
      value = (lang === 'ts')
        ? (block.codeTs ?? '')
        : (block.codeJs ?? '');
    }

    if (!value?.trim()) return;

    const firstDecisionGraph = this.resolveApproachDecisionGraphSelection(first || null, 0);
    this.jsPanel?.applySolution(value, {
      decisionGraphAsset: firstDecisionGraph.asset,
      decisionGraphKey: firstDecisionGraph.key,
    });
    this.topTab.set('code');
  }

  private solutionCodeFor(lang: 'js' | 'ts'): string {
    const s = this.structuredSolution();
    const first = s?.approaches?.[0];
    if (first) return lang === 'ts' ? (first.codeTs ?? '') : (first.codeJs ?? '');
    const legacy = this.solutionInfo();
    return (lang === 'ts' && (legacy.codeTs?.trim()?.length)) ? legacy.codeTs : legacy.codeJs;
  }

  cancelSolutionReveal() {
    this.showSolutionWarning.set(false);
    this.activePanel.set(0);
  }

  onChildLang(lang: 'js' | 'ts') {
    this.currentJsLang.set(lang);
  }

  private creditDaily(): void {
    const q = this.question();
    if (!q) return;
    this.daily.markCompletedById(this.kind as any, q.id);
  }

  private async fireConfetti(): Promise<void> {
    const mod: any = await import('canvas-confetti');
    const confetti = (mod.default || mod) as (opts: any) => void;

    const count = 140;
    const defaults = { spread: 70, ticks: 90, gravity: 0.9, scalar: 1 };

    const fire = (ratio: number, opts: any = {}) =>
      confetti({ particleCount: Math.floor(count * ratio), ...defaults, ...opts });

    fire(0.30, { startVelocity: 45, origin: { x: 0.15, y: 0.2 } });
    fire(0.30, { startVelocity: 45, origin: { x: 0.85, y: 0.2 } });
    fire(0.20, { spread: 100, decay: 0.92, scalar: 0.9, origin: { y: 0.35 } });
    fire(0.20, { spread: 120, startVelocity: 55, origin: { y: 0.35 } });
  }

  private async celebrate(_reason: 'tests' | 'submit'): Promise<void> {
    try { await this.fireConfetti(); } catch { }
  }

  private xpFor(q: Question): number {
    return Number((q as any).xp ?? 20);
  }
  private async recordCompletion(reason: 'tests' | 'submit'): Promise<boolean> {
    const q = this.question();
    if (!q) return false;
    if (this.recorded) return true;
    this.postPassReward.set(null);

    const minutes = Math.max(1, Math.round((Date.now() - this.sessionStart) / 60000));
    try {
      const res: any = await firstValueFrom(this.activity.complete({
        kind: this.kind,
        tech: this.tech,
        itemId: q.id,
        source: 'tech',
        durationMin: minutes,
        xp: this.xpFor(q),
        difficulty: q.difficulty,
      }));

      if (res?.pending) {
        return false;
      }

      if (res?.credited === false && !res?.stats) {
        return false;
      }

      if (Array.isArray(res?.solvedQuestionIds)) {
        this.progress.setSolvedIds(res.solvedQuestionIds);
      } else {
        this.progress.markSolvedLocal(q.id);
      }

      // Whoever has moved on by now is on a task whose own pass still has to be sent.
      if (this.question()?.id === q.id) {
        this.recorded = true;
        this.postPassReward.set({
          xp: Math.max(0, Number(res?.xpAwarded || 0)),
          streak: Math.max(0, Number(res?.stats?.streak?.current || 0)),
        });
      }
      const actionType: ChallengeActionType = reason === 'tests'
        ? (this.isFrameworkTech() || this.isWebTech() ? 'run_checks' : 'run_tests')
        : (this.isFrameworkTech() || this.isWebTech() ? 'mark_complete' : 'run_tests');
      this.analytics.track('challenge_completion_saved', {
        ...this.challengeEventParams(q),
        workspace_type: this.challengeWorkspaceType(q),
        access_state: this.challengeAccessState(q),
        action_type: actionType,
        outcome: actionType === 'mark_complete' ? 'manual' : 'passed',
        elapsed_sec: Math.max(0, Math.round((Date.now() - this.sessionStart) / 1000)),
      });
      return true;
    } catch {
      return false;
    }
  }

  langFromPath(p: string): 'typescript' | 'javascript' | 'html' | 'css' | 'json' | 'plaintext' {
    const lc = (p || '').toLowerCase();
    if (lc.endsWith('.ts') || lc.endsWith('.tsx')) return 'typescript';
    if (lc.endsWith('.js') || lc.endsWith('.jsx')) return 'javascript';
    if (lc.endsWith('.html')) return 'html';
    if (lc.endsWith('.css') || lc.endsWith('.scss')) return 'css';
    if (lc.endsWith('.json')) return 'json';
    return 'plaintext';
  }

  openFile(path: string) {
    const files = this.filesMap();
    if (!path || !(path in files)) return;
    this.openPath.set(path);
    this.frameworkEntryFile = path;
    this.editorContent.set(files[path] ?? '');
  }

  toggleFiles() { this.showFileDrawer.set(!this.showFileDrawer()); }
  closeFiles() { this.showFileDrawer.set(false); }

  isWebTech(): boolean { return this.tech === 'html' || this.tech === 'css'; }
  isHtmlTech(): boolean { return this.tech === 'html'; }
  isFrameworkTech(): boolean { return this.tech === 'angular' || this.tech === 'react' || this.tech === 'vue'; }
  /** Explain failure is part of the JavaScript editor. The others show the check's failed step and its reason. */
  hasExplainFailure(): boolean { return !this.isFrameworkTech() && !this.isWebTech(); }

  interviewQuestionsHubRoute(): any[] {
    return [this.interviewQuestionsHubPath()];
  }

  codingChallengeBreadcrumbRoute(): any[] {
    return ['/coding'];
  }

  codingChallengeBreadcrumbQueryParams(): Record<string, string> {
    const tech = String(this.tech || '').trim().toLowerCase();
    return tech ? { tech, kind: 'coding' } : { kind: 'coding' };
  }

  codingChallengeBreadcrumbLabel(): string {
    switch ((this.tech || '').toLowerCase()) {
      case 'javascript':
        return 'JavaScript coding challenges';
      case 'react':
        return 'React coding challenges';
      case 'angular':
        return 'Angular coding challenges';
      case 'vue':
        return 'Vue coding challenges';
      case 'html':
        return 'HTML coding challenges';
      case 'css':
        return 'CSS Coding Challenges';
      default:
        return 'Coding challenges';
    }
  }

  questionBreadcrumbLabel(q: Question | null = this.question()): string {
    const explicit = stripInlineMarkup(String(q?.seo?.h1IntentLabel || '')).trim();
    if (explicit) return explicit;

    // Titles may mark code with backticks; the breadcrumb and its JSON-LD name stay plain text.
    const heading = stripInlineMarkup(String(q?.seo?.h1 || q?.title || '')).trim();
    return heading.split(':')[0]?.trim() || heading;
  }

  interviewQuestionsHubLabel(): string {
    switch ((this.tech || '').toLowerCase()) {
      case 'javascript':
        return 'JavaScript interview questions';
      case 'react':
        return 'React interview questions';
      case 'angular':
        return 'Angular interview questions';
      case 'vue':
        return 'Vue.js interview questions';
      case 'html':
        return 'HTML interview questions';
      case 'css':
        return 'CSS interview questions';
      default:
        return 'Frontend interview questions';
    }
  }

  studyPlanRoute(): any[] {
    const tech = (this.tech || '').toLowerCase();
    if (tech === 'javascript') return ['/guides', 'framework-prep', 'javascript-prep-path', 'mastery'];
    if (tech === 'html' || tech === 'css') return ['/tracks', 'crash-7d', 'preview'];
    return ['/tracks', 'foundations-30d', 'preview'];
  }

  studyPlanLabel(): string {
    const tech = (this.tech || '').toLowerCase();
    if (tech === 'javascript') return 'JavaScript mastery study plan';
    if (tech === 'html' || tech === 'css') return '7-day crash study plan';
    return '30-day foundations study plan';
  }

  frameworkPrepRoute(): any[] {
    const slug = this.frameworkPrepSlugForTech();
    return slug ? ['/guides/framework-prep', slug] : ['/guides/framework-prep'];
  }

  hasFrameworkPrepPath(): boolean {
    return this.frameworkPrepSlugForTech() !== null;
  }

  frameworkPrepLabel(): string {
    switch ((this.tech || '').toLowerCase()) {
      case 'javascript':
        return 'JavaScript';
      case 'react':
        return 'React';
      case 'angular':
        return 'Angular';
      case 'vue':
        return 'Vue';
      default:
        return 'Framework';
    }
  }

  private studyPlanPath(): string {
    const tech = (this.tech || '').toLowerCase();
    if (tech === 'javascript') return '/guides/framework-prep/javascript-prep-path/mastery';
    if (tech === 'html' || tech === 'css') return '/tracks/crash-7d/preview';
    return '/tracks/foundations-30d/preview';
  }

  private frameworkPrepPath(): string {
    const slug = this.frameworkPrepSlugForTech();
    return slug ? `/guides/framework-prep/${slug}` : '/guides/framework-prep';
  }

  private frameworkPrepSlugForTech(): string | null {
    switch ((this.tech || '').toLowerCase()) {
      case 'javascript':
        return 'javascript-prep-path';
      case 'react':
        return 'react-prep-path';
      case 'angular':
        return 'angular-prep-path';
      case 'vue':
        return 'vue-prep-path';
      default:
        return null;
    }
  }

  private interviewQuestionsHubPath(): string {
    switch ((this.tech || '').toLowerCase()) {
      case 'javascript':
      case 'react':
      case 'angular':
      case 'vue':
      case 'html':
      case 'css':
        return `/${this.tech}/interview-questions`;
      default:
        return '/interview-questions';
    }
  }

  private rebuildTimer: any = null;
  private scheduleRebuild() {
    if (this.rebuildTimer) clearTimeout(this.rebuildTimer);
    this.rebuildTimer = setTimeout(() => {
      // guard so preview errors never take down the app
      this.rebuildFrameworkPreview().catch(err => {
        this.setPreviewHtml(null);
      });
    }, 200);
  }

  /** Rebuilds the preview iframe for framework techs using the saved files */
  async rebuildFrameworkPreview() {
    try {
      const files = this.filesMap();
      const html = await this.previewBuilder.build(this.tech as 'react' | 'angular' | 'vue', files);
      this.setPreviewHtml(html || null);
    } catch (e) {
      this.setPreviewHtml(null);
    }
  }

  private setPreviewHtml(html: string | null) {
    const frameEl = this.previewFrame?.nativeElement;
    const current = this._previewUrl() || null;
    writeHtmlToIframe(frameEl, this.sanitizer, html, current, v => this._previewUrl.set(v));
  }

  isOpen = (p: string) => this.openDirs().has(p);
  toggleDir(p: string) {
    const s = new Set(this.openDirs());
    if (s.has(p)) s.delete(p); else s.add(p);
    this.openDirs.set(s);
  }

  private buildTree(paths: string[]): TreeNode[] {
    // build a trie
    const root: Record<string, any> = {};
    for (const full of paths) {
      const parts = full.split('/').filter(Boolean);
      let cur = root;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const isFile = i === parts.length - 1;
        cur[part] = cur[part] || (isFile ? { __file: full } : { __dir: true });
        cur = isFile ? cur : cur[part];
      }
    }

    const toNodes = (node: any, prefix: string): TreeNode[] => {
      const dirs: TreeNode[] = [];
      const files: TreeNode[] = [];

      for (const key of Object.keys(node).sort()) {
        const v = node[key];
        if (v?.__dir) {
          const path = prefix ? `${prefix}/${key}` : key;
          dirs.push({ type: 'dir', name: key, path, children: toNodes(v, path) });
        } else if (v?.__file) {
          const full = v.__file as string;
          const name = key;
          // optional crumb (parent dirs) for context on similarly named files
          const crumb = prefix || '';
          files.push({ type: 'file', name, path: full, crumb });
        }
      }

      // folders first, then files
      return [...dirs, ...files];
    };

    return toNodes(root, '');
  }

  // Tree roots computed from your existing file list
  treeRoots = computed<TreeNode[]>(() => this.buildTree(this.fileList()));

  /** Open all directory paths derived from the file list */
  private openAllDirsFromPaths(paths: string[]) {
    const opened = new Set(this.openDirs());
    for (const full of paths) {
      const parts = full.split('/').filter(Boolean);
      let pref = '';
      // open every parent directory for this file
      for (let i = 0; i < parts.length - 1; i++) {
        pref = pref ? `${pref}/${parts[i]}` : parts[i];
        opened.add(pref);
      }
    }
    this.openDirs.set(opened);
  }

  // ---- Description normalizers ----
  descSummary = computed(() => this.descriptionText());

  interviewFocusSummary = computed(() => {
    const q = this.question();
    return this.displayText(String((q as any)?.interviewFocus?.summary || '').trim());
  });

  interviewFocusItems = computed<string[]>(() => {
    const q = this.question();
    const items = (q as any)?.interviewFocus?.tests;
    return Array.isArray(items)
      ? items.map((item) => this.displayText(String(item || '').trim())).filter(Boolean)
      : [];
  });

  questionTimeboxLabel = computed(() => {
    const q = this.question();
    const minutes = Number((q as any)?.estimatedMinutes ?? (q as any)?.durationMin ?? (q as any)?.durationMinutes ?? 0);
    if (!Number.isFinite(minutes) || minutes <= 0) return '';
    if (minutes === 40) return '35-45 min';
    return `${Math.max(1, Math.round(minutes))} min`;
  });

  assessedSkillChips = computed<string[]>(() => {
    const specs = this.descSpecs();
    const focusRaw = specs?.techFocus;
    const focus = Array.isArray(focusRaw) ? focusRaw : [];
    return focus
      .map((item) => this.displayText(String(item || '').trim()))
      .filter(Boolean)
      .slice(0, 8);
  });

  hasInterviewHeroMeta = computed(() =>
    !!(this.interviewFocusSummary() || this.questionTimeboxLabel() || this.assessedSkillChips().length || this.interviewFocusItems().length)
  );

  descArgs = computed(() => {
    const q = this.question(); if (!q) return [] as Array<{ name: string; type?: string; desc?: string }>;
    if (q.description && typeof q.description === 'object') {
      return (q.description as StructuredDescription).arguments || [];
    }
    return [];
  });

  descReturns = computed(() => {
    const q = this.question(); if (!q) return null as null | { type?: string; desc?: string };
    if (q.description && typeof q.description === 'object') {
      return (q.description as StructuredDescription).returns || null;
    }
    return null;
  });

  // keep your existing descriptionExamples()/combinedExamples()

  // ---- Solution normalizer ----
  solutionInfo = computed(() => {
    const q = this.question();
    if (!q || !this.canAccessQuestionSolution(q)) {
      return { explanation: '', codeJs: '', codeTs: '' };
    }
    const block = (q as any).solutionBlock as { explanation?: string; codeJs?: string; codeTs?: string } | undefined;

    // preferred: solutionBlock
    if (block) {
      return {
        explanation: block.explanation || (q.solution || ''),
        codeJs: block.codeJs || (q.solution ?? ''),   // fallback to legacy strings
        codeTs: block.codeTs || (q as any).solutionTs || ''
      };
    }

    // legacy: use solution as code/explanation best-effort
    return {
      explanation: (q.solution && /\w/.test(q.solution) ? q.solution : ''),
      codeJs: (q as any).solution || '',
      codeTs: (q as any).solutionTs || ''
    };
  });

  // NORMALIZED access to the *new* structured solution (keeps legacy fallback)
  structuredSolution = computed<FASolutionBlock>(() => {
    const q = this.question();
    if (!q || !this.canAccessQuestionSolution(q)) return {};
    const block = (q as any)?.solutionBlock as FASolutionBlock | undefined;
    if (block) return block;
    const legacy = this.solutionInfo();
    // A legacy solution is the fixed code itself: show it as code the editor can load, not as an overview in prose.
    if (legacy.codeJs.trim() || legacy.codeTs.trim()) {
      return { approaches: [{ title: 'The fixed code', codeJs: legacy.codeJs, ...(legacy.codeTs ? { codeTs: legacy.codeTs } : {}) }] };
    }
    return { overview: legacy.explanation };
  });

  /**
   * First paragraph of the authored solution overview. The description panel
   * shows it so phones (which never mount the workspace) and the initial HTML
   * carry the answer without opening the closed solution tab. Locked questions
   * yield nothing because structuredSolution() is already empty for them.
   */
  solutionIdea = computed<string>(() => {
    // The prerendered page has no `mode`, so the first browser render keeps the idea the server drew and hydrates it;
    // a pressure round removes it once the browser view is ready. Dropping it during hydration left the server's open
    // <details> orphaned beside the pressure panel.
    if (this.demoMode || (this.pressureRequested() && this.browserViewReady())) return '';
    const overview = String(this.structuredSolution()?.overview ?? '').trim();
    if (!overview) return '';
    return overview.split(/\n\s*\n/)[0].trim();
  });

  /**
   * Open in the initial HTML, so crawlers and readers without scripts see it; collapsed in the browser, on phones as
   * on desktops, so the idea does not spoil a reader's own first attempt. It opens with one tap.
   */
  solutionIdeaOpen = computed<boolean>(() => !this.isBrowser);

  curatedNextStepsOnly = computed<boolean>(() => this.structuredSolution()?.curatedNextStepsOnly === true);

  // Convenience getters for template
  approaches = computed<FAApproach[]>(() => {
    const arr = this.structuredSolution()?.approaches ?? [];
    // Map to prettified copies for display
    return arr.map(ap => ({
      ...ap,
      codeHtml: this.prettifyHtml(this.unescapeJsLiterals(ap.codeHtml ?? '')),
      codeCss: this.prettifyCss(this.unescapeJsLiterals(ap.codeCss ?? '')),
      // keep JS/TS as-is
      codeJs: ap.codeJs,
      codeTs: ap.codeTs,
    }));
  });

  hasAnyNotes = computed<boolean>(() => {
    const n = this.structuredSolution()?.notes;
    return !!(n && ((n.pitfalls?.length ?? 0) + (n.edgeCases?.length ?? 0) + (n.techniques?.length ?? 0)));
  });

  // Authored failure hints of this question, rendered statically with the
  // solution so the prerendered page carries them for readers and crawlers.
  commonMistakes = computed<FailureHint[]>(() => {
    const q = this.question();
    if (!q || !this.canAccessQuestionSolution(q)) return [];
    return listQuestionFailureHints(q.id);
  });

  // Pick code for current lang
  codeFor(ap: FAApproach): string {
    return this.currentJsLang() === 'ts'
      ? (ap.codeTs ?? '')
      : (ap.codeJs ?? '');
  }

  private resolveApproachDecisionGraphSelection(
    ap: FAApproach | null | undefined,
    approachIndex: number,
  ): { asset: string | null; key: string | null } {
    const explicitAsset = String(ap?.decisionGraphAsset || '').trim();
    const explicitKey = String(ap?.decisionGraphKey || '').trim();

    const q = this.question();
    if (!q) {
      return {
        asset: explicitAsset || null,
        key: explicitKey || null,
      };
    }
    if (!Number.isFinite(approachIndex) || approachIndex < 0) {
      return {
        asset: explicitAsset || String((q as any)?.decisionGraphAsset || '').trim() || null,
        key: explicitKey || null,
      };
    }

    const questionAsset = String((q as any)?.decisionGraphAsset || '').trim();
    if (explicitAsset) {
      return {
        asset: explicitAsset,
        key: explicitKey || null,
      };
    }

    if (questionAsset) {
      return {
        asset: questionAsset,
        key: explicitKey || `approach${approachIndex + 1}`,
      };
    }

    return {
      asset: null,
      key: explicitKey || null,
    };
  }

  // Load one approach directly into the appropriate editor
  loadApproach(ap: FAApproach, approachIndex: number) {
    // A rehearsal's draft is the person's own attempt; its review is read-only.
    if (this.showMobileDesktopGuard() || this.rehearsalPhase()) return;
    // 1) HTML/CSS questions → delegate to web panel
    if (this.isWebTech()) {
      const html = this.prettifyHtml(this.unescapeJsLiterals(ap.codeHtml ?? ''));
      const css = this.prettifyCss(this.unescapeJsLiterals(ap.codeCss ?? ''));
      const payload: { html?: string; css?: string } = {};

      if (html.trim()) payload.html = html;
      if (css.trim()) payload.css = css;

      this.webPanel?.applySolution(payload);
      this.topTab.set('html');
      return;
    }

    // 2) Framework questions (Angular / React / Vue)
    if (this.isFrameworkTech()) {
      // Prefer solutionAsset files if present: hand off to framework panel
      const sol = this.activeSolutionFilesMap();
      if (sol && Object.keys(sol).length) {
        this.frameworkPanel?.applySolutionFiles();
        return;
      }

      // Fallback: if this approach has inline framework code, push it into the current file
      const code =
        (ap.codeTs && ap.codeTs.trim())
          ? ap.codeTs
          : (ap.codeJs || '');

      if (!code?.trim()) return;

      // Let the framework panel handle saving + preview rebuild
      this.frameworkPanel?.onFrameworkCodeChange(code);
      return;
    }

    // 3) Plain JS / TS questions
    const lang = this.getActiveJsLang();
    let code = lang === 'ts'
      ? (ap.codeTs ?? '')
      : (ap.codeJs ?? '');

    // Fallback: if selected lang empty, but other exists, use that.
    if (!code.trim()) {
      code = (ap.codeTs || ap.codeJs || '');
    }

    if (!code.trim()) return;

    const selection = this.resolveApproachDecisionGraphSelection(ap, approachIndex);
    this.jsPanel?.applySolution(code, {
      decisionGraphAsset: selection.asset,
      decisionGraphKey: selection.key,
    });
    this.topTab.set('code');
  }

  // Tiny copier (you already have copySolutionCode for the legacy case)
  async copyText(text: string) {
    const value = text ?? '';
    if (!value.trim()) {
      return;
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
      } else {
        // Fallback for older / restricted environments
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }

      this.copiedSolutionFile.set(true);
      setTimeout(() => this.copiedSolutionFile.set(false), 1200);
    } catch (err) {
    }
  }

  // Render markdown-lite to safe HTML using your existing explanation parser
  md(s?: string): string {
    return this.explanationToHtml(s ?? '');
  }

  // Convenience for showing the code in the Solution tab in the current JS/TS choice
  solutionCodeForCurrentLang = computed(() => {
    const s = this.structuredSolution();
    const first = (s?.approaches && s.approaches[0]) || null;
    if (first) return this.codeFor(first);

    // fallback to legacy single block
    const legacy = this.solutionInfo();
    return this.currentJsLang() === 'ts' && (legacy.codeTs?.trim()?.length)
      ? legacy.codeTs
      : legacy.codeJs;
  });

  onSolutionTabClick() {
    if (this.solutionLocked()) return;
    if (this.pressureActive()) {
      if (this.descriptionCollapsed()) this.toggleDescription();
      this.showSolutionWarning.set(false);
      this.activePanel.set(1);
      return;
    }
    if (this.descriptionCollapsed()) this.toggleDescription();
    this.activePanel.set(1);
    // Only warn when it makes sense (course context, etc.)
    if (this.shouldWarnForSolution()) {
      this.showSolutionWarning.set(true);
    } else {
      this.showSolutionWarning.set(false);
      this.trackSolutionViewed();
      this.markQuickWinEngaged('reveal_solution');
    }
  }

  // “View solution” from the warning — don’t overwrite code.
  confirmSolutionReveal() {
    this.showSolutionWarning.set(false);
    this.activePanel.set(1); // shows read-only solution panel
    this.trackSolutionViewed();
    this.markQuickWinEngaged('reveal_solution');
  }

  private trackSolutionViewed(): void {
    const q = this.question();
    if (!q || this.solutionViewedTracked) return;
    this.solutionViewedTracked = true;
    this.analytics.track('view_solution', {
      question_id: q.id,
      tech: this.tech,
      kind: this.kind,
      src: this.challengeSource,
    });
  }

  // Keep a dedicated overwrite action
  loadSolutionIntoEditor() {
    if (this.showMobileDesktopGuard() || this.rehearsalPhase()) return;
    // For frameworks: delegate to panel; for JS/TS keep existing behavior.
    if (this.isFrameworkTech()) {
      this.frameworkPanel?.applySolutionFiles(this.solutionCurrentPath());
      return;
    }
    this.loadSolutionCode(); // JS/TS legacy
  }

  // Turn "### Heading" into bold titles and strip emoji bullets.
  // Also wrap inline `code` in <code>. Returns a string for [innerHTML] (sanitized in template).
  private explanationToHtml(raw: string): string {
    if (!raw || !raw.trim()) {
      return '<p class="sol-p">No explanation provided.</p>';
    }

    // Decode any HTML entities that may have been double-escaped
    raw = this.decodeHtmlEntities(raw);

    // Best-effort strip of emoji pictographs (optional)
    try { raw = raw.replace(/[\p{Extended_Pictographic}\u2600-\u27BF]/gu, ''); } catch { /* ignore */ }

    const lines = raw.replace(/\r\n?/g, '\n').split('\n');

    const escapeHtml = (t: string) =>
      t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

    // Renders inline `code` and **bold** spans safely
    const renderInline = (t: string): string => {
      let out = '';
      let last = 0;
      const re = /`([^`]+)`|\*\*(?=\S)([^*\n]+?)(?<=\S)\*\*/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(t))) {
        out += escapeHtml(t.slice(last, m.index));         // text before the span
        out += m[1] !== undefined
          ? `<code>${escapeHtml(m[1])}</code>`
          : `<strong>${renderInline(m[2])}</strong>`;
        last = re.lastIndex;
      }
      out += escapeHtml(t.slice(last));                    // tail
      return out;
    };

    let html = '';
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) { html += '</ul>'; inUl = false; }
      if (inOl) { html += '</ol>'; inOl = false; }
    };

    for (const rawLine of lines) {
      const line = rawLine.trimRight();

      // blank line -> break paragraph/list
      if (!line.trim()) { closeLists(); continue; }

      // "### Heading"
      const mH3 = /^###\s*(.+)$/.exec(line);
      if (mH3) {
        closeLists();
        html += `<h3 class="sol-h3">${escapeHtml(mH3[1])}</h3>`;
        continue;
      }

      // ordered list: "1. Something"
      const mOl = /^\d+\.\s+(.+)$/.exec(line);
      if (mOl) {
        if (inUl) { html += '</ul>'; inUl = false; }
        if (!inOl) { html += '<ol class="sol-ol">'; inOl = true; }
        html += `<li>${renderInline(mOl[1])}</li>`;
        continue;
      }

      // unordered list: "- Something"
      const mUl = /^-\s+(.+)$/.exec(line);
      if (mUl) {
        if (inOl) { html += '</ol>'; inOl = false; }
        if (!inUl) { html += '<ul class="sol-ul">'; inUl = true; }
        html += `<li>${renderInline(mUl[1])}</li>`;
        continue;
      }

      // plain paragraph
      closeLists();
      html += `<p class="sol-p">${renderInline(line.trim())}</p>`;
    }

    closeLists();
    return html;
  }

  // Add once in the component (top-level private helper is fine)
  private decodeHtmlEntities(s: string): string {
    // Fast path for common entities (works even if double-escaped)
    s = s
      .replace(/&amp;(?=lt;|gt;|amp;|quot;|#39;)/g, '&') // &amp;lt; -> &lt; (etc.)
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&');
    return s;
  }

  public displayText(value: string | null | undefined): string {
    return this.decodeHtmlEntities(this.unescapeJsLiterals(value ?? ''));
  }

  // Computed value you can bind to
  solutionExplanationHtml = computed(() =>
    this.explanationToHtml(this.solutionInfo().explanation || '')
  );

  onCopyApproach(i: number, code: string) {
    navigator.clipboard.writeText(code).catch(() => { });
    this.copiedIdx = i;
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => (this.copiedIdx = null), 1200);
  }

  /** Normalize follow-up refs: accept ["id","id2"] or [{id:"id"}] */
  private normalizeFollowUpRefs(
    list: FAFollowUpRef[] | undefined
  ): { id: string }[] {
    const arr = Array.isArray(list) ? list : [];
    return arr
      .map((it) => (typeof it === 'string' ? { id: it } : it))
      .filter((it) => typeof it.id === 'string' && it.id.trim().length > 0);
  }

  private normalizeRelatedLinks(list: FARelatedLink[] | undefined): FollowUpItem[] {
    const arr = Array.isArray(list) ? list : [];
    const seen = new Set<string>();

    return arr
      .map<FollowUpItem | null>((it, index) => {
        const title = String(it?.title || '').trim();
        const route = Array.isArray(it?.route) ? it.route : null;
        if (!title || !route?.length) return null;

        const label = String(it?.label || 'Related').trim() || 'Related';
        // A link to a task in this bank takes the task's id, so the similar-task fallback cannot list it twice.
        const target = this.findQuestionById(String(route[route.length - 1] ?? ''));
        const id = String(it?.id || (target as any)?.id || JSON.stringify(route) || `${title}-${index}`).trim();
        if (!id || seen.has(id)) return null;

        seen.add(id);
        const locked = target ? isQuestionLockedForTier(target, this.auth.user()) : false;
        return { id, title, difficulty: label, label, to: route, locked };
      })
      .filter((it): it is FollowUpItem => it !== null);
  }

  /** Find a question object by id from the loaded bank */
  private findQuestionById(id: string): Question | undefined {
    return (this.allQuestions || []).find(q => (q as any).id === id);
  }

  private normalizeQuestionTags(tags: unknown): string[] {
    if (!Array.isArray(tags)) return [];
    const normalized = tags
      .map((tag) => String(tag || '').trim().toLowerCase())
      .filter(Boolean);
    return Array.from(new Set(normalized));
  }

  private toFollowUpItem(target: Question, forcedId?: string): FollowUpItem | null {
    const id = String(forcedId || (target as any).id || '').trim();
    if (!id) return null;
    const title = String((target as any).title || id).trim();
    const difficulty = String((target as any).difficulty || '').trim();
    const to = ['/', (target as any).technology ?? this.tech, (target as any).type ?? this.kind, id];
    return { id, title, difficulty, to, locked: isQuestionLockedForTier(target, this.auth.user()) };
  }

  private buildFallbackFollowUps(current: Question, limit: number, seenIds: Set<string>): FollowUpItem[] {
    if (limit <= 0) return [];

    const currentTags = new Set(this.normalizeQuestionTags((current as any).tags));
    const currentDifficulty = String((current as any).difficulty || '').trim().toLowerCase();

    const candidates = (this.allQuestions || [])
      .filter((q) => q && q.id !== current.id)
      .map((q) => {
        const tags = this.normalizeQuestionTags((q as any).tags);
        let overlap = 0;
        for (const tag of tags) {
          if (currentTags.has(tag)) overlap += 1;
        }
        const sameDifficulty = String((q as any).difficulty || '').trim().toLowerCase() === currentDifficulty;
        const importance = Number((q as any).importance ?? 0);
        return { question: q, overlap, sameDifficulty, importance };
      });

    candidates.sort((a, b) =>
      b.overlap - a.overlap
      || Number(b.sameDifficulty) - Number(a.sameDifficulty)
      || b.importance - a.importance
      || (a.question.title || '').localeCompare(b.question.title || '')
    );

    const picks: FollowUpItem[] = [];
    for (const candidate of candidates) {
      if (picks.length >= limit) break;
      const item = this.toFollowUpItem(candidate.question);
      if (!item || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      picks.push(item);
    }
    return picks;
  }

  relatedSectionTitle = computed(() =>
    this.normalizeRelatedLinks(this.structuredSolution()?.relatedLinks).length
      ? 'Related links'
      : 'Similar questions'
  );

  /** Resolve explicit related links/follow-ups first, then fill with metadata-based similar questions. */
  followUpItems = computed(() => {
    const current = this.question();
    if (!current) return [] as FollowUpItem[];

    const relatedLinks = this.normalizeRelatedLinks(this.structuredSolution()?.relatedLinks);
    const maxItems = relatedLinks.length ? 5 : 3;
    const seenIds = new Set<string>();
    const resolvedExplicit: FollowUpItem[] = [];

    for (const item of relatedLinks.slice(0, maxItems)) {
      if (seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      resolvedExplicit.push(item);
    }

    const explicitRefs = this.normalizeFollowUpRefs(this.structuredSolution()?.followUpQuestions)
      .slice(0, maxItems - resolvedExplicit.length);

    for (const { id } of explicitRefs) {
      const target = this.findQuestionById(id);
      if (!target) continue;
      const item = this.toFollowUpItem(target, id);
      if (!item || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      resolvedExplicit.push(item);
    }

    if (resolvedExplicit.length >= maxItems) {
      return resolvedExplicit;
    }

    const fallback = this.buildFallbackFollowUps(current, maxItems - resolvedExplicit.length, seenIds);
    return [...resolvedExplicit, ...fallback];
  });

  onChildResults = (results: TestResult[]) => {
    this.testResults.set(results);
  };

  onChildConsole = (entries: ConsoleEntry[]) => {
    this.consoleEntries.set(entries);
  };

  onChildCode = (payload: { lang: 'js' | 'ts'; code: string }) => {
    this.currentJsLang.set(payload.lang);
  };

  /** Turn "\n", "\t", "\r" etc. into real characters. Leaves normal text alone. */
  public unescapeJsLiterals(s: string | null | undefined): string {
    if (!s) return '';
    // Fast path: if no backslash-n/t/r, skip work
    if (!/[\\][nrt\\'"]/.test(s)) return s;
    return s
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\'/g, "'")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  }

  public prettifyHtml(html: string): string {
    if (!html) return '';

    // Fast bail-out for already indented multi-line code blocks
    const hasLinebreaks = /\n/.test(html);
    const src = hasLinebreaks ? html : html.replace(/>\s+</g, '><'); // collapse internal whitespace if one-liner

    // Tokenize tags vs text
    const tokens: string[] = [];
    const re = /(<[^>]+>|[^<]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(src))) tokens.push(m[0]);

    // HTML voids that don’t change indent
    const voids = new Set([
      'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
      'meta', 'param', 'source', 'track', 'wbr'
    ]);

    // Tags whose inner text should not be reflowed/indented
    const rawBlocks = new Set(['pre', 'code', 'textarea', 'script', 'style']);

    let out: string[] = [];
    let indent = 0;
    const step = '  '; // 2 spaces
    let inRaw: string | null = null;

    const openTagName = (t: string) => {
      const m = /^<\s*([a-zA-Z0-9:-]+)/.exec(t);
      return m ? m[1].toLowerCase() : '';
    };

    const closeTagName = (t: string) => {
      const m = /^<\s*\/\s*([a-zA-Z0-9:-]+)/.exec(t);
      return m ? m[1].toLowerCase() : '';
    };

    for (const t of tokens) {
      if (inRaw) {
        out.push(t); // keep raw content as-is
        if (t.toLowerCase().includes(`</${inRaw}>`)) inRaw = null;
        continue;
      }

      if (t.startsWith('<')) {
        const isClose = /^<\s*\//.test(t);
        const isSelfClose = /\/\s*>$/.test(t);
        const name = isClose ? closeTagName(t) : openTagName(t);

        // Closing tag -> outdent first
        if (isClose) indent = Math.max(0, indent - 1);

        // Decide line prefix
        out.push(step.repeat(indent) + t.trim());

        // Opening tag (not self-close/void) increases indent
        if (!isClose && !isSelfClose && !voids.has(name)) {
          // Raw blocks: switch to passthrough until we meet their close tag
          if (rawBlocks.has(name)) {
            inRaw = name;
          } else {
            indent++;
          }
        }
      } else {
        // Text node
        const txt = t.replace(/\s+/g, ' ').trim();
        if (txt) out.push(step.repeat(indent) + txt);
      }
    }

    // Join and ensure one newline between blocks
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  public solutionShortName(path: string): string {
    if (!path) return '';
    const clean = path.replace(/^\/+/, '');
    const i = clean.lastIndexOf('/');
    return i >= 0 ? clean.slice(i + 1) : clean;
  }

  openSolutionFile(path: string) {
    const files = this.activeSolutionFilesMap();
    if (!path || !(path in files)) return;
    if (this.pressureActive() && this.pressureCompleted()) {
      this.pressureSolutionOpenPath.set(path);
    } else {
      this.solutionOpenPath.set(path);
    }
  }
} 
