// Wrong: rejects for 0, an empty string and false too, because it compares with null and undefined.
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
        if (error !== null && error !== undefined) {
          reject(error);
        } else {
          resolve(result);
        }
      });
    });
  };
}
