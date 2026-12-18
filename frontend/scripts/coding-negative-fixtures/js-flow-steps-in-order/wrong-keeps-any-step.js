// Wrong: stores whatever step receives, so a value that is not a function breaks a later run.
// Fails: throws a TypeError for a step or a callback that is not a function, and keeps nothing
export default class Flow {
  #steps = [];

  step(fn) {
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
      for (const fn of steps) {
        value = await new Promise((resolve) => fn(resolve, value));
      }
      callback(value);
    };
    run();
  }
}
