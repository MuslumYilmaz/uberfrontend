// Wrong: runs a callback straight away instead of queueing it, so then on a settled promise, and resolve on a
// pending one, call the callback before the next line of the caller runs.
// Fails: calls then callbacks after the current synchronous code, never during then or resolve
// Fails: rejects with a TypeError when a promise is resolved with itself
const PENDING = 'pending';
const FULFILLED = 'fulfilled';
const REJECTED = 'rejected';

export default class MyPromise {
  // Private fields: code outside the class can neither read nor change the outcome.
  #state = PENDING;
  #result = undefined;
  #reactions = [];

  constructor(executor) {
    if (typeof executor !== 'function') throw new TypeError('MyPromise: the executor must be a function');
    const { resolve, reject } = this.#createResolvers();
    try {
      executor(resolve, reject);
    } catch (error) {
      reject(error);
    }
  }

  // A resolve and reject pair. Only the first call of either counts, even one that starts following a thenable.
  #createResolvers() {
    let alreadyResolved = false;
    const resolve = (value) => {
      if (alreadyResolved) return;
      alreadyResolved = true;
      this.#resolveWith(value);
    };
    const reject = (reason) => {
      if (alreadyResolved) return;
      alreadyResolved = true;
      this.#settle(REJECTED, reason);
    };
    return { resolve, reject };
  }

  #resolveWith(value) {
    if (value === this) {
      this.#settle(REJECTED, new TypeError('MyPromise: a promise cannot be resolved with itself'));
      return;
    }
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
      this.#settle(FULFILLED, value);
      return;
    }
    let then;
    try {
      then = value.then; // read once: a getter may throw, or return something else the next time
    } catch (error) {
      this.#settle(REJECTED, error);
      return;
    }
    if (typeof then !== 'function') {
      this.#settle(FULFILLED, value);
      return;
    }
    // Follow the thenable in a microtask, with a fresh pair: only its first call back counts.
    queueMicrotask(() => {
      const { resolve, reject } = this.#createResolvers();
      try {
        then.call(value, resolve, reject);
      } catch (error) {
        reject(error); // ignored when the thenable has already called back
      }
    });
  }

  #settle(state, result) {
    this.#state = state;
    this.#result = result;
    for (const reaction of this.#reactions) this.#schedule(reaction);
    this.#reactions = [];
  }

  // Runs one registered callback after the current synchronous code, in a microtask, so before any timer.
  #schedule({ onFulfilled, onRejected, resolve, reject }) {
    (() => {
      const fulfilled = this.#state === FULFILLED;
      const callback = fulfilled ? onFulfilled : onRejected;
      if (typeof callback !== 'function') {
        if (fulfilled) resolve(this.#result);
        else reject(this.#result);
        return;
      }
      try {
        resolve(callback(this.#result));
      } catch (error) {
        reject(error);
      }
    })();
  }

  then(onFulfilled, onRejected) {
    return new MyPromise((resolve, reject) => {
      const reaction = { onFulfilled, onRejected, resolve, reject };
      if (this.#state === PENDING) this.#reactions.push(reaction);
      else this.#schedule(reaction);
    });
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
