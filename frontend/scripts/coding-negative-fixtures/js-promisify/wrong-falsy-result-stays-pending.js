// Wrong: resolves only when there is a result, so 0 and undefined leave the promise pending.
// Fails: resolves with the second argument of the callback when the first one is falsy
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      if (!takesCallback) {
        resolve(fn.apply(this, args));
        return;
      }
      fn.call(this, ...args, (error, result) => {
        if (error) {
          reject(error);
        }
        if (result) {
          resolve(result);
        }
      });
    });
  };
}
