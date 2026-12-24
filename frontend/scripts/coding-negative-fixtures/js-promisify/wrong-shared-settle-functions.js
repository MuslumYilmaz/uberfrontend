// Wrong: keeps resolve and reject outside of the call, so a second call replaces those of the first.
// Fails: gives every call its own result, also when calls overlap
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }
  let resolve;
  let reject;
  const callback = (error, result) => (error ? reject(error) : resolve(result));

  return function promisified(...args) {
    return new Promise((resolvePromise, rejectPromise) => {
      resolve = resolvePromise;
      reject = rejectPromise;
      if (takesCallback) {
        fn.call(this, ...args, callback);
      } else {
        resolve(fn.apply(this, args));
      }
    });
  };
}
