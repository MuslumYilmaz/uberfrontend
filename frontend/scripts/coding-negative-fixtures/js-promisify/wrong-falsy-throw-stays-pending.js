// Wrong: looks whether the thrown value is truthy, so a plain function that throws 0 leaves the promise pending.
// Fails: turns an error that fn throws into a rejection, for both kinds of function
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      if (!takesCallback) {
        try {
          resolve(fn.apply(this, args));
        } catch (error) {
          if (error) reject(error);
        }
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
