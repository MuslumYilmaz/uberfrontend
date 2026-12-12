/**
 * What a task page may say about the companies that tag a coding task, generated into
 * cdn/questions/task-evidence.json by frontend/scripts/gen-task-evidence.mjs. It carries no solution content: the
 * number of checks and the first check's name, the solution approach titles, and per company the public reports.
 */

/** One public interview report behind a task at a company: the task's own source, or an account behind a guide row. */
export type TaskEvidenceReport = {
  label: string;
  url: string;
  publisher: string;
  /** YYYY-MM, or YYYY-MM-DD when the account gives the day. */
  date: string;
  /** What the account describes, in our words. Absent for an account only a company guide's row cites. */
  note?: string;
};

export type TaskEvidenceCompany = {
  slug: string;
  /** Newest first. Empty when the tag has no public report behind it. */
  reports: TaskEvidenceReport[];
  /** The round the company's guide names for this task. */
  round?: string;
  /** The guide's practice prompt that follows this task up. */
  followUp?: { id: string; title: string };
  /** The company's question set, as its guide counts it. */
  set?: { total: number };
};

export type TaskEvidence = {
  checks?: { count: number; first: string };
  approaches?: string[];
  /**
   * The first company is the one a visitor sees open: the first tag with a public report, else the first tag; the rest
   * keep tag order. Empty for a Premium task no company tags, whose record carries the checks and approaches only.
   */
  companies: TaskEvidenceCompany[];
  /** Distinct public reports across the companies. */
  reportCount: number;
  /** YYYY-MM of the oldest and the newest report. */
  range?: { from: string; to: string };
};

export type TaskEvidenceIndex = {
  schemaVersion: number;
  /** Keyed by `${tech}/${id}`. */
  tasks: Record<string, TaskEvidence>;
};
