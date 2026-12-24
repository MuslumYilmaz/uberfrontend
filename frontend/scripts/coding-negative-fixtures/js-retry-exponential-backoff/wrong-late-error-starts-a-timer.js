// Wrong: an error that arrives after the abort still starts a wait. The next attempt is stopped only when that wait is over.
// Fails: does not ask shouldRetry any more once the signal has aborted
// Fails: leaves no timer running, whichever way the promise settles
export default function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;

  return new Promise((resolve, reject) => {
    let timer;

    // Every way out goes through here.
    const finish = (settle, value) => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      settle(value);
    };
    const onAbort = () => finish(reject, signal.reason);

    const start = (attempt) => {
      if (signal?.aborted) {
        return;
      }
      new Promise((done) => done(operation({ attempt, signal })))
        .then(
          (value) => finish(resolve, value),
          (error) => {
            if (attempt >= maxAttempts || !shouldRetry(error, attempt)) {
              throw error;
            }
            // shouldRetry is the caller's code: it may have aborted the signal.
            const delay = Math.min(baseDelay * 2 ** (attempt - 1), maxDelay);
            timer = setTimeout(start, delay, attempt + 1);
          },
        )
        .catch((error) => finish(reject, error));
    };

    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener('abort', onAbort);
    start(1);
  });
}
