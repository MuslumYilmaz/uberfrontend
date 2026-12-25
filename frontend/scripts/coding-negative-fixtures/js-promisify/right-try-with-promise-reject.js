// Right: a helper for each kind. The one for plain functions uses try and catch with Promise.resolve and Promise.reject.
function callPlain(fn, thisValue, args) {
  try {
    return Promise.resolve(Reflect.apply(fn, thisValue, args));
  } catch (error) {
    return Promise.reject(error);
  }
}

function callWithCallback(fn, thisValue, args) {
  return new Promise((resolve, reject) => {
    const done = (...values) => (values[0] ? reject(values[0]) : resolve(values[1]));
    Reflect.apply(fn, thisValue, args.concat(done));
  });
}

export default function promisify(fn, options = {}) {
  if (typeof fn !== 'function') throw new TypeError('A function is required');
  const run = options.takesCallback === false ? callPlain : callWithCallback;
  return function (...args) {
    return run(fn, this, args);
  };
}
