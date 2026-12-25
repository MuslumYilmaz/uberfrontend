// Right: a recursive promise chain with one { once: true } listener per attempt and per wait.
const pause = (ms, signal) => new Promise((resolve, reject) => {
  const stop = () => {
    clearTimeout(timer);
    reject(signal.reason);
  };
  const timer = setTimeout(() => {
    signal?.removeEventListener('abort', stop);
    resolve();
  }, ms);
  signal?.addEventListener('abort', stop, { once: true });
});

const runOnce = (operation, attempt, signal) => new Promise((resolve, reject) => {
  const stop = () => reject(signal.reason);
  const settle = (done) => (value) => {
    signal?.removeEventListener('abort', stop);
    done(value);
  };
  signal?.addEventListener('abort', stop, { once: true });
  let work;
  try {
    work = operation({ attempt, signal });
  } catch (error) {
    settle(reject)(error);
    return;
  }
  Promise.resolve(work).then(settle(resolve), settle(reject));
});

export default function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry, signal } = options;
  const from = (attempt) => runOnce(operation, attempt, signal).catch((error) => {
    if (signal?.aborted) throw signal.reason;
    if (attempt === maxAttempts) throw error;
    if (shouldRetry && !shouldRetry(error, attempt)) throw error;
    return pause(Math.min(baseDelay * 2 ** (attempt - 1), maxDelay), signal).then(() => from(attempt + 1));
  });
  return signal?.aborted ? Promise.reject(signal.reason) : from(1);
}
