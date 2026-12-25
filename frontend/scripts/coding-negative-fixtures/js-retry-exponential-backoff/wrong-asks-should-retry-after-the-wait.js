// Wrong: asks shouldRetry only after the wait, so an error that is not worth a retry arrives late.
// Fails: stops at once when shouldRetry returns false for the error or for the number of the attempt
// Settles as work does, or rejects with signal.reason as soon as the signal aborts.
async function orAbort(work, signal) {
  signal?.throwIfAborted();
  let onAbort;
  try {
    return await new Promise((resolve, reject) => {
      onAbort = () => reject(signal.reason);
      signal?.addEventListener('abort', onAbort);
      // resolve(work()) would tie this promise to the work, and a later reject would do nothing.
      Promise.resolve(work()).then(resolve, reject);
    });
  } finally {
    signal?.removeEventListener('abort', onAbort);
  }
}

async function wait(ms, signal) {
  let timer;
  try {
    await orAbort(() => new Promise((resolve) => {
      timer = setTimeout(resolve, ms);
    }), signal);
  } finally {
    clearTimeout(timer);
  }
}

export default async function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;

  let lastError;
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await orAbort(() => operation({ attempt, signal }), signal);
    } catch (error) {
      signal?.throwIfAborted();
      if (attempt >= maxAttempts) {
        throw error;
      }
      lastError = error;
    }
    await wait(Math.min(baseDelay * 2 ** (attempt - 1), maxDelay), signal);
    if (!shouldRetry(lastError, attempt)) {
      throw lastError;
    }
  }
}
