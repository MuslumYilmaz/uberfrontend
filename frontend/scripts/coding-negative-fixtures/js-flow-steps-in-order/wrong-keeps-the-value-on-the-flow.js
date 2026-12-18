// Wrong: keeps the carried value on the flow and never resets it, so the first step of a second run gets the value the first run ended with.
// Fails: starts every run from undefined, even after an earlier run of the same flow ended with a value
export default class Flow {
  #steps = [];
  #value;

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
    const runFrom = (index) => {
      if (index === steps.length) {
        callback(this.#value);
        return;
      }
      let called = false;
      const next = (result) => {
        if (called) {
          return;
        }
        called = true;
        this.#value = result;
        queueMicrotask(() => runFrom(index + 1));
      };
      steps[index](next, this.#value);
    };
    queueMicrotask(() => runFrom(0));
  }
}