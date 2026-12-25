// Wrong: names two parameters and passes on only these two.
// Fails: resolves with the result that fn passes to its callback, not with what fn returns
// Fails: treats fn as callback-style when takesCallback is true or left out
// Fails: passes on every argument in order and puts the callback after the last one
// Fails: resolves with the second argument of the callback when the first one is falsy
// Fails: rejects with exactly the value that the callback gets as its error
// Fails: calls a plain function with the arguments alone and resolves with what it returns
// Fails: keeps the first outcome when fn calls the callback again or throws after it
// Fails: gives every call its own result, also when calls overlap
export default function promisify(fn, { takesCallback = true } = {}) {
  if (typeof fn !== 'function') {
    throw new TypeError('promisify expects a function');
  }

  return function promisified(first, second) {
    const args = [first, second];
    return new Promise((resolve, reject) => {
      if (!takesCallback) {
        resolve(fn.apply(this, args));
        return;
      }
      fn.call(this, ...args, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      });
    });
  };
}
