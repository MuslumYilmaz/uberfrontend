// Wrong: forgets to leave the executor after a plain function, so fn runs a second time with a callback.
// Fails: calls a plain function with the arguments alone and resolves with what it returns
// Fails: follows the promise that a plain function returns
// Fails: gives fn the this of the call, for both kinds of function
// Fails: runs fn once per call and during the call, and never in promisify itself
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      if (!takesCallback) {
        resolve(fn.apply(this, args));
      }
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
