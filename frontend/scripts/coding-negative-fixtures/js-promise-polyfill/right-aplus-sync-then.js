// Right: the Promises/A+ layout. Plain underscore fields, separate lists for the two kinds of callback, and a
// resolution function that calls a thenable's then straight away (the task allows either moment) with a called flag.
const PENDING = 0;
const FULFILLED = 1;
const REJECTED = 2;

function resolvePromise(promise, x, fulfil, reject) {
  if (promise === x) {
    reject(new TypeError('Chaining cycle: a promise cannot resolve to itself'));
    return;
  }
  if (x === null || (typeof x !== 'object' && typeof x !== 'function')) {
    fulfil(x);
    return;
  }
  let called = false;
  try {
    const then = x.then;
    if (typeof then !== 'function') {
      fulfil(x);
      return;
    }
    then.call(
      x,
      (y) => {
        if (called) return;
        called = true;
        resolvePromise(promise, y, fulfil, reject);
      },
      (r) => {
        if (called) return;
        called = true;
        reject(r);
      },
    );
  } catch (error) {
    if (called) return;
    called = true;
    reject(error);
  }
}

export default class MyPromise {
  constructor(executor) {
    if (typeof executor !== 'function') throw new TypeError('Promise resolver is not a function');
    this._state = PENDING;
    this._value = undefined;
    this._onFulfilled = [];
    this._onRejected = [];
    const fulfil = (value) => {
      if (this._state !== PENDING) return;
      this._state = FULFILLED;
      this._value = value;
      this._onFulfilled.forEach((run) => queueMicrotask(run));
      this._onFulfilled = [];
      this._onRejected = [];
    };
    const rejectNow = (reason) => {
      if (this._state !== PENDING) return;
      this._state = REJECTED;
      this._value = reason;
      this._onRejected.forEach((run) => queueMicrotask(run));
      this._onFulfilled = [];
      this._onRejected = [];
    };
    let done = false;
    const resolve = (value) => {
      if (done) return;
      done = true;
      resolvePromise(this, value, fulfil, rejectNow);
    };
    const reject = (reason) => {
      if (done) return;
      done = true;
      rejectNow(reason);
    };
    try {
      executor(resolve, reject);
    } catch (error) {
      reject(error);
    }
  }

  then(onFulfilled, onRejected) {
    return new MyPromise((resolve, reject) => {
      const run = (callback, passOn) => () => {
        if (typeof callback !== 'function') {
          passOn(this._value);
          return;
        }
        try {
          resolve(callback(this._value));
        } catch (error) {
          reject(error);
        }
      };
      const whenFulfilled = run(onFulfilled, resolve);
      const whenRejected = run(onRejected, reject);
      if (this._state === FULFILLED) queueMicrotask(whenFulfilled);
      else if (this._state === REJECTED) queueMicrotask(whenRejected);
      else {
        this._onFulfilled.push(whenFulfilled);
        this._onRejected.push(whenRejected);
      }
    });
  }

  catch(onRejected) {
    return this.then(null, onRejected);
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
    return value instanceof MyPromise ? value : new MyPromise((resolve) => resolve(value));
  }

  static reject(reason) {
    return new MyPromise((resolve, reject) => reject(reason));
  }
}
