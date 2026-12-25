// Wrong: returns a rejected promise for every throw, also when the callback was called before it.
// Fails: keeps the first outcome when fn calls the callback again or throws after it
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    let resolve;
    let reject;
    const promise = new Promise((resolvePromise, rejectPromise) => {
      resolve = resolvePromise;
      reject = rejectPromise;
    });
    try {
      if (!takesCallback) {
        resolve(fn.apply(this, args));
      } else {
        fn.call(this, ...args, (error, result) => (error ? reject(error) : resolve(result)));
      }
    } catch (error) {
      return Promise.reject(error);
    }
    return promise;
  };
}
