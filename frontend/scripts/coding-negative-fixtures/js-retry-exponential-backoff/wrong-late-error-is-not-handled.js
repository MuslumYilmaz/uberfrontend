// Wrong: throws the reason again in an async function that nobody waits for, so a late error causes an unhandled rejection.
// Fails: an abort during an attempt rejects at once, and a late result or a late error changes nothing
// Fails: rejects with the reason when an attempt answers the abort with an error of its own
// Fails: does not ask shouldRetry any more once the signal has aborted
// Fails: leaves no timer running, whichever way the promise settles
export default function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  return new Promise((resolve, reject) => {
    let timer;
    const onAbort = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
      reject(signal.reason);
    };
    const settle = (how, value) => {
      signal?.removeEventListener('abort', onAbort);
      how(value);
    };
    // Nobody waits for the promise of this async function, so an error it throws is not handled.
    const run = async (attempt) => {
      try {
        settle(resolve, await operation({ attempt, signal }));
      } catch (error) {
        signal?.throwIfAborted();
        if (attempt >= maxAttempts || !shouldRetry(error, attempt)) {
          settle(reject, error);
          return;
        }
        timer = setTimeout(run, Math.min(baseDelay * 2 ** (attempt - 1), maxDelay), attempt + 1);
      }
    };
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    signal?.addEventListener('abort', onAbort);
    run(1);
  });
}
