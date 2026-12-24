import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  ReviewModeChange,
  ReviewModeComment,
  ReviewModeDraft,
  ReviewModeFile,
  ReviewModePhase,
  ReviewModeScenario,
  ReviewModeSeverity,
  ReviewModeVerdict,
} from '../../../core/models/review-mode.model';
import { DiffGap, DiffRow, diffLines, diffStats, foldUnchanged, linesOf } from '../../../core/utils/line-diff.util';
import { FaButtonComponent } from '../../../shared/ui/button/fa-button.component';
import { FaFieldComponent } from '../../../shared/ui/field/fa-field.component';
import { InlineCodeComponent } from '../../../shared/ui/inline-code/inline-code.component';

const SEVERITY_ORDER: readonly ReviewModeSeverity[] = ['blocker', 'major', 'minor', 'nit'];
const SEVERITY_LABELS: Readonly<Record<ReviewModeSeverity, string>> = {
  blocker: 'Blocks the merge',
  major: 'Must fix',
  minor: 'Should fix',
  nit: 'Nit',
};
// A find case has one bug to name and the risks worth a sentence.
const FIND_SEVERITY_LABELS: Readonly<Record<ReviewModeSeverity, string>> = {
  blocker: 'The bug',
  major: 'Also wrong',
  minor: 'A risk',
  nit: 'Style',
};

const VERDICT_LABELS: Readonly<Record<ReviewModeVerdict, string>> = {
  accept: 'Accept',
  fix: 'Fix',
  reject: 'Reject',
  approve: 'Approve',
  block: 'Block',
};

/** What the page calls the entries that are judged one by one: an assistant's changes, or pull requests. */
const CHANGES_TEXT = {
  eyebrow: "An AI assistant's changes",
  judge: 'Judge each change',
  request: 'What the assistant was asked',
  list: "The assistant's changes",
  one: 'Change',
  many: 'changes',
  note: "The assistant's note",
  legend: 'Your verdict on this change',
  options: [
    { value: 'accept', hint: 'keep it as it is' },
    { value: 'fix', hint: 'keep the idea and repair it' },
    { value: 'reject', hint: 'take it out' },
  ] as readonly { readonly value: ReviewModeVerdict; readonly hint: string }[],
  comment: 'Why, and how you checked it',
  commentHint: 'Name the line, and the case that proves your point.',
  own: 'Your reason',
  message: 'Your message back to the assistant',
  messageHint: 'One message: what to keep, what to repair and how, and what to take out.',
  fix: 'Make the code match your verdicts in the workspace, the tests included, then run the checks. They read the '
    + 'repaired page. Your reasons and your message wait for the sample review.',
  noMessage: 'You wrote no message to the assistant. Go back and write one before you repair the code.',
  sampleMessage: 'A sample message back to the assistant',
  ownMessage: 'Your message',
  noOwnMessage: 'You wrote no message this time.',
};

const PULLS_TEXT: typeof CHANGES_TEXT = {
  eyebrow: 'Pull request review',
  judge: 'Review each pull request',
  request: 'What you are reviewing',
  list: 'The pull requests',
  one: 'Pull request',
  many: 'pull requests',
  note: "The author's description",
  legend: 'Can it merge?',
  options: [
    { value: 'approve', hint: 'it can merge, even if you have remarks' },
    { value: 'block', hint: 'something in it must change before it merges' },
  ],
  comment: 'Your review',
  commentHint: "What it changes, the line and the case that decide it, and whether the AI reviewer's comment holds.",
  own: 'Your review',
  message: 'Your summary for the team',
  messageHint: 'What can merge now, what must change first, and why.',
  fix: 'Repair what you blocked in the workspace, the tests included, then run the checks. They read the page with every '
    + 'pull request merged. Your reviews and your summary wait for the sample review.',
  noMessage: 'You wrote no summary for the team. Go back and write one before you repair the code.',
  sampleMessage: 'A sample summary for the team',
  ownMessage: 'Your summary',
  noOwnMessage: 'You wrote no summary this time.',
};

