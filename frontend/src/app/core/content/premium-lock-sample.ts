/**
 * One real Explain failure hint, shown on every Premium JavaScript lock page (the other editors have no Explain
 * failure) so a visitor sees the shape of the feature before paying. It comes from the free Debounce task: a check that task really runs and the hint the rules engine
 * (`failure-explain-rules`, rule `js-debounce-reset`) writes when that check fails. Kept static: the lock page never
 * runs the engine, and the words must stay a free task's so the page shows no Premium check or solution.
 * `scripts/premium-lock-sample.test.mjs` holds the task to that.
 */
export const PREMIUM_LOCK_EXPLAIN_SAMPLE = {
  taskId: 'js-debounce',
  taskTitle: 'Debounce',
  check: 'rapid calls only run the latest argument after the final delay',
  title: 'Latest call is not winning the debounce window',
  why: 'Rapid calls should cancel previous timers so only the latest invocation runs after the final delay.',
} as const;
