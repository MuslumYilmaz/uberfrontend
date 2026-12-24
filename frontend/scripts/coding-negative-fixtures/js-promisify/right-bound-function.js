// Right: binds this and the arguments first, and a flag ignores later calls of the callback.
const runPlain = (run) => new Promise((resolve) => resolve(run()));

const runWithCallback = (run) =>
  new Promise((resolve, reject) => {
    let settled = false;
    run((error, result) => {
      if (settled) return;
      settled = true;
      if (error) reject(error);
      else resolve(result);
    });
  });

export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') throw new TypeError('promisify(fn): fn is not a function');
  const start = takesCallback ? runWithCallback : runPlain;

  return function (...args) {
    return start(fn.bind(this, ...args));
  };
}
