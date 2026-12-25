// Wrong: creates the promise at the first call and returns it for every later one.
// Fails: gives every call its own result, also when calls overlap
// Fails: gives fn the this of the call, for both kinds of function
// Fails: runs fn once per call and during the call, and never in promisify itself
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  let promise;
  return function promisified(...args) {
    promise ??= new Promise((resolve, reject) => {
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
    return promise;
  };
}
