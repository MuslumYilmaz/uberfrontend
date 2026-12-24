// Right: written from the page text alone: one promise, a named callback and a try block around both kinds.
export default function promisify(fn, options = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('fn must be a function');
  }
  const takesCallback = options.takesCallback ?? true;

  return function (...args) {
    const self = this;
    return new Promise((resolve, reject) => {
      function done(error, result) {
        if (error) return reject(error);
        return resolve(result);
      }
      try {
        if (takesCallback) {
          fn.apply(self, [...args, done]);
        } else {
          resolve(fn.apply(self, args));
        }
      } catch (error) {
        reject(error);
      }
    });
  };
}
