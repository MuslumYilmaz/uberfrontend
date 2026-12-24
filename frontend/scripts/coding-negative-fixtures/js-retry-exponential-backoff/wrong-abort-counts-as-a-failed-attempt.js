// Wrong: counts the abort as one more failed attempt and waits before it looks at the signal again.
// Fails: an abort during an attempt rejects at once, and a late result or a late error changes nothing
// Fails: rejects with the reason when an attempt answers the abort with an error of its own
// Fails: does not ask shouldRetry any more once the signal has aborted
// Fails: leaves no timer running, whichever way the promise settles
// Settles with the work or with the abort. An abort that came earlier is not noticed.
const step = (signal, start) => {
  let onAbort;
  let undo;
  return new Promise((resolve, reject) => {
    onAbort = () => reject(signal.reason);
    signal?.addEventListener('abort', onAbort);
    undo = start(resolve, reject);
  }).finally(() => {
    undo?.();
    signal?.removeEventListener('abort', onAbort);
  });
};

export default async function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  for (let attempt = 1; ; attempt += 1) {
    if (signal?.aborted) throw signal.reason;
    try {
      return await step(signal, (resolve, reject) => {
        Promise.resolve(operation({ attempt, signal })).then(resolve, reject);
      });
    } catch (error) {
      if (attempt >= maxAttempts || !shouldRetry(error, attempt)) throw error;
    }
    await step(signal, (resolve) => {
      const timer = setTimeout(resolve, Math.min(baseDelay * 2 ** (attempt - 1), maxDelay));
      return () => clearTimeout(timer);
    });
  }
}
