// Wrong: waits with setInterval and clears it at the next wait and at an abort, but not after a result or after the last error.
// Fails: leaves no timer running, whichever way the promise settles
export default function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;

  return new Promise((resolve, reject) => {
    let timer;

    // Every way out goes through here.
    const finish = (settle, value) => {
      signal?.removeEventListener('abort', onAbort);
      settle(value);
    };
    const onAbort = () => {
      clearInterval(timer);
      finish(reject, signal.reason);
    };

    const start = (attempt) => {
      new Promise((done) => done(operation({ attempt, signal })))
        .then(
          (value) => finish(resolve, value),
          (error) => {
            if (signal?.aborted) {
              return; // onAbort settles the promise.
            }
            if (attempt >= maxAttempts || !shouldRetry(error, attempt)) {
              throw error;
            }
            // shouldRetry is the caller's code: it may have aborted the signal.
            if (!signal?.aborted) {
              const delay = Math.min(baseDelay * 2 ** (attempt - 1), maxDelay);
              let started = false;
              clearInterval(timer);
              timer = setInterval(() => {
                if (!started) {
                  started = true;
                  start(attempt + 1);
                }
              }, delay);
            }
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
