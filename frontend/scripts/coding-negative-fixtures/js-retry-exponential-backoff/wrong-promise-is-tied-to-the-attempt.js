// Wrong: passes the promise of the step to resolve, so the abort listener can no longer reject.
// Fails: an abort during a wait rejects at once with the reason and starts no further attempt
// Fails: an abort during an attempt rejects at once, and a late result or a late error changes nothing
// Fails: leaves no timer running, whichever way the promise settles
// Fails: leaves no listener on the signal, whichever way the promise settles
// Fails: keeps calls that run at the same time apart, also when they share a signal
// Settles as work does, or rejects with signal.reason as soon as the signal aborts.
async function orAbort(work, signal) {
  signal?.throwIfAborted();
  let onAbort;
  try {
    return await new Promise((resolve, reject) => {
      onAbort = () => reject(signal.reason);
      signal?.addEventListener('abort', onAbort);
      resolve(work());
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
