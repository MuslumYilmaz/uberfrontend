/**
 * Review mode, in four formats.
 * - review: a coding task opens as a merge request to review in writing, then to improve in the workspace, then to
 *   compare with a sample review. GitLab's frontend technical interview runs this way.
 * - find: a task opens as code to read without running it: mark the lines that are wrong and say why, then compare
 *   with a sample answer, and only then fix it in the workspace. Capital One's case asks for the bug in an intern's
 *   code "without coding the fix".
 * - changes: a coding task opens on what an AI assistant did for one request, change by change: accept, fix or reject
 *   each one in writing and send one message back, then repair the code in the workspace, then compare with a sample
 *   review. The changes are part of the scenario; no assistant runs on the site.
 * - pulls: a coding task opens on open pull requests, each with its author's description and an AI reviewer's comment:
 *   decide in writing which ones can merge and what each comment is worth, then repair the code in the workspace, then
 *   compare with a sample review. The comments are part of the scenario too.
 */
export type ReviewModeFramework = 'react' | 'angular' | 'vue';
/** The techs whose tasks can open a review: the framework panels, and plain JavaScript for the find format. */
export type ReviewModeTech = ReviewModeFramework | 'javascript';
export type ReviewModeFormat = 'review' | 'find' | 'changes' | 'pulls';

export type ReviewModeFile = {
  readonly path: string;
  /** The file before the merge request; empty for a file the request adds, and for the code a find case reads. */
  readonly before: string;
  /** The file as the merge request leaves it, which is also what the workspace opens with. */
  readonly after: string;
};

export type ReviewModeSeverity = 'blocker' | 'major' | 'minor' | 'nit';

export type ReviewModeComment = {
  readonly path: string;
  /** A line of the file after the request. */
  readonly line: number;
  readonly severity: ReviewModeSeverity;
  readonly title: string;
  readonly body: string;
  /** The fix is among the ones the workspace checks. */
  readonly checked: boolean;
};

/** The verdicts of the two formats that are judged one by one. The first one of each leaves nothing to do. */
export const REVIEW_MODE_VERDICTS = {
  changes: ['accept', 'fix', 'reject'],
  pulls: ['approve', 'block'],
} as const;
export type ReviewModeVerdict = (typeof REVIEW_MODE_VERDICTS)['changes' | 'pulls'][number];

/** One change of the assistant, made on top of the changes before it, or one pull request against the main branch. */
export type ReviewModeChange = {
  readonly id: string;
  readonly title: string;
  /** What the assistant, or the pull request's author, says about it. */
  readonly note: string;
  /** pulls: the AI reviewer's comment. */
  readonly finding?: string;
  readonly files: readonly ReviewModeFile[];
  readonly sample: {
    readonly verdict: ReviewModeVerdict;
    readonly reason: string;
    /** How a reader finds that out: what to read, ask or try. */
    readonly check: string;
    /** pulls: what the AI reviewer's comment is worth. */
    readonly finding?: string;
    /** What to do about it; an accepted change or an approved pull request has none. */
    readonly repair?: string;
  };
};

export type ReviewModeScenario = {
  readonly schemaVersion: string;
  readonly id: string;
  readonly title: string;
  readonly access: 'free' | 'premium';
  readonly format: ReviewModeFormat;
  /**
   * The interview, as it is booked. Without `reviewMinutes` it covers the written review too; with them, it covers the
   * fixes and the comparison that follow it.
   */
  readonly sessionMinutes: number;
  /** A written review sent ahead of the interview has its own clock, as GitLab's "up to an hour of review". */
  readonly reviewMinutes?: number;
  readonly supportedQuestions: Readonly<Partial<Record<ReviewModeTech, string>>>;
  /**
   * find: the calculation to work by hand before reading the code, as the case asks for one, and the sample's working.
   */
  readonly workedExample?: { readonly prompt: string; readonly answer: string };
  readonly mergeRequest: {
    readonly title: string;
    readonly description: string;
    readonly issue: { readonly title: string; readonly requirements: readonly string[] };
    /** Empty for changes and pulls, whose files sit on each entry. */
    readonly files: readonly ReviewModeFile[];
  };
  /** changes, pulls: what to judge, in order; the workspace opens with all of them in place. */
  readonly changes?: readonly ReviewModeChange[];
  readonly sampleReview: {
    readonly summary: string;
    /** Empty for changes and pulls, whose sample verdicts sit on each entry. */
    readonly comments: readonly ReviewModeComment[];
    /** changes: a sample message back to the assistant; pulls: a sample summary for the team. */
    readonly message?: string;
  };
};

export type ReviewModePhase = 'review' | 'fix' | 'compare';

/** What the reader wrote and where they are, kept on this device. */
export type ReviewModeDraft = {
  /** The review is on screen; leaving it keeps the comments for the next start. */
  readonly open: boolean;
  readonly startedAt: number;
  /** When the written review was handed in and the interview's clock began; absent before then. */
  readonly interviewStartedAt?: number;
  readonly phase: ReviewModePhase;
  /** Comments by file path; in a find case, by marked line, as `<path>#L<line>`; for changes and pulls, by entry id. */
  readonly comments: Readonly<Record<string, string>>;
  /** changes, pulls: the verdict by entry id. */
  readonly verdicts: Readonly<Record<string, ReviewModeVerdict>>;
  /** The review's summary; for changes, the message back to the assistant; for pulls, the summary for the team. */
  readonly summary: string;
  /** A find case's worked example, by hand. */
  readonly example: string;
};
