// Wrong: checks fn only when the new function is called.
// Fails: throws a TypeError at once when fn is not a function
export default function promisify(fn, { takesCallback = true } = {}) {
  return function promisified(...args) {
    if (typeof fn !== 'function') {
      throw new TypeError('promisify expects a function');
    }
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
