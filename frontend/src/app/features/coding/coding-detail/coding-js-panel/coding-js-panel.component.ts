import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, NgZone, OnChanges, OnDestroy, OnInit, Output, PLATFORM_ID, SimpleChanges, ViewChild, computed, effect, inject, signal } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { firstValueFrom } from 'rxjs';
import type { DecisionGraphBranch, DecisionGraphDocument, DecisionGraphNode } from '../../../../core/models/decision-graph.model';
import type { FailureCategory, FailureHint, StuckLevel, StuckState } from '../../../../core/models/editor-assist.model';
import { AnalyticsService } from '../../../../core/services/analytics.service';
import { AttemptInsightsService } from '../../../../core/services/attempt-insights.service';
import { DecisionGraphService } from '../../../../core/services/decision-graph.service';
import { ExperimentService } from '../../../../core/services/experiment.service';
import type { Question } from '../../../../core/models/question.model';
import type { Tech } from '../../../../core/models/user.model';
import { CodeStorageService } from '../../../../core/services/code-storage.service';
import { classifyFailureCategory } from '../../../../core/utils/error-taxonomy.util';
import { buildFailureHint } from '../../../../core/utils/failure-explain-rules';
import { createFailureSignature, normalizeErrorLine, stableHash } from '../../../../core/utils/failure-signature.util';
import { buildRubberDuckPrompts } from '../../../../core/utils/rubber-duck-prompts.util';
import { deriveStuckState, isStuckNudgeVisible } from '../../../../core/utils/stuck-detector.util';
import { computeJsQuestionContentVersion } from '../../../../core/utils/content-version.util';
import { parseFileBundle, replaceBundleFile, type BundleFile } from '../../../../core/utils/file-bundle.util';
import { practiceMinutes, timedPracticeStep } from '../../../../shared/practice-minutes';
import { editorKeys } from '../../../../core/utils/editor-keys.util';
import { splitterKeyRatio } from '../../../../core/utils/splitter-keys.util';
import {
  dismissUpdateBanner,
  isUpdateBannerDismissed,
  keepBeforeSolution,
  listOtherVersions,
  clearSolutionDraft,
  clearSolutionDraftLang,
  clearTestsDraft,
  makeDraftKey,
  readSolutionDraft,
  readTestsDraft,
  type DraftIndexEntry,
  type JsDraftCode,
  upsertDraftIndexVersion,
  writeSolutionDraft,
  writeTestsDraft,
} from '../../../../core/utils/versioned-drafts.util';
import { MonacoEditorComponent, type MonacoLineClickEvent } from '../../../../monaco-editor.component';
import { DraftUpdateBannerComponent } from '../../../../shared/components/draft-update-banner/draft-update-banner';
import { RestoreBannerComponent } from '../../../../shared/components/restore-banner/restore-banner';
import { CodeSnapshotComponent } from '../../../../shared/ui/code-snapshot/code-snapshot.component';
import { FaGlyphComponent } from '../../../../shared/ui/icon/fa-glyph.component';
import { ConsoleEntry, ConsoleLoggerComponent, TestResult } from '../../console-logger/console-logger.component';
import { InlineCodeComponent } from '../../../../shared/ui/inline-code/inline-code.component';
import { TimedPracticeClock } from '../../../../core/utils/timed-practice-clock';

declare const monaco: any;

export type JsLang = 'js' | 'ts';
/** 'editor': the Test cases tab as the visitor left it (Run). 'shipped': the task's own tests (Submit). */
export type JsTestSuite = 'editor' | 'shipped';
type RunnerOutput = { entries: ConsoleEntry[]; results: TestResult[]; timedOut?: boolean; error?: string };
type Runner = {
  preload(): void;
  runWithTests(args: {
    userCode: string; testCode: string; files?: readonly BundleFile[]; timeoutMs?: number; testTimeoutMs?: number;
  }): Promise<RunnerOutput>;
};
type ApplySolutionOptions = {
  decisionGraphAsset?: string | null;
  decisionGraphKey?: string | null;
};
type ResolvedDecisionNode = {
  node: DecisionGraphNode;
  index: number;
  start: number;
  end: number;
  resolved: boolean;
};
type AssistFlags = {
  stuckDetector: boolean;
  explainFailure: boolean;
  interviewMode: boolean;
  weaknessRadar: boolean;
  rubberDuck: boolean;
  syncTelemetry: boolean;
  assistExperiments: boolean;
};

const DEFAULT_ASSIST_FLAGS: AssistFlags = {
  stuckDetector: true,
  explainFailure: true,
  interviewMode: true,
  weaknessRadar: false,
  rubberDuck: false,
  syncTelemetry: false,
  assistExperiments: false,
};

@Component({
    selector: 'app-coding-js-panel',
    imports: [CommonModule, InlineCodeComponent, MonacoEditorComponent, ConsoleLoggerComponent, RestoreBannerComponent, DraftUpdateBannerComponent, CodeSnapshotComponent, FaGlyphComponent],
    templateUrl: './coding-js-panel.component.html',
    styleUrls: ['./coding-js-panel.component.css']
})
export class CodingJsPanelComponent implements OnChanges, OnInit, OnDestroy {
  @ViewChild('codeEditor') codeEditor?: MonacoEditorComponent;
  @ViewChild('testsEditor') testsEditor?: MonacoEditorComponent;
  @ViewChild('codeEditorShell') codeEditorShell?: ElementRef<HTMLElement>;
  /* ---------- Inputs ---------- */
  @Input() question: Question | null = null;   // <- allow null until bound
  @Input() tech: Tech = 'javascript';         // for future-proofing
  @Input() kind: 'coding' | 'debug' = 'coding';
  @Input() storageKeyOverride: string | null = null;
  @Input() hideRestoreBanner = false;
  @Input() disablePersistence = false;
  @Input() liteMode = false;
  /** A rehearsal's review, or its questions: the editors turn read-only and the tests stop running. */
  @Input() locked = false;
  /** Why the editors are read-only, when it is not the review. */
  @Input() lockedLabel: string | null = null;
  /** A rehearsal's questions come first: the code and tests stay out of sight behind this note. */
  @Input() concealedNote: string | null = null;
  /** A running rehearsal's clock; it takes the place of timed practice. */
  @Input() clockLabel: string | null = null;
  /** The page keeps its own clock, as an open case does, so timed practice is not offered beside it. */
  @Input() timedPracticeHidden = false;
  /** A rehearsal holds the task as the round would, as timed practice does: no hints beside the code, and no failure explained. */
  get rehearsing(): boolean {
    return !!this.clockLabel || this.locked;
  }
  /** The task is already marked solved, so a passing run needs no nudge toward Submit. */
  @Input() solved = false;
  private _solutionPanelOpen = false;
  @Input() set solutionPanelOpen(value: boolean) {
    this._solutionPanelOpen = !!value;
    if (this._solutionPanelOpen) {
      this.interviewSetupOpen.set(false);
    }
  }
  get solutionPanelOpen(): boolean {
    return this._solutionPanelOpen;
  }

  // optional UI options (pass from parent to keep look consistent)
  @Input() editorOptions: any = {
    fontSize: 12,
    lineHeight: 18,
    minimap: { enabled: false },
    tabSize: 2,
    wordWrap: 'on' as const,
    wordWrapColumn: 100,
    scrollBeyondLastColumn: 2,
    automaticLayout: true,
  };

  // initial language
  @Input() set initialLang(v: JsLang) {
    this.jsLang.set(v);
  }

  /* ---------- Outputs to parent ---------- */
  @Output() solvedChange = new EventEmitter<boolean>();
  @Output() testResultsChange = new EventEmitter<TestResult[]>();
  @Output() consoleEntriesChange = new EventEmitter<ConsoleEntry[]>();
  @Output() codeChange = new EventEmitter<{ lang: JsLang, code: string }>();
  @Output() langChange = new EventEmitter<JsLang>();
  @Output() requestEditorUpgrade = new EventEmitter<void>();
  /** The Run tests button, for a host that counts attempts: it calls runTests() itself. */
  @Output() requestRunTests = new EventEmitter<void>();

  /* ---------- Local state ---------- */
  jsLang = signal<JsLang>('js');                       // 'js' | 'ts'
  topTab = signal<'code' | 'tests'>('code');
  subTab = signal<'tests' | 'console'>('tests');

  // Draft versioning (question updates)
  private baseDraftKey = signal<string>('');
  private currentContentVersion = signal<string>('');
  private activeDraftVersion = signal<string>('');
  isViewingOlderVersion = computed(() => {
    const cur = this.currentContentVersion();
    const active = this.activeDraftVersion();
    return !!cur && !!active && cur !== active;
  });
  availableOlderDrafts = signal<DraftIndexEntry[]>([]);
  showUpdateBanner = signal(false);

  editorContent = signal<string>('');                  // user code
  testCode = signal<string>('');                       // test code
  /** The tests the last run used: the editable Test cases tab (Run), or the task's own tests (Submit). */
  readonly lastRunSuite = signal<JsTestSuite>('editor');

  // A multi-file task keeps its files in the one code string (file-bundle.util); the editor shows one file.
  readonly bundleFiles = computed(() => parseFileBundle(this.editorContent()));
  private readonly activeFilePath = signal('');
  readonly activeBundleFile = computed(() => {
    const files = this.bundleFiles();
    return files ? files.find((file) => file.path === this.activeFilePath()) ?? files[0] : null;
  });
  /** What the code editor shows: the open file of a multi-file task, else the whole code. */
  readonly editorCode = computed(() => this.activeBundleFile()?.code ?? this.editorContent());
  hasRunTests = signal(false);
  isRunningTests = signal(false);
  testResults = signal<TestResult[]>([]);
  consoleEntries = signal<ConsoleEntry[]>([]);
  editorRatio = signal(0.65); // top editors take 65% of the vertical space
  editorRatioPercent = computed(() => Math.round(this.editorRatio() * 100));
  /** Set once the person moves the splitter; a failing run then leaves their split alone. */
  private userResizedSplit = false;
  private _draggingSplit = signal(false);
  isDraggingSplit = this._draggingSplit.asReadonly();
  private _hydrating = true;
  private volatileBuffers: Record<JsLang, string> = { js: '', ts: '' };
  private _runSeq = 0;
  private initSeq = 0;
  private destroyed = false;
  private persistTimer: any = null;
  private testsPersistTimer: any = null;
  private pendingTestsPersist: { key: string; lang: JsLang; code: string; canonical: string } | null = null;
  private pendingPersist: { key: string; lang: JsLang; code: string } | null = null;
  private resizeRaf: number | null = null;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly zone = inject(NgZone);
  private readonly analytics = inject(AnalyticsService, { optional: true });
  private readonly attemptInsights = inject(AttemptInsightsService, { optional: true });
  private readonly decisionGraphService = inject(DecisionGraphService, { optional: true });
  private readonly experiment = inject(ExperimentService, { optional: true });
  private readonly assistFlags = {
    ...DEFAULT_ASSIST_FLAGS,
    ...((environment as any)?.assist || {}),
  } as AssistFlags;
  private readonly interventionTimingVariant = this.resolveInterventionTimingVariant();
  private readonly hintDensityVariant = this.resolveHintDensityVariant();
  useMonaco = signal(true);
  monacoLoadFailed = signal(false);
  codeEditorReady = signal(false);
  testsEditorReady = signal(false);
  private runnerInstance?: Runner;
  private runnerPromise?: Promise<Runner>;
  private lastTrackedStuckLevel: StuckLevel = 0;

