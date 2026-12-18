// Wrong: walks the live step list, so a step added while a run waits joins that run.
// Fails: runs the steps the flow had when execute was called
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
    const steps = this.#steps;
    const run = async () => {
      let value;
      for (const fn of steps) {
        value = await new Promise((resolve) => fn(resolve, value));
      }
      callback(value);
    };
    run();
  }
}
