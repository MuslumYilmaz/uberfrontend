// Wrong: caches only finished results, so every call during a run starts another run of fn.
// Fails: part 1: calls fn once while it runs, and gives every waiting callback the result in call order
// Fails: part 1: never runs a callback during the call, even on a cache hit or when fn calls back at once
// Fails: part 1: gives an error to every waiting callback and does not cache it
// Fails: part 1: keys calls by the JSON of their arguments
function memoizeAsync(fn) {
  const results = new Map();

  return function memoized(...argsAndCallback) {
    const callback = argsAndCallback[argsAndCallback.length - 1];
    const args = argsAndCallback.slice(0, -1);
    const key = JSON.stringify(args);
    if (results.has(key)) {
      const result = results.get(key);
      queueMicrotask(() => callback(null, result));
      return;
    }
    // Runs fn for every call until a result is cached.
    let insideCall = true;
    fn(...args, (error, result) => {
      const deliver = () => {
        if (error !== null && error !== undefined) {
          callback(error);
        } else {
          results.set(key, result);
          callback(null, result);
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
