// Wrong: a throw from the operation ends the call, because only a rejected promise counts as a failed attempt.
// Fails: counts any error as a failed attempt and any value as a result
// Fails: leaves no listener on the signal, whichever way the promise settles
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
      Promise.resolve(operation({ attempt, signal }))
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
    start(1);
  });
}
