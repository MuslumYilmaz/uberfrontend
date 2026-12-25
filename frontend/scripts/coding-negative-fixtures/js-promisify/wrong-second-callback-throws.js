// Wrong: throws into the code of fn when the callback is called a second time.
// Fails: keeps the first outcome when fn calls the callback again or throws after it
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      let called = false;
      if (!takesCallback) {
        resolve(fn.apply(this, args));
        return;
      }
      fn.call(this, ...args, (error, result) => {
        if (called) {
          throw new Error('The callback was called twice');
        }
        called = true;
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      });
    });
  };
}
