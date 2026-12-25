// Right: the abort ends the current step early without a rejection, and the loop reads the signal after each step.
// Neither step rejects because of the abort. It only ends early, and the loop looks at the signal after each one.
const firstOf = (signal, start) => new Promise((resolve) => {
  let undo;
  const end = (outcome) => {
    signal?.removeEventListener('abort', end);
    undo?.();
    resolve(outcome);
  };
  signal?.addEventListener('abort', end);
  undo = start(end);
});

export default async function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  let failure;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (signal?.aborted) break;
    const outcome = await firstOf(signal, (end) => {
      const work = new Promise((resolve) => resolve(operation({ attempt, signal })));
      work.then((value) => end({ value }), (error) => end({ error }));
    });
    if (signal?.aborted) break;
    if ('value' in outcome) return outcome.value;
    failure = outcome;
    if (attempt === maxAttempts || !shouldRetry(failure.error, attempt)) throw failure.error;
    await firstOf(signal, (end) => {
      const timer = setTimeout(end, Math.min(baseDelay * 2 ** (attempt - 1), maxDelay));
      return () => clearTimeout(timer);
    });
  }
  throw signal.reason;
}