/** A marked line of a find case: its key in the draft, where it sits and what the reader wrote. */
type Finding = {
  readonly key: string;
  readonly path: string;
  readonly line: number;
  readonly code: string;
  readonly text: string;
};

const findingKey = (path: string, line: number) => `${path}#L${line}`;

export function reviewDraftKey(questionId: string): string {
  return `fa:review-mode:v1:${questionId}`;
}

/** The draft kept on this device, or null when there is none or storage is unavailable. */
export function readReviewDraft(questionId: string): ReviewModeDraft | null {
  try {
    const raw = globalThis.localStorage?.getItem(reviewDraftKey(questionId));
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<ReviewModeDraft>;
    const phase: ReviewModePhase = value.phase === 'fix' || value.phase === 'compare' ? value.phase : 'review';
    const comments = value.comments && typeof value.comments === 'object' ? value.comments : {};
    const verdicts = value.verdicts && typeof value.verdicts === 'object' ? value.verdicts : {};
    return {
      open: value.open !== false,
      startedAt: Number.isFinite(value.startedAt) ? Number(value.startedAt) : Date.now(),
      ...(Number.isFinite(value.interviewStartedAt) ? { interviewStartedAt: Number(value.interviewStartedAt) } : {}),
      phase,
      comments: Object.fromEntries(Object.entries(comments).filter(([, text]) => typeof text === 'string')) as Record<string, string>,
      verdicts: Object.fromEntries(Object.entries(verdicts).filter(([, verdict]) => Object.hasOwn(VERDICT_LABELS, verdict))),
      summary: typeof value.summary === 'string' ? value.summary : '',
      example: typeof value.example === 'string' ? value.example : '',
    };
  } catch {
    return null;
  }
}

function writeReviewDraft(questionId: string, draft: ReviewModeDraft): void {
  try {
    globalThis.localStorage?.setItem(reviewDraftKey(questionId), JSON.stringify(draft));
  } catch {
    // A private window or full storage keeps the review for this visit only.
  }
}

type FileView = {
  readonly path: string;
  readonly rows: readonly (DiffRow | DiffGap)[];
  readonly added: number;
  readonly removed: number;
};

/** One of the assistant's changes or one pull request, with its diffs ready to show. */
type ChangeView = Omit<ReviewModeChange, 'files'> & { readonly files: readonly FileView[] };

function fileView(file: ReviewModeFile): FileView {
  const rows = diffLines(file.before, file.after);
  return { path: file.path, rows: foldUnchanged(rows), ...diffStats(rows) };
}

/**
 * The merge request review: read the request and its diff, comment in writing, implement the top fixes in the
 * workspace beside it, then compare with a sample review. A find case reads code instead: work an example by hand,
 * mark the lines that are wrong and say why, compare with a sample answer, and only then fix it. An assistant's changes
 * are judged one by one: accept, fix or reject each, write one message back, repair the code, then compare. Pull
 * requests go the same way: approve or block each, weigh the AI reviewer's comment on it, and sum up for the team. The
 * draft stays on this device.
 */
