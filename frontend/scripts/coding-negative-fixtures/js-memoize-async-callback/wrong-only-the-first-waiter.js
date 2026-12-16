// Wrong: delivers the outcome to the first waiting callback only.
// Fails: part 1: calls fn once while it runs, and gives every waiting callback the result in call order
// Fails: part 1: never runs a callback during the call, even on a cache hit or when fn calls back at once
// Fails: part 1: gives an error to every waiting callback and does not cache it
function memoizeAsync(fn) {
  const results = new Map();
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
        for (const waiter of callbacks.slice(0, 1)) {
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
