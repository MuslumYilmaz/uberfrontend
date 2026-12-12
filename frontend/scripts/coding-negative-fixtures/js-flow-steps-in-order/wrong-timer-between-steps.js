// Wrong: waits for a zero-delay timer between steps, which browsers stretch to several milliseconds once timers nest, so 50,000 steps take minutes.
// Fails: finishes 50,000 steps that call next at once, with no timer between them and without running out of call stack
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
        setTimeout(() => runFrom(index + 1, result), 0);
      };
      steps[index](next, value);
    };
    queueMicrotask(() => runFrom(0, undefined));
  }
}
