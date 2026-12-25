// Wrong: filters out the arguments that are undefined.
// Fails: passes on every argument in order and puts the callback after the last one
// Fails: calls a plain function with the arguments alone and resolves with what it returns
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...given) {
    const args = given.filter((value) => value !== undefined);
    return new Promise((resolve, reject) => {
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
  };
}
