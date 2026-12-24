// Wrong: keeps the first error and rejects with it after the last attempt.
// Fails: stops after maxAttempts attempts and rejects with the last error at once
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

  let firstError;
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await orAbort(() => operation({ attempt, signal }), signal);
    } catch (error) {
      signal?.throwIfAborted();
      firstError ??= error;
      if (!shouldRetry(error, attempt)) {
        throw error;
      }
      if (attempt >= maxAttempts) {
        throw firstError;
      }
    }
    await wait(Math.min(baseDelay * 2 ** (attempt - 1), maxDelay), signal);
  }
}
