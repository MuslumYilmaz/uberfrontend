// Wrong: keeps the cache of results outside memoizeAsync, so every memoized function shares it.
// Fails: gives each memoized function its own cache
const results = new Map();

function memoizeAsync(fn) {
  // The callbacks waiting for a call that is still running, by key.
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

function memoizePromise(fn) {
  const promises = new Map();

  return function memoized(...args) {
    const key = JSON.stringify(args);
    if (!promises.has(key)) {
      const promise = fn(...args);
      promises.set(key, promise);
      promise.catch(() => {
        if (promises.get(key) === promise) {
          promises.delete(key);
        }
      });
    }
    return promises.get(key);
  };
}

const memoize = { memoizeAsync, memoizePromise };
export default memoize;
