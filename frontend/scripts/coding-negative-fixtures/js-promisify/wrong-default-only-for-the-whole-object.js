// Wrong: gives a default to the options object and not to the option, so an empty object means a plain function.
// Fails: treats fn as callback-style when takesCallback is true or left out
export default function promisify(fn, options = { takesCallback: true }) {
  const { takesCallback } = options;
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
