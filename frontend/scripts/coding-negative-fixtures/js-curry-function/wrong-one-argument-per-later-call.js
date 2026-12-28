// Wrong: the function that a call returns takes one argument only, so curriedAdd(1)(2, 3) drops the 3.
// Fails: accepts mixed grouping of arguments
export default function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn(...args);
    }
    return (next) => curried(...args, next);
  };
}
