// Wrong: resolves with an array when the callback gets more than two arguments.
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
      fn.call(this, ...args, (error, result, ...more) => {
        if (error) {
          reject(error);
        } else {
          resolve(more.length ? [result, ...more] : result);
        }
      });
    });
  };
}
