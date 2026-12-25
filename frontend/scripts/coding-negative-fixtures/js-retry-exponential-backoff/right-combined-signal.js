// Right: puts all its listeners on a signal made with AbortSignal.any, never on the one of the caller.
export default async function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  // A signal that follows the caller's one. All listeners of this run go on it.
  const own = signal ? AbortSignal.any([signal]) : new AbortController().signal;
  own.throwIfAborted();

  const untilAborted = (start) => new Promise((resolve, reject) => {
    own.addEventListener('abort', () => reject(own.reason), { once: true });
    start(resolve, reject);
  });
  const pause = (ms) => {
    let timer;
    const ended = untilAborted((resolve) => {
      timer = setTimeout(resolve, ms);
    });
    return ended.finally(() => clearTimeout(timer));
  };

  let attempt = 0;
  let lastError;
  do {
    if (attempt > 0) await pause(Math.min(maxDelay, baseDelay * 2 ** (attempt - 1)));
    attempt += 1;
    try {
      return await untilAborted((resolve, reject) => {
        Promise.resolve(operation({ attempt, signal })).then(resolve, reject);
      });
    } catch (error) {
      if (own.aborted) throw own.reason;
      lastError = error;
    }
  } while (attempt < maxAttempts && shouldRetry(lastError, attempt));
  throw lastError;
}
