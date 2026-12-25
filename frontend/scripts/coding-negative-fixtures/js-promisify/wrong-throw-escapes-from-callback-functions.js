// Wrong: runs a callback-style function outside of the executor, so its throw leaves the call.
// Fails: turns an error that fn throws into a rejection, for both kinds of function
// Fails: keeps the first outcome when fn calls the callback again or throws after it
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  if (!takesCallback) {
    return async function promisified(...args) {
      return fn.apply(this, args);
    };
  }

  return function promisified(...args) {
    let settle;
    const promise = new Promise((resolve, reject) => {
      settle = (error, result) => (error ? reject(error) : resolve(result));
    });
    fn.call(this, ...args, settle);
    return promise;
  };
}
