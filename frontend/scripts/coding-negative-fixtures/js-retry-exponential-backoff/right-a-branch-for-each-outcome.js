// Right: plain callbacks with a branch of its own for a throw, a plain value and a promise, and a loop that doubles the delay.
export default function retryWithBackoff(operation, options) {
  const { maxAttempts, baseDelay, maxDelay, shouldRetry, signal } = options;

  return new Promise((resolve, reject) => {
    let attempt = 0;
    let timer = null;
    let over = false;

    function onAbort() {
      over = true;
      if (timer !== null) {
        clearTimeout(timer);
      }
      signal.removeEventListener('abort', onAbort);
      reject(signal.reason);
    }

    function succeeded(value) {
      if (over) {
        return;
      }
      over = true;
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
      resolve(value);
    }

    function giveUp(error) {
      over = true;
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
      reject(error);
    }

    function failed(error) {
      if (over) {
        return;
      }
      if (signal && signal.aborted) {
        onAbort();
        return;
      }
      if (attempt === maxAttempts) {
        giveUp(error);
        return;
      }
      if (shouldRetry && !shouldRetry(error, attempt)) {
        giveUp(error);
        return;
      }
      if (over) {
        return;
      }
      let delay = baseDelay;
      for (let i = 1; i < attempt && delay < maxDelay; i += 1) {
        delay *= 2;
      }
      timer = setTimeout(run, Math.min(delay, maxDelay));
    }

    function run() {
      attempt += 1;
      timer = null;
      let result;
      try {
        result = operation({ attempt, signal });
      } catch (error) {
        failed(error);
        return;
      }
      if (result && typeof result.then === 'function') {
        result.then(succeeded, failed);
      } else {
        succeeded(result);
      }
    }

    if (signal) {
      if (signal.aborted) {
        reject(signal.reason);
        return;
      }
      signal.addEventListener('abort', onAbort);
    }
    run();
  });
}
