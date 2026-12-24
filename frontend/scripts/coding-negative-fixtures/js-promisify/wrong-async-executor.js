// Wrong: passes an async function to new Promise. A throw rejects the promise of that function, which nobody handles, and the returned one stays pending.
// Fails: follows the promise that a plain function returns
// Fails: turns an error that fn throws into a rejection, for both kinds of function
// Fails: keeps the first outcome when fn calls the callback again or throws after it
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    return new Promise(async (resolve, reject) => {
      if (!takesCallback) {
        const result = await fn.apply(this, args);
        resolve(result);
        return;
      }
      fn.call(this, ...args, (error, result) => (error ? reject(error) : resolve(result)));
    });
  };
}