  stuckState = signal<StuckState | null>(null);
  explainHint = signal<FailureHint | null>(null);
  explainExpanded = signal(false);
  explainDismissed = signal(false);
  hintExpanded = signal(false);
  failureCategory = signal<FailureCategory>('unknown');

  duckOpen = signal(false);
  duckSteps = signal<string[]>([]);
  duckDoneStepIndexes = signal<number[]>([]);
  duckNote = signal('');

  /** Timed practice, on the clock the framework workspace shares; the names below are the clock's own signals. */
  readonly timedPractice = new TimedPracticeClock({
    zone: this.zone,
    isBrowser: this.isBrowser,
    store: this.attemptInsights,
    onExpired: () => this.endInterviewMode('expired'),
  });
  interviewModeEnabled = this.timedPractice.active;
  interviewDurationMin = signal<15 | 30 | 45>(30);
  interviewRemainingSec = this.timedPractice.remainingSec;
  interviewSummary = this.timedPractice.summary;
  interviewSetupOpen = signal(false);

  showStuckNudge = computed(() => {
    if (!this.assistFlags.stuckDetector) return false;
    if (this.interviewModeEnabled()) return false;
    if (!this.hasRunTests()) return false;
    const state = this.stuckState();
    if (!state) return false;
    if (state.level < this.stuckNudgeMinLevel()) return false;
    return isStuckNudgeVisible(state);
  });
  showExplainCard = computed(() => {
    if (!this.assistFlags.explainFailure) return false;
    if (this.interviewModeEnabled()) return false;
    if (this.explainDismissed()) return false;
    return !!this.explainHint();
  });
  showDuckPanel = computed(() => {
    if (!this.assistFlags.rubberDuck) return false;
    if (this.interviewModeEnabled()) return false;
    return this.duckSteps().length > 0;
  });

  ngOnInit() {
    if (!this.isBrowser) return;
    this.configureLiteEditors();
    window.addEventListener('beforeunload', this._persistLangOnUnload);
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.initSeq += 1;
    this._runSeq += 1;
    this.isRunningTests.set(false);
    this.flushPendingPersist();
    this.timedPractice.dispose();
    if (this.isBrowser) {
      window.removeEventListener('beforeunload', this._persistLangOnUnload);
      if (this.resizeRaf != null) {
        cancelAnimationFrame(this.resizeRaf);
        this.resizeRaf = null;
      }
    }
    if (this.persistTimer) {
      clearTimeout(this.persistTimer);
      this.persistTimer = null;
    }
    this.flushPendingTestsPersist();
  }

  private _persistLangOnUnload = () => {
    this.flushPendingPersist(true);
    this.flushPendingTestsPersist();
    if (this.disablePersistence) return;
    const q = this.question;
    const key = this.storageKeyFor(q);
    if (q && key) void this.codeStore.setLastLangAsync(key, this.jsLang());
  };

  private cancelPendingPersist() {
    if (this.persistTimer) {
      clearTimeout(this.persistTimer);
      this.persistTimer = null;
    }
    this.pendingPersist = null;
  }

  private schedulePersist(key: string, lang: JsLang, code: string) {
    if (this.disablePersistence) return;
    this.pendingPersist = { key, lang, code };

    if (this.persistTimer) clearTimeout(this.persistTimer);
    this.persistTimer = setTimeout(() => {
      const p = this.pendingPersist;
      this.pendingPersist = null;
      this.persistTimer = null;
      if (!p) return;
      void this.codeStore.saveJsAsync(p.key, p.code, p.lang, { allowEmpty: true });
    }, 200);
  }

  private flushPendingPersist(closing = false) {
    if (!this.pendingPersist) return;
    if (this.persistTimer) {
      clearTimeout(this.persistTimer);
      this.persistTimer = null;
    }
    const p = this.pendingPersist;
    this.pendingPersist = null;
    if (!this.disablePersistence) {
      void this.codeStore.saveJsAsync(p.key, p.code, p.lang, closing ? { allowEmpty: true, closing } : { allowEmpty: true });
    }
  }

  private scheduleResize() {
    if (!this.isBrowser) return;
    if (this.resizeRaf != null) return;
    this.resizeRaf = requestAnimationFrame(() => {
      this.resizeRaf = null;
      window.dispatchEvent(new Event('resize'));
    });
  }

  private endHydrationSoon(initToken?: number, q?: Question) {
    const finish = () => {
      if (initToken !== undefined && q && !this.isActiveInit(initToken, q)) return;
      this._hydrating = false;
    };
    if (!this.isBrowser) {
      finish();
      return;
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(finish)
    );
  }

  viewingSolution = signal(false);
  decisionGraphEnabled = !!((environment as any)?.content?.decisionGraph);
  decisionGraphDoc = signal<DecisionGraphDocument | null>(null);
  decisionGraphLoading = signal(false);
  decisionGraphNodeId = signal<string | null>(null);
  decisionGraphExpanded = signal<Record<string, DecisionGraphBranch[]>>({});
  private decisionGraphSeenBranchesByNode = new Map<string, Set<DecisionGraphBranch>>();
  private decisionGraphLoadToken = 0;
  private applySolutionToken = 0;
  decisionGraphUserEnabled = signal(true);
  decisionGraphPopupOpen = signal(false);
  decisionGraphPopupSide = signal<'left' | 'right'>('right');
  decisionGraphPopupTop = signal(16);

  decisionGraphVisible = computed(() => {
    if (!this.decisionGraphEnabled) return false;
    if (!this.decisionGraphUserEnabled()) return false;
    if (this.topTab() !== 'code') return false;
    const doc = this.decisionGraphDoc();
    if (!doc) return false;
    if (doc.language === 'javascript' && this.jsLang() !== 'js') return false;
    if (doc.language === 'typescript' && this.jsLang() !== 'ts') return false;
    if (this.viewingSolution()) return true;
    return this.isDecisionGraphCodeAligned(doc);
  });

  decisionGraphLanguageMismatch = computed(() => {
    if (!this.decisionGraphEnabled) return false;
    if (!this.decisionGraphUserEnabled()) return false;
    if (this.topTab() !== 'code') return false;
    const doc = this.decisionGraphDoc();
    if (!doc || !doc.language) return false;
    const unlocked = this.viewingSolution() || this.isDecisionGraphCodeAligned(doc);
    if (!unlocked) return false;
    if (doc.language === 'javascript' && this.jsLang() === 'ts') return true;
    if (doc.language === 'typescript' && this.jsLang() === 'js') return true;
    return false;
  });

  decisionGraphShellVisible = computed(() => {
    if (this.topTab() !== 'code') return false;
    if (!this.decisionGraphEnabled) return false;
    if (this.decisionGraphLoading()) return true;
    const doc = this.decisionGraphDoc();
    if (!doc) return false;
    const unlocked = this.viewingSolution() || this.isDecisionGraphCodeAligned(doc);
    if (!unlocked) return false;
    if (!this.decisionGraphUserEnabled()) return true;
    if (this.decisionGraphLanguageMismatch()) return true;
    return this.decisionGraphVisible();
  });

  decisionGraphHintVisible = computed(() => {
    if (!this.decisionGraphShellVisible()) return false;
    if (this.decisionGraphLoading()) return false;
    if (this.decisionGraphLanguageMismatch()) return false;
    return !this.decisionGraphPopupOpen();
  });

  decisionGraphPopupVisible = computed(() => {
    if (!this.decisionGraphVisible()) return false;
    if (!this.decisionGraphPopupOpen()) return false;
    return !!this.activeDecisionNode();
  });

  decisionGraphNodes = computed<ResolvedDecisionNode[]>(() => {
    const doc = this.decisionGraphDoc();
    if (!doc) return [];
    const code = this.editorContent();
    return this.resolveDecisionNodes(doc.nodes, code);
  });

  activeDecisionNode = computed<ResolvedDecisionNode | null>(() => {
    const nodes = this.decisionGraphNodes();
    if (!nodes.length) return null;
    const selected = this.decisionGraphNodeId();
    if (!selected) return nodes[0];
    return nodes.find((item) => item.node.id === selected) || nodes[0];
  });

  // --- restore banner state ---
  restoredFromStorage = signal(false);
  restoreDismissed = signal(false);
  /** Draft and language that kept its own code while the other language went back to its starter. */
  private keptBesideReset = '';
  /** What loaded solutions replaced, oldest first within a language. */
  private beforeSolution = signal<JsDraftCode[]>([]);
  /** The last solution loaded in each language, as it came: as long as it is there, the editor holds nothing own. */
  private loadedSolution: JsDraftCode[] = [];
  canRevertToUserCode = computed(() => this.beforeSolution().length > 0);
  restoreBannerIsSolutionContext = computed(
    () => this.viewingSolution() || this.canRevertToUserCode()
  );
  restoreBannerActionLabel = computed(() => {
    if (!this.restoreBannerIsSolutionContext()) return null;
    return this.canRevertToUserCode() ? 'Revert to your code' : 'Reset to default';
  });

  dismissRestoreBanner() { this.restoreDismissed.set(true); }

  private exitSolutionMode(): void {
    this.setViewingSolution(false);
    this.decisionGraphPopupOpen.set(false);
  }

  /** Memory only: what is stored beside a draft stays with it. */
  private forgetSolutionDraftSnapshot(): void {
    this.beforeSolution.set([]);
    this.loadedSolution = [];
  }

  private clearSolutionDraftSnapshot(): void {
    this.forgetSolutionDraftSnapshot();
    const storageKey = this.storageKeyFor(this.question);
    if (storageKey) clearSolutionDraft(storageKey);
  }

  /**
   * The snapshot lives in storage next to the code draft so "Revert to your
   * code" survives a refresh; the flag records whether the editor still shows
   * the loaded solution or the user has edited since.
   */
  private persistSolutionDraftSnapshot(): void {
    const [first, ...later] = this.beforeSolution();
    const storageKey = this.storageKeyFor(this.question);
    if (!first || !storageKey) return;
    writeSolutionDraft(storageKey, {
      ...first, later, loaded: this.loadedSolution, viewingSolution: this.viewingSolution(),
    });
  }

  /** The user's own code from before "Load into editor" survives a refresh and a look at an older draft. */
  private restoreSolutionDraftSnapshot(storageKey: string): void {
    this.forgetSolutionDraftSnapshot();
    const stored = readSolutionDraft(storageKey);
    if (!stored) return;
    this.beforeSolution.set([{ lang: stored.lang, code: stored.code }, ...(stored.later ?? [])]);
    // A record from before `loaded` existed: the solution it speaks of is the code in the editor.
    this.loadedSolution = stored.loaded
      ?? (stored.viewingSolution ? [{ lang: this.jsLang(), code: this.editorContent() }] : []);
    if (stored.viewingSolution) this.viewingSolution.set(true);
  }

  private setViewingSolution(value: boolean): void {
    if (this.viewingSolution() === value) return;
    this.viewingSolution.set(value);
    this.persistSolutionDraftSnapshot();
  }

  private captureSolutionDraftSnapshot(): void {
    const kept = this.beforeSolution();
    const lang = this.jsLang();
    const inLang = (item: JsDraftCode) => item.lang === lang;
    this.beforeSolution.set([
      ...kept.filter((item) => !inLang(item)),
      ...keepBeforeSolution(kept.filter(inLang), { lang, code: this.editorContent() }, this.loadedSolution.find(inLang)),
    ]);
    this.persistSolutionDraftSnapshot();
  }

