// Wrong: names six parameters, so a seventh argument is lost.
// Fails: passes on every argument in order and puts the callback after the last one
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(a, b, c, d, e, f) {
    const args = [a, b, c, d, e, f].slice(0, arguments.length);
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
