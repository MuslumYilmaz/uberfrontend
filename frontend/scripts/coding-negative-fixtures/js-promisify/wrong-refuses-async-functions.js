// Wrong: compares the type tag with [object Function], which refuses an async function.
// Fails: follows the promise that a plain function returns
export default function promisify(fn, { takesCallback = true } = {}) {
  if (Object.prototype.toString.call(fn) !== '[object Function]') {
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
