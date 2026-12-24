// Right: one promise that rejects on the abort, raced against every attempt and every wait, with a delay variable.
export default async function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  if (signal?.aborted) throw signal.reason;

  let stop;
  let timer;
  const aborted = new Promise((_, reject) => {
    stop = () => reject(signal.reason);
  });
  signal?.addEventListener('abort', stop);
  try {
    let delay = baseDelay;
    for (let attempt = 1; ; attempt++) {
      try {
        const work = (async () => operation({ attempt, signal }))();
        return await Promise.race([aborted, work]);
      } catch (error) {
        if (signal?.aborted) throw signal.reason;
        if (attempt === maxAttempts || !shouldRetry(error, attempt)) throw error;
      }
      const pause = new Promise((resolve) => {
        timer = setTimeout(resolve, delay);
      });
      await Promise.race([aborted, pause]);
      delay = Math.min(delay * 2, maxDelay);
    }
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
}
