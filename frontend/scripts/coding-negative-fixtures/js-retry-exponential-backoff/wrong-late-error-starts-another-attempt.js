// Wrong: treats an error that arrives after the abort like any other, and starts the next attempt.
// Fails: an abort during an attempt rejects at once, and a late result or a late error changes nothing
// Fails: rejects with the reason when an attempt answers the abort with an error of its own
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