  /** Puts back what the last loaded solution replaced, in the open language first. */
  async revertToUserCodeFromBanner(): Promise<void> {
    const kept = this.beforeSolution();
    const snapshot = kept.filter((item) => item.lang === this.jsLang()).at(-1) ?? kept.at(-1);
    if (!snapshot) {
      await this.resetToDefault();
      return;
    }

    const q = this.question;
    if (!q) return;

    const targetLang = snapshot.lang;
    const targetCode = snapshot.code;
    this.cancelPendingPersist();
    this._hydrating = true;

    this.jsLang.set(targetLang);
    this.langChange.emit(targetLang);
    this.editorContent.set(targetCode);
    this.testCode.set(this.testsFor(q, targetLang));

    if (this.disablePersistence) {
      this.volatileBuffers[targetLang] = targetCode;
    } else {
      const storageKey = this.storageKeyFor(q);
      if (storageKey) {
        await this.codeStore.saveJsAsync(storageKey, targetCode, targetLang, { force: true });
        await this.codeStore.setLastLangAsync(storageKey, targetLang);
      }
    }

    this.codeChange.emit({ lang: targetLang, code: targetCode });
    const loadedElsewhere = this.loadedSolution.filter((item) => item.lang !== targetLang);
    this.clearSolutionDraftSnapshot();
    this.beforeSolution.set(kept.filter((item) => item !== snapshot));
    this.loadedSolution = loadedElsewhere;
    this.persistSolutionDraftSnapshot();
    this.restoredFromStorage.set(this.canRevertToUserCode());
    this.restoreDismissed.set(!this.canRevertToUserCode());
    this.exitSolutionMode();
    this.hasRunTests.set(false);
    this.testResults.set([]);
    this.consoleEntries.set([]);
    this.refreshDecisionGraphDecorations();
    this.endHydrationSoon();
  }

  /** Puts the open language back to its starter code and tests. What the other language holds stays as it is. */
  async resetToDefault(): Promise<void> {
    const q = this.question;
    if (!q) return;
    const lang = this.jsLang();
    const currentStarter = this.startersForBoth(q)[lang];
    this.cancelPendingPersist();
    const inOtherLang = (item: JsDraftCode) => item.lang !== lang;
    const keptElsewhere = this.beforeSolution().filter(inOtherLang);
    const loadedElsewhere = this.loadedSolution.filter(inOtherLang);
    this.clearSolutionDraftSnapshot();
    this.beforeSolution.set(keptElsewhere);
    this.loadedSolution = loadedElsewhere;
    this.persistSolutionDraftSnapshot();
    if (this.disablePersistence) {
      this.volatileBuffers[lang] = currentStarter;
      this.editorContent.set(currentStarter);
      this.testCode.set(this.pickTests(q as any, lang));
      this.restoredFromStorage.set(false);
      this.restoreDismissed.set(true);
      this.exitSolutionMode();
      this.hasRunTests.set(false);
      this.testResults.set([]);
      this.consoleEntries.set([]);
      this.solvedChange.emit(false);
      this.codeChange.emit({ lang, code: currentStarter });
      return;
    }
    const storageKey = this.storageKeyFor(q);
    if (!storageKey) return;

    await this.codeStore.resetJsLangAsync(storageKey, lang, currentStarter);
    this.editorContent.set(currentStarter);

    // Edited tests go back to the canonical ones
    this.cancelPendingTestsPersist();
    clearTestsDraft(storageKey, lang);
    this.testCode.set(this.pickTests(q as any, lang));

    // Banner & UI state
    this.restoredFromStorage.set(false); // no user divergence after a clean reset
    this.restoreDismissed.set(true);     // hide the banner immediately
    this.keptBesideReset = `${storageKey} ${lang === 'ts' ? 'js' : 'ts'}`;
    this.exitSolutionMode();

    // Notify parent listeners
    this.codeChange.emit({ lang, code: currentStarter });

    // Clear local test/console state for a clean slate
    this.hasRunTests.set(false);
    this.testResults.set([]);
    this.consoleEntries.set([]);
  }

  passedCount = computed(() => this.testResults().filter(r => r.passed).length);
  totalCount = computed(() => this.testResults().length);
  failedCount = computed(() => this.totalCount() - this.passedCount());
  allPassing = computed(() => this.totalCount() > 0 && this.passedCount() === this.totalCount());
  /** Failures first, each group in the order the tests ran: the row worth reading sits at the top of a short panel. */
  orderedResults = computed(() => {
    const results = this.testResults();
    return [...results.filter((result) => !result.passed), ...results.filter((result) => result.passed)];
  });

  /**
   * A failing run needs room for its messages: the results take at least half the height (at 1280x720 they had ~190
   * px). A split the person set by hand stays as they left it.
   */
  private growResultsForFailure(): void {
    if (this.userResizedSplit || this.editorRatio() <= 0.5) return;
    this.editorRatio.set(0.5);
    this.scheduleResize();
  }

  /** Arrow keys move the editor/results splitter as dragging does. */
  onSplitterKey(ev: KeyboardEvent): void {
    const next = splitterKeyRatio(ev.key, this.editorRatio(), { min: 0.2, max: 0.9 }, 'y');
    if (next === null) return;
    ev.preventDefault();
    this.userResizedSplit = true;
    this.editorRatio.set(next);
    this.scheduleResize();
  }

