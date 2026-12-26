import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  PLATFORM_ID,
  SimpleChanges,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ButtonModule } from 'primeng/button';
import type { FrameworkTest, FrameworkTestMedia, Question } from '../../../../core/models/question.model';
import type { Tech } from '../../../../core/models/user.model';
import { AttemptInsightsService } from '../../../../core/services/attempt-insights.service';
import { CodeStorageService, type WebPanes } from '../../../../core/services/code-storage.service';
import { computeWebQuestionContentVersion } from '../../../../core/utils/content-version.util';
import { editorKeys } from '../../../../core/utils/editor-keys.util';
import { classifyFailureCategory } from '../../../../core/utils/error-taxonomy.util';
import { createFailureSignature, normalizeErrorLine, stableHash } from '../../../../core/utils/failure-signature.util';
import type { FrameworkCheckCoverage } from '../../../../core/utils/framework-check-coverage.util';
import { afterOpeningTag } from '../../../../core/utils/html-tags.util';
import { rewritePreferenceMedia } from '../../../../core/utils/preference-media.util';
import {
  dismissUpdateBanner,
  isUpdateBannerDismissed,
  keepBeforeSolution,
  listOtherVersions,
  makeDraftKey,
  type DraftIndexEntry,
  upsertDraftIndexVersion,
} from '../../../../core/utils/versioned-drafts.util';
import { MonacoEditorComponent } from '../../../../monaco-editor.component';
import { DraftUpdateBannerComponent } from '../../../../shared/components/draft-update-banner/draft-update-banner';
import { RestoreBannerComponent } from '../../../../shared/components/restore-banner/restore-banner';
import { CodeSnapshotComponent } from '../../../../shared/ui/code-snapshot/code-snapshot.component';
import { FaGlyphComponent } from '../../../../shared/ui/icon/fa-glyph.component';
import { InlineCodeComponent } from '../../../../shared/ui/inline-code/inline-code.component';
import { ConsoleEntry, ConsoleLoggerComponent, LogLevel, TestResult } from '../../console-logger/console-logger.component';
import type { FrameworkCheckRunEvent } from '../coding-framework-panel/coding-framework-panel';
import { OpaqueCheckCancelledError, OpaqueDomCheckRunner } from '../opaque-dom-check-runner';

type WebEditorLang = 'html' | 'css';

/** The preview's color scheme: the visitor's own, or light or dark whatever it is. */
type PreviewScheme = 'system' | 'light' | 'dark';

/** An HTML/CSS task's checks lay the page out at a laptop's width unless a check names its own. */
const WEB_CHECK_VIEWPORT = { width: 1024, height: 768 };

