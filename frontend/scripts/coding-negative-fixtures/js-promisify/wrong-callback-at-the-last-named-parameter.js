// Wrong: puts the callback at the position fn.length - 1.
// Fails: passes on every argument in order and puts the callback after the last one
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
      args[fn.length - 1] = (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      };
      fn.apply(this, args);
    });
  };
}
