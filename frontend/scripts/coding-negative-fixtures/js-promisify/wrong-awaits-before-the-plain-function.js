// Wrong: awaits before it runs a plain function, so the function runs after the call has returned.
// Fails: runs fn once per call and during the call, and never in promisify itself
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  if (!takesCallback) {
    return async function promisified(...args) {
      await null;
      return fn.apply(this, args);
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
