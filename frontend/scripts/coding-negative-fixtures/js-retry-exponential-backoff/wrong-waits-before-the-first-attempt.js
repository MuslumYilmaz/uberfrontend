// Wrong: starts with a wait of baseDelay.
// Fails: starts the first attempt in the same call and resolves with its result
// Fails: doubles the wait after every failed attempt, up to maxDelay
// Fails: an abort during a wait rejects at once with the reason and starts no further attempt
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
            if (signal?.aborted) {
              return; // onAbort settles the promise.
            }
            if (attempt >= maxAttempts || !shouldRetry(error, attempt)) {
              throw error;
            }
            // shouldRetry is the caller's code: it may have aborted the signal.
            if (!signal?.aborted) {
              const delay = Math.min(baseDelay * 2 ** (attempt - 1), maxDelay);
              timer = setTimeout(start, delay, attempt + 1);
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
    timer = setTimeout(start, baseDelay, 1);
  });
}
