// Wrong: caches the value once it arrives but not the pending promise, so callers during a run start their own runs.
// Fails: part 2: returns the same promise to every call made while fn runs
// Fails: part 2: rejects every waiting caller, forgets the failure and calls fn again next time
// Fails: part 2: keys calls by the JSON of their arguments
function memoizeAsync(fn) {
  const results = new Map();
  const waiting = new Map();

  return function memoized(...argsAndCallback) {
    const callback = argsAndCallback[argsAndCallback.length - 1];
    const args = argsAndCallback.slice(0, -1);
    const key = JSON.stringify(args);
    if (results.has(key)) {
      const result = results.get(key);
      queueMicrotask(() => callback(null, result));
      return;
    }
    if (waiting.has(key)) {
      waiting.get(key).push(callback);
      return;
    }
    waiting.set(key, [callback]);
    let insideCall = true;
    fn(...args, (error, result) => {
      const deliver = () => {
        const callbacks = waiting.get(key);
        waiting.delete(key);
        const failed = error !== null && error !== undefined;
        if (!failed) {
          results.set(key, result);
        }
        for (const waiter of callbacks) {
          if (failed) {
            waiter(error);
          } else {
            waiter(null, result);
          }
        }
      };
      if (insideCall) {
        queueMicrotask(deliver);
      } else {
        deliver();
      }
    });
    insideCall = false;
  };
}

// Caches a value once it arrives, but not the promise while it is pending.
function memoizePromise(fn) {
  const values = new Map();

  return async function memoized(...args) {
    const key = JSON.stringify(args);
    if (values.has(key)) {
      return values.get(key);
    }
    const value = await fn(...args);
    values.set(key, value);
    return value;
  };
}

const memoize = { memoizeAsync, memoizePromise };
export default memoize;
