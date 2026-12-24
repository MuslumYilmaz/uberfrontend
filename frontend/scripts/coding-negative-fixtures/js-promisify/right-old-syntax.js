// Right: var, self and the arguments object instead of rest, spread and arrow functions.
export default function promisify(fn, options) {
  if (typeof fn !== 'function') {
    throw new TypeError('fn must be a function');
  }
  var takesCallback = !(options && options.takesCallback === false);

  return function () {
    var self = this;
    var args = Array.prototype.slice.call(arguments);
    return new Promise(function (resolve, reject) {
      if (takesCallback) {
        fn.apply(self, args.concat(function (error) {
          if (error) {
            reject(error);
          } else {
            resolve(arguments[1]);
          }
        }));
      } else {
        Promise.resolve(fn.apply(self, args)).then(resolve, reject);
      }
    });
  };
}
