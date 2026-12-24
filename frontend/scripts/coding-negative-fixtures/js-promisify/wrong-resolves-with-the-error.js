// Wrong: resolves with the error instead of rejecting.
// Fails: rejects with exactly the value that the callback gets as its error
// Fails: keeps the first outcome when fn calls the callback again or throws after it
// Fails: gives every call its own result, also when calls overlap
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
        if (error) {
          resolve(error);
        } else {
          resolve(result);
        }
      });
    });
  };
}