  startSplitDrag(ev: PointerEvent) {
    ev.preventDefault();
    (ev.target as HTMLElement).setPointerCapture(ev.pointerId);
    this._draggingSplit.set(true);

    // Host column that holds the whole editors/results stack
    const host = (ev.currentTarget as HTMLElement).closest('.flex-1.flex.flex-col') as HTMLElement;
    const rect = host?.getBoundingClientRect();

    const onMove = (e: PointerEvent) => {
      if (!rect) return;
      const y = e.clientY - rect.top;
      const ratio = Math.min(0.9, Math.max(0.2, y / rect.height)); // clamp 20%–90%
      this.userResizedSplit = true;
      this.editorRatio.set(ratio);
      this.scheduleResize();
    };

    const onUp = () => {
      (ev.target as HTMLElement).releasePointerCapture(ev.pointerId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      this._draggingSplit.set(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  private syncDecisionGraphDecorations(
    visible: boolean,
    nodes: ResolvedDecisionNode[],
    active: ResolvedDecisionNode | null,
    _ready: boolean,
  ): void {
    if (!this.isBrowser) return;
    const editor = this.codeEditor;
    if (!editor || !visible || !nodes.length) {
      editor?.clearLineHighlights?.();
      return;
    }

    const mappedNodes = nodes.filter((item) => item.resolved);
    if (!mappedNodes.length) {
      editor.clearLineHighlights?.();
      return;
    }

    editor.setLineHighlights?.(
      mappedNodes.map((item) => ({
        start: item.start,
        end: item.end,
        active: !!active && item.node.id === active.node.id,
        hoverLabel: `Decision ${item.index + 1}: ${item.node.title}`,
      })),
    );
  }

  private resolveDecisionNodes(nodes: DecisionGraphNode[], code: string): ResolvedDecisionNode[] {
    const codeLines = String(code || '').replace(/\r\n/g, '\n').split('\n');
    const lineCount = Math.max(1, codeLines.length);
    const normalizedLines = codeLines.map((line) => this.normalizeDecisionText(line));

    return nodes.map((node, index) => {
      const anchorStart = Math.max(1, Math.floor(node.anchor.lineStart || 1));
      const anchorEndRaw = Math.max(anchorStart, Math.floor(node.anchor.lineEnd ?? node.anchor.lineStart ?? anchorStart));
      const anchorLength = Math.max(0, anchorEndRaw - anchorStart);
      const snippetNorm = this.normalizeDecisionText(node.anchor.snippet || '');

      let resolvedStart: number | null = null;
      if (snippetNorm) {
        const snippetIdx = normalizedLines.findIndex((line) => line.includes(snippetNorm));
        if (snippetIdx >= 0) {
          resolvedStart = snippetIdx + 1;
        }
      }

      if (resolvedStart == null && anchorStart <= lineCount) {
        resolvedStart = anchorStart;
      }

      if (resolvedStart == null) {
        return {
          node,
          index,
          start: anchorStart,
          end: anchorEndRaw,
          resolved: false,
        };
      }

      const end = Math.min(lineCount, resolvedStart + anchorLength);
      return {
        node,
        index,
        start: resolvedStart,
        end,
        resolved: true,
      };
    });
  }

  private normalizeDecisionText(value: string): string {
    return String(value || '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  private normalizeDecisionCode(value: string): string {
    return String(value || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.replace(/\s+$/g, ''))
      .join('\n')
      .trim();
  }

  private isDecisionGraphCodeAligned(doc: DecisionGraphDocument | null): boolean {
    if (!doc) return false;
    if (doc.language === 'javascript' && this.jsLang() !== 'js') return false;
    if (doc.language === 'typescript' && this.jsLang() !== 'ts') return false;

    const current = this.normalizeDecisionCode(this.editorContent());
    const canonical = this.normalizeDecisionCode(doc.code);
    if (!current || !canonical) return false;
    return current === canonical;
  }

  decisionNodeBadge(node: ResolvedDecisionNode): string {
    return `D${node.index + 1}`;
  }

  selectDecisionNode(node: ResolvedDecisionNode, track = true): void {
    this.decisionGraphNodeId.set(node.node.id);
    if (node.resolved) {
      this.codeEditor?.revealLine?.(node.start);
    }

    if (!track) return;
    const q = this.question;
    if (!q) return;
    this.analytics?.track('decision_graph_node_opened', {
      question_id: q.id,
      node_id: node.node.id,
      node_index: node.index + 1,
      line_start: node.start,
      line_end: node.end,
      lang: this.jsLang(),
    });
  }

  onDecisionNodeSpace(event: Event, node: ResolvedDecisionNode): void {
    event.preventDefault();
    this.selectDecisionNode(node);
  }

  onCodeEditorLineClick(event: MonacoLineClickEvent): void {
    if (!this.decisionGraphVisible()) return;
    const line = Math.max(1, Math.floor(Number(event?.lineNumber) || 0));
    if (!line) return;

    const target = this.decisionGraphNodes().find((node) =>
      node.resolved && line >= node.start && line <= node.end,
    );

    if (!target) {
      this.decisionGraphPopupOpen.set(false);
      return;
    }

    this.selectDecisionNode(target);
    this.setDecisionDefaultBranch(target.node.id);
    this.positionDecisionPopup(event);
    this.decisionGraphPopupOpen.set(true);
  }

  closeDecisionPopup(): void {
    this.decisionGraphPopupOpen.set(false);
  }

  private positionDecisionPopup(event: MonacoLineClickEvent): void {
    const shell = this.codeEditorShell?.nativeElement;
    if (!shell) {
      this.decisionGraphPopupSide.set('right');
      this.decisionGraphPopupTop.set(16);
      return;
    }

    const rect = shell.getBoundingClientRect();
    const clickX = Number(event?.clientX) || rect.left;
    const clickY = Number(event?.clientY) || rect.top;
    const side: 'left' | 'right' = clickX < rect.left + rect.width / 2 ? 'right' : 'left';
    const maxTop = Math.max(12, rect.height - 320);
    const nextTop = Math.max(12, Math.min(maxTop, clickY - rect.top - 110));

    this.decisionGraphPopupSide.set(side);
    this.decisionGraphPopupTop.set(nextTop);
  }

  isDecisionBranchExpanded(branch: DecisionGraphBranch): boolean {
    const active = this.activeDecisionNode();
    if (!active) return false;
    return (this.decisionGraphExpanded()[active.node.id] || []).includes(branch);
  }

  toggleDecisionBranch(branch: DecisionGraphBranch): void {
    const active = this.activeDecisionNode();
    if (!active) return;

    const nodeId = active.node.id;
    const state = { ...this.decisionGraphExpanded() };
    const current = new Set<DecisionGraphBranch>(state[nodeId] || []);
    const expanding = !current.has(branch);
    if (expanding) current.add(branch);
    else current.delete(branch);
    state[nodeId] = [...current];
    this.decisionGraphExpanded.set(state);

    if (!expanding) return;

    let seen = this.decisionGraphSeenBranchesByNode.get(nodeId);
    if (!seen) {
      seen = new Set<DecisionGraphBranch>();
      this.decisionGraphSeenBranchesByNode.set(nodeId, seen);
    }
    if (seen.has(branch)) return;

    seen.add(branch);
    const q = this.question;
    if (!q) return;
    this.analytics?.track('decision_graph_branch_viewed', {
      question_id: q.id,
      node_id: nodeId,
      branch,
      lang: this.jsLang(),
    });
  }

  onDecisionBranchSpace(event: Event, branch: DecisionGraphBranch): void {
    event.preventDefault();
    this.toggleDecisionBranch(branch);
  }

  private setDecisionDefaultBranch(nodeId: string): void {
    if (!nodeId) return;
    const state = { ...this.decisionGraphExpanded() };
    state[nodeId] = ['why'];
    this.decisionGraphExpanded.set(state);
  }

  toggleDecisionGraphUserEnabled(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    const next = !this.decisionGraphUserEnabled();
    this.setDecisionGraphUserEnabled(next);
  }

  private setDecisionGraphUserEnabled(enabled: boolean): void {
    this.decisionGraphUserEnabled.set(!!enabled);
    if (!enabled) this.decisionGraphPopupOpen.set(false);
    this.refreshDecisionGraphDecorations();
  }

  private clearDecisionGraphState(clearDoc = true): void {
    this.decisionGraphLoadToken += 1;
    this.decisionGraphLoading.set(false);
    if (clearDoc) this.decisionGraphDoc.set(null);
    this.decisionGraphNodeId.set(null);
    this.decisionGraphExpanded.set({});
    this.decisionGraphSeenBranchesByNode.clear();
    this.decisionGraphPopupOpen.set(false);
    this.codeEditor?.clearLineHighlights?.();
  }

  private async loadDecisionGraphForQuestion(
    question: Question,
    assetPathOverride?: string | null,
    allowQuestionFallback = true,
    decisionGraphKeyOverride?: string | null,
  ): Promise<void> {
    this.clearDecisionGraphState();

    if (!this.decisionGraphEnabled || !this.isBrowser || !this.decisionGraphService) return;
    const override =
      assetPathOverride === undefined ? '' : String(assetPathOverride || '').trim();
    const questionAsset = String((question as any)?.decisionGraphAsset || '').trim();
    const assetPath = override || (allowQuestionFallback ? questionAsset : '');
    const normalizedKeyRaw =
      decisionGraphKeyOverride == null ? '' : String(decisionGraphKeyOverride).trim();
    const normalizedKey = normalizedKeyRaw || undefined;
    if (!assetPath) return;

    const token = ++this.decisionGraphLoadToken;
    this.decisionGraphLoading.set(true);
    try {
      const doc = await firstValueFrom(
        normalizedKey === undefined
          ? this.decisionGraphService.load(assetPath)
          : this.decisionGraphService.load(assetPath, normalizedKey || null),
      );
      if (token !== this.decisionGraphLoadToken) return;
      if (!doc || (doc.questionId && doc.questionId !== question.id)) {
        this.decisionGraphDoc.set(null);
        return;
      }
      this.decisionGraphDoc.set(doc);
      this.decisionGraphNodeId.set(doc.nodes[0]?.id ?? null);
    } catch {
      if (token !== this.decisionGraphLoadToken) return;
      this.decisionGraphDoc.set(null);
    } finally {
      if (token === this.decisionGraphLoadToken) {
        this.decisionGraphLoading.set(false);
      }
    }
  }

  private resolveApproachDecisionGraphSelectionForCode(
    question: Question,
    lang: JsLang,
    code: string,
  ): { asset: string | null; key: string | null } | undefined {
    const normalizedCode = this.normalizeDecisionCode(code);
    if (!normalizedCode) return undefined;

    const approaches = Array.isArray((question as any)?.solutionBlock?.approaches)
      ? ((question as any).solutionBlock.approaches as Array<Record<string, unknown>>)
      : [];
    if (!approaches.length) return undefined;

    const codeKey = lang === 'ts' ? 'codeTs' : 'codeJs';
    for (let index = 0; index < approaches.length; index += 1) {
      const approach = approaches[index] || {};
      const approachCode = this.normalizeDecisionCode(String(approach[codeKey] || ''));
      if (!approachCode || approachCode !== normalizedCode) continue;

      const explicitKey = String(approach['decisionGraphKey'] || '').trim();
      const explicitAsset = String(approach['decisionGraphAsset'] || '').trim();
      if (explicitAsset) {
        return {
          asset: explicitAsset,
          key: explicitKey || null,
        };
      }

      const questionAsset = String((question as any)?.decisionGraphAsset || '').trim();
      if (questionAsset) {
        return {
          asset: questionAsset,
          key: explicitKey || `approach${index + 1}`,
        };
      }

      return {
        asset: null,
        key: explicitKey || null,
      };
    }

    return undefined;
  }

  private async loadDecisionGraphForCurrentCode(
    question: Question,
    lang: JsLang,
    code: string,
  ): Promise<void> {
    if (!this.decisionGraphEnabled || !this.isBrowser || !this.decisionGraphService) return;

    const selection = this.resolveApproachDecisionGraphSelectionForCode(question, lang, code);
    const hasAssetOverride = selection !== undefined;
    await this.loadDecisionGraphForQuestion(
      question,
      selection?.asset,
      !hasAssetOverride,
      selection?.key,
    );
    this.refreshDecisionGraphDecorations();
  }

  constructor(
    public codeStore: CodeStorageService,
  ) {
    effect(() => {
      const visible = this.decisionGraphVisible();
      const nodes = this.decisionGraphNodes();
      const active = this.activeDecisionNode();
      const ready = this.codeEditorReady();
      this.syncDecisionGraphDecorations(visible, nodes, active, ready);
      if (!visible && this.decisionGraphPopupOpen()) {
        this.decisionGraphPopupOpen.set(false);
      }
    }, { allowSignalWrites: true });
  }

  ngOnChanges(ch: SimpleChanges) {
    if (ch['question'] && this.question) {
      this.initFromQuestion();                 // inputs are ready, initialize
    } else if (ch['storageKeyOverride'] && !ch['storageKeyOverride'].firstChange && this.question) {
      // A rehearsal started or its review closed on this page: open the draft kept under the new key. A pending
      // save keeps the key it was scheduled with.
      this.initFromQuestion();
    }
    if (ch['liteMode']) {
      this.configureLiteEditors();
    }
  }

  private configureLiteEditors() {
    if (!this.isBrowser) {
      this.useMonaco.set(false);
      return;
    }
    if (!this.monacoLoadFailed()) {
      this.useMonaco.set(!this.liteMode);
    }
    this.codeEditorReady.set(false);
    this.testsEditorReady.set(false);
  }

  onCodeEditorReady() {
    this.codeEditorReady.set(true);
    this.refreshDecisionGraphDecorations();
    // Before the first run asks for it: after a release the site no longer has the runner this page needs.
    void this.loadRunner().then((runner) => runner.preload()).catch(() => undefined);
  }

  onTestsEditorReady() {
    this.testsEditorReady.set(true);
  }

  onEditorLoadFailed(): void {
    this.monacoLoadFailed.set(true);
    this.useMonaco.set(false);
    this.codeEditorReady.set(false);
    this.testsEditorReady.set(false);
  }

  /* ---------- Lifecycle-ish setup API (call once from parent) ---------- */
  /* ---------- Lifecycle-ish setup API (call once from parent) ---------- */
  async initFromQuestion() {
    const initToken = ++this.initSeq;
    const q = this.question as Question; if (!q) return;
    this.resetRunnerStateForQuestionChange();
    this.flushPendingTestsPersist();
    // The stored snapshot for this draft is restored below.
    this.forgetSolutionDraftSnapshot();
    this.viewingSolution.set(false);
    this._hydrating = true;
    const { js: sJs, ts: sTs } = this.startersForBoth(q);

    // Compute draft identity: baseKey + contentVersion
    const baseKey = (this.storageKeyOverride || '').trim() || q.id;
    const contentVersion = computeJsQuestionContentVersion(q as any);
    this.baseDraftKey.set(baseKey);
    this.currentContentVersion.set(contentVersion);
    this.activeDraftVersion.set(contentVersion);

    if (!this.isBrowser) {
      this.volatileBuffers = { js: sJs, ts: sTs };
      const preferred: JsLang = 'js';
      this.jsLang.set(preferred);
      this.editorContent.set(sJs);
      this.testCode.set(this.pickTests(q as any, preferred));
      this.restoredFromStorage.set(false);
      this.restoreDismissed.set(true);
      this.viewingSolution.set(false);
      this.hasRunTests.set(false);
      this.testResults.set([]);
      this.consoleEntries.set([]);
      this._hydrating = false;
      return;
    }

    if (this.disablePersistence) {
      this.volatileBuffers = { js: sJs, ts: sTs };
      const preferred: JsLang = 'js';
      this.jsLang.set(preferred);
      this.langChange.emit(preferred);
      this.editorContent.set(sJs);
      this.testCode.set(this.pickTests(q as any, preferred));
      this.restoredFromStorage.set(false);
      this.restoreDismissed.set(true);
      this.viewingSolution.set(false);
      this.hasRunTests.set(false);
      this.testResults.set([]);
      this.consoleEntries.set([]);
      this.loadAssistStateForQuestion(q);
      await this.loadDecisionGraphForCurrentCode(q, preferred, sJs);
      if (!this.isActiveInit(initToken, q)) return;
      queueMicrotask(() => window.dispatchEvent(new Event('resize')));
      this.endHydrationSoon(initToken, q);
      return;
    }

    const storageKey = this.storageKeyFor(q);
    if (!storageKey) return;

    // Backward-compat: if legacy (unversioned) draft exists, keep it archived and start fresh for this version.
    const now = new Date().toISOString();
    const legacy = await this.codeStore.getJsAsync(baseKey);
    if (!this.isActiveInit(initToken, q)) return;
    if (legacy) {
      const legacyKey = makeDraftKey(baseKey, 'legacy');
      await this.codeStore.cloneJsBundleAsync(baseKey, legacyKey).catch(() => false);
      if (!this.isActiveInit(initToken, q)) return;
      upsertDraftIndexVersion(
        baseKey,
        { version: 'legacy', updatedAt: legacy.updatedAt || now, lang: legacy.language },
        { latestVersion: contentVersion }
      );
    }

    // Track current version in the draft index (used for "updated question" banner)
    const existingCurrent = await this.codeStore.getJsAsync(storageKey);
    if (!this.isActiveInit(initToken, q)) return;
    const idx = upsertDraftIndexVersion(
      baseKey,
      { version: contentVersion, updatedAt: existingCurrent?.updatedAt || now, lang: existingCurrent?.language },
      { latestVersion: contentVersion }
    );

    const others = listOtherVersions(idx, contentVersion);
    this.availableOlderDrafts.set(others);
    this.showUpdateBanner.set(others.length > 0 && !isUpdateBannerDismissed(baseKey, contentVersion));

    // Seed baselines so "dirty" comparisons work reliably
    await Promise.all([
      this.codeStore.setJsBaselineAsync(storageKey, 'js', sJs),
      this.codeStore.setJsBaselineAsync(storageKey, 'ts', sTs),
    ]);
    if (!this.isActiveInit(initToken, q)) return;

    const [jsStateRaw, tsStateRaw, lastLangRaw] = await Promise.all([
      this.codeStore.getJsLangStateAsync(storageKey, 'js').catch(() => null as any),
      this.codeStore.getJsLangStateAsync(storageKey, 'ts').catch(() => null as any),
      typeof (this.codeStore as any).getLastLang === 'function'
        ? this.codeStore.getLastLang(storageKey).catch(() => null)
        : Promise.resolve(null),
    ]);
    if (!this.isActiveInit(initToken, q)) return;
    const jsState = jsStateRaw || { code: '', baseline: sJs, dirty: false, hasUserCode: false };
    const tsState = tsStateRaw || { code: '', baseline: sTs, dirty: false, hasUserCode: false };
    const lastLang: JsLang | null = lastLangRaw === 'ts' || lastLangRaw === 'js' ? lastLangRaw : null;
    const preferred: JsLang =
      tsState.dirty && !jsState.dirty
        ? 'ts'
        : jsState.dirty && !tsState.dirty
          ? 'js'
          : tsState.dirty && jsState.dirty
            ? (lastLang || 'ts')
            : (lastLang || 'js');
    const preferredState = preferred === 'ts' ? tsState : jsState;

    this.jsLang.set(preferred);
    this.langChange.emit(preferred);

    await this.codeStore.setLastLangAsync(storageKey, preferred);
    if (!this.isActiveInit(initToken, q)) return;

    // Hydrate editor/tests for chosen lang.
    const starter = preferred === 'ts' ? sTs : sJs;
    const initial = preferredState.hasUserCode ? preferredState.code : starter;
    const restored = preferredState.dirty;

    this.editorContent.set(initial);
    this.testCode.set(this.testsFor(q, preferred));

    this.restoredFromStorage.set(restored);
    this.restoreDismissed.set(false);

    this.restoreSolutionDraftSnapshot(storageKey);
    this.loadAssistStateForQuestion(q);

    // End hydration before the request below: what is typed in the meantime counts.
    this.endHydrationSoon(initToken, q);
    await this.loadDecisionGraphForCurrentCode(q, preferred, initial);
    if (!this.isActiveInit(initToken, q)) return;

    // Nudge Monaco once the first frame is ready (prevents first-frame squiggles)
    queueMicrotask(() => window.dispatchEvent(new Event('resize')));   // NEW
  }

  private isActiveInit(initToken: number, q: Question): boolean {
    return !this.destroyed && initToken === this.initSeq && this.question?.id === q.id;
  }

  private resetRunnerStateForQuestionChange(): void {
    this._runSeq += 1; // invalidate any in-flight run for the previous question
    this.clearDecisionGraphState();
    this.isRunningTests.set(false);
    this.hasRunTests.set(false);
    this.testResults.set([]);
    this.consoleEntries.set([]);
    this.stuckState.set(null);
    this.explainHint.set(null);
    this.explainExpanded.set(false);
    this.explainDismissed.set(false);
    this.hintExpanded.set(false);
    this.failureCategory.set('unknown');
    this.duckOpen.set(false);
    this.duckSteps.set([]);
    this.duckDoneStepIndexes.set([]);
    this.duckNote.set('');
    this.lastTrackedStuckLevel = 0;
    this.timedPractice.reset();
    this.interviewSetupOpen.set(false);
    // Timed practice starts at the task's own minutes, the number its plan row shows; a running session keeps its own.
    this.interviewDurationMin.set(timedPracticeStep(practiceMinutes(this.question)));
    this.subTab.set('tests');
    this.testResultsChange.emit([]);
    this.consoleEntriesChange.emit([]);
  }

  assistInterviewEnabled(): boolean {
    return !!this.assistFlags.interviewMode;
  }

  showInterviewSetup(): boolean {
    if (!this.assistInterviewEnabled()) return false;
    if (this.interviewModeEnabled()) return false;
    return !this.solutionPanelOpen;
  }

  assistRubberDuckEnabled(): boolean {
    return !!this.assistFlags.rubberDuck;
  }

  assistNudgeTitle(): string {
    const state = this.stuckState();
    if (!state || state.level < 1) return 'Keep going';
    if (state.level >= 3) return 'You are likely deeply stuck';
    if (state.level >= 2) return 'You are likely stuck on the same failure';
    return 'Small nudge: same failure is repeating';
  }

  private resolveInterventionTimingVariant(): 'early_l1' | 'late_l2' {
    if (!this.assistFlags.assistExperiments || !this.experiment) return 'early_l1';
    return this.experiment.variant('assist_intervention_timing_v1', 'coding_js_panel');
  }

  private resolveHintDensityVariant(): 'full' | 'compact' {
    if (!this.assistFlags.assistExperiments || !this.experiment) return 'full';
    return this.experiment.variant('assist_hint_density_v1', 'coding_js_panel');
  }

  private stuckNudgeMinLevel(): 1 | 2 {
    return this.interventionTimingVariant === 'late_l2' ? 2 : 1;
  }

  private applyHintDensityVariant(hint: FailureHint): FailureHint {
    if (this.hintDensityVariant !== 'compact') return hint;
    return {
      ...hint,
      actions: hint.actions.slice(0, 2),
    };
  }

  assistNudgeBody(): string {
    const state = this.stuckState();
    if (!state || state.level < 1) return '';
    const runs = state.consecutiveCount;
    return `The same failure came back ${runs} run${runs === 1 ? '' : 's'} in a row. Focus on the first failed test only.`;
  }

  toggleHintExpanded(): void {
    this.hintExpanded.set(!this.hintExpanded());
  }

  collapseHintPanel(): void {
    this.hintExpanded.set(false);
  }

  dismissHintPanel(): void {
    this.dismissStuckNudge();
    this.hintExpanded.set(false);
  }

  dismissStuckNudge(): void {
    const q = this.question;
    if (!q || !this.attemptInsights) return;
    const until = this.attemptInsights.dismissStuckNudge(q.id, 30);
    const state = this.stuckState();
    if (state) {
      this.stuckState.set({ ...state, dismissedUntilTs: until });
    }
    this.analytics?.track('assist_hint_dismissed', {
      question_id: q.id,
      reason: 'manual_dismiss_30m',
    });
  }

  toggleExplainExpanded(): void {
    const next = !this.explainExpanded();
    this.explainExpanded.set(next);
    if (next) {
      const q = this.question;
      this.analytics?.track('assist_explain_opened', {
        question_id: q?.id || 'unknown',
        category: this.failureCategory(),
      });
    }
  }

  dismissExplainPanel(): void {
    this.explainExpanded.set(false);
    this.explainDismissed.set(true);
    const q = this.question;
    this.analytics?.track('assist_hint_dismissed', {
      question_id: q?.id || 'unknown',
      reason: 'manual_explain_dismiss',
      category: this.failureCategory(),
    });
  }

  toggleDuckPanel(): void {
    this.duckOpen.set(!this.duckOpen());
  }

  onDuckStepToggle(stepIndex: number): void {
    const current = new Set(this.duckDoneStepIndexes());
    if (current.has(stepIndex)) current.delete(stepIndex);
    else current.add(stepIndex);
    const next = [...current].sort((a, b) => a - b);
    this.duckDoneStepIndexes.set(next);
    this.persistDuckState(this.stuckState()?.signature);
  }

  onDuckNoteInput(value: string): void {
    this.duckNote.set(String(value || ''));
    this.persistDuckState(this.stuckState()?.signature);
  }

  onInterviewDurationChange(value: string): void {
    const normalized = Number(value);
    if (normalized === 15 || normalized === 30 || normalized === 45) {
      this.interviewDurationMin.set(normalized);
    }
  }

  toggleInterviewSetupPanel(): void {
    if (this.interviewModeEnabled()) return;
    this.interviewSetupOpen.set(!this.interviewSetupOpen());
  }

  closeInterviewSetupPanel(): void {
    this.interviewSetupOpen.set(false);
  }

  startInterviewMode(): void {
    if (!this.assistFlags.interviewMode) return;
    const q = this.question;
    if (!q) return;

    this.topTab.set('code');
    this.subTab.set('tests');
    this.hintExpanded.set(false);
    this.explainExpanded.set(false);
    this.explainDismissed.set(false);
    this.interviewSetupOpen.set(false);
    this.timedPractice.start(q.id, this.interviewDurationMin());

    this.analytics?.track('interview_mode_started', {
      question_id: q.id,
      duration_min: this.interviewDurationMin(),
    });
  }

  endInterviewMode(reason: 'manual' | 'expired' = 'manual'): void {
    if (!this.interviewModeEnabled()) return;
    const summary = this.timedPractice.end();
    this.analytics?.track('interview_mode_completed', {
      question_id: this.question?.id || 'unknown',
      reason,
      runs: summary?.runs ?? 0,
      best_pass_pct: summary?.bestPassPct ?? 0,
      elapsed_sec: summary?.elapsedSec ?? 0,
    });
  }

  interviewRemainingLabel(): string {
    return this.timedPractice.remainingLabel();
  }

  private loadAssistStateForQuestion(question: Question): void {
    if (!this.attemptInsights) return;
    const runs = this.attemptInsights.getRunsForQuestion(question.id);
    const dismissedUntilTs = this.attemptInsights.getStuckDismissedUntil(question.id);
    const state = deriveStuckState(runs, { dismissedUntilTs });
    this.stuckState.set(state.level > 0 ? state : null);
    this.hintExpanded.set(false);
    this.explainDismissed.set(false);
    this.lastTrackedStuckLevel = state.level;

    this.restoreInterviewSession(question.id);
  }

  private restoreInterviewSession(questionId: string): void {
    if (!this.assistFlags.interviewMode) return;
    const minutes = this.timedPractice.restore(questionId);
    if (minutes === null) return;
    this.interviewDurationMin.set(minutes);
    this.topTab.set('code');
  }

  private persistDuckState(signature?: string): void {
    const q = this.question;
    if (!q || !this.attemptInsights || !this.assistFlags.rubberDuck) return;
    this.attemptInsights.saveRubberDuckState(q.id, {
      note: this.duckNote(),
      doneStepIndexes: this.duckDoneStepIndexes(),
      signature,
    });
  }

  private refreshDuckPrompts(input: { category: FailureCategory; errorLine: string; signature: string }): void {
    if (!this.assistFlags.rubberDuck) {
      this.duckSteps.set([]);
      this.duckOpen.set(false);
      return;
    }
    const q = this.question;
    if (!q) return;

    const steps = buildRubberDuckPrompts({
      category: input.category,
      questionTitle: q.title,
      tags: q.tags,
      errorLine: input.errorLine,
    });
    this.duckSteps.set(steps);

    const persisted = this.attemptInsights?.getRubberDuckState(q.id);
    if (persisted && persisted.signature === input.signature) {
      this.duckDoneStepIndexes.set(persisted.doneStepIndexes || []);
      this.duckNote.set(persisted.note || '');
    } else {
      this.duckDoneStepIndexes.set([]);
      this.duckNote.set('');
      this.persistDuckState(input.signature);
    }

    if ((this.stuckState()?.level || 0) >= 2) {
      this.duckOpen.set(true);
    }
  }

  dismissDraftUpdateBanner(): void {
    const baseKey = this.baseDraftKey();
    const current = this.currentContentVersion();
    if (baseKey && current) dismissUpdateBanner(baseKey, current);
    this.showUpdateBanner.set(false);
  }

  async backToLatestDraft(): Promise<void> {
    if (!this.isViewingOlderVersion()) return;
    this.flushPendingPersist();
    await this.initFromQuestion();
  }

  async openOlderDraft(versionRaw: string): Promise<void> {
    const version = String(versionRaw ?? '').trim();
    const q = this.question as Question;
    if (!q || !version) return;
    if (this.disablePersistence) return;

    const baseKey = this.baseDraftKey() || (this.storageKeyOverride || '').trim() || q.id;
    const currentVersion = this.currentContentVersion() || computeJsQuestionContentVersion(q as any);
    if (version === currentVersion) {
      await this.backToLatestDraft();
      return;
    }

    // Persist current buffers before switching drafts.
    this.flushPendingPersist();
    this.flushPendingTestsPersist();
    const activeKey = makeDraftKey(baseKey, this.activeDraftVersion() || currentVersion);
    await this.codeStore.saveJsAsync(activeKey, this.editorContent(), this.jsLang(), { allowEmpty: true }).catch(() => { });

    this._hydrating = true;
    this.forgetSolutionDraftSnapshot();
    this.exitSolutionMode();
    this.topTab.set('code');
    this.subTab.set('tests');
    this.hasRunTests.set(false);
    this.testResults.set([]);
    this.consoleEntries.set([]);

    this.activeDraftVersion.set(version);
    const storageKey = makeDraftKey(baseKey, version);

    const [jsState, tsState, last] = await Promise.all([
      this.codeStore.getJsLangStateAsync(storageKey, 'js').catch(() => null as any),
      this.codeStore.getJsLangStateAsync(storageKey, 'ts').catch(() => null as any),
      this.codeStore.getLastLang(storageKey).catch(() => null),
    ]);

    const preferred: JsLang =
      (tsState?.dirty && !jsState?.dirty)
        ? 'ts'
        : (jsState?.dirty && !tsState?.dirty)
          ? 'js'
          : ((last === 'ts' || last === 'js') ? last : 'js');

    const state = preferred === 'ts' ? tsState : jsState;
    if (!state) {
      // Couldn't load the requested version; fall back to latest.
      await this.initFromQuestion();
      return;
    }

    const visible = state.hasUserCode ? state.code : state.baseline;
    this.jsLang.set(preferred);
    this.langChange.emit(preferred);
    this.editorContent.set(visible || '');
    this.testCode.set(this.testsFor(q, preferred));

    this.restoredFromStorage.set(state.dirty);
    this.restoreDismissed.set(false);
    this.restoreSolutionDraftSnapshot(storageKey);

    await this.codeStore.setLastLangAsync(storageKey, preferred).catch(() => { });

    queueMicrotask(() => window.dispatchEvent(new Event('resize')));
    this.endHydrationSoon();
  }

  async copyDraftIntoLatest(versionRaw: string): Promise<void> {
    const fromVersion = String(versionRaw ?? '').trim();
    const q = this.question as Question;
    if (!q || !fromVersion) return;
    if (this.disablePersistence) return;

    const baseKey = this.baseDraftKey() || (this.storageKeyOverride || '').trim() || q.id;
    const currentVersion = this.currentContentVersion() || computeJsQuestionContentVersion(q as any);
    if (!currentVersion) return;

    const fromKey = makeDraftKey(baseKey, fromVersion);
    const toKey = makeDraftKey(baseKey, currentVersion);

    const { js: starterJs, ts: starterTs } = this.startersForBoth(q);
    const langToCopy: JsLang = this.jsLang();
    const starterForLang = langToCopy === 'ts' ? starterTs : starterJs;

    // Ensure current baselines exist so "dirty" comparisons remain meaningful.
    await Promise.all([
      this.codeStore.setJsBaselineAsync(toKey, 'js', starterJs),
      this.codeStore.setJsBaselineAsync(toKey, 'ts', starterTs),
    ]).catch(() => { });

    const state = await this.codeStore.getJsLangStateAsync(fromKey, langToCopy).catch(() => null as any);
    const nextCode = (state?.hasUserCode ? state.code : state?.baseline) || starterForLang;

    await this.codeStore.saveJsAsync(toKey, nextCode, langToCopy, { force: true }).catch(() => { });
    // In this language the latest draft no longer holds a loaded solution, so there is nothing to revert from.
    clearSolutionDraftLang(toKey, langToCopy);

    // If we were looking at an older draft, jump back to latest so the user sees the copied content.
    if (this.isViewingOlderVersion()) {
      await this.initFromQuestion();
      return;
    }

    // We are already on latest → update editor in-place.
    this._hydrating = true;
    this.restoreSolutionDraftSnapshot(toKey);
    this.editorContent.set(nextCode);
    this.testCode.set(this.testsFor(q, langToCopy));
    this.exitSolutionMode();
    this.restoredFromStorage.set(true);
    this.restoreDismissed.set(false);
    this.hasRunTests.set(false);
    this.testResults.set([]);
    this.consoleEntries.set([]);
    this.endHydrationSoon();
  }

  copyActiveDraftIntoLatest(): Promise<void> {
    return this.copyDraftIntoLatest(this.activeDraftVersion());
  }

  // REPLACE your current setLanguage with this one
  async setLanguage(lang: string) {
    const next: JsLang = (lang === 'ts') ? 'ts' : 'js';
    const currentLang = this.jsLang();
    if (next === currentLang) return;

    const q = this.question;
    if (!q) return;
    if (this.disablePersistence) {
      this.volatileBuffers[currentLang] = this.editorContent();
      const { js: sJs, ts: sTs } = this.startersForBoth(q);
      const nextDefault = next === 'ts' ? sTs : sJs;
      const nextCode = this.volatileBuffers[next] || nextDefault;
      this.editorContent.set(nextCode);
      this.testCode.set(this.pickTests(q as any, next));
      this.viewingSolution.set(false);
      this.restoredFromStorage.set(false);
      this.restoreDismissed.set(true);
      this.hasRunTests.set(false);
      this.testResults.set([]);
      this.consoleEntries.set([]);
      this.jsLang.set(next);
      this.langChange.emit(next);
      this.endHydrationSoon();
      return;
    }
    const storageKey = this.storageKeyFor(q);
    if (!storageKey) return;

    // 1) Persist current code for the current lang (unless we're hydrating)
    if (!this._hydrating) {
      this.cancelPendingPersist();
      this.flushPendingTestsPersist();
      await this.codeStore.saveJsAsync(storageKey, this.editorContent(), currentLang, { allowEmpty: true });
    }

    // Snapshot UI flags so we don't lose the banner states
    const bannerWasRestored = this.restoredFromStorage();
    const bannerWasDismissed = this.restoreDismissed();

    this._hydrating = true;

    // 2) Pull any existing code for the target language
    const { js: starterJs, ts: starterTs } = this.startersForBoth(q as Question);
    const rawPerLang = await this.codeStore.getJsForLangAsync(storageKey, next);

    let nextCode = (typeof rawPerLang === 'string' && rawPerLang.trim())
      ? rawPerLang
      : '';

    // 3) If target slot is empty, keep language buffers isolated.
    if (!nextCode) {
      nextCode = next === 'ts' ? starterTs : starterJs;

      // Persist the seed so subsequent switches are stable
      await this.codeStore.saveJsAsync(storageKey, nextCode, next, { force: true });
    }

    const nextTests = this.testsFor(q, next);

    // 4) Hydrate editor + tests for the new lang in one sync batch to avoid transient squiggles
    this.editorContent.set(nextCode);
    this.testCode.set(nextTests);

    // Restore banners as they were. The reset of the other language hid the one that this code still needs.
    const stillOwn = this.keptBesideReset === `${storageKey} ${next}` && nextCode !== (next === 'ts' ? starterTs : starterJs);
    this.restoredFromStorage.set(bannerWasRestored || stillOwn);
    this.restoreDismissed.set(bannerWasDismissed && !stillOwn);

    // Reset local UI state
    this.topTab.set('code');
    this.subTab.set('tests');
    this.hasRunTests.set(false);
    this.testResults.set([]);
    this.consoleEntries.set([]);

    // Only now flip the language so Monaco sees consistent (lang, code) at once
    this.jsLang.set(next);
    this.langChange.emit(next);

    // End hydration before the write below: what is typed in the meantime counts.
    this.endHydrationSoon();
    await this.codeStore.setLastLangAsync(storageKey, next);
  }

  /* ---------- Handlers ---------- */
  selectBundleFile(path: string): void {
    this.activeFilePath.set(path);
  }

  /** The whole code for what the editor holds: in a multi-file task, the files with the open one's edits. */
  private withEditorCode(code: string): string {
    const file = this.activeBundleFile();
    return file ? replaceBundleFile(this.editorContent(), file.path, code) : code;
  }

  onCodeChange(editorCode: string) {
    if (this._hydrating) return;
    const q = this.question; if (!q) return;
    const code = this.withEditorCode(editorCode);
    if (this.disablePersistence) {
      if (code === this.editorContent()) return;
      this.editorContent.set(code);
      this.volatileBuffers[this.jsLang()] = code;
      this.codeChange.emit({ lang: this.jsLang(), code });
      this.setViewingSolution(false);
      return;
    }
    const storageKey = this.storageKeyFor(q);
    if (!storageKey) return;
    if (code === this.editorContent()) return;

    this.editorContent.set(code);
    this.schedulePersist(storageKey, this.jsLang(), code);
    this.codeChange.emit({ lang: this.jsLang(), code });

    this.setViewingSolution(false);
  }

  // Tests edits are kept per draft and language, like the code; canonical tests are never stored.
  onTestsChange = (code: string) => {
    if (code === this.testCode()) return;
    this.testCode.set(code);
    this.scheduleTestsPersist(code);
  };

  private testsFor(q: any, lang: JsLang): string {
    const canonical = this.pickTests(q, lang);
    const storageKey = this.storageKeyFor(q);
    if (!storageKey) return canonical;
    const draft = readTestsDraft(storageKey, lang);
    return typeof draft === 'string' ? draft : canonical;
  }

  private scheduleTestsPersist(code: string): void {
    if (this._hydrating || this.disablePersistence) return;
    const q = this.question;
    const storageKey = this.storageKeyFor(q);
    if (!q || !storageKey) return;
    const lang = this.jsLang();
    this.pendingTestsPersist = { key: storageKey, lang, code, canonical: this.pickTests(q as any, lang) };
    if (this.testsPersistTimer) clearTimeout(this.testsPersistTimer);
    this.testsPersistTimer = setTimeout(() => {
      this.testsPersistTimer = null;
      this.flushPendingTestsPersist();
    }, 200);
  }

  private flushPendingTestsPersist(): void {
    const pending = this.pendingTestsPersist;
    this.cancelPendingTestsPersist();
    if (!pending || this.disablePersistence) return;
    if (pending.code === pending.canonical) clearTestsDraft(pending.key, pending.lang);
    else writeTestsDraft(pending.key, pending.lang, pending.code);
  }

  private cancelPendingTestsPersist(): void {
    if (this.testsPersistTimer) {
      clearTimeout(this.testsPersistTimer);
      this.testsPersistTimer = null;
    }
    this.pendingTestsPersist = null;
  }

  readonly keys = editorKeys();

  /** The Run tests button's own condition, shared with Ctrl/Cmd+Enter in either editor. */
  canRunTests(): boolean {
    return !this.locked && !!(this.testCode() || '').trim() && !this.isRunningTests();
  }

  onRunShortcut(): void {
    if (this.canRunTests()) this.onRunTestsClick();
  }

  /** Without a host listening, the panel runs the tests on its own. */
  onRunTestsClick(): void {
    if (this.requestRunTests.observed) this.requestRunTests.emit();
    else void this.runTests();
  }

  /** True when the Test cases tab no longer holds the task's own tests for the current language. */
  testsEdited(): boolean {
    const q = this.question;
    if (!q) return false;
    const normalize = (code: string) => String(code ?? '').replace(/\r\n/g, '\n').trim();
    return normalize(this.testCode()) !== normalize(this.pickTests(q as any, this.jsLang()));
  }

  // Run tests. A submission runs the task's own tests: tests edited in the Test cases tab never grade it.
  async runTests(options: { suite?: JsTestSuite } = {}) {
    const q = this.question; if (!q || this.destroyed || this.locked) return;
    let rawUserSnapshot = this.editorContent();
    let codeDidNotLoad = false;
    const suite = options.suite ?? 'editor';

    const runId = ++this._runSeq;
    this.lastRunSuite.set(suite);
    this.isRunningTests.set(true);
    this.hasRunTests.set(false);
    this.testResults.set([]);
    this.consoleEntries.set([]);
    this.consoleEntriesChange.emit([]);

    try {
      await this.flushEditorBuffer();
      if (runId !== this._runSeq) return;
      const rawUser = this.withEditorCode(this.codeEditor?.getValue?.() ?? this.editorCode());
      rawUserSnapshot = rawUser;
      const editorTests = this.testsEditor?.getValue?.() ?? this.testCode();
      const rawTests = suite === 'shipped' ? this.pickTests(q as any, this.jsLang()) : editorTests;
      // The Test cases tab keeps what the visitor wrote, whichever tests this run used.
      this.syncEditorBuffers(rawUser, editorTests);
      // A multi-file task runs its files as modules that the tests import, in JavaScript only.
      const files = parseFileBundle(rawUser);
      const userSrc = files ? '' : await this.ensureJs(rawUser, `${q.id}.ts`);
      if (runId !== this._runSeq) return;

      const testsSrc = files ? rawTests : await this.ensureJs(rawTests, `${q.id}.tests.ts`);
      if (runId !== this._runSeq) return;

      try {
        const runner = await this.loadRunner();
        if (runId !== this._runSeq) return;
        // 1500 ms to load the code and the tests, then each test on its own clock (the task may ask for more).
        const testTimeoutMs = Number(q.testTimeoutMs) > 0 ? Number(q.testTimeoutMs) : undefined;
        const out = await runner.runWithTests(files
          ? { userCode: '', testCode: testsSrc, files, timeoutMs: 1500, testTimeoutMs }
          : { userCode: this.wrapExportDefault(userSrc), testCode: this.transformTestCode(testsSrc), timeoutMs: 1500, testTimeoutMs });
        if (runId !== this._runSeq) return;
        this.consoleEntries.set(this.sanitizeLogs(out?.entries));
        const sandboxResults = out?.results || [];
        if (sandboxResults.length === 0 && (out?.timedOut || !!out?.error)) {
          codeDidNotLoad = true;
          this.testResults.set([this.buildSandboxFailureResult(out)]);
        } else {
          this.testResults.set(sandboxResults);
        }
      } catch (e: any) {
        if (runId !== this._runSeq) return;
        this.testResults.set([{ name: 'Test runner error', passed: false, error: this.short(e) }]);
      }

      if (runId !== this._runSeq) return;
      if ((this.testResults() || []).length === 0) {
        this.testResults.set([this.buildNoTestsDiscoveredResult()]);
      }

      if (runId !== this._runSeq) return;
      this.hasRunTests.set(true);
      const passing = this.allPassing();
      this.solvedChange.emit(passing);
      this.testResultsChange.emit(this.testResults());
      this.consoleEntriesChange.emit(this.consoleEntries());
      this.processAssistAfterRun(q, rawUserSnapshot, this.testResults(), codeDidNotLoad);
      this.subTab.set('tests');
      if (!passing) this.growResultsForFailure();
    } finally {
      if (runId === this._runSeq) this.isRunningTests.set(false);
    }
  }

  private buildSandboxFailureResult(out: RunnerOutput | null | undefined): TestResult {
    const error = this.short(out?.error || 'Test execution failed.');
    if (out?.timedOut || this.isTimeoutLikeRunnerError(error)) {
      return { name: 'Test execution timed out', passed: false, error };
    }
    return { name: 'Test runner failed', passed: false, error };
  }

  private buildNoTestsDiscoveredResult(): TestResult {
    return {
      name: 'No tests were discovered',
      passed: false,
      error: 'The sandbox finished without discovering any test() or it() cases.',
    };
  }

  private isTimeoutLikeRunnerError(message: string | null | undefined): boolean {
    const normalized = String(message || '').toLowerCase();
    if (!normalized) return false;
    return normalized.includes('timed out')
      || normalized.includes('force-stopped')
      || normalized.includes('execution blocked');
  }

  private processAssistAfterRun(question: Question, rawUserCode: string, results: TestResult[], codeDidNotLoad = false): void {
    if (!this.attemptInsights) return;

    const totalCount = results.length;
    if (totalCount <= 0) return;
    const passCount = results.filter((item) => item.passed).length;
    const firstFail = results.find((item) => !item.passed);
    const failCount = Math.max(0, totalCount - passCount);
    const normalizedError = normalizeErrorLine(firstFail?.error || '');
    const signature = createFailureSignature({
      firstFailName: firstFail?.name,
      errorLine: normalizedError,
      failCount,
    });
    const codeHash = stableHash(rawUserCode);
    const existingRuns = this.attemptInsights.getRunsForQuestion(question.id);
    const previousRun = existingRuns.length ? existingRuns[existingRuns.length - 1] : null;
    const prevHash = previousRun?.codeHash || '';
    const category = classifyFailureCategory(firstFail?.error || normalizedError);

    const out = this.attemptInsights.recordRun({
      questionId: question.id,
      lang: this.jsLang(),
      ts: Date.now(),
      passCount,
      totalCount,
      firstFailName: String(firstFail?.name || ''),
      errorLine: normalizedError,
      signature,
      codeHash,
      codeChanged: prevHash ? prevHash !== codeHash : true,
      interviewMode: this.interviewModeEnabled(),
      errorCategory: category,
      tags: question.tags || [],
    });

    if (Number.isFinite(out.runToPassMs) && (out.runToPassMs || 0) > 0) {
      this.analytics?.track('run_to_pass_ms', {
        question_id: question.id,
        duration_ms: Math.round(out.runToPassMs!),
        lang: this.jsLang(),
        interview_mode: this.interviewModeEnabled(),
      });
    }

    const dismissedUntilTs = this.attemptInsights.getStuckDismissedUntil(question.id);
    const stuck = deriveStuckState(out.runsForQuestion, { dismissedUntilTs });
    this.stuckState.set(stuck.level > 0 ? stuck : null);
    this.hintExpanded.set(false);

    if (
      this.assistFlags.assistExperiments &&
      this.experiment &&
      !this.interviewModeEnabled() &&
      stuck.level >= this.stuckNudgeMinLevel()
    ) {
      this.experiment.expose(
        'assist_intervention_timing_v1',
        this.interventionTimingVariant,
        `${question.id}:${stuck.level}`,
        'coding_js_panel',
      );
    }

    if (!this.interviewModeEnabled() && stuck.level > this.lastTrackedStuckLevel && stuck.level > 0) {
      this.analytics?.track('assist_stuck_level_reached', {
        question_id: question.id,
        level: stuck.level,
        consecutive_count: stuck.consecutiveCount,
      });
    }
    this.lastTrackedStuckLevel = stuck.level;

    if (firstFail && this.assistFlags.explainFailure && !this.interviewModeEnabled()) {
      const starter = this.startersForBoth(question)[this.jsLang()];
      const exportsByDefault = (code: string) => /\bexport\s+default\b/.test(code);
      const rawHint = buildFailureHint({
        questionId: question.id,
        codeIsStarter: rawUserCode.trim() === starter.trim(),
        codeDidNotLoad,
        noDefaultExport: exportsByDefault(starter) && !exportsByDefault(rawUserCode),
        errorLine: normalizedError,
        firstFailName: firstFail.name,
        category,
        passCount,
        totalCount,
        failCount,
        failedTests: results
          .filter((item) => !item.passed)
          .map((item) => ({ name: item.name, errorLine: String(item.error || '') })),
        previousRun: previousRun
          ? {
            passCount: previousRun.passCount,
            totalCount: previousRun.totalCount,
            firstFailName: previousRun.firstFailName,
            signature: previousRun.signature,
          }
          : undefined,
      });
      const hint = this.applyHintDensityVariant(rawHint);
      this.explainHint.set(hint);
      this.failureCategory.set(category);
      this.explainExpanded.set(false);
      this.explainDismissed.set(false);
      this.analytics?.track('assist_hint_shown', {
        question_id: question.id,
        rule_id: hint.ruleId,
        category,
      });
      if (this.assistFlags.assistExperiments && this.experiment) {
        this.experiment.expose(
          'assist_hint_density_v1',
          this.hintDensityVariant,
          `${question.id}:${category}`,
          'coding_js_panel',
        );
      }
    } else {
      this.explainHint.set(null);
      this.failureCategory.set('unknown');
      this.explainExpanded.set(false);
      this.explainDismissed.set(false);
    }

    if (firstFail && !this.interviewModeEnabled()) {
      this.refreshDuckPrompts({
        category,
        errorLine: normalizedError,
        signature,
      });
    } else if (!firstFail) {
      this.duckSteps.set([]);
      this.duckOpen.set(false);
      this.duckDoneStepIndexes.set([]);
      this.duckNote.set('');
    }

    this.timedPractice.recordRun(passCount, totalCount);
  }

  private async loadRunner(): Promise<Runner> {
    if (this.runnerInstance) return this.runnerInstance;
    if (this.runnerPromise) return this.runnerPromise;
    this.runnerPromise = import('../../../../core/services/user-code-sandbox.service')
      .then((mod) => {
        const instance = new mod.UserCodeSandboxService();
        this.runnerInstance = instance;
        return instance as Runner;
      })
      .finally(() => {
        this.runnerPromise = undefined;
      });
    return this.runnerPromise;
  }

  private async flushEditorBuffer(): Promise<void> {
    await new Promise<void>((resolve) => {
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => resolve());
      } else {
        Promise.resolve().then(resolve);
      }
    });
  }

  private syncEditorBuffers(rawUser: string, rawTests: string): void {
    if (rawUser !== this.editorContent()) {
      this.editorContent.set(rawUser);
      if (this.disablePersistence) {
        this.volatileBuffers[this.jsLang()] = rawUser;
      } else {
        const storageKey = this.storageKeyFor(this.question);
        if (storageKey) this.schedulePersist(storageKey, this.jsLang(), rawUser);
      }
      this.codeChange.emit({ lang: this.jsLang(), code: rawUser });
      this.setViewingSolution(false);
    }

    if (rawTests !== this.testCode()) {
      this.testCode.set(rawTests);
    }
  }

  /* ---------- Helpers (trimmed copies of your originals) ---------- */
  private pickTests(q: any, lang: JsLang): string {
    const keysJs = ['tests', 'testsJs', 'unitTests', 'spec', 'specs', 'testCode'];
    const keysTs = ['testsTs', 'tests', 'unitTestsTs', 'specTs', 'specsTs', 'testCodeTs'];
    const pick = (obj: any, keys: string[]) => {
      for (const k of keys) {
        const v = obj?.[k];
        if (typeof v === 'string' && v.trim()) return v;
      }
      return '';
    };
    return lang === 'ts' ? pick(q, keysTs) : pick(q, keysJs);
  }

  private async ensureJs(code: string, fileName: string): Promise<string> {
    if (!code) return '';

    const cleaned = this.stripCommentsAndStrings(code);
    const looksTs =
      /\binterface\b/.test(cleaned) ||
      /\benum\s+[A-Za-z_$]/.test(cleaned) ||
      /\btype\s+[A-Za-z_$][\w$]*\s*=/.test(cleaned) ||
      /\bas\s+[A-Za-z_$][\w$<>\[\]\|&\s,]*/.test(cleaned) ||
      /\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*:\s*[A-Za-z_$]/.test(cleaned) ||
      /\)\s*:\s*[A-Za-z_$]/.test(cleaned);

    const stripTypes = (s: string) =>
      s
        .replace(/:\s*[^=;,)]+(?=[=;,)])/g, '')
        .replace(/\sas\s+[A-Za-z_$][\w$<>\[\]\|&\s,]*/g, '')
        .replace(/\binterface\b[\s\S]*?\{[\s\S]*?\}\s*/g, '')
        .replace(/\btype\s+[A-Za-z_$][\w$]*\s*=\s*[\s\S]*?;/g, '')
        .replace(/\benum\s+[A-Za-z_$][\w$]*\s*\{[\s\S]*?\}\s*/g, '');

    if (this.jsLang() === 'ts' || looksTs) {
      try {
        const uri = monaco.Uri.parse(`inmemory://model/${fileName}`);
        const model = monaco.editor.createModel(code, 'typescript', uri);
        try {
          const getWorker = await monaco.languages.typescript.getTypeScriptWorker();
          const svc = await getWorker(uri);
          const out = await svc.getEmitOutput(uri.toString());
          const js = out?.outputFiles?.[0]?.text ?? '';
          if (js && js.trim()) return js;        // ✅ only trust non-empty emit
        } finally {
          // always dispose
          model.dispose();
        }
      } catch {
        // ignore and fall through to strip
      }
      // ✅ fallback when emit was empty or worker failed
      return stripTypes(code);
    }

    return code;
  }

