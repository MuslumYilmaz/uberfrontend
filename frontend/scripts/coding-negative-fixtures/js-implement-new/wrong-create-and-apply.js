// Wrong: builds classic functions with Object.create and apply, which loses new.target and throws when the prototype is a number.
// Fails: provides the constructor as new.target
// Fails: falls back to Object.prototype for non-object prototypes
export default function myNew(Constructor, ...args) {
  const isClass = /^class\b/.test(Function.prototype.toString.call(Constructor));
  // bound functions, arrows and methods have no prototype
  if (isClass || !Constructor.prototype) {
    return Reflect.construct(Constructor, args);
  }

  const instance = Object.create(Constructor.prototype);
  const result = Constructor.apply(instance, args);
  const isObject = (typeof result === 'object' && result !== null) || typeof result === 'function';
  return isObject ? result : instance;
}
