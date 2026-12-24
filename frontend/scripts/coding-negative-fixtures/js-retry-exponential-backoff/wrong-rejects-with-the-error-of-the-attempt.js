// Wrong: compares the error with the reason instead of asking whether the signal has aborted, so an error that the attempt throws because of the abort can win.
// Fails: rejects with the reason when an attempt answers the abort with an error of its own
export default async function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  signal?.throwIfAborted();
  let onAbort;
  let timer;
  const aborted = new Promise((resolve, reject) => {
    onAbort = () => reject(signal.reason);
  });
  signal?.addEventListener('abort', onAbort);
  try {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await Promise.race([operation({ attempt, signal }), aborted]);
      } catch (error) {
        if (error === signal?.reason) throw error;
        if (attempt >= maxAttempts || !shouldRetry(error, attempt)) throw error;
      }
      const pause = new Promise((resolve) => {
        timer = setTimeout(resolve, Math.min(baseDelay * 2 ** (attempt - 1), maxDelay));
      });
      await Promise.race([pause, aborted]);
    }
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
