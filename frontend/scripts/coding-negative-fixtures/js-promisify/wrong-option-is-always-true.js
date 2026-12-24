// Wrong: sets the default with ||, so false becomes true and every function gets a callback.
// Fails: calls a plain function with the arguments alone and resolves with what it returns
// Fails: follows the promise that a plain function returns
export default function promisify(fn, options = {}) {
  const takesCallback = options.takesCallback || true;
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
        } else {
          resolve(result);
        }
      });
    });
  };
}
