// Right: turns a plain function into a callback-style function first, so one path serves both. After an error it calls resolve too, which has no effect.
function withCallback(fn) {
  return function (...args) {
    const done = args.pop();
    done(null, fn.apply(this, args));
  };
}

export default function promisify(fn, options = {}) {
  if (!(fn instanceof Function)) throw new TypeError('Not a function');
  const work = options.takesCallback === false ? withCallback(fn) : fn;

  return function () {
    const args = Array.from(arguments);
    return new Promise((resolve, reject) => {
      args.push((error, result) => {
        if (error) reject(error);
        resolve(result);
      });
      work.apply(this, args);
    });
  };
}
