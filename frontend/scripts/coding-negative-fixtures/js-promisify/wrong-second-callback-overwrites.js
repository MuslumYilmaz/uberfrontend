// Wrong: keeps the outcome in two variables and reads them after an await, so a second call of the callback wins.
// Fails: keeps the first outcome when fn calls the callback again or throws after it
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return async function promisified(...args) {
    if (!takesCallback) {
      return fn.apply(this, args);
    }
    let error;
    let result;
    await new Promise((done) => {
      fn.call(this, ...args, (newError, newResult) => {
        error = newError;
        result = newResult;
        done();
      });
    });
    if (error) {
      throw error;
    }
    return result;
  };
}
