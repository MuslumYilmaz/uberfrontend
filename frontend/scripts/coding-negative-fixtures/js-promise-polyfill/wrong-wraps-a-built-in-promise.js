// Wrong: keeps a built-in Promise inside and forwards to it (the review found this variant). It guards
// self-resolution by hand, so it passes everything except the check that MyPromise uses no built-in Promise.
// Fails: constructs, settles and chains while the global Promise is replaced, so it uses no built-in Promise
export default class MyPromise {
  #native;

  constructor(executor) {
    if (typeof executor !== 'function') throw new TypeError('MyPromise: the executor must be a function');
    this.#native = new Promise((resolve, reject) => {
      executor((value) => {
        if (value === this) reject(new TypeError('MyPromise: a promise cannot be resolved with itself'));
        else resolve(value);
      }, reject);
    });
  }

  then(onFulfilled, onRejected) {
    const next = new MyPromise((resolve, reject) => {
      const guard = (result) => {
        if (result === next) throw new TypeError('MyPromise: a promise cannot be resolved with itself');
        return result;
      };
      const onOk = typeof onFulfilled === 'function' ? (value) => guard(onFulfilled(value)) : undefined;
      const onErr = typeof onRejected === 'function' ? (reason) => guard(onRejected(reason)) : undefined;
      this.#native.then(onOk, onErr).then(resolve, reject);
    });
    return next;
  }

  catch(onRejected) {
    return this.then(undefined, onRejected);
  }

  finally(onFinally) {
    if (typeof onFinally !== 'function') return this.then(onFinally, onFinally);
    return this.then(
      (value) => MyPromise.resolve(onFinally()).then(() => value),
      (reason) =>
        MyPromise.resolve(onFinally()).then(() => {
          throw reason;
        }),
    );
  }

  static resolve(value) {
    if (value instanceof MyPromise) return value;
    return new MyPromise((resolve) => resolve(value));
  }

  static reject(reason) {
    return new MyPromise((_, reject) => reject(reason));
  }
}