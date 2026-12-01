// Right: a constructor function with prototype methods, the state kept in a WeakMap instead of fields, and one job
// queue of its own, drained in a single microtask, instead of one microtask per callback.
const internals = new WeakMap();
const jobs = [];
let draining = false;

function enqueue(job) {
  jobs.push(job);
  if (draining) return;
  draining = true;
  queueMicrotask(() => {
    while (jobs.length > 0) jobs.shift()();
    draining = false;
  });
}

function settle(promise, status, result) {
  const inner = internals.get(promise);
  inner.status = status;
  inner.result = result;
  const waiting = inner.waiting;
  inner.waiting = [];
  waiting.forEach((reaction) => enqueue(() => react(promise, reaction)));
}

function react(promise, reaction) {
  const { status, result } = internals.get(promise);
  const callback = status === 'fulfilled' ? reaction.onFulfilled : reaction.onRejected;
  if (typeof callback !== 'function') {
    (status === 'fulfilled' ? reaction.resolve : reaction.reject)(result);
    return;
  }
  let returned;
  try {
    returned = callback(result);
  } catch (error) {
    reaction.reject(error);
    return;
  }
  reaction.resolve(returned);
}

function makeResolvers(promise) {
  let used = false;
  const once = (fn) => (arg) => {
    if (used) return;
    used = true;
    fn(arg);
  };
  const resolve = once((value) => {
    if (value === promise) {
      settle(promise, 'rejected', new TypeError('cannot resolve a promise with itself'));
      return;
    }
    const isObject = value !== null && (typeof value === 'object' || typeof value === 'function');
    if (!isObject) {
      settle(promise, 'fulfilled', value);
      return;
    }
    let then;
    try {
      then = value.then;
    } catch (error) {
      settle(promise, 'rejected', error);
      return;
    }
    if (typeof then !== 'function') {
      settle(promise, 'fulfilled', value);
      return;
    }
    enqueue(() => {
      const next = makeResolvers(promise);
      try {
        then.call(value, next.resolve, next.reject);
      } catch (error) {
        next.reject(error);
      }
    });
  });
  const reject = once((reason) => settle(promise, 'rejected', reason));
  return { resolve, reject };
}

export default function MyPromise(executor) {
  if (!new.target) throw new TypeError('MyPromise must be called with new');
  if (typeof executor !== 'function') throw new TypeError('executor is not a function');
  internals.set(this, { status: 'pending', result: undefined, waiting: [] });
  const { resolve, reject } = makeResolvers(this);
  try {
    executor(resolve, reject);
  } catch (error) {
    reject(error);
  }
}

MyPromise.prototype.then = function then(onFulfilled, onRejected) {
  const source = this;
  return new MyPromise((resolve, reject) => {
    const reaction = { onFulfilled, onRejected, resolve, reject };
    const inner = internals.get(source);
    if (inner.status === 'pending') inner.waiting.push(reaction);
    else enqueue(() => react(source, reaction));
  });
};

MyPromise.prototype.catch = function (onRejected) {
  return this.then(undefined, onRejected);
};

MyPromise.prototype.finally = function (onFinally) {
  if (typeof onFinally !== 'function') return this.then(onFinally, onFinally);
  const after = () => MyPromise.resolve(onFinally());
  return this.then(
    (value) => after().then(() => value),
    (reason) =>
      after().then(() => {
        throw reason;
      }),
  );
};

MyPromise.resolve = function (value) {
  return value instanceof MyPromise ? value : new MyPromise((resolve) => resolve(value));
};

MyPromise.reject = function (reason) {
  return new MyPromise((_, reject) => reject(reason));
};
