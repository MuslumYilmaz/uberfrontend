// Wrong: starts every step at once with Promise.all instead of waiting for each next.
// Fails: starts a step only after the previous step calls next, however long that takes
// Fails: ignores every call to next after the first one from the same step
// Fails: keeps two runs of one flow apart, even while both are in flight
// Fails: runs the steps the flow had when execute was called
// Fails: stops at a step that never calls next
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
    // This run uses the steps added so far; steps added later only join later runs.
    const steps = [...this.#steps];
    const run = async () => {
      let value;
      await Promise.all(steps.map((fn) => new Promise((resolve) => fn((result) => {
        value = result;
        resolve();
      }, value))));
      callback(value);
    };
    run();
  }
}
