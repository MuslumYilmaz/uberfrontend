// Right: takes the waits from a generator, keeps a list of cleanups, and uses a signal that never aborts when none is given.
function* delays(count, delay, maxDelay) {
  for (let i = 0; i < count; i += 1) {
    yield Math.min(delay, maxDelay);
    delay *= 2;
  }
}

// Without a signal from the caller, one that never aborts takes its place.
const never = new AbortController().signal;

export default async function retryWithBackoff(
  operation,
  { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal = never },
) {
  signal.throwIfAborted();
  const cleanups = [];
  const abort = new Promise((resolve, reject) => {
    const listener = () => reject(signal.reason);
    signal.addEventListener('abort', listener, { once: true });
    cleanups.push(() => signal.removeEventListener('abort', listener));
  });
  const attemptOnce = (attempt) => Promise.race([
    abort,
    new Promise((resolve) => resolve(operation({ attempt, signal }))),
  ]);
  const sleep = (ms) => Promise.race([
    abort,
    new Promise((resolve) => {
      const timer = setTimeout(resolve, ms);
      cleanups.push(() => clearTimeout(timer));
    }),
  ]);

  try {
    let attempt = 1;
    for (const delay of delays(maxAttempts - 1, baseDelay, maxDelay)) {
      try {
        return await attemptOnce(attempt);
      } catch (error) {
        signal.throwIfAborted();
        if (!shouldRetry(error, attempt)) throw error;
      }
      await sleep(delay);
      attempt += 1;
    }
    try {
      return await attemptOnce(attempt);
    } catch (error) {
      signal.throwIfAborted();
      throw error;
    }
  } finally {
    cleanups.forEach((cleanup) => cleanup());
  }
}