  private stripCommentsAndStrings(code: string): string {
    return code
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '')
      .replace(/(['"`])(?:\\.|(?!\1)[\s\S])*?\1/g, '');
  }

  private wrapExportDefault(src: string): string {
    let name: string | null = null;
    let s = src;
    s = s.replace(/\bexport\s+default\s+function\s+([A-Za-z0-9_]+)?/m, (_m, n) => {
      name = n || '__FA_DefaultFn__';
      return `function ${name}`;
    });
    s = s.replace(/\bexport\s+default\s+class\s+([A-Za-z0-9_]+)?/m, (_m, n) => {
      name = n || '__FA_DefaultClass__';
      return `class ${name}`;
    });
    if (!/\b__FA_Default(Fn|Class)__\b/.test(s)) {
      const before = s;
      s = s.replace(/\bexport\s+default\s+/m, 'const __FA_Default__ = ');
      if (s !== before) name = name || '__FA_Default__';
    }
    s += `
      ;globalThis.__FA_USER_DEFAULT__ = (typeof ${name} !== "undefined") ? ${name} : undefined;
      ;try { if (${JSON.stringify(name)} && typeof ${name} !== "undefined") { globalThis[${JSON.stringify(name)}] = ${name}; } } catch {}
    `;
    return s;
  }

  private transformTestCode(src: string): string {
    const REL_DEFAULT = /import\s+([A-Za-z0-9_$*\s{},]+)\s+from\s+['"]\.\/[A-Za-z0-9_\-./]+['"];?/g;
    let out = src.replace(REL_DEFAULT, (_m, bindings) => {
      const first = bindings.includes('{')
        ? bindings.replace(/[{}*\s]/g, '').split(',')[0] || '__user'
        : bindings.trim();
      return `const ${first} = globalThis.__FA_USER_DEFAULT__;`;
    });
    // Common TS->JS output patterns when module transform yields CJS helpers.
    out = out.replace(
      /\b(?:var|const|let)\s+([A-Za-z0-9_$]+)\s*=\s*__importDefault\(require\(['"]\.\/[^'"]+['"]\)\);?/g,
      'const $1 = { default: globalThis.__FA_USER_DEFAULT__ };',
    );
    out = out.replace(
      /\b(?:var|const|let)\s+([A-Za-z0-9_$]+)\s*=\s*require\(['"]\.\/[^'"]+['"]\);?/g,
      'const $1 = globalThis.__FA_USER_DEFAULT__;',
    );
    out = out.replace(/^\s*import\s+[^;]+from\s+['"](jest|vitest)['"];\s*$/mg, '');
    out = out.replace(/^\s*export\s*\{\s*\};?\s*$/mg, '');
    out = out.replace(/^\s*Object\.defineProperty\(exports,\s*['"]__esModule['"],\s*\{[^}]*\}\);\s*$/mg, '');
    return out;
  }

  private sanitizeLogs(raw: any[]): ConsoleEntry[] {
    const now = Date.now();
    const MAX_LOGS = 200;
    const MAX_CHARS = 2000;
    const clamp = (s: string) => s.length > MAX_CHARS ? `${s.slice(0, MAX_CHARS)}…` : s;
    const toStr = (v: any) => {
      try {
        if (v === null) return 'null';
        if (v === undefined) return 'undefined';
        const t = typeof v;
        if (t === 'string') return clamp(v);
        if (t === 'number' || t === 'boolean' || t === 'bigint') return String(v);
        if (t === 'symbol') return v.toString();
        if (t === 'function') return `[Function ${v.name || 'anonymous'}]`;
        return clamp(String(v));
      } catch {
        return '[Unserializable]';
      }
    };
    const toMsg = (parts: any[] | any) => {
      if (Array.isArray(parts)) return clamp(parts.map(toStr).join(' '));
      return toStr(parts);
    };
    return (raw || []).slice(-MAX_LOGS).map((r: any) => {
      if (r?.level && r?.message) {
        const stack = typeof r.stack === 'string' ? r.stack : undefined;
        const name = typeof r.name === 'string' ? r.name : undefined;
        return {
          level: r.level,
          message: clamp(String(r.message)),
          timestamp: r.timestamp ?? now,
          stack,
          name,
        };
      }
      if (r?.type) {
        const level = (['info', 'warn', 'error'].includes(r.type) ? r.type : 'log') as ConsoleEntry['level'];
        return { level, message: toMsg(r.args), timestamp: now };
      }
      return { level: 'log', message: toStr(r), timestamp: now };
    });
  }

  private short(e: any) {
    const raw = e?.stack || e?.message || String(e);
    return raw.split('\n')[0]?.trim() || raw;
  }

  // inside CodingJsPanelComponent
  public async setCode(code: string) {
    this.cancelPendingPersist();
    this.editorContent.set(code);
    const q = this.question;
    const storageKey = this.storageKeyFor(q);
    if (this.disablePersistence) {
      this.volatileBuffers[this.jsLang()] = code;
    } else if (q && storageKey) {
      await this.codeStore.saveJsAsync(storageKey, code, this.jsLang(), { allowEmpty: true });
    }
    this.codeChange.emit({ lang: this.jsLang(), code });
  }

  private startersForBoth(q: Question): { js: string; ts: string } {
    const anyQ = q as any;
    const js = (anyQ?.starterCode ?? '') as string;
    const ts = (anyQ?.starterCodeTs ?? anyQ?.starterCode ?? '') as string;
    return { js, ts };
  }

  public async applySolution(raw: string, options?: ApplySolutionOptions) {
    const runToken = ++this.applySolutionToken;
    this.topTab.set('code');
    this.captureSolutionDraftSnapshot();

    const q = this.question;
    if (this.decisionGraphEnabled && q) {
      const hasAssetOverride = !!options && Object.prototype.hasOwnProperty.call(options, 'decisionGraphAsset');
      const hasKeyOverride = !!options && Object.prototype.hasOwnProperty.call(options, 'decisionGraphKey');
      const graphAssetOverride = hasAssetOverride ? (options?.decisionGraphAsset ?? null) : undefined;
      const graphKeyOverride = hasKeyOverride ? (options?.decisionGraphKey ?? null) : undefined;
      await this.loadDecisionGraphForQuestion(
        q,
        graphAssetOverride,
        !hasAssetOverride,
        graphKeyOverride,
      );
      if (runToken !== this.applySolutionToken) return;
    }

    let code = raw ?? '';
    if (this.jsLang() === 'js') {
      // convert if it looks like TS (ensureJs already handles detection + fallbacks)
      code = await this.ensureJs(code, 'solution.ts');
      if (runToken !== this.applySolutionToken) return;
    }

    // Set the code and persist immediately
    await this.setCode(code);
    if (runToken !== this.applySolutionToken) return;

    // Mark the solution banner visible (and remember it across refreshes)
    const lang = this.jsLang();
    this.loadedSolution = [...this.loadedSolution.filter((item) => item.lang !== lang), { lang, code }];
    this.viewingSolution.set(true);
    this.persistSolutionDraftSnapshot();
    this.restoredFromStorage.set(true);
    this.restoreDismissed.set(false);
    this.refreshDecisionGraphDecorations();

    queueMicrotask(() => {
      if (runToken !== this.applySolutionToken) return;
      const first = this.decisionGraphNodes()[0];
      if (!first) return;
      this.selectDecisionNode(first, false);
      this.refreshDecisionGraphDecorations();
    });

    if (this.isBrowser) {
      requestAnimationFrame(() => {
        if (runToken !== this.applySolutionToken) return;
        this.refreshDecisionGraphDecorations();
      });
    }
  }

  private refreshDecisionGraphDecorations(): void {
    this.syncDecisionGraphDecorations(
      this.decisionGraphVisible(),
      this.decisionGraphNodes(),
      this.activeDecisionNode(),
      this.codeEditorReady(),
    );
  }

  private storageKeyFor(q: Question | null): string | null {
    if (!q || this.disablePersistence) return null;
    const baseKey = (this.storageKeyOverride || '').trim() || q.id;
    const version = (this.activeDraftVersion() || computeJsQuestionContentVersion(q as any)).trim();
    return makeDraftKey(baseKey, version);
  }
}
