// Right: takes the listener off through the signal option of addEventListener and an AbortController of its own.
export default function retryWithBackoff(operation, { maxAttempts, baseDelay, maxDelay, shouldRetry, signal }) {
  // Aborted when the promise settles, which takes the listener off the caller's signal.
  const over = new AbortController();
  let timer = null;

  return new Promise((resolve, reject) => {
    const end = (settle) => (value) => {
      if (over.signal.aborted) return;
      over.abort();
      if (timer !== null) clearTimeout(timer);
      settle(value);
    };
    const succeed = end(resolve);
    const giveUp = end(reject);

    if (signal) {
      if (signal.aborted) return giveUp(signal.reason);
      signal.addEventListener('abort', () => giveUp(signal.reason), { signal: over.signal });
    }

    const run = async (attempt, delay) => {
      try {
        succeed(await operation({ attempt, signal }));
      } catch (error) {
        if (over.signal.aborted) return;
        if (signal?.aborted) return giveUp(signal.reason);
        const again = attempt < maxAttempts && (shouldRetry ? shouldRetry(error, attempt) : true);
        if (!again) return giveUp(error);
        timer = setTimeout(() => run(attempt + 1, delay * 2), Math.min(delay, maxDelay));
      }
    };
    run(1, baseDelay);
  });
}
