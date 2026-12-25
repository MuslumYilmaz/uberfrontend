// Wrong: returns null instead of throwing when fn is not a function.
// Fails: throws a TypeError at once when fn is not a function
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    return null;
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
