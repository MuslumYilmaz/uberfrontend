// Wrong: removes the listener when the promise of the attempt settles. When the operation throws, there is no such promise, and the listener stays.
// Fails: leaves no listener on the signal, whichever way the promise settles
// Settles as work does, or rejects with signal.reason as soon as the signal aborts.
async function orAbort(work, signal) {
  signal?.throwIfAborted();
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(signal.reason);
    signal?.addEventListener('abort', onAbort, { once: true });
    Promise.resolve(work())
      .finally(() => signal?.removeEventListener('abort', onAbort))
      .then(resolve, reject);
  });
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
