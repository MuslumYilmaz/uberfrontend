// Right: written from the page text alone, with one more look at the signal added later: one promise, an async function per attempt and a flag for the end.
export default function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    let timerId = null;
    let finished = false;

    function cleanUp() {
      finished = true;
      clearTimeout(timerId);
      signal?.removeEventListener('abort', handleAbort);
    }

    function handleAbort() {
      cleanUp();
      reject(signal.reason);
    }

    async function runAttempt(attempt) {
      try {
        const result = await operation({ attempt, signal });
        cleanUp();
        resolve(result);
      } catch (error) {
        if (finished) return;
        if (signal?.aborted) {
          handleAbort();
          return;
        }
        if (attempt === maxAttempts || !shouldRetry(error, attempt)) {
          cleanUp();
          reject(error);
          return;
        }
        const delay = Math.min(baseDelay * 2 ** (attempt - 1), maxDelay);
        timerId = setTimeout(() => runAttempt(attempt + 1), delay);
      }
    }

    signal?.addEventListener('abort', handleAbort);
    runAttempt(1);
  });
}
