// Wrong: hands the callback to the last step as its next, so every extra call to that next calls the callback again.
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
    // Everything a run needs lives in this closure, so two runs never share an index.
    const runFrom = (index, value) => {
      if (index === steps.length) {
        callback(value);
        return;
      }
      let called = false;
      const next = (result) => {
        if (called) {
          return;
        }
        called = true;
        queueMicrotask(() => runFrom(index + 1, result));
      };
      steps[index](index === steps.length - 1 ? callback : next, value);
    };
    queueMicrotask(() => runFrom(0, undefined));
  }
}
