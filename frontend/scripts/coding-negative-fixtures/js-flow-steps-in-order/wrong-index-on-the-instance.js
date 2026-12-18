// Wrong: keeps the run position on the flow, so a second execute resets the first run.
// Fails: keeps two runs of one flow apart, even while both are in flight
// Fails: runs the steps the flow had when execute was called
export default class Flow {
  steps = [];

  step(fn) {
    if (typeof fn !== 'function') {
      throw new TypeError('step expects a function');
    }
    this.steps.push(fn);
    return this;
  }

  execute(callback) {
    if (typeof callback !== 'function') {
      throw new TypeError('execute expects a callback function');
    }
    // The run's position lives on the flow, so a second execute resets the first run.
    this.index = 0;
    this.callback = callback;
    queueMicrotask(() => this.advance(undefined));
  }

  advance(value) {
    if (this.index === this.steps.length) {
      this.callback(value);
      return;
    }
    const fn = this.steps[this.index];
    this.index += 1;
    let called = false;
    fn((result) => {
      if (called) {
        return;
      }
      called = true;
      queueMicrotask(() => this.advance(result));
    }, value);
  }
}
