// Wrong: joins the arguments with concat, which takes an array argument apart.
// Fails: passes on every argument in order and puts the callback after the last one
// Fails: calls a plain function with the arguments alone and resolves with what it returns
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      if (!takesCallback) {
        resolve(fn.apply(this, [].concat(...args)));
        return;
      }
      fn.apply(this, [].concat(...args, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }));
    });
  };
}
