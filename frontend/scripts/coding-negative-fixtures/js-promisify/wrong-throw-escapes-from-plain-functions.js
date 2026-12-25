// Wrong: runs a plain function outside of the promise, so its throw leaves the call.
// Fails: turns an error that fn throws into a rejection, for both kinds of function
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  if (!takesCallback) {
    return function promisified(...args) {
      return Promise.resolve(fn.apply(this, args));
    };
  }

  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      });
    });
  };
}
