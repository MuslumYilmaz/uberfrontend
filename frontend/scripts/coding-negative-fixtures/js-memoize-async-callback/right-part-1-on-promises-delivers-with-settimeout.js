// Right: builds the callback version on the promise version and delivers each callback with setTimeout(…, 0) from the promise reaction.
function memoizePromise(fn) {
  const promises = new Map();

  return function memoized(...args) {
    const key = JSON.stringify(args);
    let promise = promises.get(key);
    if (promise === undefined) {
      promise = fn(...args);
      promises.set(key, promise);
      promise.then(undefined, () => {
        if (promises.get(key) === promise) {
          promises.delete(key);
        }
      });
    }
    return promise;
  };
}

// Part 1 on top of part 2: wrap fn in a promise, then hand each caller's callback to that shared promise.
function memoizeAsync(fn) {
  const shared = memoizePromise(
    (...args) =>
      new Promise((resolve, reject) => {
        fn(...args, (error, result) => {
          if (error !== null && error !== undefined) {
            reject(error);
          } else {
            resolve(result);
          }
        });
      }),
  );

  return function memoized(...argsAndCallback) {
    const callback = argsAndCallback[argsAndCallback.length - 1];
    shared(...argsAndCallback.slice(0, -1)).then(
      (result) => setTimeout(() => callback(null, result), 0),
      (error) => setTimeout(() => callback(error), 0),
    );
  };
}

const memoize = { memoizeAsync, memoizePromise };
export default memoize;
