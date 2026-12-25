// Wrong: adds the callback for a plain function as well.
// Fails: calls a plain function with the arguments alone and resolves with what it returns
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      const returned = fn.call(this, ...args, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      });
      if (!takesCallback) {
        resolve(returned);
      }
    });
  };
}
