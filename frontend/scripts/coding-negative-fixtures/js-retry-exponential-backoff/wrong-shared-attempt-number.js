// Wrong: keeps the number of the attempt outside the function, so calls that run at the same time count together.
// Fails: keeps calls that run at the same time apart, also when they share a signal
let attempt = 0;

export default function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry = () => true, signal } = options;
  attempt = 0;
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer;
    const finish = (settle, value) => {
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      settle(value);
    };
    const onAbort = () => finish(reject, signal.reason);
    const next = () => {
      attempt += 1;
      const number = attempt;
      new Promise((done) => done(operation({ attempt: number, signal }))).then(
        (value) => finish(resolve, value),
        (error) => {
          if (settled) return;
          if (number >= maxAttempts || !shouldRetry(error, number)) {
            finish(reject, error);
            return;
          }
          timer = setTimeout(next, Math.min(baseDelay * 2 ** (number - 1), maxDelay));
        },
      );
    };
    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener('abort', onAbort);
    next();
  });
}
