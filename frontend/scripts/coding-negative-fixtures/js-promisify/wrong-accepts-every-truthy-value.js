// Wrong: checks only whether there is a value, so a string or an object passes.
// Fails: throws a TypeError at once when fn is not a function
export default function promisify(fn, { takesCallback = true } = {}) {
  if (!fn) {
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