@Component({
  selector: 'app-review-mode-panel',
  standalone: true,
  imports: [FaButtonComponent, FaFieldComponent, InlineCodeComponent, NgTemplateOutlet],
  templateUrl: './review-mode-panel.component.html',
  styleUrl: './review-mode-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewModePanelComponent implements OnChanges {
  @Input({ required: true }) scenario!: ReviewModeScenario;
  @Input({ required: true }) questionId!: string;
  /** The reader left the review; the page shows the task's description again. */
  @Output() readonly exit = new EventEmitter<void>();
  /** The reader moved to another step; the first one keeps the workspace read-only. */
  @Output() readonly phaseChange = new EventEmitter<ReviewModePhase>();

  readonly phase = signal<ReviewModePhase>('review');
  readonly comments = signal<Readonly<Record<string, string>>>({});
  readonly verdicts = signal<Readonly<Record<string, ReviewModeVerdict>>>({});
  readonly summary = signal('');
  readonly example = signal('');
  private readonly startedAt = signal(Date.now());
  /** The interview's clock, from the moment the written review was handed in. */
  private readonly interviewStartedAt = signal<number | null>(null);
  private readonly now = signal(Date.now());
  private readonly scenarioSignal = signal<ReviewModeScenario | null>(null);

  readonly files = computed<readonly FileView[]>(() => (this.scenarioSignal()?.mergeRequest.files ?? []).map(fileView));

  /** The texts of a review that is judged entry by entry, or null for one that comments on files. */
  readonly judging = computed(() => {
    const format = this.scenarioSignal()?.format;
    return format === 'changes' ? CHANGES_TEXT : format === 'pulls' ? PULLS_TEXT : null;
  });

  readonly changes = computed<readonly ChangeView[]>(() => (this.scenarioSignal()?.changes ?? [])
    .map((change) => ({ ...change, files: change.files.map(fileView) })));

  readonly judged = computed(() => this.changes().filter((change) => this.verdicts()[change.id]).length);

  // Most severe first, then in the order the request lists its files, as the diff reads.
  readonly sortedComments = computed<readonly ReviewModeComment[]>(() => {
    const scenario = this.scenarioSignal();
    const fileOrder = (scenario?.mergeRequest.files ?? []).map((file) => file.path);
    return [...(scenario?.sampleReview.comments ?? [])].sort((a, b) =>
      SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity)
      || fileOrder.indexOf(a.path) - fileOrder.indexOf(b.path)
      || a.line - b.line);
  });

  readonly ownComments = computed(() => this.files()
    .map((file) => ({ path: file.path, text: (this.comments()[file.path] ?? '').trim() }))
    .filter((entry) => entry.text));

  readonly isFind = computed(() => this.scenarioSignal()?.format === 'find');

  /** A find case's code, line by line, as it reads with no change around it. */
  readonly codeFiles = computed(() => (this.scenarioSignal()?.mergeRequest.files ?? [])
    .map((file) => ({ path: file.path, lines: linesOf(file.after) })));

  /** The marked lines, in the order the code reads, with what the reader wrote about each. */
  readonly findings = computed<readonly Finding[]>(() => this.codeFiles().flatMap((file) => file.lines
    .map((code, index) => ({ key: findingKey(file.path, index + 1), path: file.path, line: index + 1, code: code.trim() }))
    .filter((entry) => entry.key in this.comments())
    .map((entry) => ({ ...entry, text: this.comments()[entry.key] ?? '' }))));

  readonly writtenFindings = computed(() => this.findings().filter((finding) => finding.text.trim()));

  readonly timerLabel = computed(() => {
    const scenario = this.scenarioSignal();
    const session = scenario?.sessionMinutes ?? 0;
    // A review sent ahead has its own clock; the fixes and the comparison then run on the interview's.
    if (!scenario?.reviewMinutes) return this.clock(this.startedAt(), session, '');
    return this.phase() === 'review'
      ? this.clock(this.startedAt(), scenario.reviewMinutes, 'Review')
      : this.clock(this.interviewStartedAt() ?? this.now(), session, 'Interview');
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    // The clock only runs in the browser; the prerendered page shows the full session.
    afterNextRender(() => {
      this.now.set(Date.now());
      const timer = setInterval(() => this.now.set(Date.now()), 15_000);
      destroyRef.onDestroy(() => clearInterval(timer));
    });
  }

  ngOnChanges(): void {
    this.scenarioSignal.set(this.scenario ?? null);
    const draft = this.questionId ? readReviewDraft(this.questionId) : null;
    this.phase.set(draft?.phase ?? 'review');
    this.comments.set(draft?.comments ?? {});
    this.verdicts.set(draft?.verdicts ?? {});
    this.summary.set(draft?.summary ?? '');
    this.example.set(draft?.example ?? '');
    // A review started again keeps its comments and starts new clocks, the interview's too when it reopens there.
    this.startedAt.set(draft?.open ? draft.startedAt : Date.now());
    this.interviewStartedAt.set(draft?.open
      ? draft.interviewStartedAt ?? null
      : this.phase() === 'review' ? null : Date.now());
    this.now.set(Date.now());
    this.save();
  }

  private clock(from: number, total: number, name: string): string {
    const elapsed = Math.max(0, Math.floor((this.now() - from) / 60_000));
    const left = total - elapsed;
    if (!name) return left > 0 ? `${left} of ${total} min left` : `Time is up: ${-left} min over ${total}`;
    return left > 0 ? `${name}: ${left} of ${total} min left` : `${name}: time is up, ${-left} min over ${total}`;
  }

  severityLabel(severity: ReviewModeSeverity): string {
    return (this.isFind() ? FIND_SEVERITY_LABELS : SEVERITY_LABELS)[severity];
  }

  verdictLabel(verdict: ReviewModeVerdict | undefined): string {
    return verdict ? VERDICT_LABELS[verdict] : 'Not judged yet';
  }

  setVerdict(changeId: string, verdict: ReviewModeVerdict): void {
    this.verdicts.update((current) => ({ ...current, [changeId]: verdict }));
    this.save();
  }

  marked(path: string, line: number): boolean {
    return findingKey(path, line) in this.comments();
  }

  /** Marking a line opens a finding on it; unmarking it drops what was written there. */
  toggleLine(path: string, line: number): void {
    const key = findingKey(path, line);
    this.comments.update((current) => {
      if (!(key in current)) return { ...current, [key]: '' };
      const rest: Record<string, string> = { ...current };
      delete rest[key];
      return rest;
    });
    this.save();
  }

  setFinding(key: string, event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.comments.update((current) => ({ ...current, [key]: value }));
    this.save();
  }

  setExample(event: Event): void {
    this.example.set((event.target as HTMLTextAreaElement).value);
    this.save();
  }

  marker(row: DiffRow): string {
    return row.kind === 'added' ? '+' : row.kind === 'removed' ? '-' : ' ';
  }

  oldLine(row: DiffRow): number | '' {
    return row.kind === 'added' ? '' : row.oldLine;
  }

  newLine(row: DiffRow): number | '' {
    return row.kind === 'removed' ? '' : row.newLine;
  }

  /** The text on a file or on an entry: one without a text yet has no key, and a textarea would print undefined. */
  commentFor(key: string): string {
    return this.comments()[key] ?? '';
  }

  setComment(key: string, event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.comments.update((current) => ({ ...current, [key]: value }));
    this.save();
  }

  setSummary(event: Event): void {
    this.summary.set((event.target as HTMLTextAreaElement).value);
    this.save();
  }

  go(phase: ReviewModePhase): void {
    // Handing in the written review starts the interview.
    if (phase !== 'review' && this.interviewStartedAt() === null) this.interviewStartedAt.set(Date.now());
    this.phase.set(phase);
    this.now.set(Date.now());
    this.save();
    this.phaseChange.emit(phase);
  }

  leave(): void {
    this.save(false);
    this.exit.emit();
  }

  private save(open = true): void {
    if (!this.questionId) return;
    const interviewStartedAt = this.interviewStartedAt();
    writeReviewDraft(this.questionId, {
      open,
      startedAt: this.startedAt(),
      ...(interviewStartedAt !== null ? { interviewStartedAt } : {}),
      phase: this.phase(),
      comments: this.comments(),
      verdicts: this.verdicts(),
      summary: this.summary(),
      example: this.example(),
    });
  }
}
