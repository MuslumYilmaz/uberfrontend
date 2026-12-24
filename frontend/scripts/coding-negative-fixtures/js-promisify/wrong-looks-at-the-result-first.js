// Wrong: looks at the result before the error, so an error that comes with half a result is lost.
// Fails: rejects with exactly the value that the callback gets as its error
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
        if (result === undefined && error) {
          reject(error);
        } else {
          resolve(result);
        }
      });
    });
  };
}