@Component({
    selector: 'app-coding-web-panel',
    imports: [CommonModule, MonacoEditorComponent, ConsoleLoggerComponent, ButtonModule, RestoreBannerComponent, DraftUpdateBannerComponent, CodeSnapshotComponent, FaGlyphComponent, InlineCodeComponent],
    styles: [`
  :host {
    color: var(--uf-text-primary);
    display: flex;
    flex: 1 1 auto;
    min-height: 0;
    height: 100%;
  }
  .web-panel { gap: var(--uf-space-3); }
  .web-card {
    background: var(--uf-surface);
    border: 1px solid var(--uf-border-subtle);
    border-radius: var(--uf-card-radius);
    box-shadow: var(--uf-card-shadow);
  }

  .lite-editor {
    display: block;
    box-sizing: border-box;
    flex: 1 1 auto;
    width: 100%;
    height: 100%;
    min-height: 0;
    resize: none;
    padding: 12px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
    font-size: 12px;
    line-height: 1.5;
    color: var(--uf-text-primary);
    background: var(--uf-surface);
    border: 0;
    outline: none;
  }

  .lite-overlay {
    position: absolute;
    inset: 0;
    z-index: 2;
  }

  .panel-label {
    padding: 8px 12px;
    font-size: 12px;
    color: var(--uf-text-secondary);
    border-bottom: 1px solid var(--uf-border-subtle);
    background: color-mix(in srgb, var(--uf-surface) 90%, var(--uf-surface-alt));
    letter-spacing: 0.02em;
  }
  .panel-label.muted { color: color-mix(in srgb, var(--uf-text-secondary) 80%, transparent); }

  /* Its controls wrap as a group on a narrow preview instead of squeezing the hint word by word. */
  .panel-tabs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--uf-border-subtle);
    background: color-mix(in srgb, var(--uf-surface) 92%, var(--uf-surface-alt));
    font-size: 12px;
    line-height: 1.3;
  }

  .tab-btn {
    border: 1px solid transparent;
    background: transparent;
    color: var(--uf-text-secondary);
    padding: 6px 12px;
    border-radius: var(--uf-radius-pill);
    font-weight: 600;
    font-size: 12px;
    transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .tab-btn.active {
    color: var(--uf-text-primary);
    background: color-mix(in srgb, var(--uf-accent) 14%, var(--uf-surface));
    border-color: color-mix(in srgb, var(--uf-accent) 50%, var(--uf-border-subtle));
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--uf-accent) 20%, transparent);
  }
  .tab-hint { margin-left: auto; color: var(--uf-text-tertiary); font-size: 11px; }

  /* The toolbar's one emphasised action takes the accent, as Run checks does in a framework task. */
  .run-checks-btn {
    flex-shrink: 0;
    padding: 6px 12px;
    border: 1px solid color-mix(in srgb, var(--uf-accent) 55%, var(--uf-border-subtle));
    border-radius: 6px;
    background: transparent;
    color: var(--uf-text-primary);
    font-size: 12px;
    white-space: nowrap;
  }
  .run-checks-btn:hover:not(:disabled) { background: var(--uf-accent-soft); }
  .run-checks-btn:disabled { opacity: .6; }

  .scheme-toggle {
    display: inline-flex;
    flex-shrink: 0;
    border: 1px solid var(--uf-border-subtle);
    border-radius: var(--uf-radius-pill);
    overflow: hidden;
  }
  .scheme-toggle__btn {
    padding: 4px 10px;
    background: transparent;
    color: var(--uf-text-secondary);
    font-size: 11px;
    white-space: nowrap;
  }
  .scheme-toggle__btn + .scheme-toggle__btn { border-left: 1px solid var(--uf-border-subtle); }
  .scheme-toggle__btn[aria-pressed='true'] {
    background: color-mix(in srgb, var(--uf-accent) 18%, var(--uf-surface));
    color: var(--uf-text-primary);
  }
  .scheme-toggle__btn:focus-visible { outline: 2px solid var(--uf-accent); outline-offset: -2px; }

  /* Checks under the preview: a few lines while they pass, up to 45% of the screen when failures or a pass card need
     the room. */
  .web-check-results {
    flex: 0 0 auto;
    max-height: 190px;
    overflow: auto;
    border-top: 1px solid var(--uf-border-subtle);
    background: color-mix(in srgb, var(--uf-surface) 92%, transparent);
    padding: 10px 12px;
  }
  .web-check-results.has-failures,
  .web-check-results:has(app-coding-post-pass) { max-height: min(45vh, 360px); }
  .web-check-results__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
    font-size: 12px;
    font-weight: 700;
  }
  .web-check-results__summary,
  .web-check-results__scope { color: var(--uf-text-secondary); font-weight: 600; }
  .web-check-result {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    min-height: 28px;
    padding: 6px 0;
    font-size: 12px;
    line-height: 1.4;
  }
  .web-check-dot {
    flex: 0 0 auto;
    width: 9px;
    height: 9px;
    margin-top: 4px;
    border-radius: 999px;
    background: var(--uf-accent);
  }
  /* A result shows a check mark or a cross as well as the color. */
  .web-check-icon { flex: 0 0 auto; margin-top: 2px; font-size: 13px; }
  .web-check-icon.is-pass { color: var(--uf-status-success); }
  .web-check-icon.is-fail { color: var(--uf-status-danger); }
  .web-check-result__body { min-width: 0; }
  .web-check-result__name { font-weight: 650; }
  .web-check-result__error { margin-top: 2px; color: var(--uf-status-danger-text); word-break: break-word; }
  .web-smoke-note { margin-top: 8px; color: var(--uf-text-secondary); font-size: 12px; }
  .web-smoke-note p { margin: 0 0 6px; }
  .web-smoke-note__list { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
  .web-smoke-note__list label { display: flex; align-items: baseline; gap: 8px; min-width: 0; }

  /* Secondary on purpose: it swaps the reader's own preview for the reference result. */
  .pill-btn {
    flex-shrink: 0;
    padding: 6px 10px;
    border-radius: var(--uf-radius-pill);
    background: var(--uf-surface);
    border: 1px solid var(--uf-border-subtle);
    color: var(--uf-text-primary);
    font-weight: 600;
    white-space: nowrap;
    transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
  }
  .pill-btn:hover { border-color: var(--uf-accent); }
  .pill-btn:active { transform: translateY(1px); }

  /* While the reference result shows, the hint says so and the preview is framed at its edge, over no content. */
  .tab-hint.is-target { color: var(--uf-text-primary); font-weight: 600; }
  .is-target-preview::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 2px solid var(--uf-accent);
    pointer-events: none;
  }

  .empty-preview {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 12px;
    color: var(--uf-text-tertiary);
    background: color-mix(in srgb, var(--uf-surface) 90%, var(--uf-surface-alt));
  }

  .splitter{
    width:6px;
    background:transparent;
    cursor:col-resize;
    user-select:none;
    touch-action:none;
    position:relative;
    z-index:20;
    transition:background-color .15s;
  }
  .splitter:hover,
  .splitter.dragging{ background-color: color-mix(in srgb, var(--uf-accent) 40%, transparent); }

  .horizontal-splitter{
    height:5px;
    background:transparent;
    border-radius:var(--uf-radius-pill);
    cursor:row-resize;
    user-select:none;
    touch-action:none;
    position:relative;
    z-index:20;
    transition:background-color .15s;
  }
  .horizontal-splitter:hover,
  .horizontal-splitter.dragging{ background-color: color-mix(in srgb, var(--uf-accent) 40%, transparent); }

  /* Runner styles come from global .fa-runner-* and .fa-results classes */
`],
    template: `
	<div class="web-panel w-full min-h-0 flex flex-col flex-1" data-testid="web-panel">
	  <!-- Draft update banner (versioned drafts) -->
	  <app-draft-update-banner *ngIf="showUpdateBanner() && !isViewingOlderVersion()"
	    [isVisible]="true" mode="updated" [otherDrafts]="availableOlderDrafts()"
	    (openVersion)="openOlderDraft($event)"
	    (copyVersion)="copyDraftIntoLatest($event)"
	    (dismiss)="dismissDraftUpdateBanner()">
	  </app-draft-update-banner>

	  <app-draft-update-banner *ngIf="isViewingOlderVersion()"
	    [isVisible]="true" mode="older"
	    (switchToCurrent)="backToLatestDraft()"
	    (copyVersion)="copyActiveDraftIntoLatest()">
	  </app-draft-update-banner>

	  <!-- Restore banner -->
	  <app-restore-banner *ngIf="!hideRestoreBanner"
	    [isVisible]="showRestoreBanner()"
	    [isSolution]="canRevertToUserCode()"
	    (reset)="canRevertToUserCode() ? revertToUserCodeFromBanner() : resetFromBanner()"
	    (dismiss)="dismissRestoreBanner()">
	  </app-restore-banner>

  <div class="web-card fa-card fa-card--editor flex flex-col flex-1 overflow-hidden">
    <div class="flex-1 min-h-0 flex">
	      <!-- LEFT editors -->
	      <div class="min-w-0 flex flex-col" [style.flex]="'0 0 ' + (webColsRatio()*100) + '%'">
	        <div #splitContainer class="flex-1 min-h-0 flex flex-col">
	          <div class="panel-label muted">&lt;html&gt; HTML</div>

          <div class="overflow-hidden relative" [style.flex]="'0 0 ' + (editorRatio()*100) + '%'" style="min-height:120px;">
            <ng-container *ngIf="useMonaco(); else liteHtmlEditor">
              <app-monaco-editor class="h-full editor-fill" data-testid="web-html-editor"
                                 [modelKey]="question ? 'q-' + question.id + '-html' : undefined"
                                 [code]="webHtml()" [language]="'html'"
                                 [options]="editorOptions"
                                 (codeChange)="onHtmlChange($event)"
                                 (ready)="onHtmlEditorReady()"
                                 (runShortcut)="onRunShortcut()"
                                 (loadFailed)="onEditorLoadFailed()">
              </app-monaco-editor>
              <app-code-snapshot
                *ngIf="!htmlEditorReady()"
                class="editor-fill lite-overlay"
                [testId]="'web-html-editor'"
                [ariaLabel]="'HTML editor preview'"
                [code]="webHtml()"
                [language]="'html'"
                (activate)="requestEditorUpgrade.emit()"></app-code-snapshot>
            </ng-container>
            <ng-template #liteHtmlEditor>
              <textarea
                *ngIf="monacoLoadFailed(); else liteHtmlSnapshot"
                class="lite-editor editor-fill"
                data-testid="web-html-editor"
                aria-label="HTML editor fallback"
                spellcheck="false"
                [value]="webHtml()"
                (input)="onHtmlChange($any($event.target).value)"></textarea>
            </ng-template>
            <ng-template #liteHtmlSnapshot>
              <app-code-snapshot
                class="editor-fill"
                [testId]="'web-html-editor'"
                [ariaLabel]="'HTML editor preview'"
                [code]="webHtml()"
                [language]="'html'"
                (activate)="requestEditorUpgrade.emit()"></app-code-snapshot>
            </ng-template>
          </div>

          <div class="horizontal-splitter" [class.dragging]="isDraggingHorizontal()"
               (pointerdown)="startDrag($event)"></div>

          <div class="flex-1 min-h-0 flex flex-col relative">
            <div class="panel-label muted"># CSS</div>
            <ng-container *ngIf="useMonaco(); else liteCssEditor">
              <app-monaco-editor class="flex-1 editor-fill" data-testid="web-css-editor"
                                 [modelKey]="question ? 'q-' + question.id + '-css' : undefined"
                                 [code]="webCss()" [language]="'css'"
                                 [options]="editorOptions"
                                 (codeChange)="onCssChange($event)"
                                 (ready)="onCssEditorReady()"
                                 (runShortcut)="onRunShortcut()"
                                 (loadFailed)="onEditorLoadFailed()">
              </app-monaco-editor>
              <app-code-snapshot
                *ngIf="!cssEditorReady()"
                class="editor-fill lite-overlay"
                [testId]="'web-css-editor'"
                [ariaLabel]="'CSS editor preview'"
                [code]="webCss()"
                [language]="'css'"
                (activate)="requestEditorUpgrade.emit()"></app-code-snapshot>
            </ng-container>
            <ng-template #liteCssEditor>
              <textarea
                *ngIf="monacoLoadFailed(); else liteCssSnapshot"
                class="lite-editor editor-fill"
                data-testid="web-css-editor"
                aria-label="CSS editor fallback"
                spellcheck="false"
                [value]="webCss()"
                (input)="onCssChange($any($event.target).value)"></textarea>
            </ng-template>
            <ng-template #liteCssSnapshot>
              <app-code-snapshot
                class="editor-fill"
                [testId]="'web-css-editor'"
                [ariaLabel]="'CSS editor preview'"
                [code]="webCss()"
                [language]="'css'"
                (activate)="requestEditorUpgrade.emit()"></app-code-snapshot>
            </ng-template>
          </div>
        </div>
	      </div>

	      <!-- MIDDLE splitter -->
	      <div class="splitter" [class.dragging]="isDraggingCols()" (pointerdown)="startWebColumnDrag($event)"></div>

	      <!-- RIGHT: preview (tests removed) -->
	      <div class="min-w-0 flex-1 flex flex-col">
	        <div class="panel-tabs">
	          <button class="tab-btn active" type="button">Preview</button>
	          <div class="tab-hint" [class.is-target]="showingSolutionPreview" role="status">
	            {{ showingSolutionPreview ? 'Showing the result to build' : 'Live preview updates as you type' }}
	          </div>
	          <!-- A task about color schemes shows the preview in either, whatever the visitor's own setting is. -->
	          <div *ngIf="schemeToggle()" class="scheme-toggle" role="group" aria-label="Preview color scheme"
	               data-testid="web-preview-scheme">
	            <button *ngFor="let scheme of previewSchemes" type="button" class="scheme-toggle__btn"
	                    [attr.aria-pressed]="previewScheme() === scheme" (click)="setPreviewScheme(scheme)">
	              {{ scheme === 'system' ? 'System' : scheme === 'light' ? 'Light' : 'Dark' }}
	            </button>
	          </div>
	          <!-- The reference result swaps in from the toolbar, so nothing sits on the preview itself. -->
	          <button *ngIf="!showingSolutionPreview" class="pill-btn" type="button" (click)="openSolutionPreview()">
	            Preview what you need to build
	          </button>
	          <button *ngIf="showingSolutionPreview" class="pill-btn" type="button" (click)="closeSolutionPreview()">
	            Back to my preview
	          </button>
	          <button *ngIf="webChecks().length" type="button" class="run-checks-btn" data-testid="web-run-checks"
	                  [attr.aria-keyshortcuts]="keys.runAria" [title]="'Run checks (' + keys.run + ')'"
	                  [disabled]="webChecksRunning()" (click)="runWebChecks()">
	            {{ webChecksRunning() ? 'Running checks' : 'Run checks' }}
	          </button>
	        </div>

	        <div #previewSplit class="flex-1 relative min-h-[160px] overflow-hidden"
	             [class.is-target-preview]="showingSolutionPreview">
	          <div *ngIf="!previewUrl()" class="empty-preview" data-testid="web-preview-placeholder">
	            Building preview…
	          </div>

	          <iframe #previewFrame class="absolute inset-0 w-full h-full border-0 bg-white" data-testid="web-preview-iframe"
	                  title="Web live preview"
	                  referrerpolicy="no-referrer"
	                  sandbox="allow-scripts">
	          </iframe>
	        </div>

	        <!-- The checks run on the page as the editors hold it; the pass card heads them, covering none. -->
	        <section *ngIf="webChecksShown()" class="web-check-results" data-testid="web-results-panel" aria-live="polite"
	                 [class.has-failures]="webCheckPassedCount() < webCheckResults().length">
	          <div class="web-check-results__head">
	            <span>Checks<span *ngIf="checkCoverage === 'smoke'" class="web-check-results__scope"> · the core only</span></span>
	            <span *ngIf="webCheckResults().length" class="web-check-results__summary">
	              {{ webCheckPassedCount() }}/{{ webCheckResults().length }} passed
	            </span>
	          </div>
	          <ng-content select="[postPassCard]"></ng-content>
	          <div *ngIf="webChecksRunning()" class="web-check-result">
	            <span class="web-check-dot" aria-hidden="true"></span>
	            <span>Running checks…</span>
	          </div>
	          <div *ngFor="let result of webCheckResults()" class="web-check-result" data-testid="web-check-result"
	               [attr.data-failure-kind]="result.failureKind || (!result.passed ? 'assertion' : null)">
	            <app-fa-glyph class="web-check-icon" [class.is-pass]="result.passed" [class.is-fail]="!result.passed"
	                          [icon]="result.passed ? 'check-circle' : 'times-circle'"></app-fa-glyph>
	            <span class="sr-only">{{ result.passed ? 'Passed:' : 'Failed:' }}</span>
	            <div class="web-check-result__body">
	              <div class="web-check-result__name">{{ result.name }}</div>
	              <div *ngIf="result.error" class="web-check-result__error"><span *ngIf="result.step">Step {{ result.step }} of {{ result.steps }}: </span>{{ result.error }}</div>
	            </div>
	          </div>
	          <!-- Passed checks that cover the core only lead to the requirements, which say whether the task is done. -->
	          <div *ngIf="checkCoverage === 'smoke' && !solved && !webChecksRunning() && webCheckResults().length
	                      && webCheckPassedCount() === webCheckResults().length"
	               class="web-smoke-note" data-testid="web-smoke-note">
	            <p>
	              These checks cover the core of the task only. Compare your work with the requirements, then press
	              <strong>Mark as solved</strong>.
	            </p>
	            <ul *ngIf="requirements.length" class="web-smoke-note__list">
	              <li *ngFor="let requirement of requirements">
	                <label><input type="checkbox" /><fa-inline-code [text]="requirement"></fa-inline-code></label>
	              </li>
	            </ul>
	          </div>
	        </section>
	      </div>
    </div>
  </div>`
})
export class CodingWebPanelComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() question!: Question;
  @Input() tech!: Tech;              // should be 'html' or 'css'
  @Input() editorOptions: any;
  @Input() storageKeyOverride: string | null = null;
  @Input() disablePersistence = false;
  @Input() hideRestoreBanner = false;
  @Input() liteMode = false;
  @Input() deferPreview = false;
  /** 'smoke': the checks cover the core of the task only, so a pass leads to the requirements, not to "Solved". */
  @Input() checkCoverage: FrameworkCheckCoverage = 'none';
  /** The task's requirements, listed beside passed smoke checks to compare against before marking it solved. */
  @Input() requirements: readonly string[] = [];
  @Input() solved = false;
  @Output() requestEditorUpgrade = new EventEmitter<void>();
  /** A finished run of the task's checks, which solves a fully checked task when every check passes. */
  @Output() checkRun = new EventEmitter<FrameworkCheckRunEvent>();
  /** The HTML or the CSS changed, so an earlier pass no longer describes the code. */
  @Output() filesChanged = new EventEmitter<void>();
  private readonly attemptInsights = inject(AttemptInsightsService, { optional: true });
  readonly keys = editorKeys();

  /** The task's checks (frameworkTests), run on the preview page as it stands, as a framework task's run on its app. */
  readonly webChecks = signal<FrameworkTest[]>([]);
  readonly webChecksRunning = signal(false);
  readonly webCheckResults = signal<TestResult[]>([]);
  readonly webCheckPassedCount = computed(() => this.webCheckResults().filter((result) => result.passed).length);
  readonly webChecksShown = computed(() => this.webChecksRunning() || this.webCheckResults().length > 0);
  private webCheckRunSeq = 0;

  /**
   * A task about light and dark color schemes (its CSS reads prefers-color-scheme) lets the preview show either,
   * whatever the visitor's own setting is.
   */
  readonly schemeToggle = signal(false);
  readonly previewScheme = signal<PreviewScheme>('system');
  readonly previewSchemes: readonly PreviewScheme[] = ['system', 'light', 'dark'];

  constructor(
    private sanitizer: DomSanitizer,
    private zone: NgZone,
    private codeStorage: CodeStorageService
  ) { }

  // --- refs
  @ViewChild('previewFrame', { read: ElementRef }) previewFrame?: ElementRef<HTMLIFrameElement>;
  @ViewChild('previewSplit', { read: ElementRef }) previewSplit?: ElementRef<HTMLDivElement>;
  @ViewChild('splitContainer', { read: ElementRef }) splitContainer?: ElementRef<HTMLDivElement>;

  // --- state (copied from parent’s web section; unchanged logic) ---
  private htmlCode = signal<string>('');
  private cssCode = signal<string>('');
  webHtml = () => this.htmlCode();
  webCss = () => this.cssCode();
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

  private storageKeyFor(q: Question): string {
    const baseKey = (this.storageKeyOverride || '').trim() || q.id;
    const v = (this.activeDraftVersion() || computeWebQuestionContentVersion(q as any)).trim();
    return makeDraftKey(baseKey, v);
  }

  testCode = signal<string>('');
  previewTopTab = signal<'preview' | 'testcode'>('preview');
  isPreviewTop = computed(() => this.previewTopTab() === 'preview');
  isTestCodeTop = computed(() => this.previewTopTab() === 'testcode');

  subTab = signal<'tests' | 'console'>('tests');
  isTestsTab = computed(() => this.subTab() === 'tests');
  isConsoleTab = computed(() => this.subTab() === 'console');

  editorRatio = signal(0.6);
  webColsRatio = signal(0.5);
  previewRatio = signal(0.7);

  isDraggingHorizontal = signal(false);
  isDraggingCols = signal(false);
  isDraggingRight = signal(false);

  viewingSolution = signal(false);
  /** What loaded solutions replaced, oldest first. The draft stores it too, so it outlives a reload. */
  private readonly beforeSolution = signal<WebPanes[]>([]);
  readonly canRevertToUserCode = computed(() => this.beforeSolution().length > 0);

  // results/console
  testResults = signal<TestResult[]>([]);
  consoleEntries = signal<ConsoleEntry[]>([]);
  hasRunTests = false;
  passedCount = computed(() => this.testResults().filter(r => r.passed).length);
  totalCount = computed(() => this.testResults().length);
  failedCount = computed(() => this.testResults().filter(r => !r.passed).length);
  allPassing = computed(() => this.totalCount() > 0 && this.failedCount() === 0);
  hasAnyTests = computed(() => !!(this.testCode()?.trim()));

  // preview
  private previewObjectUrl: string | null = null;
  private lastPreviewHtml: string | null = null;
  private _previewUrl = signal<SafeResourceUrl | null>(null);
  previewUrl = () => this._previewUrl();
  previewReady = signal(false);

  useMonaco = signal(true);
  monacoLoadFailed = signal(false);
  htmlEditorReady = signal(false);
  cssEditorReady = signal(false);

  showingSolutionPreview = false;
  showRestoreBanner = signal(false);

  // timers & drag vars
  private webSaveTimer: any = null;
  private pendingWebSaves: Partial<Record<WebEditorLang, { key: string; code: string }>> = {};
  private initSeq = 0;
  private webTestRunSeq = 0;
  private readonly opaqueCheckRunner = new OpaqueDomCheckRunner();
  private destroyed = false;
  private webPreviewTimer: any = null;
  private deferredPreviewTimer?: number;
  private dragging = false; private startY = 0; private startRatio = 0;
  private draggingCols = false; private startXCols = 0; private startColsRatio = 0;
  private draggingPreview = false; private startYPreview = 0; private startPreviewRatio = 0;

  // computed preview doc = build from current editors
  previewDocRaw = computed(() => {
    const css = this.cssCode() ?? '';
    const html = this.unescapeJsLiterals(this.htmlCode() ?? '');
    return this.buildWebPreviewDoc(html, css);
  });
  private previewContentWindow: Window | null = null;
  private cachedPreviewFormMessagesForQuestionId: string | null = null;
  private cachedPreviewFormMessages: { valid: string | null; invalid: string | null } = { valid: null, invalid: null };
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  ngOnChanges(ch: SimpleChanges): void {
    if (ch['question']) {
      this.cancelWebTestRun();
    }
    if (ch['question'] && this.question) {
      void this.initFromQuestion();
    }
    if (ch['liteMode']) {
      this.configureLiteEditors();
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.zone.runOutsideAngular(() => {
      window.addEventListener('pointermove', this.onPointerMove);
      window.addEventListener('pointerup', this.onPointerUp);
      window.addEventListener('pointercancel', this.onPointerUp); // <-- add this
      window.addEventListener('message', this.onPreviewMessage);
    });

    this.previewContentWindow = this.previewFrame?.nativeElement.contentWindow ?? null;
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.initSeq += 1;
    this.webTestRunSeq += 1;
    this.webCheckRunSeq += 1;
    this.opaqueCheckRunner.destroy();
    void this.flushPendingWebSaves();
    if (this.isBrowser) {
      window.removeEventListener('pointermove', this.onPointerMove);
      window.removeEventListener('pointerup', this.onPointerUp);
      window.removeEventListener('pointercancel', this.onPointerUp);
      window.removeEventListener('message', this.onPreviewMessage);
      if (this.previewObjectUrl) try { URL.revokeObjectURL(this.previewObjectUrl); } catch { }
    }
    if (this.webPreviewTimer) { clearTimeout(this.webPreviewTimer); this.webPreviewTimer = null; }
    if (this.deferredPreviewTimer) { clearTimeout(this.deferredPreviewTimer); this.deferredPreviewTimer = undefined; }
  }

  private configureLiteEditors() {
    if (!this.isBrowser) {
      this.useMonaco.set(false);
      this.htmlEditorReady.set(false);
      this.cssEditorReady.set(false);
      return;
    }
    if (!this.monacoLoadFailed()) {
      this.useMonaco.set(!this.liteMode);
    }
    this.htmlEditorReady.set(false);
    this.cssEditorReady.set(false);
  }

  onHtmlEditorReady() {
    this.htmlEditorReady.set(true);
  }

  onCssEditorReady() {
    this.cssEditorReady.set(true);
  }

  onEditorLoadFailed(): void {
    this.monacoLoadFailed.set(true);
    this.useMonaco.set(false);
    this.htmlEditorReady.set(false);
    this.cssEditorReady.set(false);
  }

  // -------- init from question (unchanged logic) --------
  private getWebStarters(q: any): { html: string; css: string } {
    const pick = (obj: any, paths: string[]) => {
      for (const p of paths) {
        const val = p.split('.').reduce((o: any, k: string) => (o && k in o ? o[k] : undefined), obj);
        if (typeof val === 'string' && val.trim()) return val;
      }
      return '';
    };
    const unesc = (s: string) => this.unescapeJsLiterals(s);
    const prettifyCss = (css: string) => this.prettifyCss(css);

    const htmlRaw = pick(q, ['web.starterHtml', 'starterHtml', 'htmlStarter', 'web.html', 'html']);
    let cssRaw = pick(q, ['web.starterCss', 'starterCss', 'cssStarter', 'web.css', 'css', 'starterStyles', 'styles', 'starterCSS']);
    if (!cssRaw) {
      // findCssLike:
      const scan = (o: any) => {
        if (!o || typeof o !== 'object') return '';
        for (const [k, v] of Object.entries(o)) {
          if (typeof v === 'string' && /css/i.test(k) && !/solution/i.test(k) && v.trim()) return v as string;
        }
        return '';
      };
      cssRaw = scan(q.web) || scan(q) || '';
    }
    return {
      html: unesc(htmlRaw) || `<!-- Start here: ${q.title ?? 'Challenge'} -->`,
      css: prettifyCss(unesc(cssRaw) || '')
    };
  }

  private getWebSolutions(q: any): { html: string; css: string } {
    const w = q.web ?? {};
    const html = w.solutionHtml ?? q.webSolutionHtml ?? q.solutionHtml ?? q.htmlSolution ?? w.htmlSolution ?? '';
    const css = w.solutionCss ?? q.webSolutionCss ?? q.solutionCss ?? q.cssSolution ?? w.cssSolution ?? '';
    const un = (s: any) => this.unescapeJsLiterals(String(s ?? ''));
    return { html: un(html), css: un(css) };
  }

  private getWebTests(q: any): string {
    const pick = (obj: any, paths: string[]) => {
      for (const p of paths) {
        const val = p.split('.').reduce((o: any, k: string) => (o && k in o ? o[k] : undefined), obj);
        if (typeof val === 'string' && val.trim()) return val;
      }
      return '';
    };
    return this.unescapeJsLiterals(pick(q, ['web.tests', 'tests', 'testsDom', 'testsHtml']) || '');
  }

  public async initFromQuestion(): Promise<void> {
    const initToken = ++this.initSeq;
    const q = this.question;
    if (!q) return;
    this.showDraftAsStored([]);
    this.showRestoreBanner.set(false);
    this.cancelWebCheckRun();
    this.webChecks.set(this.normalizeWebChecks(q));
    this.webCheckResults.set([]);
    const solutionCss = String(this.getWebSolutions(q).css || '');
    this.schemeToggle.set(/prefers-color-scheme/i.test(`${solutionCss}\n${this.getWebStarters(q).css}`));
    this.previewScheme.set('system');
    await this.flushPendingWebSaves();
    if (!this.isActiveInit(initToken, q)) return;

    const starters = this.getWebStarters(q);
    if (!this.isBrowser) {
      this.htmlCode.set(starters.html);
      this.cssCode.set(starters.css);
      this.showRestoreBanner.set(false);
      this.showUpdateBanner.set(false);
      this.testCode.set(this.getWebTests(q));
      this.hasRunTests = false;
      this.testResults.set([]);
      this.consoleEntries.set([]);
      return;
    }

    const baseKey = (this.storageKeyOverride || '').trim() || q.id;
    const contentVersion = computeWebQuestionContentVersion(q as any);
    this.baseDraftKey.set(baseKey);
    this.currentContentVersion.set(contentVersion);
    this.activeDraftVersion.set(contentVersion);

    // HTML/CSS come from shared IndexedDB-backed storage
    if (this.disablePersistence) {
      this.htmlCode.set(starters.html);
      this.cssCode.set(starters.css);
      this.showRestoreBanner.set(false);
      this.showUpdateBanner.set(false);
    } else {
      const key = this.storageKeyFor(q);
      const now = new Date().toISOString();

      // Backward-compat: archive legacy (unversioned) draft if it exists.
      const legacySnap = await this.codeStorage.getWebDraftSnapshotAsync(baseKey);
      if (!this.isActiveInit(initToken, q)) return;
      if (legacySnap) {
        const legacyKey = makeDraftKey(baseKey, 'legacy');
        await this.codeStorage.cloneWebBundleAsync(baseKey, legacyKey).catch(() => false);
        if (!this.isActiveInit(initToken, q)) return;
        upsertDraftIndexVersion(baseKey, { version: 'legacy', updatedAt: legacySnap.updatedAt || now }, { latestVersion: contentVersion });
      }

      const currentSnap = await this.codeStorage.getWebDraftSnapshotAsync(key);
      if (!this.isActiveInit(initToken, q)) return;
      const idx = upsertDraftIndexVersion(
        baseKey,
        { version: contentVersion, updatedAt: currentSnap?.updatedAt || now },
        { latestVersion: contentVersion }
      );

      const others = listOtherVersions(idx, contentVersion);
      this.availableOlderDrafts.set(others);
      this.showUpdateBanner.set(others.length > 0 && !isUpdateBannerDismissed(baseKey, contentVersion));

      const { html, css, restored, beforeSolution } = await this.codeStorage.initWebAsync(key, starters);
      if (!this.isActiveInit(initToken, q)) return;

      this.htmlCode.set(html);
      this.cssCode.set(css);
      this.showDraftAsStored(beforeSolution);
      this.showRestoreBanner.set(restored || this.canRevertToUserCode());
    }

    this.testCode.set(this.getWebTests(q));
    this.hasRunTests = false;
    this.testResults.set([]);
    this.consoleEntries.set([]);

    if (this.deferPreview) {
      this.previewReady.set(false);
      this.setPreviewHtml(null);
      this.scheduleDeferredPreview(initToken, q);
    } else {
      this.previewReady.set(true);
      this.scheduleWebPreview();
    }
  }

  private isActiveInit(initToken: number, q: Question): boolean {
    return !this.destroyed && initToken === this.initSeq && this.question?.id === q.id;
  }

  private scheduleWebSave(which: WebEditorLang, code: string): void {
    if (this.disablePersistence) return;
    const q = this.question;
    if (!q) return;
    const key = this.storageKeyFor(q);
    if (!key) return;

    this.pendingWebSaves[which] = { key, code };
    if (this.webSaveTimer) clearTimeout(this.webSaveTimer);
    this.webSaveTimer = setTimeout(() => {
      void this.flushPendingWebSaves();
    }, 200);
  }

  private cancelPendingWebSaves(): void {
    if (this.webSaveTimer) {
      clearTimeout(this.webSaveTimer);
      this.webSaveTimer = null;
    }
    this.pendingWebSaves = {};
  }

  private async flushPendingWebSaves(): Promise<void> {
    if (this.webSaveTimer) {
      clearTimeout(this.webSaveTimer);
      this.webSaveTimer = null;
    }
    const pending = this.pendingWebSaves;
    this.pendingWebSaves = {};
    const entries = Object.entries(pending) as Array<[WebEditorLang, { key: string; code: string } | undefined]>;
    if (!entries.length) return;

    await Promise.all(
      entries
        .filter((entry): entry is [WebEditorLang, { key: string; code: string }] => !!entry[1]?.key)
        .map(([which, item]) => this.codeStorage.saveWebAsync(item.key, which, item.code, { allowEmpty: true }))
    ).catch(() => { });
  }

  // ---------- save + preview ----------
  onHtmlChange = (code: string) => {
    const q = this.question; if (!q) return;
    this.htmlCode.set(code);
    this.scheduleWebSave('html', code);
    this.filesChanged.emit();

    if (this.viewingSolution()) {
      this.viewingSolution.set(false);
      // keep banner visible for manual revert
    }

    this.exitSolutionPreview('user edited HTML');
    this.ensurePreviewReady();
    this.scheduleWebPreview();
  };

  onCssChange = (code: string) => {
    const q = this.question; if (!q) return;
    this.cssCode.set(code);
    this.scheduleWebSave('css', code);
    this.filesChanged.emit();

    if (this.viewingSolution()) {
      this.viewingSolution.set(false);
      // keep banner visible for manual revert
    }

    this.exitSolutionPreview('user edited CSS');
    this.ensurePreviewReady();
    this.scheduleWebPreview();
  }

	  private scheduleWebPreview() {
      if (!this.isBrowser) return;
      if (this.deferPreview && !this.previewReady()) return;
	    if (this.webPreviewTimer) clearTimeout(this.webPreviewTimer);
	    this.webPreviewTimer = setTimeout(() => {
	      try {
	        if (this.showingSolutionPreview) return;
	        const htmlDoc = this.withPreviewScheme(this.previewDocRaw());
	        this.setPreviewHtml(htmlDoc);
      } catch {
        this.setPreviewHtml(null);
      }
    }, 120);
  }

	  openSolutionPreview() {
	    const q = this.question; if (!q || this.showingSolutionPreview) return;
      this.ensurePreviewReady();
	    const sol = this.getWebSolutions(q);
	    const html = this.unescapeJsLiterals(sol.html || '');
	    const css = this.prettifyCss(this.unescapeJsLiterals(sol.css || ''));
	    const full = this.withPreviewScheme(this.buildWebPreviewDoc(html, css));
	    this.setPreviewHtml(full);
	    this.showingSolutionPreview = true;
	  }
	  closeSolutionPreview() {
	    this.exitSolutionPreview('user closed banner');
	    this.scheduleWebPreview();
	  }
  private exitSolutionPreview(_reason?: string) {
    if (!this.showingSolutionPreview) return;
    this.showingSolutionPreview = false;
  }

  public async externalResetToDefault(): Promise<void> {
    const q = this.question; if (!q) return;

    const starters = this.getWebStarters(q);

    await this.flushPendingWebSaves();

    if (!this.disablePersistence) {
      await this.codeStorage.resetWebBothAsync(this.storageKeyFor(q), starters);
    }

    this.htmlCode.set(starters.html);
    this.cssCode.set(starters.css);
    this.showDraftAsStored([]);
    this.ensurePreviewReady();
    this.scheduleWebPreview();

    this.consoleEntries.set([]);
    this.testResults.set([]);
    this.hasRunTests = false;
    this.showRestoreBanner.set(false);
  }

  private ensurePreviewReady() {
    if (!this.deferPreview || this.previewReady()) return;
    this.previewReady.set(true);
  }

  private scheduleDeferredPreview(initToken?: number, q?: Question) {
    if (!this.isBrowser || !this.deferPreview || this.previewReady()) return;
    if (this.deferredPreviewTimer) return;
    this.deferredPreviewTimer = window.setTimeout(() => {
      this.deferredPreviewTimer = undefined;
      if (initToken !== undefined && q && !this.isActiveInit(initToken, q)) return;
      if (!this.deferPreview) return;
      this.previewReady.set(true);
      this.scheduleWebPreview();
    }, 500);
  }


  // ---------- checks ----------
  /** The task's checks with their own frame size and preferences kept, each with an id and at least one step. */
  private normalizeWebChecks(q: Question): FrameworkTest[] {
    const raw = Array.isArray(q.frameworkTests) ? q.frameworkTests : [];
    return raw
      .filter((check) => !!check && Array.isArray(check.steps) && check.steps.length > 0)
      .map((check, index) => {
        const id = String(check.id || `web-check-${index + 1}`).trim();
        const normalized: FrameworkTest = { id, name: String(check.name || id).trim(), steps: check.steps };
        if (check.viewport) normalized.viewport = check.viewport;
        if (check.media) normalized.media = check.media;
        return normalized;
      });
  }

  /** Ctrl/Cmd+Enter in either editor runs the checks, as it does in a framework task's editor. */
  onRunShortcut(): void {
    if (this.webChecks().length && !this.webChecksRunning()) void this.runWebChecks();
  }

  /**
   * Runs the task's checks on the page the editors make, each in a fresh frame at its own size, with :hover and
   * :focus styles set by the hover and focus steps. The panel shows the results; `emitCompletion: false` leaves the
   * completion to the caller (the footer's Run checks).
   */
  async runWebChecks(options?: { emitCompletion?: boolean }): Promise<TestResult[]> {
    const q = this.question;
    const checks = this.webChecks();
    if (!q || !this.isBrowser || !checks.length) return [];
    const runSeq = ++this.webCheckRunSeq;
    this.webChecksRunning.set(true);
    this.webCheckResults.set([]);

    let results: TestResult[];
    try {
      results = await this.opaqueCheckRunner.runFramework(this.previewDocRaw(), checks, {
        startOn: 'load',
        states: true,
        viewport: WEB_CHECK_VIEWPORT,
      });
    } catch (error) {
      if (error instanceof OpaqueCheckCancelledError) return [];
      const message = error instanceof Error ? error.message : String(error || 'Checks failed');
      results = [{ name: 'Checks', passed: false, error: message.slice(0, 4000), failureKind: 'preview-boot' }];
    }

    if (runSeq !== this.webCheckRunSeq || this.destroyed || this.question?.id !== q.id) return results;
    this.webChecksRunning.set(false);
    this.webCheckResults.set(results);
    this.recordWebAttempt(q, results);
    if (options?.emitCompletion !== false) {
      this.checkRun.emit({
        questionId: q.id,
        passed: results.length > 0 && results.every((result) => result.passed),
        results,
      });
    }
    return results;
  }

  private cancelWebCheckRun(): void {
    this.webCheckRunSeq += 1;
    this.opaqueCheckRunner.cancel();
    this.webChecksRunning.set(false);
  }

  /** Shows the preview in the visitor's own color scheme, or in light or dark whatever it is. */
  setPreviewScheme(scheme: PreviewScheme): void {
    if (this.previewScheme() === scheme) return;
    this.previewScheme.set(scheme);
    if (this.showingSolutionPreview) {
      this.showingSolutionPreview = false;
      this.openSolutionPreview();
    } else {
      this.scheduleWebPreview();
    }
  }

  private withPreviewScheme(doc: string): string {
    const scheme = this.previewScheme();
    if (scheme === 'system') return doc;
    const media: FrameworkTestMedia = { 'prefers-color-scheme': scheme };
    return rewritePreferenceMedia(doc, media);
  }

  // ---------- tests ----------
  async runWebTests(): Promise<TestResult[]> {
    const q = this.question; if (!q) return [];
    const runSeq = ++this.webTestRunSeq;
    this.opaqueCheckRunner.cancel();

    this.subTab.set('tests');
    this.hasRunTests = false;
    this.testResults.set([]);
    this.consoleEntries.set([]);

    const code = (this.testCode() || '').trim();
    if (!code) {
      this.hasRunTests = true;
      this.testResults.set([]);
      return [];
    }

    let results: TestResult[];
    try {
      results = await this.opaqueCheckRunner.runWeb(this.previewDocRaw(), code);
    } catch (error) {
      if (error instanceof OpaqueCheckCancelledError) return [];
      const message = error instanceof Error ? error.message : String(error || 'Web checks failed');
      results = [{ name: 'Failed to execute test file', passed: false, error: message.slice(0, 4000) }];
    }

    if (runSeq !== this.webTestRunSeq || this.destroyed || this.question?.id !== q.id) return results;
    this.testResults.set(results);
    this.hasRunTests = true;
    this.recordWebAttempt(q, results);
    return results;
  }

  private cancelWebTestRun(): void {
    this.webTestRunSeq += 1;
    this.opaqueCheckRunner.cancel();
  }

  private recordWebAttempt(question: Question, results: TestResult[]): void {
    if (!this.attemptInsights || !Array.isArray(results) || results.length === 0) return;

    const totalCount = results.length;
    const passCount = results.filter((item) => item.passed).length;
    const firstFail = results.find((item) => !item.passed);
    const failCount = Math.max(0, totalCount - passCount);
    const normalizedError = normalizeErrorLine(firstFail?.error || '');
    const signature = createFailureSignature({
      firstFailName: firstFail?.name,
      errorLine: normalizedError,
      failCount,
    });
    const codeHash = stableHash(`${this.webHtml()}\n/* css */\n${this.webCss()}`);
    const existingRuns = this.attemptInsights.getRunsForQuestion(question.id);
    const previousRun = existingRuns.length ? existingRuns[existingRuns.length - 1] : null;
    const prevHash = previousRun?.codeHash || '';
    const category = classifyFailureCategory(firstFail?.error || normalizedError);

    this.attemptInsights.recordRun({
      questionId: question.id,
      lang: 'web',
      ts: Date.now(),
      passCount,
      totalCount,
      firstFailName: String(firstFail?.name || ''),
      errorLine: normalizedError,
      signature,
      codeHash,
      codeChanged: prevHash ? prevHash !== codeHash : true,
      interviewMode: false,
      errorCategory: category,
      tags: question.tags || [],
    });
  }

  // ---------- banner actions ----------
  dismissDraftUpdateBanner(): void {
    const baseKey = this.baseDraftKey();
    const current = this.currentContentVersion();
    if (baseKey && current) dismissUpdateBanner(baseKey, current);
    this.showUpdateBanner.set(false);
  }

  async backToLatestDraft(): Promise<void> {
    if (!this.isViewingOlderVersion()) return;
    const q = this.question;
    if (!q) return;

    if (!this.disablePersistence) {
      await this.flushPendingWebSaves();
      const activeKey = this.storageKeyFor(q);
      await Promise.all([
        this.codeStorage.saveWebAsync(activeKey, 'html', this.webHtml(), { allowEmpty: true }),
        this.codeStorage.saveWebAsync(activeKey, 'css', this.webCss(), { allowEmpty: true }),
      ]).catch(() => { });
    }

    await this.initFromQuestion();
  }

  async openOlderDraft(versionRaw: string): Promise<void> {
    const version = String(versionRaw ?? '').trim();
    const q = this.question;
    if (!q || !version) return;
    if (this.disablePersistence) return;
    const initToken = ++this.initSeq;

    const baseKey = this.baseDraftKey() || (this.storageKeyOverride || '').trim() || q.id;
    const currentVersion = this.currentContentVersion() || computeWebQuestionContentVersion(q as any);
    if (version === currentVersion) {
      await this.backToLatestDraft();
      return;
    }

    // Persist current buffers before switching drafts.
    await this.flushPendingWebSaves();
    if (!this.isActiveInit(initToken, q)) return;
    const activeKey = this.storageKeyFor(q);
    await Promise.all([
      this.codeStorage.saveWebAsync(activeKey, 'html', this.webHtml(), { allowEmpty: true }),
      this.codeStorage.saveWebAsync(activeKey, 'css', this.webCss(), { allowEmpty: true }),
    ]).catch(() => { });
    if (!this.isActiveInit(initToken, q)) return;

    this.exitSolutionPreview('open older draft');
    // Memory only: the draft being left keeps what is stored beside it.
    this.showDraftAsStored([]);
    this.hasRunTests = false;
    this.testResults.set([]);
    this.consoleEntries.set([]);

    this.activeDraftVersion.set(version);
    const storageKey = makeDraftKey(baseKey, version);
    const snap = await this.codeStorage.getWebDraftSnapshotAsync(storageKey);
    if (!this.isActiveInit(initToken, q)) return;
    if (!snap) {
      await this.initFromQuestion();
      return;
    }

    const html = snap.html.code?.trim() ? snap.html.code : snap.html.baseline;
    const css = snap.css.code?.trim() ? snap.css.code : snap.css.baseline;
    const restored =
      (!!snap.html.code?.trim() && (snap.html.code.trim() !== (snap.html.baseline || '').trim())) ||
      (!!snap.css.code?.trim() && (snap.css.code.trim() !== (snap.css.baseline || '').trim()));

    this.htmlCode.set(html || '');
    this.cssCode.set(css || '');
    this.showDraftAsStored(snap.beforeSolution);
    this.showRestoreBanner.set(restored || this.canRevertToUserCode());
    this.scheduleWebPreview();
  }

  async copyDraftIntoLatest(versionRaw: string): Promise<void> {
    const fromVersion = String(versionRaw ?? '').trim();
    const q = this.question;
    if (!q || !fromVersion) return;
    if (this.disablePersistence) return;
    await this.flushPendingWebSaves();

    const baseKey = this.baseDraftKey() || (this.storageKeyOverride || '').trim() || q.id;
    const currentVersion = this.currentContentVersion() || computeWebQuestionContentVersion(q as any);
    if (!currentVersion) return;

    const starters = this.getWebStarters(q);
    const fromKey = makeDraftKey(baseKey, fromVersion);
    const toKey = makeDraftKey(baseKey, currentVersion);

    const snap = await this.codeStorage.getWebDraftSnapshotAsync(fromKey);
    if (!snap) return;

    const nextHtml = (snap.html.code?.trim() ? snap.html.code : snap.html.baseline) || starters.html;
    const nextCss = (snap.css.code?.trim() ? snap.css.code : snap.css.baseline) || starters.css;

    // Nothing is kept beside it: the latest draft no longer holds a loaded solution to go back from.
    await this.codeStorage.setWebBundleAsync(toKey, { html: nextHtml, css: nextCss }).catch(() => { });

    if (this.isViewingOlderVersion()) {
      await this.initFromQuestion();
      return;
    }

    this.exitSolutionPreview('copied older draft into latest');
    this.showDraftAsStored([]);
    this.htmlCode.set(nextHtml);
    this.cssCode.set(nextCss);
    this.showRestoreBanner.set(true);
    this.hasRunTests = false;
    this.testResults.set([]);
    this.consoleEntries.set([]);
    this.scheduleWebPreview();
  }

  copyActiveDraftIntoLatest(): Promise<void> {
    return this.copyDraftIntoLatest(this.activeDraftVersion());
  }

  dismissRestoreBanner() { this.showRestoreBanner.set(false); }

  /** Puts back what the last loaded solution replaced, in the editors and in the draft. */
  async revertToUserCodeFromBanner(): Promise<void> {
    const q = this.question;
    const own = this.beforeSolution().at(-1);
    if (!q || !own) return;
    const storageKey = this.storageKeyFor(q);
    this.cancelPendingWebSaves();

    this.htmlCode.set(own.html);
    this.cssCode.set(own.css);
    this.showDraftAsStored(this.beforeSolution().slice(0, -1));
    this.showRestoreBanner.set(this.canRevertToUserCode());
    this.exitSolutionPreview('reverted to own code');
    this.scheduleWebPreview();

    // What ran on the solution says nothing about this code.
    this.filesChanged.emit();
    this.cancelWebCheckRun();
    this.webCheckResults.set([]);
    this.hasRunTests = false;
    this.testResults.set([]);
    this.consoleEntries.set([]);

    if (!this.disablePersistence) await this.codeStorage.setWebBundleAsync(storageKey, own, this.beforeSolution());
  }

  /** The editors show a draft and not a solution just loaded; `beforeSolution` is what is stored beside the draft. */
  private showDraftAsStored(beforeSolution: WebPanes[] = []): void {
    this.beforeSolution.set(beforeSolution);
    this.viewingSolution.set(false);
  }

  async resetFromBanner() { await this.resetQuestion(); this.showRestoreBanner.set(false); }

  async resetQuestion() {
    const q = this.question; if (!q) return;
    const starters = this.getWebStarters(q);

    await this.flushPendingWebSaves();

    if (!this.disablePersistence) {
      await this.codeStorage.resetWebBothAsync(this.storageKeyFor(q), starters);
    }

    this.htmlCode.set(starters.html);
    this.cssCode.set(starters.css);
    this.showDraftAsStored([]);
    this.scheduleWebPreview();

    this.consoleEntries.set([]);
    this.testResults.set([]);
    this.hasRunTests = false;
    this.showRestoreBanner.set(false);
  }

  // ---------- helpers ----------
  private buildWebPreviewDoc(userHtml: string, css: string): string {
    const html = this.stripScriptTags((userHtml || '').trim());
    const cssBlock = (css || '').trim();
    const isFullDoc = /<!doctype\s+html/i.test(html) || /<html[\s>]/i.test(html);

    if (isFullDoc) {
      if (!cssBlock) return this.injectPreviewBridge(html);
      // Into the real head, past comments: a starter's "Edit only the <head>" comment must not swallow the styles.
      const withStyles = afterOpeningTag(html, 'head', `\n<style>\n${cssBlock}\n</style>`)
        ?? afterOpeningTag(html, 'html', `\n<head><style>\n${cssBlock}\n</style></head>`);
      if (withStyles !== null) return this.injectPreviewBridge(withStyles);
      return this.injectPreviewBridge(`<!doctype html><html><head><style>${cssBlock}</style></head><body>${html}</body></html>`);
    }

    return this.injectPreviewBridge(`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  :root { color-scheme: light }
  * { box-sizing: border-box }
  html,body { height: 100%; background:#fff; color:#111; }
  body { margin:16px; font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial; }
  ${cssBlock}
</style></head><body>${html}</body></html>`);
  }

  private stripScriptTags(html: string): string {
    // Basic safety: don't execute user-provided <script> tags inside the preview iframe.
    // (We still inject our own small bridge script for link handling.)
    return (html || '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
      .replace(/<script\b[^>]*\/\s*>/gi, '');
  }

  private getPreviewFormMessages(): { valid: string | null; invalid: string | null } {
    const q = this.question;
    const qid = q?.id ?? null;
    if (qid && qid === this.cachedPreviewFormMessagesForQuestionId) {
      return this.cachedPreviewFormMessages;
    }

    const empty = { valid: null, invalid: null };
    this.cachedPreviewFormMessagesForQuestionId = qid;

    if (!q) {
      this.cachedPreviewFormMessages = empty;
      return empty;
    }

    const sol = this.getWebSolutions(q);
    const html = String(sol?.html ?? '');
    if (!html) {
      this.cachedPreviewFormMessages = empty;
      return empty;
    }

    const scripts: string[] = [];
    const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi;
    let sm: RegExpExecArray | null;
    while ((sm = scriptRe.exec(html))) scripts.push(String(sm[1] ?? ''));
    const js = scripts.join('\n');

    type Assign = { name: string; value: string };
    const assigns: Assign[] = [];
    const assignRe = /([A-Za-z_$][\w$]*)\s*\.\s*(?:textContent|innerText)\s*=\s*(['"`])([\s\S]*?)\2/g;
    let am: RegExpExecArray | null;
    while ((am = assignRe.exec(js))) {
      const name = String(am[1] ?? '');
      const value = String(am[3] ?? '').replace(/\s+/g, ' ').trim();
      if (!name || !value) continue;
      if (value.length > 200) continue;
      assigns.push({ name, value });
    }

    const preferred = assigns.filter(a => /(status|confirm|live|msg|message|success|error|validation)/i.test(a.name));
    const candidates = (preferred.length ? preferred : assigns).map(a => a.value);

    const pickFirst = (re: RegExp) => candidates.find(v => re.test(v)) ?? null;
    const invalid =
      pickFirst(/(fix|highlight|invalid|error|required|please|try again|must)/i);
    const valid =
      pickFirst(/(thank|success|good|✅|✓|done|recorded|received|submitted|sent|saved)/i) ??
      (candidates.length === 1 ? candidates[0] : null);

    const finalValid = (valid && invalid && valid === invalid) ? null : valid;
    this.cachedPreviewFormMessages = { valid: finalValid, invalid };
    return this.cachedPreviewFormMessages;
  }

  private injectPreviewBridge(doc: string): string {
    const msgs = this.getPreviewFormMessages();
    const safeJsString = (v: string | null) =>
      v ? JSON.stringify(v).replace(/<\/script>/gi, '<\\/script>') : 'null';

    const bridge = `
<script>
(() => {
	  const MSG_INVALID = ${safeJsString(msgs.invalid)};
	  const MSG_VALID = ${safeJsString(msgs.valid)};
		  const allowedProtocols = new Set(['http:', 'https:']);
		  const toUrl = (href) => {
		    try { return new URL(href, document.baseURI || window.location.href); } catch { return null; }
		  };
		  const stopEvent = (ev) => {
		    try { if (typeof ev.preventDefault === 'function') ev.preventDefault(); } catch {}
	    try { if (typeof ev.stopPropagation === 'function') ev.stopPropagation(); } catch {}
	    try { if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation(); } catch {}
  };
	  const shouldIntercept = (ev, anchor) => {
	    const metaClick = ev.button === 1 || ev.metaKey || ev.ctrlKey;
	    return anchor.target === '_blank' || metaClick;
	  };

	  const setHash = (hash) => {
	    if (!hash || typeof hash !== 'string' || hash[0] !== '#') return;
	    try { history.replaceState(null, '', hash); } catch (_e) {}
	    try { if (window.location.hash !== hash) window.location.hash = hash; } catch (_e) {}
	  };

		  // Keep fragment-only links like '#about' inside the preview document and
		  // avoid polluting the browser history while users are editing.
		  const handleHashNav = (ev) => {
		    const el = ev.target instanceof Element ? ev.target.closest('a[href]') : null;
		    if (!el) return;
	    const rawHref = (el.getAttribute && el.getAttribute('href')) || '';
	    if (!rawHref || rawHref[0] !== '#') return;
	    try { if (typeof ev.preventDefault === 'function') ev.preventDefault(); } catch {}
	    if (rawHref === '#') return;
	    setHash(rawHref);
	  };

	  const handleLinkEvent = (ev) => {
	    const el = ev.target instanceof Element ? ev.target.closest('a[href]') : null;
	    if (!el) return;
	    const rawHref = (el.getAttribute && el.getAttribute('href')) || '';
	    if (rawHref && rawHref[0] === '#') return; // handled by hash nav (and should never open externally)
	    const u = toUrl(el.href || el.getAttribute('href') || '');
	    if (!u || !allowedProtocols.has(u.protocol)) return;
	    if (!shouldIntercept(ev, el)) return;
	    stopEvent(ev);
    try { window.parent?.postMessage({ type: 'UF_OPEN_EXTERNAL', url: u.href }, '*'); } catch {}
  };
	  const onKeyDownLink = (ev) => {
	    if (ev.key !== 'Enter') return;
	    const el = ev.target instanceof Element ? ev.target.closest('a[href]') : null;
	    if (!el) return;
	    const rawHref = (el.getAttribute && el.getAttribute('href')) || '';
	    if (rawHref && rawHref[0] === '#') return; // handled by hash nav
	    // simulate click intent for Enter on anchor with _blank
	    if (el.getAttribute('target') !== '_blank') return;
	    handleLinkEvent(ev);
	  };

  // Prevent native form submission inside sandboxed iframes (no allow-forms),
  // while still allowing inline handlers / frameworks to handle submit events.
  function isSubmitter(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'button') {
      const t = (el.getAttribute('type') || '').toLowerCase();
      return !t || t === 'submit';
    }
    if (tag === 'input') {
      const t = (el.getAttribute('type') || '').toLowerCase();
      return t === 'submit' || t === 'image';
    }
    return false;
  }

  function findForm(el) {
    try {
      // button/input have a .form property that resolves associated form even when outside.
      if (el && el.form) return el.form;
    } catch (_e) {}
    try {
      if (el && el.closest) return el.closest('form');
    } catch (_e) {}
    return null;
  }

  function isPseudoSubmitButton(el, form) {
    if (!el || !form || !el.tagName) return false;
    const tag = el.tagName.toLowerCase();
    const type = ((el.getAttribute && el.getAttribute('type')) || '').toLowerCase();
    if (tag !== 'button' && tag !== 'input') return false;
    if (type !== 'button') return false;

    try {
      // Don't hijack forms that already have a real submit control.
      if (form.querySelector('button[type="submit"], button:not([type]), input[type="submit"], input[type="image"]')) return false;
    } catch (_e) {}

    const id = (((el.getAttribute && el.getAttribute('id')) || '') + ' ' + ((el.getAttribute && el.getAttribute('name')) || ''));
    const label =
      tag === 'input'
        ? (((el.getAttribute && el.getAttribute('value')) || '') + '')
        : ((el.textContent || '') + '');
    const hint = (id + ' ' + label).toLowerCase();
    return /submit|sign\s*up|signup|send/.test(hint);
  }

  function findPseudoSubmitter(form) {
    if (!form || !form.querySelectorAll) return null;
    let nodes;
    try {
      nodes = form.querySelectorAll('button[type="button"], input[type="button"]');
    } catch (_e) { return null; }
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (isPseudoSubmitButton(el, form)) return el;
    }
    return null;
  }

  function shouldBypassValidation(form, submitter) {
    try { if (form && form.noValidate) return true; } catch (_e) {}
    try { if (submitter && submitter.formNoValidate) return true; } catch (_e) {}
    try { if (submitter && submitter.hasAttribute && submitter.hasAttribute('formnovalidate')) return true; } catch (_e) {}
    return false;
  }

  function getValidity(form, submitter) {
    if (!form) return true;
    if (shouldBypassValidation(form, submitter)) return true;
    try {
      if (typeof form.checkValidity === 'function') {
        return !!form.checkValidity();
      }
    } catch (_e) {}
    return true;
  }

  function reportIfInvalid(form, submitter, valid) {
    if (!form) return;
    if (valid) return;
    if (shouldBypassValidation(form, submitter)) return;
    try { if (typeof form.reportValidity === 'function') form.reportValidity(); } catch (_e) {}
  }

  function findStatusEl(form) {
    if (!form || !form.querySelector) return null;
    try { return form.querySelector('#status, [role="status"], [aria-live]'); } catch (_e) { return null; }
  }

  function canOverwriteStatus(el) {
    if (!el) return false;
    const txt = String(el.textContent || '').trim();
    if (!txt) return true;
    if (MSG_INVALID && txt === MSG_INVALID) return true;
    if (MSG_VALID && txt === MSG_VALID) return true;
    return false;
  }

  function setStatusText(el, msg) {
    if (!msg) return;
    if (!el) return;
    if (!canOverwriteStatus(el)) return;
    try { el.textContent = msg; } catch (_e) {}
  }

  function findSuccessEls(form) {
    const out = [];
    if (form && form.querySelectorAll) {
      try {
        const nodes = form.querySelectorAll('#successMsg, .success-msg, [data-uf-success]');
        for (let i = 0; i < nodes.length; i++) out.push(nodes[i]);
      } catch (_e) {}
    }
    if (out.length) return out;
    try {
      const global = document.getElementById('successMsg') || document.getElementById('formMessage');
      if (global) out.push(global);
    } catch (_e) {}
    return out;
  }

  function setSuccessVisible(form, visible) {
    const els = findSuccessEls(form);
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      try {
        if (visible) {
          el.style.display = 'block';
          if (el.hasAttribute && el.hasAttribute('hidden')) el.removeAttribute('hidden');
          if (el.getAttribute && el.getAttribute('aria-hidden') === 'true') el.setAttribute('aria-hidden', 'false');
        } else {
          el.style.display = 'none';
        }
      } catch (_e) {}
    }
  }

	  function dispatchSyntheticSubmit(form, submitter) {
	    if (!form) return;
    try {
      let ev;
      if (typeof SubmitEvent === 'function') {
        ev = new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: submitter || undefined });
      } else if (typeof Event === 'function') {
        ev = new Event('submit', { bubbles: true, cancelable: true });
      } else {
        ev = document.createEvent('Event');
        ev.initEvent('submit', true, true);
      }
      form.dispatchEvent(ev);
    } catch (_e) {}
  }

	  function handleSubmitAttempt(form, submitter) {
	    if (!form) return;
	    const status = findStatusEl(form);
	    dispatchSyntheticSubmit(form, submitter);

      // Support <dialog><form method="dialog">... without enabling 'allow-forms' on the sandbox.
      // Native dialog form submission closes the dialog with the submitter's value; we emulate that.
      try {
        const method = String((form.getAttribute && form.getAttribute('method')) || '').toLowerCase();
        if (method === 'dialog') {
          const dlg =
            (submitter && submitter.closest && submitter.closest('dialog')) ||
            (form.closest && form.closest('dialog')) ||
            null;
          if (dlg) {
            let rv = '';
            try {
              if (submitter && typeof submitter.value === 'string') rv = submitter.value;
              else if (submitter && submitter.getAttribute) rv = String(submitter.getAttribute('value') || '');
            } catch (_e) { }
            try {
              if (typeof dlg.close === 'function') dlg.close(rv);
              else if (dlg.removeAttribute) dlg.removeAttribute('open');
            } catch (_e) { }
            return;
          }
        }
      } catch (_e) { }
	    const valid = getValidity(form, submitter);
	    reportIfInvalid(form, submitter, valid);
	    if (!valid) {
	      setSuccessVisible(form, false);
	      setStatusText(status, MSG_INVALID);
	      return;
	    }
	    setStatusText(status, MSG_VALID);
	    setSuccessVisible(form, true);

	    // Support CSS-only "success via :target" patterns (e.g. action="#thanks") without allow-forms.
	    try {
	      const actionFromSubmitter =
	        (submitter && submitter.getAttribute && submitter.getAttribute('formaction')) || '';
	      const actionFromForm =
	        (form && form.getAttribute && form.getAttribute('action')) || '';
	      const rawAction = String(actionFromSubmitter || actionFromForm || '').trim();
	      if (rawAction && rawAction[0] === '#') {
	        setHash(rawAction);
	      }
	    } catch (_e) {}
	  }

  document.addEventListener('click', function (e) {
    const target = e && e.target;
    const el = (target && target.closest) ? target.closest('button, input') : target;
    const form = findForm(el);
    if (!form) return;
    if (!isSubmitter(el) && !isPseudoSubmitButton(el, form)) return;
    try { if (typeof e.preventDefault === 'function') e.preventDefault(); } catch (_e) {}
    handleSubmitAttempt(form, el);
  }, true);

  document.addEventListener('keydown', function (e) {
    if (!e || e.key !== 'Enter') return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    // Don't hijack Enter in textareas/contenteditable
    const tag = target.tagName ? target.tagName.toLowerCase() : '';
    if (tag === 'textarea') return;
    if (target.isContentEditable) return;
    if (target.closest && target.closest('a[href]')) return;
    const form = target.closest ? target.closest('form') : null;
    if (!form) return;
    try { if (typeof e.preventDefault === 'function') e.preventDefault(); } catch (_e) {}
    const submitter =
      form.querySelector('button[type="submit"], button:not([type]), input[type="submit"], input[type="image"]') ||
      findPseudoSubmitter(form);
    handleSubmitAttempt(form, submitter);
  }, true);

	  document.addEventListener('click', handleHashNav, true);
	  document.addEventListener('click', handleLinkEvent, true);
	  document.addEventListener('auxclick', handleLinkEvent, true);
	  document.addEventListener('keydown', onKeyDownLink, true);
})();
</script>`;
    if (/<\/body>/i.test(doc)) return doc.replace(/<\/body>/i, `${bridge}\n</body>`);
    return `${doc}\n${bridge}`;
  }

  private onPreviewMessage = (ev: MessageEvent) => {
    if (!this.previewContentWindow || ev.source !== this.previewContentWindow) return;
    const payload = ev.data;
    if (!payload || payload.type !== 'UF_OPEN_EXTERNAL') return;
    const raw = typeof payload.url === 'string' ? payload.url : '';
    if (!raw) {
      this.zone.run(() => this.pushConsole('warn', 'Blocked external link: missing URL.'));
      return;
    }
    let target: URL;
    try {
      target = new URL(raw);
    } catch {
      this.zone.run(() => this.pushConsole('warn', 'Blocked external link: invalid URL.'));
      return;
    }
    if (target.protocol !== 'http:' && target.protocol !== 'https:') {
      this.zone.run(() => this.pushConsole('warn', 'Blocked external link: unsupported protocol.'));
      return;
    }

    const opened = window.open(target.href, '_blank', 'noopener,noreferrer');
    if (!opened) {
      this.zone.run(() => this.pushConsole('warn', 'Popup blocked. Open manually: ' + target.href));
    }
  };

  private pushConsole(level: LogLevel, message: string) {
    const entry: ConsoleEntry = { level, message, timestamp: Date.now() };
    this.consoleEntries.update((list) => [...list.slice(-499), entry]);
  }

	  private setPreviewHtml(html: string | null) {
      if (!this.isBrowser) {
        this._previewUrl.set(null);
        return;
      }
	    this.lastPreviewHtml = html;

	    try {
	      if (this.previewObjectUrl) URL.revokeObjectURL(this.previewObjectUrl);
	    } catch { }
	    this.previewObjectUrl = null;

	    const frameEl = this.previewFrame?.nativeElement;
	    if (!frameEl) {
	      requestAnimationFrame(() => {
	        const f = this.previewFrame?.nativeElement;
	        if (f) this.setPreviewHtml(html);
	      });
	      return;
	    }

	    if (!html) {
	      this.previewContentWindow = null;
	      try {
	        // Avoid touching the iframe DOM across its opaque origin.
	        // Use replace() to avoid adding a joint-history entry.
	        frameEl.contentWindow?.location.replace('about:blank');
	      } catch { }
	      // important: clear url so the "Building preview…" condition is correct
	      this._previewUrl.set(null);
	      return;
	    }

	    this.previewContentWindow = this.previewFrame?.nativeElement.contentWindow ?? this.previewContentWindow;

	    // Use blob URLs + location.replace() so live-preview updates don't pollute
	    // the browser's joint session history (Back button should leave the page).
	    const blob = new Blob([html], { type: 'text/html' });
	    const url = URL.createObjectURL(blob);
	    this.previewObjectUrl = url;
	    try {
	      frameEl.contentWindow?.location.replace(url);
	    } catch {
	      frameEl.src = url;
	    }
	    this._previewUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
	  }

  /** Apply solution into editors, persist, and rebuild preview (invoked by parent). */
  public async applySolution(payload: { html?: string; css?: string } | string): Promise<void> {
    const q = this.question;
    if (!q) return;
    const storageKey = this.storageKeyFor(q);
    const replaced: WebPanes = { html: this.htmlCode(), css: this.cssCode() };
    // One solution loaded over another replaces nothing of the person's own.
    const overSolution = this.viewingSolution();

    // 1) Normalize incoming content. Object payloads may intentionally update
    // only one pane, for example CSS-only solution variants.
    let nextHtml = this.htmlCode();
    let nextCss = this.cssCode();

    if (typeof payload === 'string') {
      nextHtml = this.unescapeJsLiterals(payload);
      nextCss = '';
    } else {
      if (payload.html !== undefined) {
        nextHtml = this.unescapeJsLiterals(payload.html);
      }
      if (payload.css !== undefined) {
        nextCss = this.prettifyCss(this.unescapeJsLiterals(payload.css));
      }
    }

    // 2) Flush pending debounced saves before replacing editor content.
    await this.flushPendingWebSaves();

    // 3) Update editors
    this.htmlCode.set(nextHtml);
    this.cssCode.set(nextCss);
    if (!overSolution && (replaced.html !== nextHtml || replaced.css !== nextCss)) {
      this.beforeSolution.set(keepBeforeSolution(this.beforeSolution(), replaced));
    }

    // 4) Persist immediately, with what it replaced beside it
    if (!this.disablePersistence) {
      await this.codeStorage.setWebBundleAsync(storageKey, { html: nextHtml, css: nextCss }, this.beforeSolution());
    }

    // 5) Exit solution preview state
    this.exitSolutionPreview('load into editor');

    // 6) No "restored" banner; this is explicit now
    this.viewingSolution.set(true);
    this.showRestoreBanner.set(true);

    // 7) Rebuild preview from editors
    this.scheduleWebPreview();

    // 8) UX resets
    this.previewTopTab.set('preview');
    this.subTab.set('tests');
    this.hasRunTests = false;
    this.testResults.set([]);
    this.consoleEntries.set([]);
  }

  // --- pointer/splitters (unchanged) ---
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

    // Host that contains the left/right columns — use its width, not the window
    const host =
      (this.splitContainer?.nativeElement?.parentElement as HTMLElement) ?? document.body;
    const rect = host.getBoundingClientRect();

    const delta = ev.clientX - this.startXCols;
    let r = this.startColsRatio + (delta / rect.width);
    r = Math.max(0.25, Math.min(0.75, r)); // clamp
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
    if (this.draggingCols) { this.onPointerMoveCols(ev); return; }
    if (this.draggingPreview) { this.onPointerMovePreview(ev); return; }
    if (!this.dragging || !this.splitContainer) return;

    const rect = this.splitContainer.nativeElement.getBoundingClientRect();
    const delta = ev.clientY - this.startY;
    const newEditorPx = rect.height * this.startRatio + delta;
    let newRatio = newEditorPx / rect.height;
    newRatio = Math.max(0.2, Math.min(0.9, newRatio));
    this.zone.run(() => this.editorRatio.set(newRatio));
  };
  private onPointerUp = () => {
    this.dragging = false;
    this.draggingCols = false;
    this.draggingPreview = false;
    this.isDraggingHorizontal.set(false);
    this.isDraggingCols.set(false);
    this.isDraggingRight.set(false);
  };

  // --- tiny utils copied 1:1 ---
  public unescapeJsLiterals(s: string | null | undefined): string {
    if (!s) return '';
    if (!/[\\][nrt\\'"]/.test(s)) return s;
    return s.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t')
      .replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  public prettifyCss(css: string): string {
    if (!css) return '';
    try {
      return css.replace(/\s*{\s*/g, ' {\n  ')
        .replace(/;\s*/g, ';\n  ')
        .replace(/\s*}\s*/g, '\n}\n')
        .replace(/\n\s*\n/g, '\n')
        .trim();
    } catch { return css; }
  }

}
