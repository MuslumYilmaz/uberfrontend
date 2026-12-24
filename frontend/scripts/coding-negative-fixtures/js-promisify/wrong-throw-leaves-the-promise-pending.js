// Wrong: catches a throw and does nothing with it.
// Fails: turns an error that fn throws into a rejection, for both kinds of function
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      try {
        run.call(this, resolve, reject);
      } catch {
        // The promise stays pending.
      }
    });

    function run(resolve, reject) {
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
    }
  };
}
