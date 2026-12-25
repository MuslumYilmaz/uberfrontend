// Wrong: races the whole loop against the abort: the promise rejects at once, but the loop goes on in the background.
// Fails: an abort during a wait rejects at once with the reason and starts no further attempt
// Fails: an abort during an attempt rejects at once, and a late result or a late error changes nothing
// Fails: rejects with the reason when an attempt answers the abort with an error of its own
// Fails: does not ask shouldRetry any more once the signal has aborted
// Fails: leaves no timer running, whichever way the promise settles
// Fails: keeps calls that run at the same time apart, also when they share a signal
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  const loop = async () => {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await operation({ attempt, signal });
      } catch (error) {
        if (attempt >= maxAttempts || !shouldRetry(error, attempt)) throw error;
      }
      await sleep(Math.min(baseDelay * 2 ** (attempt - 1), maxDelay));
    }
  };
  if (!signal) return loop();
  if (signal.aborted) return Promise.reject(signal.reason);

  let onAbort;
  const aborted = new Promise((resolve, reject) => {
    onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort);
  });
  return Promise.race([aborted, loop()]).finally(() => signal.removeEventListener('abort', onAbort));
}
