// Right: Promise.withResolvers, and fn runs in a try block outside of any executor.
export default function promisify(fn, options) {
  const takesCallback = options?.takesCallback ?? true;
  if (typeof fn !== 'function') throw new TypeError(`${typeof fn} is not a function`);

  return function (...args) {
    const { promise, resolve, reject } = Promise.withResolvers();
    const callback = (error, result) => (error ? reject(error) : resolve(result));
    try {
      if (takesCallback) fn.call(this, ...args, callback);
      else resolve(fn.call(this, ...args));
    } catch (error) {
      reject(error);
    }
    return promise;
  };
}
