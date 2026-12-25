// Wrong: follows a promise that a callback-style function returns, before the callback was called.
// Fails: resolves with the result that fn passes to its callback, not with what fn returns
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
      const returned = fn.call(this, ...args, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      });
      if (typeof returned?.then === 'function') {
        returned.then(resolve, reject);
      }
    });
  };
}
