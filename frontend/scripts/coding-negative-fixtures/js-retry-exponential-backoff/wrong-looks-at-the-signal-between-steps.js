// Wrong: reads signal.aborted before and after each step, so an abort is noticed only when the wait or the attempt is over.
// Fails: an abort during a wait rejects at once with the reason and starts no further attempt
// Fails: an abort during an attempt rejects at once, and a late result or a late error changes nothing
// Fails: leaves no timer running, whichever way the promise settles
// Fails: keeps calls that run at the same time apart, also when they share a signal
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default async function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  for (let attempt = 1; ; attempt += 1) {
    if (signal?.aborted) throw signal.reason;
    try {
      const result = await operation({ attempt, signal });
      if (signal?.aborted) throw signal.reason;
      return result;
    } catch (error) {
      if (signal?.aborted) throw signal.reason;
      if (attempt >= maxAttempts || !shouldRetry(error, attempt)) throw error;
    }
    await sleep(Math.min(baseDelay * 2 ** (attempt - 1), maxDelay));
  }
}
