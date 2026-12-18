// Wrong: hands on result || undefined, so a step that passes 0, '' or false to next gives the following step undefined.
// Fails: hands on 0, an empty string, null and false unchanged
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
        queueMicrotask(() => runFrom(index + 1, result || undefined));
      };
      steps[index](next, value);
    };
    queueMicrotask(() => runFrom(0, undefined));
  }
}
