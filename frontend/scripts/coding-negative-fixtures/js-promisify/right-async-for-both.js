// Right: one async function for both kinds. An inner promise carries what the callback got.
export default function promisify(fn, options) {
  if (typeof fn !== 'function') throw new TypeError('First argument must be a function');
  const settings = { takesCallback: true, ...options };

  return async function (...args) {
    if (!settings.takesCallback) return fn.apply(this, args);
    // The inner promise carries what the callback got, and this function sorts it.
    const [error, result] = await new Promise((resolve) => {
      fn.call(this, ...args, (...outcome) => resolve(outcome));
    });
    if (error) throw error;
    return result;
  };
}
