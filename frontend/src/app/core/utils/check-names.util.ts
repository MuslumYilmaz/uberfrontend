/**
 * The names a task's checks go by and the titles of its solution approaches: the two parts of a Premium task a
 * lock page may name without giving the solution away. frontend/scripts/gen-task-evidence.mjs loads this module
 * for the generated evidence file, so the page and the file always agree; keep it free of imports.
 */

/** it('…'), test("…") and test(`…`) names in a Jest-style tests string; an escaped quote inside a name is allowed. */
const CHECK_NAME_RE = /\b(?:it|test)\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g;
const APPROACH_PREFIX_RE = /^approach\s+\d+\s*:\s*/i;
// Solution titles mark identifiers with backticks; the lock page shows them as plain text.
const CODE_TICK_RE = /`/g;

export type CheckNameSource = {
  tests?: string | null;
  frameworkTests?: ReadonlyArray<{ name?: string | null } | null | undefined> | null;
};

export type ApproachTitleSource = {
  solutionBlock?: { approaches?: ReadonlyArray<{ title?: string | null } | null | undefined> | null } | null;
};

/** A framework task lists its checks as steps; a JavaScript, CSS or HTML task holds a Jest-style tests string. */
export function checkNames(entry: CheckNameSource | null | undefined): string[] {
  if (!entry) return [];
  const steps = entry.frameworkTests;
  if (Array.isArray(steps) && steps.length) {
    return steps.map((check) => String(check?.name ?? '').trim()).filter(Boolean);
  }
  return Array.from(String(entry.tests ?? '').matchAll(CHECK_NAME_RE), (match) => match[2].replace(/\\(.)/g, '$1').trim())
    .filter(Boolean);
}

/** Solution approach titles without their "Approach N:" numbering. A title names the approach, never its code. */
export function approachTitles(entry: ApproachTitleSource | null | undefined): string[] {
  const approaches = entry?.solutionBlock?.approaches;
  if (!Array.isArray(approaches)) return [];
  return approaches
    .map((approach) => String(approach?.title ?? '').replace(APPROACH_PREFIX_RE, '').replace(CODE_TICK_RE, '').trim())
    .filter(Boolean);
}
