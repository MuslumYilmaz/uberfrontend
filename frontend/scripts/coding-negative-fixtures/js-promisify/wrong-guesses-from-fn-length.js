// Wrong: ignores the option and expects a callback when fn names more parameters than the call has arguments.
// Fails: passes on every argument in order and puts the callback after the last one
// Fails: calls a plain function with the arguments alone and resolves with what it returns
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      if (fn.length <= args.length) {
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
