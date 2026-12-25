// Wrong: keeps the abort listener outside the function, so one call removes the listener of another, which then hears of the abort too late.
// Fails: keeps calls that run at the same time apart, also when they share a signal
let onAbort;

// Settles as work does, or rejects with signal.reason as soon as the signal aborts.
async function orAbort(work, signal) {
  signal?.throwIfAborted();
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

  for (let attempt = 1; ; attempt += 1) {
    try {
      return await orAbort(() => operation({ attempt, signal }), signal);
    } catch (error) {
      signal?.throwIfAborted();
      if (attempt >= maxAttempts || !shouldRetry(error, attempt)) {
        throw error;
      }
    }
    await wait(Math.min(baseDelay * 2 ** (attempt - 1), maxDelay), signal);
  }
}
