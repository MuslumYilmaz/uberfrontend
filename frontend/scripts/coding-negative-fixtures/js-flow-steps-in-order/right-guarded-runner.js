// Right: a callback runner with a guard per step and a microtask between steps.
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
      steps[index](next, value);
    };
    queueMicrotask(() => runFrom(0, undefined));
  }
}
