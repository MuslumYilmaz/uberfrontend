// Right: returns a Proxy of fn with an apply trap.
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') throw new TypeError('promisify needs a function');

  return new Proxy(fn, {
    apply(target, thisValue, args) {
      return new Promise((resolve, reject) => {
        const settle = (error, value) => (error ? reject(error) : resolve(value));
        if (takesCallback) Reflect.apply(target, thisValue, [...args, settle]);
        else resolve(Reflect.apply(target, thisValue, args));
      });
    },
  });
}
