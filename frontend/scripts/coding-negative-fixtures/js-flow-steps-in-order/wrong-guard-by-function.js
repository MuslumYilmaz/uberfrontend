// Wrong: remembers which step functions already called next in a Set per run, so the same function added at a second position looks like a repeat and the run stops there.
// Fails: ignores every call to next after the first one from the same step
export default class Flow {
  #steps = [];

  step(fn) {
    if (typeof fn !== 'function') {
      throw new TypeError('step expects a function');
    }
    this.#steps.push(fn);
    return this;
  }

  execute(callback) {
    if (typeof callback !== 'function') {
      throw new TypeError('execute expects a callback function');
    }
    const steps = this.#steps.slice();
    const called = new Set();
    // Everything a run needs lives in this closure, so two runs never share an index.
    const runFrom = (index, value) => {
      if (index === steps.length) {
        callback(value);
        return;
      }
      const fn = steps[index];
      const next = (result) => {
        if (called.has(fn)) {
          return;
        }
        called.add(fn);
        queueMicrotask(() => runFrom(index + 1, result));
      };
      fn(next, value);
    };
    queueMicrotask(() => runFrom(0, undefined));
  }
}
