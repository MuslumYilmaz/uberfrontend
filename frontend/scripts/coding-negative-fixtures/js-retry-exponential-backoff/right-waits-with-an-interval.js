// Right: waits by reading the clock every 10 ms in a setInterval.
export default function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  return new Promise((resolve, reject) => {
    let ticking;
    let done = false;
    const settle = (how, value) => {
      if (done) return;
      done = true;
      clearInterval(ticking);
      signal?.removeEventListener('abort', abort);
      how(value);
    };
    function abort() {
      settle(reject, signal.reason);
    }
    // Looks at the clock every 10 ms until the next attempt is due.
    const waitUntil = (due, next) => {
      ticking = setInterval(() => {
        if (Date.now() < due) return;
        clearInterval(ticking);
        next();
      }, 10);
    };
    const go = async (attempt) => {
      let error;
      try {
        settle(resolve, await operation({ attempt, signal }));
        return;
      } catch (thrown) {
        error = thrown;
      }
      if (done) return;
      if (signal?.aborted) {
        abort();
        return;
      }
      if (attempt === maxAttempts || !shouldRetry(error, attempt)) {
        settle(reject, error);
        return;
      }
      waitUntil(Date.now() + Math.min(maxDelay, baseDelay * 2 ** (attempt - 1)), () => go(attempt + 1));
    };
    if (signal?.aborted) {
      abort();
      return;
    }
    signal?.addEventListener('abort', abort);
    go(1);
  });
}
